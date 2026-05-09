import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import {
  Payment,
  PaymentType,
  PaymentMethod,
  TransactionStatus,
  PaymentEntityType,
} from '../database/entities/payment.entity';
import { BankAccount } from '../database/entities/bank-account.entity';

export interface CreatePaymentData {
  tenantId: string;
  type: PaymentType;
  entityType: PaymentEntityType;
  entityId: string;
  contactId?: string;
  amount: number;
  currency?: string;
  method: PaymentMethod;
  paymentDate: Date;
  bankAccountId?: string;
  referenceNumber?: string;
  transactionId?: string;
  description?: string;
  notes?: string;
  createdBy: string;
}

export interface UpdatePaymentData extends Partial<CreatePaymentData> {
  status?: TransactionStatus;
  isReconciled?: boolean;
  reconciledAt?: Date;
}

export interface FindAllPaymentsOptions {
  tenantId: string;
  type?: PaymentType;
  status?: TransactionStatus;
  entityType?: PaymentEntityType;
  method?: PaymentMethod;
  entityId?: string;
  search?: string;
  skip?: number;
  take?: number;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
    @InjectRepository(BankAccount)
    private readonly bankAccountRepository: Repository<BankAccount>,
  ) {}

  async create(data: CreatePaymentData): Promise<Payment> {
    // Validate amount
    if (data.amount <= 0) {
      throw new BadRequestException('Amount must be greater than zero');
    }

    // Generate payment number
    const paymentNumber = await this.generatePaymentNumber(data.tenantId);

    // If bank account specified, validate it exists
    if (data.bankAccountId) {
      const bankAccount = await this.bankAccountRepository.findOne({
        where: { id: data.bankAccountId, tenantId: data.tenantId },
      });
      if (!bankAccount) {
        throw new NotFoundException('Bank account not found');
      }
    }

    const payment = this.paymentRepository.create({
      ...data,
      paymentNumber,
      currency: data.currency || 'INR',
      status: TransactionStatus.COMPLETED,
    });

    return this.paymentRepository.save(payment);
  }

  async findAll(options: FindAllPaymentsOptions): Promise<{
    data: Payment[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, type, status, entityType, method, entityId, search, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (entityType) {
      where.entityType = entityType;
    }

    if (method) {
      where.method = method;
    }

    if (entityId) {
      where.entityId = entityId;
    }

    if (search) {
      where.paymentNumber = Like(`%${search}%`);
    }

    const [data, total] = await this.paymentRepository.findAndCount({
      where,
      skip,
      take,
      order: { paymentDate: 'DESC' },
      relations: ['creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id, tenantId },
      relations: ['creator'],
    });

    if (!payment) {
      throw new NotFoundException(`Payment with ID ${id} not found`);
    }

    return payment;
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdatePaymentData,
  ): Promise<Payment> {
    const payment = await this.findById(id, tenantId);

    // Don't allow updating completed payments in some cases
    if (payment.status === TransactionStatus.REFUNDED && data.amount && data.amount !== payment.amount) {
      throw new BadRequestException('Cannot change amount of refunded payment');
    }

    await this.paymentRepository.update(id, data);
    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const payment = await this.findById(id, tenantId);
    
    // Only allow deleting pending or failed payments
    if (payment.status === TransactionStatus.COMPLETED) {
      throw new BadRequestException('Cannot delete completed payments. Please refund instead.');
    }

    await this.paymentRepository.remove(payment);
  }

  async refund(id: string, tenantId: string, reason?: string): Promise<Payment> {
    const payment = await this.findById(id, tenantId);

    if (payment.status !== TransactionStatus.COMPLETED) {
      throw new BadRequestException('Only completed payments can be refunded');
    }

    // Create a refund payment record
    const refundPayment = this.paymentRepository.create({
      tenantId,
      type: payment.type === PaymentType.RECEIVED ? PaymentType.MADE : PaymentType.RECEIVED,
      entityType: PaymentEntityType.REFUND,
      entityId: payment.entityId,
      contactId: payment.contactId,
      amount: -payment.amount,
      currency: payment.currency,
      method: payment.method,
      paymentDate: new Date(),
      description: `Refund for payment ${payment.paymentNumber}${reason ? `: ${reason}` : ''}`,
      createdBy: payment.createdBy,
    });

    await this.paymentRepository.save(refundPayment);

    // Update original payment status
    await this.paymentRepository.update(id, { status: TransactionStatus.REFUNDED });

    return this.findById(id, tenantId);
  }

  async reconcile(id: string, tenantId: string): Promise<Payment> {
    const payment = await this.findById(id, tenantId);

    if (payment.isReconciled) {
      throw new BadRequestException('Payment is already reconciled');
    }

    await this.paymentRepository.update(id, {
      isReconciled: true,
      reconciledAt: new Date(),
    });

    return this.findById(id, tenantId);
  }

  async getPaymentStats(tenantId: string): Promise<{
    totalReceived: number;
    totalMade: number;
    netBalance: number;
    byMethod: Record<PaymentMethod, { count: number; amount: number }>;
    pendingAmount: number;
  }> {
    const payments = await this.paymentRepository.find({ where: { tenantId } });

    let totalReceived = 0;
    let totalMade = 0;
    let pendingAmount = 0;
    const byMethod = {} as Record<PaymentMethod, { count: number; amount: number }>;

    // Initialize method counters
    Object.values(PaymentMethod).forEach(method => {
      byMethod[method] = { count: 0, amount: 0 };
    });

    payments.forEach(payment => {
      const amount = Number(payment.amount) || 0;

      if (payment.status === TransactionStatus.PENDING) {
        pendingAmount += amount;
      } else if (payment.status === TransactionStatus.COMPLETED || payment.status === TransactionStatus.REFUNDED) {
        byMethod[payment.method].count++;
        byMethod[payment.method].amount += amount;

        if (payment.type === PaymentType.RECEIVED) {
          totalReceived += amount;
        } else {
          totalMade += amount;
        }
      }
    });

    return {
      totalReceived,
      totalMade,
      netBalance: totalReceived - totalMade,
      byMethod,
      pendingAmount,
    };
  }

  private async generatePaymentNumber(tenantId: string): Promise<string> {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    
    // Get count of payments this month for this tenant
    const count = await this.paymentRepository.count({
      where: {
        tenantId,
        createdAt: Like(`${year}-${month}%`),
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `PAY-${year}${month}-${sequence}`;
  }
}
