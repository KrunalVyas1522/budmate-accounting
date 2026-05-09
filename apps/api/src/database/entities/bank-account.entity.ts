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

export enum BankAccountType {
  SAVINGS = 'SAVINGS',
  CURRENT = 'CURRENT',
  CASH = 'CASH',
  OVERDRAFT = 'OVERDRAFT',
  FD = 'FD',
}

export enum BankAccountStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  CLOSED = 'CLOSED',
}

@Entity('bank_accounts')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'accountNumber'])
export class BankAccount {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 100 })
  bankName: string;

  @Column({ type: 'varchar', length: 100, name: 'account_holder_name' })
  accountHolderName: string;

  @Column({ type: 'varchar', length: 20, name: 'account_number' })
  accountNumber: string;

  @Column({ type: 'varchar', length: 11 })
  ifsc: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  branch: string;

  @Column({
    type: 'enum',
    enum: BankAccountType,
    default: BankAccountType.CURRENT,
    name: 'account_type',
  })
  accountType: BankAccountType;

  @Column({
    type: 'enum',
    enum: BankAccountStatus,
    default: BankAccountStatus.ACTIVE,
  })
  status: BankAccountStatus;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'opening_balance' })
  openingBalance: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  balance: number;

  @Column({ type: 'date', name: 'as_of_date' })
  asOfDate: Date;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'upi_id' })
  upiId: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'boolean', default: true, name: 'is_default' })
  isDefault: boolean;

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

  @Column({ type: 'timestamp', nullable: true, name: 'closed_at' })
  closedAt: Date;
}
