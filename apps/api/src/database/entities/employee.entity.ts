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

export enum EmployeeStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  ON_LEAVE = 'ON_LEAVE',
  TERMINATED = 'TERMINATED',
}

export enum EmploymentType {
  FULL_TIME = 'FULL_TIME',
  PART_TIME = 'PART_TIME',
  CONTRACT = 'CONTRACT',
  INTERN = 'INTERN',
}

export enum PaymentFrequency {
  MONTHLY = 'MONTHLY',
  BIWEEKLY = 'BIWEEKLY',
  WEEKLY = 'WEEKLY',
}

@Entity('employees')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'employeeCode'])
@Index(['tenantId', 'department'])
export class Employee {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 20, name: 'employee_code', unique: true })
  employeeCode: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  phone: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  pan: string;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'aadhaar_number' })
  aadhaarNumber: string;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'uan_number' })
  uanNumber: string; // Universal Account Number for PF

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'esic_number' })
  esicNumber: string;

  @Column({ type: 'date', name: 'date_of_joining' })
  dateOfJoining: Date;

  @Column({ type: 'date', nullable: true, name: 'date_of_birth' })
  dateOfBirth: Date;

  @Column({
    type: 'enum',
    enum: EmployeeStatus,
    default: EmployeeStatus.ACTIVE,
  })
  status: EmployeeStatus;

  @Column({
    type: 'enum',
    enum: EmploymentType,
    default: EmploymentType.FULL_TIME,
    name: 'employment_type',
  })
  employmentType: EmploymentType;

  @Column({ type: 'varchar', length: 100, nullable: true })
  department: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  designation: string;

  @Column({ type: 'varchar', length: 255, name: 'reporting_manager_id', nullable: true })
  reportingManagerId: string;

  // Address
  @Column({ type: 'varchar', length: 255, nullable: true, name: 'address_line1' })
  addressLine1: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'address_line2' })
  addressLine2: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  state: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  pincode: string;

  // Bank Details
  @Column({ type: 'varchar', length: 100, nullable: true, name: 'bank_name' })
  bankName: string;

  @Column({ type: 'varchar', length: 20, nullable: true, name: 'account_number' })
  accountNumber: string;

  @Column({ type: 'varchar', length: 11, nullable: true })
  ifsc: string;

  // Salary Structure
  @Column({
    type: 'enum',
    enum: PaymentFrequency,
    default: PaymentFrequency.MONTHLY,
    name: 'payment_frequency',
  })
  paymentFrequency: PaymentFrequency;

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

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'gross_salary' })
  grossSalary: number;

  // Deductions
  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'pf_employee_contribution' })
  pfEmployeeContribution: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'pf_employer_contribution' })
  pfEmployerContribution: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'esi_employee_contribution' })
  esiEmployeeContribution: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'esi_employer_contribution' })
  esiEmployerContribution: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'professional_tax' })
  professionalTax: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'tds_amount' })
  tdsAmount: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'other_deductions' })
  otherDeductions: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'net_salary' })
  netSalary: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'cost_to_company' })
  costToCompany: number;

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

  @Column({ type: 'timestamp', name: 'terminated_at', nullable: true })
  terminatedAt: Date;
}
