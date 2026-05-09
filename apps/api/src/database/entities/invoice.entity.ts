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

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  SENT = 'SENT',
  VIEWED = 'VIEWED',
  PARTIALLY_PAID = 'PARTIALLY_PAID',
  PAID = 'PAID',
  OVERDUE = 'OVERDUE',
  CANCELLED = 'CANCELLED',
}

export enum PaymentStatus {
  PENDING = 'PENDING',
  PARTIAL = 'PARTIAL',
  FULL = 'FULL',
}

export interface InvoiceItem {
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

export interface CustomerSnapshot {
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
  shippingAddress?: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
  };
}

export interface TaxBreakup {
  cgst: number;
  sgst: number;
  igst: number;
  totalTax: number;
}

@Entity('invoices')
@Index(['tenantId', 'createdAt'])
@Index(['tenantId', 'status'])
@Index(['tenantId', 'customerId'])
@Index(['tenantId', 'invoiceNumber'])
@Index(['tenantId', 'invoiceDate'])
export class Invoice {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 50, name: 'invoice_number' })
  invoiceNumber: string;

  @Column({ type: 'date', name: 'invoice_date' })
  invoiceDate: Date;

  @Column({ type: 'date', name: 'due_date' })
  dueDate: Date;

  @Column({ type: 'uuid', name: 'customer_id' })
  customerId: string;

  @ManyToOne(() => Contact, (contact) => contact.id)
  @JoinColumn({ name: 'customer_id' })
  customer: Contact;

  @Column({ type: 'jsonb', name: 'customer_snapshot' })
  customerSnapshot: CustomerSnapshot;

  @Column({ type: 'jsonb' })
  items: InvoiceItem[];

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
  taxBreakup: TaxBreakup;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', name: 'terms_and_conditions', nullable: true })
  termsAndConditions: string;

  @Column({
    type: 'enum',
    enum: InvoiceStatus,
    default: InvoiceStatus.DRAFT,
  })
  status: InvoiceStatus;

  @Column({
    type: 'enum',
    enum: PaymentStatus,
    default: PaymentStatus.PENDING,
    name: 'payment_status',
  })
  paymentStatus: PaymentStatus;

  @Column({ type: 'varchar', length: 100, nullable: true, name: 'cancellation_reason' })
  cancellationReason: string;

  // E-Invoice Fields (Phase 2)
  @Column({ type: 'varchar', length: 64, nullable: true, name: 'irn' })
  irn: string; // Invoice Reference Number

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'qr_code_url' })
  qrCodeUrl: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'acknowledgement_number' })
  acknowledgementNumber: string;

  @Column({ type: 'timestamp', nullable: true, name: 'acknowledgement_date' })
  acknowledgementDate: Date;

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

  @Column({ type: 'timestamp', name: 'viewed_at', nullable: true })
  viewedAt: Date;

  @Column({ type: 'timestamp', name: 'paid_at', nullable: true })
  paidAt: Date;
}
