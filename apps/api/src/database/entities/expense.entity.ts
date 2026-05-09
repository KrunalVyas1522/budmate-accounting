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

export enum ExpenseCategory {
  OFFICE_SUPPLIES = 'OFFICE_SUPPLIES',
  TRAVEL = 'TRAVEL',
  MEALS_ENTERTAINMENT = 'MEALS_ENTERTAINMENT',
  UTILITIES = 'UTILITIES',
  RENT = 'RENT',
  SALARIES = 'SALARIES',
  MARKETING = 'MARKETING',
  PROFESSIONAL_SERVICES = 'PROFESSIONAL_SERVICES',
  MAINTENANCE = 'MAINTENANCE',
  INSURANCE = 'INSURANCE',
  TAXES = 'TAXES',
  EQUIPMENT = 'EQUIPMENT',
  SOFTWARE = 'SOFTWARE',
  MISCELLANEOUS = 'MISCELLANEOUS',
}

export enum ExpenseStatus {
  DRAFT = 'DRAFT',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REIMBURSED = 'REIMBURSED',
  BILLED = 'BILLED',
}

export enum ExpensePaymentMethod {
  CASH = 'CASH',
  BANK_TRANSFER = 'BANK_TRANSFER',
  CREDIT_CARD = 'CREDIT_CARD',
  DEBIT_CARD = 'DEBIT_CARD',
  UPI = 'UPI',
  CHEQUE = 'CHEQUE',
  ONLINE = 'ONLINE',
}

@Entity('expenses')
@Index(['tenantId', 'expenseDate'])
@Index(['tenantId', 'status'])
@Index(['tenantId', 'category'])
@Index(['tenantId', 'employeeId'])
export class Expense {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 50, name: 'expense_number' })
  expenseNumber: string;

  @Column({ type: 'date', name: 'expense_date' })
  expenseDate: Date;

  @Column({
    type: 'enum',
    enum: ExpenseCategory,
    default: ExpenseCategory.MISCELLANEOUS,
  })
  category: ExpenseCategory;

  @Column({ type: 'varchar', length: 255 })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'tax_amount' })
  taxAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'total_amount' })
  totalAmount: number;

  @Column({
    type: 'enum',
    enum: ExpensePaymentMethod,
    default: ExpensePaymentMethod.CASH,
    name: 'payment_method',
  })
  paymentMethod: ExpensePaymentMethod;

  @Column({
    type: 'enum',
    enum: ExpenseStatus,
    default: ExpenseStatus.DRAFT,
  })
  status: ExpenseStatus;

  @Column({ type: 'uuid', name: 'employee_id', nullable: true })
  employeeId: string;

  @Column({ type: 'uuid', name: 'vendor_id', nullable: true })
  vendorId: string;

  @ManyToOne(() => Contact, (contact) => contact.id)
  @JoinColumn({ name: 'vendor_id' })
  vendor: Contact;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'receipt_url' })
  receiptUrl: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'reference_number' })
  referenceNumber: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'boolean', default: false, name: 'is_billable' })
  isBillable: boolean;

  @Column({ type: 'uuid', name: 'billed_to_invoice_id', nullable: true })
  billedToInvoiceId: string;

  @Column({ type: 'uuid', name: 'bill_id', nullable: true })
  billId: string;

  // GST Fields
  @Column({ type: 'varchar', length: 15, nullable: true, name: 'vendor_gstin' })
  vendorGstin: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'cgst_amount' })
  cgstAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'sgst_amount' })
  sgstAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'igst_amount' })
  igstAmount: number;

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

  @Column({ type: 'timestamp', name: 'approved_at', nullable: true })
  approvedAt: Date;

  @Column({ type: 'uuid', name: 'approved_by', nullable: true })
  approvedBy: string;
}
