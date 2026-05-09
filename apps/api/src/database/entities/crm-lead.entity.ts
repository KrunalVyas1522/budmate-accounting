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

export enum LeadStatus {
  NEW = 'NEW',
  CONTACTED = 'CONTACTED',
  QUALIFIED = 'QUALIFIED',
  PROPOSAL = 'PROPOSAL',
  NEGOTIATION = 'NEGOTIATION',
  WON = 'WON',
  LOST = 'LOST',
  ON_HOLD = 'ON_HOLD',
}

export enum LeadSource {
  WEBSITE = 'WEBSITE',
  REFERRAL = 'REFERRAL',
  SOCIAL_MEDIA = 'SOCIAL_MEDIA',
  EMAIL_CAMPAIGN = 'EMAIL_CAMPAIGN',
  COLD_CALL = 'COLD_CALL',
  TRADE_SHOW = 'TRADE_SHOW',
  ADVERTISEMENT = 'ADVERTISEMENT',
  WALK_IN = 'WALK_IN',
  OTHER = 'OTHER',
}

export enum LeadPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  HOT = 'HOT',
}

@Entity('crm_leads')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'source'])
@Index(['tenantId', 'priority'])
@Index(['tenantId', 'assignedTo'])
export class CRMLead {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  company: string;

  @Column({
    type: 'enum',
    enum: LeadSource,
    default: LeadSource.OTHER,
    name: 'source',
  })
  source: LeadSource;

  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.NEW,
  })
  status: LeadStatus;

  @Column({
    type: 'enum',
    enum: LeadPriority,
    default: LeadPriority.MEDIUM,
  })
  priority: LeadPriority;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'estimated_value' })
  estimatedValue: number;

  @Column({ type: 'int', default: 0, name: 'probability' })
  probability: number; // 0-100

  @Column({ type: 'uuid', name: 'assigned_to', nullable: true })
  assignedTo: string;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'assigned_to' })
  assignee: User;

  @Column({ type: 'date', nullable: true, name: 'expected_close_date' })
  expectedCloseDate: Date;

  @Column({ type: 'date', nullable: true, name: 'actual_close_date' })
  actualCloseDate: Date;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'text', nullable: true, name: 'lost_reason' })
  lostReason: string;

  @Column({ type: 'uuid', name: 'converted_to_contact_id', nullable: true })
  convertedToContactId: string;

  @Column({ type: 'uuid', name: 'converted_to_invoice_id', nullable: true })
  convertedToInvoiceId: string;

  @Column({ type: 'timestamp', nullable: true, name: 'converted_at' })
  convertedAt: Date;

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

  @Column({ type: 'timestamp', nullable: true, name: 'last_contacted_at' })
  lastContactedAt: Date;
}
