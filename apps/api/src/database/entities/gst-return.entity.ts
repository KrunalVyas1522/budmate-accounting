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
import { User } from './user.entity';

export enum GSTRType {
  GSTR1 = 'GSTR1',
  GSTR3B = 'GSTR3B',
  GSTR4 = 'GSTR4',
  GSTR9 = 'GSTR9',
  GSTR9C = 'GSTR9C',
  CMP08 = 'CMP08',
  IFF = 'IFF',
  QRMP = 'QRMP',
}

export enum FilingStatus {
  NOT_FILED = 'NOT_FILED',
  PENDING = 'PENDING',
  FILE_UPLOADED = 'FILE_UPLOADED',
  FILED = 'FILED',
  ERROR = 'ERROR',
}

@Entity('gst_returns')
@Index(['tenantId', 'year', 'month'])
@Index(['tenantId', 'gstrType'])
@Index(['tenantId', 'status'])
@Index(['tenantId', 'filingDate'])
export class GSTReturn {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({
    type: 'enum',
    enum: GSTRType,
    name: 'gstr_type',
  })
  gstrType: GSTRType;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'int' })
  month: number;

  @Column({ type: 'varchar', length: 20, name: 'period_label' })
  periodLabel: string;

  @Column({
    type: 'enum',
    enum: FilingStatus,
    default: FilingStatus.NOT_FILED,
  })
  status: FilingStatus;

  @Column({ type: 'date', nullable: true, name: 'due_date' })
  dueDate: Date;

  @Column({ type: 'date', nullable: true, name: 'filing_date' })
  filingDate: Date;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'acknowledgement_number' })
  acknowledgementNumber: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  irn: string;

  // Tax Summary
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'taxable_value' })
  taxableValue: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_igst' })
  totalIgst: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_cgst' })
  totalCgst: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_sgst' })
  totalSgst: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_cess' })
  totalCess: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_tax_amount' })
  totalTaxAmount: number;

  // ITC Summary
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'itc_igst' })
  itcIgst: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'itc_cgst' })
  itcCgst: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'itc_sgst' })
  itcSgst: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'itc_cess' })
  itcCess: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_itc' })
  totalItc: number;

  // Liability
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'tax_payable' })
  taxPayable: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'tax_paid' })
  taxPaid: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'late_fees' })
  lateFees: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'interest' })
  interest: number;

  @Column({ type: 'jsonb', nullable: true, name: 'filing_data' })
  filingData: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  notes: string;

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

  @Column({ type: 'timestamp', nullable: true, name: 'filed_at' })
  filedAt: Date;

  @Column({ type: 'uuid', name: 'filed_by', nullable: true })
  filedBy: string;
}
