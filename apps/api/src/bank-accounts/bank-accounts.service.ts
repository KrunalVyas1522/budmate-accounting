import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import {
  BankAccount,
  BankAccountType,
  BankAccountStatus,
} from '../database/entities/bank-account.entity';

export interface CreateBankAccountData {
  tenantId: string;
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  ifsc: string;
  branch?: string;
  accountType?: BankAccountType;
  openingBalance?: number;
  asOfDate: Date;
  upiId?: string;
  description?: string;
  isDefault?: boolean;
  createdBy: string;
}

export interface UpdateBankAccountData extends Partial<CreateBankAccountData> {
  status?: BankAccountStatus;
  balance?: number;
}

export interface FindAllBankAccountsOptions {
  tenantId: string;
  status?: BankAccountStatus;
  accountType?: BankAccountType;
  search?: string;
  skip?: number;
  take?: number;
}

@Injectable()
export class BankAccountsService {
  constructor(
    @InjectRepository(BankAccount)
    private readonly bankAccountRepository: Repository<BankAccount>,
  ) {}

  async create(data: CreateBankAccountData): Promise<BankAccount> {
    // Validate IFSC format (Indian banks)
    if (!this.validateIfsc(data.ifsc)) {
      throw new BadRequestException('Invalid IFSC code format');
    }

    // Check for duplicate account number within tenant
    const existing = await this.bankAccountRepository.findOne({
      where: { tenantId: data.tenantId, accountNumber: data.accountNumber },
    });
    if (existing) {
      throw new BadRequestException(
        `Bank account with number ${data.accountNumber} already exists`,
      );
    }

    // If this is set as default, unset any existing default
    if (data.isDefault) {
      await this.unsetDefaultAccount(data.tenantId);
    }

    const openingBalance = data.openingBalance || 0;

    const bankAccount = this.bankAccountRepository.create({
      ...data,
      status: BankAccountStatus.ACTIVE,
      balance: openingBalance,
      ifsc: data.ifsc.toUpperCase(),
    });

    return this.bankAccountRepository.save(bankAccount);
  }

  async findAll(options: FindAllBankAccountsOptions): Promise<{
    data: BankAccount[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, status, accountType, search, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (status) {
      where.status = status;
    }

    if (accountType) {
      where.accountType = accountType;
    }

    if (search) {
      where.bankName = Like(`%${search}%`);
    }

    const [data, total] = await this.bankAccountRepository.findAndCount({
      where,
      skip,
      take,
      order: { createdAt: 'DESC' },
      relations: ['creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<BankAccount> {
    const account = await this.bankAccountRepository.findOne({
      where: { id, tenantId },
      relations: ['creator'],
    });

    if (!account) {
      throw new NotFoundException(`Bank account with ID ${id} not found`);
    }

    return account;
  }

  async findDefault(tenantId: string): Promise<BankAccount | null> {
    return this.bankAccountRepository.findOne({
      where: { tenantId, isDefault: true, status: BankAccountStatus.ACTIVE },
    });
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateBankAccountData,
  ): Promise<BankAccount> {
    const account = await this.findById(id, tenantId);

    // Validate IFSC if being updated
    if (data.ifsc && !this.validateIfsc(data.ifsc)) {
      throw new BadRequestException('Invalid IFSC code format');
    }

    // Check for duplicate account number if changed
    if (data.accountNumber && data.accountNumber !== account.accountNumber) {
      const existing = await this.bankAccountRepository.findOne({
        where: { tenantId, accountNumber: data.accountNumber },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Bank account with number ${data.accountNumber} already exists`,
        );
      }
    }

    // If setting as default, unset existing default
    if (data.isDefault && !account.isDefault) {
      await this.unsetDefaultAccount(tenantId);
    }

    const updateData = {
      ...data,
      ifsc: data.ifsc?.toUpperCase(),
    };

    await this.bankAccountRepository.update(id, updateData);
    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const account = await this.findById(id, tenantId);

    // Soft delete by marking as closed
    await this.bankAccountRepository.update(id, {
      status: BankAccountStatus.CLOSED,
      closedAt: new Date(),
    });
  }

  async hardDelete(id: string, tenantId: string): Promise<void> {
    const account = await this.findById(id, tenantId);
    await this.bankAccountRepository.remove(account);
  }

  async updateBalance(
    id: string,
    tenantId: string,
    amount: number,
  ): Promise<BankAccount> {
    const account = await this.findById(id, tenantId);
    const newBalance = (account.balance || 0) + amount;
    
    await this.bankAccountRepository.update(id, { balance: newBalance });
    return this.findById(id, tenantId);
  }

  async getBankAccountStats(tenantId: string): Promise<{
    total: number;
    active: number;
    totalBalance: number;
    byType: Record<BankAccountType, { count: number; balance: number }>;
  }> {
    const accounts = await this.bankAccountRepository.find({ where: { tenantId } });

    const byType = {} as Record<BankAccountType, { count: number; balance: number }>;
    
    // Initialize type counters
    Object.values(BankAccountType).forEach(type => {
      byType[type] = { count: 0, balance: 0 };
    });

    let totalBalance = 0;
    let active = 0;

    accounts.forEach(account => {
      const balance = Number(account.balance) || 0;
      byType[account.accountType].count++;
      byType[account.accountType].balance += balance;
      totalBalance += balance;
      
      if (account.status === BankAccountStatus.ACTIVE) {
        active++;
      }
    });

    return {
      total: accounts.length,
      active,
      totalBalance,
      byType,
    };
  }

  private async unsetDefaultAccount(tenantId: string): Promise<void> {
    const defaultAccount = await this.bankAccountRepository.findOne({
      where: { tenantId, isDefault: true },
    });
    
    if (defaultAccount) {
      await this.bankAccountRepository.update(defaultAccount.id, { isDefault: false });
    }
  }

  private validateIfsc(ifsc: string): boolean {
    // IFSC format: 4 characters (bank code) + 0 (fifth character) + 6 characters (branch code)
    const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
    return ifscRegex.test(ifsc.toUpperCase());
  }
}
