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
import { Contact } from './contact.entity';
import { User } from './user.entity';

export enum PurchaseStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

export enum PurchasePaymentStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  FULL = 'FULL',
}

export interface PurchaseItem {
  id: string;
  description: string;
  hsnCode: string;
  quantity: number;
  unit: string;
  rate: number;
  amount: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  discountAmount?: number;
}

export interface VendorSnapshot {
  id: string;
  displayName: string;
  companyName?: string;
  gstin?: string;
  phone?: string;
  email?: string;
  billingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
}

export interface PurchaseTaxBreakup {
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
}

@Entity('purchases')
@Index(['tenantId', 'createdAt'])
@Index(['tenantId', 'status'])
@Index(['tenantId', 'vendorId'])
@Index(['tenantId', 'purchaseNumber'])
@Index(['tenantId', 'purchaseDate'])
export class Purchase {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 50, name: 'purchase_number' })
  purchaseNumber: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'vendor_invoice_number' })
  vendorInvoiceNumber: string;

  @Column({ type: 'date', name: 'purchase_date' })
  purchaseDate: Date;

  @Column({ type: 'date', name: 'due_date' })
  dueDate: Date;

  @Column({ type: 'uuid', name: 'vendor_id' })
  vendorId: string;

  @ManyToOne(() => Contact, (contact) => contact.id)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Contact;

  @Column({ type: 'jsonb', name: 'vendor_snapshot' })
  vendorSnapshot: VendorSnapshot;

  @Column({ type: 'jsonb' })
  items: PurchaseItem[];

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'subtotal' })
  subtotal: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'total_tax_amount' })
  totalTaxAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'total_amount' })
  totalAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'discount_amount' })
  discountAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'amount_paid' })
  amountPaid: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'balance_due' })
  balanceDue: number;

  @Column({ type: 'jsonb', name: 'tax_breakup', nullable: true })
  taxBreakup: PurchaseTaxBreakup;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', name: 'terms_and_conditions', nullable: true })
  termsAndConditions: string;

  @Column({
    type: 'enum',
    enum: PurchaseStatus,
    default: PurchaseStatus.DRAFT,
  })
  status: PurchaseStatus;

  @Column({
    type: 'enum',
    enum: PurchasePaymentStatus,
    default: PurchasePaymentStatus.PENDING,
    name: 'payment_status',
  })
  paymentStatus: PurchasePaymentStatus;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'cancellation_reason' })
  cancellationReason: string;

  // Audit Fields
  @Column({ type: 'uuid', name: 'created_by' })
  createdBy: string;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @Column({ type: 'uuid', name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ type: 'timestamp', name: 'sent_at', nullable: true })
  sentAt: Date;

  @Column({ type: 'timestamp', name: 'paid_at', nullable: true })
  paidAt: Date;
}
