import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import {
  Employee,
  EmployeeStatus,
  EmploymentType,
  PaymentFrequency,
} from '../database/entities/employee.entity';

export interface CreateEmployeeData {
  tenantId: string;
  employeeCode: string;
  name: string;
  email?: string;
  phone?: string;
  pan?: string;
  aadhaarNumber?: string;
  uanNumber?: string;
  esicNumber?: string;
  dateOfJoining: Date;
  dateOfBirth?: Date;
  status?: EmployeeStatus;
  employmentType?: EmploymentType;
  department?: string;
  designation?: string;
  reportingManagerId?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  pincode?: string;
  bankName?: string;
  accountNumber?: string;
  ifsc?: string;
  paymentFrequency?: PaymentFrequency;
  basicSalary?: number;
  hraAmount?: number;
  conveyanceAllowance?: number;
  medicalAllowance?: number;
  specialAllowance?: number;
  otherAllowances?: number;
  pfEmployeeContribution?: number;
  pfEmployerContribution?: number;
  esiEmployeeContribution?: number;
  esiEmployerContribution?: number;
  professionalTax?: number;
  tdsAmount?: number;
  otherDeductions?: number;
  notes?: string;
  createdBy: string;
}

export interface UpdateEmployeeData extends Partial<CreateEmployeeData> {
  status?: EmployeeStatus;
  grossSalary?: number;
  netSalary?: number;
  costToCompany?: number;
}

export interface FindAllEmployeesOptions {
  tenantId: string;
  status?: EmployeeStatus;
  department?: string;
  employmentType?: EmploymentType;
  search?: string;
  skip?: number;
  take?: number;
}

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}

  async create(data: CreateEmployeeData): Promise<Employee> {
    // Check for duplicate employee code
    const existing = await this.employeeRepository.findOne({
      where: { tenantId: data.tenantId, employeeCode: data.employeeCode },
    });
    if (existing) {
      throw new BadRequestException(
        `Employee with code ${data.employeeCode} already exists`,
      );
    }

    // Check for duplicate email if provided
    if (data.email) {
      const existingEmail = await this.employeeRepository.findOne({
        where: { tenantId: data.tenantId, email: data.email },
      });
      if (existingEmail) {
        throw new BadRequestException(
          `Employee with email ${data.email} already exists`,
        );
      }
    }

    // Validate PAN format if provided
    if (data.pan && !this.validatePan(data.pan)) {
      throw new BadRequestException('Invalid PAN format');
    }

    // Calculate gross salary
    const grossSalary = this.calculateGrossSalary(data);

    // Calculate net salary
    const netSalary = this.calculateNetSalary(grossSalary, data);

    // Calculate CTC
    const costToCompany = grossSalary + (data.pfEmployerContribution || 0) + (data.esiEmployerContribution || 0);

    const employee = this.employeeRepository.create({
      ...data,
      status: data.status || EmployeeStatus.ACTIVE,
      employmentType: data.employmentType || EmploymentType.FULL_TIME,
      paymentFrequency: data.paymentFrequency || PaymentFrequency.MONTHLY,
      pan: data.pan?.toUpperCase(),
      grossSalary,
      netSalary,
      costToCompany,
    });

    return this.employeeRepository.save(employee);
  }

  async findAll(options: FindAllEmployeesOptions): Promise<{
    data: Employee[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, status, department, employmentType, search, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (status) {
      where.status = status;
    }

    if (department) {
      where.department = department;
    }

    if (employmentType) {
      where.employmentType = employmentType;
    }

    if (search) {
      where.name = Like(`%${search}%`);
    }

    const [data, total] = await this.employeeRepository.findAndCount({
      where,
      skip,
      take,
      order: { createdAt: 'DESC' },
      relations: ['creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Employee> {
    const employee = await this.employeeRepository.findOne({
      where: { id, tenantId },
      relations: ['creator'],
    });

    if (!employee) {
      throw new NotFoundException(`Employee with ID ${id} not found`);
    }

    return employee;
  }

  async findByEmployeeCode(employeeCode: string, tenantId: string): Promise<Employee | null> {
    return this.employeeRepository.findOne({
      where: { employeeCode, tenantId },
      relations: ['creator'],
    });
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateEmployeeData,
  ): Promise<Employee> {
    const employee = await this.findById(id, tenantId);

    // Validate PAN if being updated
    if (data.pan && !this.validatePan(data.pan)) {
      throw new BadRequestException('Invalid PAN format');
    }

    // Check for duplicate employee code if changed
    if (data.employeeCode && data.employeeCode !== employee.employeeCode) {
      const existing = await this.employeeRepository.findOne({
        where: { tenantId, employeeCode: data.employeeCode },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Employee with code ${data.employeeCode} already exists`,
        );
      }
    }

    // Check for duplicate email if changed
    if (data.email && data.email !== employee.email) {
      const existing = await this.employeeRepository.findOne({
        where: { tenantId, email: data.email },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Employee with email ${data.email} already exists`,
        );
      }
    }

    // Recalculate salaries if any salary component changed
    const salaryFields = ['basicSalary', 'hraAmount', 'conveyanceAllowance', 'medicalAllowance', 
                        'specialAllowance', 'otherAllowances', 'pfEmployeeContribution', 
                        'pfEmployerContribution', 'esiEmployeeContribution', 'esiEmployerContribution',
                        'professionalTax', 'tdsAmount', 'otherDeductions'];
    
    const shouldRecalculate = salaryFields.some(field => data[field] !== undefined);
    
    if (shouldRecalculate) {
      const updatedData = { ...employee, ...data };
      data.grossSalary = this.calculateGrossSalary(updatedData);
      data.netSalary = this.calculateNetSalary(data.grossSalary, updatedData);
      data.costToCompany = data.grossSalary + (updatedData.pfEmployerContribution || 0) + (updatedData.esiEmployerContribution || 0);
    }

    const updateData = {
      ...data,
      pan: data.pan?.toUpperCase(),
    };

    await this.employeeRepository.update(id, updateData);
    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const employee = await this.findById(id, tenantId);
    await this.employeeRepository.remove(employee);
  }

  async terminate(
    id: string,
    tenantId: string,
    terminatedAt: Date,
  ): Promise<Employee> {
    const employee = await this.findById(id, tenantId);

    if (employee.status === EmployeeStatus.TERMINATED) {
      throw new BadRequestException('Employee is already terminated');
    }

    await this.employeeRepository.update(id, {
      status: EmployeeStatus.TERMINATED,
      terminatedAt,
    });

    return this.findById(id, tenantId);
  }

  async getEmployeeStats(tenantId: string): Promise<{
    total: number;
    active: number;
    onLeave: number;
    terminated: number;
    byDepartment: Record<string, number>;
    totalMonthlyPayroll: number;
  }> {
    const employees = await this.employeeRepository.find({ where: { tenantId } });

    const byDepartment: Record<string, number> = {};
    let active = 0;
    let onLeave = 0;
    let terminated = 0;
    let totalMonthlyPayroll = 0;

    employees.forEach(emp => {
      // Count by department
      const dept = emp.department || 'Unassigned';
      byDepartment[dept] = (byDepartment[dept] || 0) + 1;

      // Count by status
      if (emp.status === EmployeeStatus.ACTIVE) {
        active++;
        totalMonthlyPayroll += Number(emp.netSalary) || 0;
      } else if (emp.status === EmployeeStatus.ON_LEAVE) {
        onLeave++;
      } else if (emp.status === EmployeeStatus.TERMINATED) {
        terminated++;
      }
    });

    return {
      total: employees.length,
      active,
      onLeave,
      terminated,
      byDepartment,
      totalMonthlyPayroll,
    };
  }

  async getDepartments(tenantId: string): Promise<string[]> {
    const employees = await this.employeeRepository.find({
      where: { tenantId },
      select: ['department'],
    });

    const departments = new Set(employees.map(e => e.department || 'Unassigned'));
    return Array.from(departments);
  }

  private calculateGrossSalary(data: any): number {
    return (
      (data.basicSalary || 0) +
      (data.hraAmount || 0) +
      (data.conveyanceAllowance || 0) +
      (data.medicalAllowance || 0) +
      (data.specialAllowance || 0) +
      (data.otherAllowances || 0)
    );
  }

  private calculateNetSalary(grossSalary: number, data: any): number {
    const totalDeductions =
      (data.pfEmployeeContribution || 0) +
      (data.esiEmployeeContribution || 0) +
      (data.professionalTax || 0) +
      (data.tdsAmount || 0) +
      (data.otherDeductions || 0);

    return grossSalary - totalDeductions;
  }

  private validatePan(pan: string): boolean {
    const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
    return panRegex.test(pan.toUpperCase());
  }
}
