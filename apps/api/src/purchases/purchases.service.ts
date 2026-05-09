import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import {
  Purchase,
  PurchaseStatus,
  PurchasePaymentStatus,
  PurchaseItem,
  VendorSnapshot,
  PurchaseTaxBreakup,
} from '../database/entities/purchase.entity';
import { Contact } from '../database/entities/contact.entity';

export interface CreatePurchaseData {
  tenantId: string;
  vendorId: string;
  vendorInvoiceNumber?: string;
  purchaseDate: Date;
  dueDate: Date;
  items: PurchaseItem[];
  subtotal?: number;
  totalTaxAmount?: number;
  discountAmount?: number;
  notes?: string;
  termsAndConditions?: string;
  createdBy: string;
}

export interface UpdatePurchaseData {
  vendorId?: string;
  vendorInvoiceNumber?: string;
  purchaseDate?: Date;
  dueDate?: Date;
  items?: PurchaseItem[];
  subtotal?: number;
  totalTaxAmount?: number;
  discountAmount?: number;
  notes?: string;
  termsAndConditions?: string;
}

export interface FindAllPurchasesOptions {
  tenantId: string;
  status?: PurchaseStatus;
  vendorId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  skip?: number;
  take?: number;
}

@Injectable()
export class PurchasesService {
  constructor(
    @InjectRepository(Purchase)
    private readonly purchaseRepository: Repository<Purchase>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
  ) {}

  async create(data: CreatePurchaseData): Promise<Purchase> {
    // Get vendor details
    const vendor = await this.contactRepository.findOne({
      where: { id: data.vendorId, tenantId: data.tenantId },
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor with ID ${data.vendorId} not found`);
    }

    // Validate items
    if (!data.items || data.items.length === 0) {
      throw new BadRequestException('At least one item is required');
    }

    // Calculate totals
    const { subtotal, totalTaxAmount, taxBreakup } = this.calculateTotals(data.items);
    const discountAmount = data.discountAmount || 0;
    const totalAmount = subtotal + totalTaxAmount - discountAmount;

    // Generate purchase number
    const purchaseNumber = await this.generatePurchaseNumber(data.tenantId);

    // Create vendor snapshot
    const vendorSnapshot: VendorSnapshot = {
      id: vendor.id,
      displayName: vendor.displayName,
      companyName: vendor.companyName,
      gstin: vendor.gstin,
      phone: vendor.phone,
      email: vendor.email,
      billingAddress: {
        line1: vendor.billingAddress?.line1 || '',
        line2: vendor.billingAddress?.line2,
        city: vendor.billingAddress?.city || '',
        state: vendor.billingAddress?.state || '',
        pincode: vendor.billingAddress?.pincode || '',
        country: vendor.billingAddress?.country || 'India',
      },
    };

    const purchase = this.purchaseRepository.create({
      tenantId: data.tenantId,
      purchaseNumber,
      vendorInvoiceNumber: data.vendorInvoiceNumber,
      purchaseDate: data.purchaseDate,
      dueDate: data.dueDate,
      vendorId: data.vendorId,
      vendorSnapshot,
      items: data.items,
      subtotal,
      totalTaxAmount,
      totalAmount,
      discountAmount,
      amountPaid: 0,
      balanceDue: totalAmount,
      taxBreakup,
      notes: data.notes,
      termsAndConditions: data.termsAndConditions,
      status: PurchaseStatus.DRAFT,
      paymentStatus: PurchasePaymentStatus.PENDING,
      createdBy: data.createdBy,
    });

    return this.purchaseRepository.save(purchase);
  }

  async findAll(options: FindAllPurchasesOptions): Promise<{
    data: Purchase[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      tenantId,
      status,
      vendorId,
      dateFrom,
      dateTo,
      minAmount,
      maxAmount,
      search,
      skip = 0,
      take = 20,
    } = options;

    const where: any = { tenantId };

    if (status) {
      where.status = status;
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    if (dateFrom && dateTo) {
      where.purchaseDate = Between(dateFrom, dateTo);
    }

    if (minAmount !== undefined && maxAmount !== undefined) {
      where.totalAmount = Between(minAmount, maxAmount);
    } else if (minAmount !== undefined) {
      where.totalAmount = Between(minAmount, 999999999);
    } else if (maxAmount !== undefined) {
      where.totalAmount = Between(0, maxAmount);
    }

    if (search) {
      where.purchaseNumber = Like(`%${search}%`);
    }

    const [data, total] = await this.purchaseRepository.findAndCount({
      where,
      skip,
      take,
      order: { createdAt: 'DESC' },
      relations: ['vendor', 'creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Purchase> {
    const purchase = await this.purchaseRepository.findOne({
      where: { id, tenantId },
      relations: ['vendor', 'creator'],
    });

    if (!purchase) {
      throw new NotFoundException(`Purchase with ID ${id} not found`);
    }

    return purchase;
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdatePurchaseData,
    updatedBy: string,
  ): Promise<Purchase> {
    const purchase = await this.findById(id, tenantId);

    // Don't allow editing paid or cancelled purchases
    if (purchase.status === PurchaseStatus.PAID) {
      throw new BadRequestException('Cannot edit paid purchases');
    }

    if (purchase.status === PurchaseStatus.CANCELLED) {
      throw new BadRequestException('Cannot edit cancelled purchases');
    }

    // Recalculate totals if items changed
    if (data.items) {
      const { subtotal, totalTaxAmount, taxBreakup } = this.calculateTotals(data.items);
      const discountAmount = data.discountAmount ?? purchase.discountAmount;
      const totalAmount = subtotal + totalTaxAmount - discountAmount;

      data.subtotal = subtotal;
      data.totalTaxAmount = totalTaxAmount;

      // Update the data object with calculated values
      const updateData = {
        ...data,
        totalAmount,
        balanceDue: totalAmount - purchase.amountPaid,
        taxBreakup,
        updatedBy,
      };

      await this.purchaseRepository.update(id, updateData);
    } else {
      await this.purchaseRepository.update(id, { ...data, updatedBy });
    }

    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const purchase = await this.findById(id, tenantId);

    // Only allow deleting draft purchases
    if (purchase.status !== PurchaseStatus.DRAFT) {
      throw new BadRequestException('Only draft purchases can be deleted');
    }

    await this.purchaseRepository.remove(purchase);
  }

  async sendToVendor(id: string, tenantId: string): Promise<Purchase> {
    const purchase = await this.findById(id, tenantId);

    if (purchase.status !== PurchaseStatus.DRAFT) {
      throw new BadRequestException('Only draft purchases can be sent');
    }

    await this.purchaseRepository.update(id, {
      status: PurchaseStatus.SENT,
      sentAt: new Date(),
    });

    return this.findById(id, tenantId);
  }

  async recordPayment(
    id: string,
    tenantId: string,
    amount: number,
    paymentDate: Date,
    paymentReference?: string,
    updatedBy?: string,
  ): Promise<Purchase> {
    const purchase = await this.findById(id, tenantId);

    if (purchase.status === PurchaseStatus.CANCELLED) {
      throw new BadRequestException('Cannot record payment for cancelled purchase');
    }

    if (amount > purchase.balanceDue) {
      throw new BadRequestException('Payment amount exceeds balance due');
    }

    const newAmountPaid = purchase.amountPaid + amount;
    const newBalanceDue = purchase.totalAmount - newAmountPaid;

    let paymentStatus: PurchasePaymentStatus;
    let status = purchase.status;

    if (newBalanceDue <= 0) {
      paymentStatus = PurchasePaymentStatus.FULL;
      status = PurchaseStatus.PAID;
    } else if (newAmountPaid > 0) {
      paymentStatus = PurchasePaymentStatus.PARTIAL;
      if (status === PurchaseStatus.DRAFT || status === PurchaseStatus.SENT) {
        status = PurchaseStatus.PARTIALLY_PAID;
      }
    } else {
      paymentStatus = PurchasePaymentStatus.PENDING;
    }

    await this.purchaseRepository.update(id, {
      amountPaid: newAmountPaid,
      balanceDue: newBalanceDue,
      paymentStatus,
      status,
      paidAt: status === PurchaseStatus.PAID ? new Date() : purchase.paidAt,
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async cancel(
    id: string,
    tenantId: string,
    reason: string,
    updatedBy: string,
  ): Promise<Purchase> {
    const purchase = await this.findById(id, tenantId);

    if (purchase.status === PurchaseStatus.PAID) {
      throw new BadRequestException('Cannot cancel paid purchases');
    }

    if (purchase.status === PurchaseStatus.CANCELLED) {
      throw new BadRequestException('Purchase is already cancelled');
    }

    await this.purchaseRepository.update(id, {
      status: PurchaseStatus.CANCELLED,
      cancellationReason: reason,
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async getPurchaseStats(tenantId: string): Promise<{
    totalPurchases: number;
    totalAmount: number;
    paid: number;
    unpaid: number;
    overdue: number;
    byStatus: Record<PurchaseStatus, { count: number; amount: number }>;
  }> {
    const purchases = await this.purchaseRepository.find({ where: { tenantId } });
    const today = new Date();

    const byStatus = {} as Record<PurchaseStatus, { count: number; amount: number }>;

    // Initialize counters
    Object.values(PurchaseStatus).forEach(status => {
      byStatus[status] = { count: 0, amount: 0 };
    });

    let paid = 0;
    let unpaid = 0;
    let overdue = 0;
    let totalAmount = 0;

    purchases.forEach(purchase => {
      const amount = Number(purchase.totalAmount) || 0;
      totalAmount += amount;
      byStatus[purchase.status].count++;
      byStatus[purchase.status].amount += amount;

      if (purchase.status === PurchaseStatus.PAID) {
        paid++;
      } else if (purchase.status !== PurchaseStatus.CANCELLED) {
        unpaid++;
        if (purchase.dueDate && new Date(purchase.dueDate) < today) {
          overdue++;
        }
      }
    });

    return {
      totalPurchases: purchases.length,
      totalAmount,
      paid,
      unpaid,
      overdue,
      byStatus,
    };
  }

  private calculateTotals(items: PurchaseItem[]): {
    subtotal: number;
    totalTaxAmount: number;
    taxBreakup: PurchaseTaxBreakup;
  } {
    let subtotal = 0;
    let cgst = 0;
    let sgst = 0;
    let igst = 0;

    items.forEach(item => {
      subtotal += item.amount;
      cgst += item.taxAmount / 2; // Assuming CGST is half of tax
      sgst += item.taxAmount / 2; // Assuming SGST is half of tax
      igst += 0; // IGST would be calculated based on inter-state
    });

    const totalTaxAmount = cgst + sgst + igst;

    return {
      subtotal,
      totalTaxAmount,
      taxBreakup: { cgst, sgst, igst, totalTax: totalTaxAmount },
    };
  }

  private async generatePurchaseNumber(tenantId: string): Promise<string> {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');

    const latestPurchase = await this.purchaseRepository.findOne({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });

    let sequence = 1;
    if (latestPurchase) {
      const match = latestPurchase.purchaseNumber.match(/-PUR-(\d+)$/);
      if (match) {
        sequence = parseInt(match[1], 10) + 1;
      }
    }

    return `PUR-${year}${month}-${String(sequence).padStart(4, '0')}`;
  }
}
