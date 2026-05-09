import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Tenant } from './tenant.entity';

export enum ContactType {
  CUSTOMER = 'CUSTOMER',
  VENDOR = 'VENDOR',
  BOTH = 'BOTH',
}

export enum ContactStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
}

@Entity('contacts')
@Index(['tenantId', 'type'])
@Index(['tenantId', 'status'])
@Index(['tenantId', 'gstin'])
@Index(['tenantId', 'createdAt'])
export class Contact {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({
    type: 'enum',
    enum: ContactType,
    default: ContactType.CUSTOMER,
  })
  type: ContactType;

  @Column({
    type: 'enum',
    enum: ContactStatus,
    default: ContactStatus.ACTIVE,
  })
  status: ContactStatus;

  @Column({ type: 'varchar', length: 255 })
  displayName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  companyName: string;

  @Column({ type: 'varchar', length: 15, nullable: true })
  gstin: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  pan: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  // Billing Address
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'billing_line1' })
  billingLine1: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'billing_line2' })
  billingLine2: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'billing_city' })
  billingCity: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'billing_state' })
  billingState: string;

  @Column({ type: 'varchar', length: 10, nullable: true, name: 'billing_pincode' })
  billingPincode: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'billing_country' })
  billingCountry: string;

  // Shipping Address (if different from billing)
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'shipping_line1' })
  shippingLine1: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'shipping_line2' })
  shippingLine2: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'shipping_city' })
  shippingCity: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'shipping_state' })
  shippingState: string;

  @Column({ type: 'varchar', length: 10, nullable: true, name: 'shipping_pincode' })
  shippingPincode: string;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'shipping_country' })
  shippingCountry: string;

  // Payment Terms
  @Column({ type: 'int', nullable: true, default: 30, name: 'payment_terms_days' })
  paymentTermsDays: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  // Opening Balance (for accounting)
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'opening_balance' })
  openingBalance: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'current_balance' })
  currentBalance: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
