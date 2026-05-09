import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Tenant, SubscriptionTier } from '../database/entities/tenant.entity';
import { TenantMembership, UserRole, MembershipStatus } from '../database/entities/tenant-membership.entity';

export interface CreateTenantData {
  tradeName: string;
  gstin: string;
  address: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
  phone: string;
  email: string;
}

export interface CreateMembershipData {
  userId: string;
  tenantId: string;
  role: UserRole;
  invitedBy?: string;
  joinedAt?: Date;
  status: MembershipStatus;
}

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    @InjectRepository(TenantMembership)
    private readonly membershipRepository: Repository<TenantMembership>,
  ) {}

  async create(data: CreateTenantData): Promise<Tenant> {
    const tenant = this.tenantRepository.create({
      tradeName: data.tradeName,
      gstin: data.gstin.toUpperCase(),
      addressLine1: data.address.line1,
      addressLine2: data.address.line2,
      city: data.address.city,
      state: data.address.state,
      pincode: data.address.pincode,
      country: data.address.country || 'India',
      phone: data.phone,
      email: data.email.toLowerCase(),
      subscriptionTier: SubscriptionTier.STARTER,
      isActive: true,
      settings: {
        invoice: {
          defaultPaymentTerms: 'Net 30',
          invoicePrefix: 'INV',
          nextInvoiceNumber: 1,
          termsAndConditions: '',
          template: 'default',
        },
        gst: {
          defaultTaxRate: 18,
          authorizedSignatory: '',
          digitalSignatureConfigured: false,
        },
        notifications: {
          emailEnabled: true,
          whatsappEnabled: true,
          gstReminders: true,
          paymentAlerts: true,
          invoiceAlerts: true,
          dailyDigest: false,
        },
      },
    });

    return this.tenantRepository.save(tenant);
  }

  async findById(id: string): Promise<Tenant | null> {
    return this.tenantRepository.findOne({
      where: { id },
      relations: ['memberships', 'memberships.user'],
    });
  }

  async findByGstin(gstin: string): Promise<Tenant | null> {
    return this.tenantRepository.findOne({
      where: { gstin: gstin.toUpperCase() },
    });
  }

  async createMembership(data: CreateMembershipData): Promise<TenantMembership> {
    const membership = this.membershipRepository.create({
      userId: data.userId,
      tenantId: data.tenantId,
      role: data.role,
      invitedBy: data.invitedBy,
      joinedAt: data.joinedAt || new Date(),
      status: data.status,
    });

    return this.membershipRepository.save(membership);
  }

  async findMembership(userId: string, tenantId: string): Promise<TenantMembership | null> {
    return this.membershipRepository.findOne({
      where: { userId, tenantId },
    });
  }

  async findActiveMembership(userId: string): Promise<TenantMembership | null> {
    return this.membershipRepository.findOne({
      where: { userId, status: MembershipStatus.ACTIVE },
      relations: ['tenant'],
    });
  }

  async findMembershipsByTenant(tenantId: string): Promise<TenantMembership[]> {
    return this.membershipRepository.find({
      where: { tenantId },
      relations: ['user'],
    });
  }

  async updateMembershipStatus(
    membershipId: string,
    status: MembershipStatus,
  ): Promise<void> {
    await this.membershipRepository.update(membershipId, { status });
  }

  async updateTenant(tenantId: string, data: Partial<Tenant>): Promise<Tenant> {
    await this.tenantRepository.update(tenantId, data);
    return this.findById(tenantId);
  }
}
