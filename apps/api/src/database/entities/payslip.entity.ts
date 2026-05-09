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
import { Employee } from './employee.entity';
import { User } from './user.entity';

export enum PayslipStatus {
  DRAFT = 'DRAFT',
  GENERATED = 'GENERATED',
  SENT = 'SENT',
  PAID = 'PAID',
}

@Entity('payslips')
@Index(['tenantId', 'employeeId'])
@Index(['tenantId', 'month', 'year'])
@Index(['tenantId', 'status'])
export class Payslip {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 50, name: 'payslip_number', unique: true })
  payslipNumber: string;

  @Column({ type: 'uuid', name: 'employee_id' })
  employeeId: string;

  @ManyToOne(() => Employee, (employee) => employee.id)
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @Column({ type: 'int' })
  month: number;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'int', name: 'working_days' })
  workingDays: number;

  @Column({ type: 'int', name: 'days_present' })
  daysPresent: number;

  @Column({ type: 'int', name: 'days_absent', default: 0 })
  daysAbsent: number;

  @Column({ type: 'int', name: 'leave_days', default: 0 })
  leaveDays: number;

  @Column({ type: 'int', name: 'overtime_hours', default: 0 })
  overtimeHours: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'overtime_amount' })
  overtimeAmount: number;

  // Earnings
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'basic_salary' })
  basicSalary: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'hra_amount' })
  hraAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'conveyance_allowance' })
  conveyanceAllowance: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'medical_allowance' })
  medicalAllowance: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'special_allowance' })
  specialAllowance: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'other_allowances' })
  otherAllowances: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'bonus_amount' })
  bonusAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_earnings' })
  totalEarnings: number;

  // Deductions
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'pf_employee_contribution' })
  pfEmployeeContribution: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'esi_employee_contribution' })
  esiEmployeeContribution: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'professional_tax' })
  professionalTax: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'tds_deduction' })
  tdsDeduction: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'advance_deduction' })
  advanceDeduction: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'other_deductions' })
  otherDeductions: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'total_deductions' })
  totalDeductions: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'net_salary' })
  netSalary: number;

  @Column({
    type: 'enum',
    enum: PayslipStatus,
    default: PayslipStatus.DRAFT,
  })
  status: PayslipStatus;

  @Column({ type: 'date', nullable: true, name: 'payment_date' })
  paymentDate: Date;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'payment_reference' })
  paymentReference: string;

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

  @Column({ type: 'timestamp', name: 'generated_at', nullable: true })
  generatedAt: Date;

  @Column({ type: 'timestamp', name: 'sent_at', nullable: true })
  sentAt: Date;
}
