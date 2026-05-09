import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';
import { Expense, ExpenseStatus } from '../database/entities/expense.entity';

export interface CreateExpenseData {
  tenantId: string;
  expenseDate: Date;
  category: string;
  description: string;
  amount: number;
  taxAmount?: number;
  paymentMethod: string;
  vendorId?: string;
  employeeId?: string;
  referenceNumber?: string;
  notes?: string;
  isBillable?: boolean;
  receiptUrl?: string;
  createdBy: string;
}

export interface UpdateExpenseData {
  expenseDate?: Date;
  category?: string;
  description?: string;
  amount?: number;
  taxAmount?: number;
  paymentMethod?: string;
  vendorId?: string;
  notes?: string;
  isBillable?: boolean;
  receiptUrl?: string;
  status?: ExpenseStatus;
}

export interface FindAllOptions {
  tenantId: string;
  status?: ExpenseStatus | ExpenseStatus[];
  category?: string;
  employeeId?: string;
  vendorId?: string;
  dateFrom?: Date;
  dateTo?: Date;
  minAmount?: number;
  maxAmount?: number;
  search?: string;
  skip?: number;
  take?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,
  ) {}

  async create(data: CreateExpenseData): Promise<Expense> {
    const totalAmount = data.amount + (data.taxAmount || 0);
    
    const expenseNumber = await this.generateExpenseNumber(data.tenantId);

    const expense = this.expenseRepository.create({
      tenantId: data.tenantId,
      expenseNumber,
      expenseDate: data.expenseDate,
      category: data.category,
      description: data.description,
      amount: data.amount,
      taxAmount: data.taxAmount || 0,
      totalAmount,
      paymentMethod: data.paymentMethod,
      vendorId: data.vendorId,
      employeeId: data.employeeId,
      referenceNumber: data.referenceNumber,
      notes: data.notes,
      isBillable: data.isBillable || false,
      receiptUrl: data.receiptUrl,
      status: ExpenseStatus.DRAFT,
      createdBy: data.createdBy,
    });

    return this.expenseRepository.save(expense);
  }

  async findAll(options: FindAllOptions): Promise<{
    data: Expense[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      tenantId,
      status,
      category,
      employeeId,
      vendorId,
      dateFrom,
      dateTo,
      minAmount,
      maxAmount,
      search,
      skip = 0,
      take = 20,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
    } = options;

    const where: any = { tenantId };

    if (status) {
      if (Array.isArray(status)) {
        where.status = status;
      } else {
        where.status = status;
      }
    }

    if (category) {
      where.category = category;
    }

    if (employeeId) {
      where.employeeId = employeeId;
    }

    if (vendorId) {
      where.vendorId = vendorId;
    }

    if (dateFrom && dateTo) {
      where.expenseDate = Between(dateFrom, dateTo);
    }

    if (minAmount !== undefined && maxAmount !== undefined) {
      where.totalAmount = Between(minAmount, maxAmount);
    } else if (minAmount !== undefined) {
      where.totalAmount = Between(minAmount, 999999999);
    } else if (maxAmount !== undefined) {
      where.totalAmount = Between(0, maxAmount);
    }

    if (search) {
      where.description = Like(`%${search}%`);
    }

    const [data, total] = await this.expenseRepository.findAndCount({
      where,
      skip,
      take,
      order: { [sortBy]: sortOrder },
      relations: ['vendor', 'creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Expense> {
    const expense = await this.expenseRepository.findOne({
      where: { id, tenantId },
      relations: ['vendor', 'creator'],
    });

    if (!expense) {
      throw new NotFoundException(`Expense with ID ${id} not found`);
    }

    return expense;
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateExpenseData,
    updatedBy: string,
  ): Promise<Expense> {
    const expense = await this.findById(id, tenantId);

    // Recalculate total if amount or tax changed
    let totalAmount = expense.totalAmount;
    if (data.amount !== undefined || data.taxAmount !== undefined) {
      const newAmount = data.amount ?? expense.amount;
      const newTax = data.taxAmount ?? expense.taxAmount;
      totalAmount = newAmount + newTax;
    }

    await this.expenseRepository.update(id, {
      ...data,
      totalAmount,
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const expense = await this.findById(id, tenantId);
    await this.expenseRepository.remove(expense);
  }

  async approve(
    id: string,
    tenantId: string,
    approvedBy: string,
  ): Promise<Expense> {
    const expense = await this.findById(id, tenantId);

    if (expense.status !== ExpenseStatus.DRAFT && expense.status !== ExpenseStatus.PENDING) {
      throw new BadRequestException('Only draft or pending expenses can be approved');
    }

    await this.expenseRepository.update(id, {
      status: ExpenseStatus.APPROVED,
      approvedAt: new Date(),
      approvedBy,
    });

    return this.findById(id, tenantId);
  }

  async markAsReimbursed(
    id: string,
    tenantId: string,
  ): Promise<Expense> {
    const expense = await this.findById(id, tenantId);

    if (expense.status !== ExpenseStatus.APPROVED) {
      throw new BadRequestException('Only approved expenses can be marked as reimbursed');
    }

    await this.expenseRepository.update(id, {
      status: ExpenseStatus.REIMBURSED,
    });

    return this.findById(id, tenantId);
  }

  private async generateExpenseNumber(tenantId: string): Promise<string> {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');

    const latestExpense = await this.expenseRepository.findOne({
      where: { tenantId },
      order: { createdAt: 'DESC' },
    });

    let sequence = 1;
    if (latestExpense) {
      const match = latestExpense.expenseNumber.match(/-EXP-(\d+)$/);
      if (match) {
        sequence = parseInt(match[1], 10) + 1;
      }
    }

    return `EXP-${year}${month}-${String(sequence).padStart(4, '0')}`;
  }
}
