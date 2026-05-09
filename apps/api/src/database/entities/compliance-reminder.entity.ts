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

export enum ComplianceType {
  GST_RETURN = 'GST_RETURN',
  TDS_RETURN = 'TDS_RETURN',
  INCOME_TAX_RETURN = 'INCOME_TAX_RETURN',
  PF_RETURN = 'PF_RETURN',
  ESI_RETURN = 'ESI_RETURN',
  PT_RETURN = 'PT_RETURN',
  ROC_FILING = 'ROC_FILING',
  LICENSE_RENEWAL = 'LICENSE_RENEWAL',
  OTHER = 'OTHER',
}

export enum ReminderPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export enum ReminderStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  OVERDUE = 'OVERDUE',
}

@Entity('compliance_reminders')
@Index(['tenantId', 'dueDate'])
@Index(['tenantId', 'status'])
@Index(['tenantId', 'priority'])
@Index(['tenantId', 'type'])
export class ComplianceReminder {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({
    type: 'enum',
    enum: ComplianceType,
    default: ComplianceType.OTHER,
    name: 'compliance_type',
  })
  type: ComplianceType;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'date', name: 'due_date' })
  dueDate: Date;

  @Column({
    type: 'enum',
    enum: ReminderPriority,
    default: ReminderPriority.MEDIUM,
  })
  priority: ReminderPriority;

  @Column({
    type: 'enum',
    enum: ReminderStatus,
    default: ReminderStatus.PENDING,
  })
  status: ReminderStatus;

  @Column({ type: 'int', default: 0, name: 'days_before_reminder' })
  daysBeforeReminder: number;

  @Column({ type: 'boolean', default: true, name: 'email_notification' })
  emailNotification: boolean;

  @Column({ type: 'boolean', default: false, name: 'sms_notification' })
  smsNotification: boolean;

  @Column({ type: 'uuid', name: 'assigned_to', nullable: true })
  assignedTo: string;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'assigned_to' })
  assignee: User;

  @Column({ type: 'uuid', name: 'related_entity_id', nullable: true })
  relatedEntityId: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'related_entity_type' })
  relatedEntityType: string;

  @Column({ type: 'timestamp', nullable: true, name: 'completed_at' })
  completedAt: Date;

  @Column({ type: 'uuid', name: 'completed_by', nullable: true })
  completedBy: string;

  @Column({ type: 'text', nullable: true, name: 'completion_notes' })
  completionNotes: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'document_url' })
  documentUrl: string;

  // Recurring settings
  @Column({ type: 'boolean', default: false, name: 'is_recurring' })
  isRecurring: boolean;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'recurrence_pattern' })
  recurrencePattern: string; // MONTHLY, QUARTERLY, YEARLY

  @Column({ type: 'int', nullable: true, name: 'parent_reminder_id' })
  parentReminderId: number;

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
}
