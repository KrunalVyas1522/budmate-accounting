import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import {
  Contact,
  ContactType,
  ContactStatus,
} from '../database/entities/contact.entity';

export interface CreateContactData {
  tenantId: string;
  type: ContactType;
  displayName: string;
  companyName?: string;
  gstin?: string;
  pan?: string;
  phone?: string;
  email?: string;
  billingLine1?: string;
  billingLine2?: string;
  billingCity?: string;
  billingState?: string;
  billingPincode?: string;
  billingCountry?: string;
  shippingLine1?: string;
  shippingLine2?: string;
  shippingCity?: string;
  shippingState?: string;
  shippingPincode?: string;
  shippingCountry?: string;
  paymentTermsDays?: number;
  notes?: string;
  openingBalance?: number;
}

export interface UpdateContactData extends Partial<CreateContactData> {
  status?: ContactStatus;
}

export interface FindAllOptions {
  tenantId: string;
  type?: ContactType;
  status?: ContactStatus;
  search?: string;
  skip?: number;
  take?: number;
}

@Injectable()
export class ContactsService {
  constructor(
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
  ) {}

  async create(data: CreateContactData): Promise<Contact> {
    // Validate GSTIN format if provided
    if (data.gstin && !this.validateGstin(data.gstin)) {
      throw new BadRequestException('Invalid GSTIN format');
    }

    // Validate PAN format if provided
    if (data.pan && !this.validatePan(data.pan)) {
      throw new BadRequestException('Invalid PAN format');
    }

    // Check for duplicate GSTIN within tenant
    if (data.gstin) {
      const existing = await this.contactRepository.findOne({
        where: { tenantId: data.tenantId, gstin: data.gstin.toUpperCase() },
      });
      if (existing) {
        throw new BadRequestException(
          `Contact with GSTIN ${data.gstin} already exists`,
        );
      }
    }

    const contact = this.contactRepository.create({
      ...data,
      gstin: data.gstin?.toUpperCase(),
      pan: data.pan?.toUpperCase(),
      currentBalance: data.openingBalance || 0,
      status: ContactStatus.ACTIVE,
    });

    return this.contactRepository.save(contact);
  }

  async findAll(options: FindAllOptions): Promise<{
    data: Contact[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, type, status, search, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (search) {
      where.displayName = Like(`%${search}%`);
    }

    const [data, total] = await this.contactRepository.findAndCount({
      where,
      skip,
      take,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Contact> {
    const contact = await this.contactRepository.findOne({
      where: { id, tenantId },
    });

    if (!contact) {
      throw new NotFoundException(`Contact with ID ${id} not found`);
    }

    return contact;
  }

  async findByGstin(gstin: string, tenantId: string): Promise<Contact | null> {
    return this.contactRepository.findOne({
      where: { gstin: gstin.toUpperCase(), tenantId },
    });
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateContactData,
  ): Promise<Contact> {
    const contact = await this.findById(id, tenantId);

    // Validate GSTIN if being updated
    if (data.gstin && !this.validateGstin(data.gstin)) {
      throw new BadRequestException('Invalid GSTIN format');
    }

    // Validate PAN if being updated
    if (data.pan && !this.validatePan(data.pan)) {
      throw new BadRequestException('Invalid PAN format');
    }

    // Check for duplicate GSTIN if changed
    if (data.gstin && data.gstin !== contact.gstin) {
      const existing = await this.contactRepository.findOne({
        where: { tenantId, gstin: data.gstin.toUpperCase() },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Contact with GSTIN ${data.gstin} already exists`,
        );
      }
    }

    const updateData = {
      ...data,
      gstin: data.gstin?.toUpperCase(),
      pan: data.pan?.toUpperCase(),
    };

    await this.contactRepository.update(id, updateData);
    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const contact = await this.findById(id, tenantId);

    // Soft delete by marking as inactive
    await this.contactRepository.update(id, {
      status: ContactStatus.INACTIVE,
    });
  }

  async hardDelete(id: string, tenantId: string): Promise<void> {
    const contact = await this.findById(id, tenantId);
    await this.contactRepository.remove(contact);
  }

  async updateBalance(
    id: string,
    tenantId: string,
    amount: number,
  ): Promise<void> {
    const contact = await this.findById(id, tenantId);
    const newBalance = (contact.currentBalance || 0) + amount;
    await this.contactRepository.update(id, { currentBalance: newBalance });
  }

  private validateGstin(gstin: string): boolean {
    const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return gstinRegex.test(gstin.toUpperCase());
  }

  private validatePan(pan: string): boolean {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan.toUpperCase());
  }
}
