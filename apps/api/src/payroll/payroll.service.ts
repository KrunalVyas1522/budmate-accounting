import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  Payslip,
  PayslipStatus,
} from '../database/entities/payslip.entity';
import {
  Employee,
  EmployeeStatus,
} from '../database/entities/employee.entity';

export interface GeneratePayslipData {
  tenantId: string;
  employeeId: string;
  month: number;
  year: number;
  payslipNumber: string;
  workingDays?: number;
  daysPresent?: number;
  daysAbsent?: number;
  leaveDays?: number;
  overtimeHours?: number;
  overtimeAmount?: number;
  bonusAmount?: number;
  advanceDeduction?: number;
  otherDeductions?: number;
  otherAllowances?: number;
  notes?: string;
  createdBy: string;
}

export interface UpdatePayslipData extends Partial<GeneratePayslipData> {
  status?: PayslipStatus;
  paymentDate?: Date;
  paymentReference?: string;
}

export interface FindAllPayslipsOptions {
  tenantId: string;
  employeeId?: string;
  month?: number;
  year?: number;
  status?: PayslipStatus;
  skip?: number;
  take?: number;
}

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(Payslip)
    private readonly payslipRepository: Repository<Payslip>,
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}

  async generatePayslip(data: GeneratePayslipData): Promise<Payslip> {
    // Check if employee exists
    const employee = await this.employeeRepository.findOne({
      where: { id: data.employeeId, tenantId: data.tenantId },
    });

    if (!employee) {
      throw new NotFoundException(
        `Employee with ID ${data.employeeId} not found`,
      );
    }

    // Check if employee is active
    if (employee.status !== EmployeeStatus.ACTIVE) {
      throw new BadRequestException(
        `Cannot generate payslip for inactive/terminated employee`,
      );
    }

    // Check for duplicate payslip
    const existing = await this.payslipRepository.findOne({
      where: {
        tenantId: data.tenantId,
        employeeId: data.employeeId,
        month: data.month,
        year: data.year,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `Payslip already exists for employee ${employee.name} for ${data.month}/${data.year}`,
      );
    }

    // Calculate working days for the month if not provided
    const workingDays = data.workingDays || this.getWorkingDays(data.year, data.month);
    const daysPresent = data.daysPresent ?? workingDays;
    const daysAbsent = data.daysAbsent ?? workingDays - daysPresent;

    // Calculate daily rate based on gross salary
    const dailyRate = Number(employee.grossSalary) / workingDays;

    // Calculate earnings proportionally
    const proRataFactor = daysPresent / workingDays;

    const basicSalary = Number(employee.basicSalary) * proRataFactor;
    const hraAmount = Number(employee.hraAmount) * proRataFactor;
    const conveyanceAllowance = Number(employee.conveyanceAllowance) * proRataFactor;
    const medicalAllowance = Number(employee.medicalAllowance) * proRataFactor;
    const specialAllowance = Number(employee.specialAllowance) * proRataFactor;
    const otherAllowances = (data.otherAllowances || 0) + (Number(employee.otherAllowances) * proRataFactor);
    const bonusAmount = data.bonusAmount || 0;
    const overtimeAmount = data.overtimeAmount || 0;

    const totalEarnings =
      basicSalary +
      hraAmount +
      conveyanceAllowance +
      medicalAllowance +
      specialAllowance +
      otherAllowances +
      bonusAmount +
      overtimeAmount;

    // Calculate deductions (typically not pro-rata except for some components)
    const pfEmployeeContribution = Math.min(
      Number(employee.pfEmployeeContribution),
      basicSalary * 0.12, // 12% of basic, capped at actual salary
    );
    const esiEmployeeContribution = Math.min(
      Number(employee.esiEmployeeContribution),
      totalEarnings * 0.0075, // ESI is on gross
    );
    const professionalTax = Number(employee.professionalTax); // Fixed amount
    const tdsDeduction = Number(employee.tdsAmount); // Fixed TDS
    const advanceDeduction = data.advanceDeduction || 0;
    const otherDeductions = (data.otherDeductions || 0);

    const totalDeductions =
      pfEmployeeContribution +
      esiEmployeeContribution +
      professionalTax +
      tdsDeduction +
      advanceDeduction +
      otherDeductions;

    const netSalary = totalEarnings - totalDeductions;

    const payslip = this.payslipRepository.create({
      tenantId: data.tenantId,
      employeeId: data.employeeId,
      payslipNumber: data.payslipNumber,
      month: data.month,
      year: data.year,
      workingDays,
      daysPresent,
      daysAbsent,
      leaveDays: data.leaveDays || daysAbsent,
      overtimeHours: data.overtimeHours || 0,
      overtimeAmount,
      basicSalary,
      hraAmount,
      conveyanceAllowance,
      medicalAllowance,
      specialAllowance,
      otherAllowances,
      bonusAmount,
      totalEarnings,
      pfEmployeeContribution,
      esiEmployeeContribution,
      professionalTax,
      tdsDeduction,
      advanceDeduction,
      otherDeductions,
      totalDeductions,
      netSalary,
      status: PayslipStatus.DRAFT,
      notes: data.notes,
      createdBy: data.createdBy,
      updatedBy: data.createdBy,
    });

    return this.payslipRepository.save(payslip);
  }

  async findAll(options: FindAllPayslipsOptions): Promise<{
    data: Payslip[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, employeeId, month, year, status, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (employeeId) {
      where.employeeId = employeeId;
    }

    if (month) {
      where.month = month;
    }

    if (year) {
      where.year = year;
    }

    if (status) {
      where.status = status;
    }

    const [data, total] = await this.payslipRepository.findAndCount({
      where,
      skip,
      take,
      order: { year: 'DESC', month: 'DESC', createdAt: 'DESC' },
      relations: ['employee', 'creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Payslip> {
    const payslip = await this.payslipRepository.findOne({
      where: { id, tenantId },
      relations: ['employee', 'creator'],
    });

    if (!payslip) {
      throw new NotFoundException(`Payslip with ID ${id} not found`);
    }

    return payslip;
  }

  async findByEmployeeAndPeriod(
    employeeId: string,
    month: number,
    year: number,
    tenantId: string,
  ): Promise<Payslip | null> {
    return this.payslipRepository.findOne({
      where: { employeeId, month, year, tenantId },
      relations: ['employee', 'creator'],
    });
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdatePayslipData,
  ): Promise<Payslip> {
    const payslip = await this.findById(id, tenantId);

    // If changing to generated status, set generated timestamp
    if (data.status === PayslipStatus.GENERATED && payslip.status === PayslipStatus.DRAFT) {
      data['generatedAt'] = new Date();
    }

    // If changing to sent status, set sent timestamp
    if (data.status === PayslipStatus.SENT && payslip.status !== PayslipStatus.SENT) {
      data['sentAt'] = new Date();
    }

    // Recalculate if salary components changed
    const salaryFields = ['bonusAmount', 'overtimeAmount', 'otherAllowances', 'otherDeductions', 'advanceDeduction'];
    const shouldRecalculate = salaryFields.some(field => data[field] !== undefined);

    if (shouldRecalculate) {
      const updatedPayslip = { ...payslip, ...data };
      data['totalEarnings'] =
        updatedPayslip.basicSalary +
        updatedPayslip.hraAmount +
        updatedPayslip.conveyanceAllowance +
        updatedPayslip.medicalAllowance +
        updatedPayslip.specialAllowance +
        (updatedPayslip.otherAllowances || 0) +
        (updatedPayslip.bonusAmount || 0) +
        (updatedPayslip.overtimeAmount || 0);

      data['totalDeductions'] =
        updatedPayslip.pfEmployeeContribution +
        updatedPayslip.esiEmployeeContribution +
        updatedPayslip.professionalTax +
        updatedPayslip.tdsDeduction +
        (updatedPayslip.advanceDeduction || 0) +
        (updatedPayslip.otherDeductions || 0);

      data['netSalary'] = data['totalEarnings'] - data['totalDeductions'];
    }

    await this.payslipRepository.update(id, data);
    return this.findById(id, tenantId);
  }

  async markAsPaid(
    id: string,
    tenantId: string,
    paymentDate: Date,
    paymentReference?: string,
    updatedBy?: string,
  ): Promise<Payslip> {
    const payslip = await this.findById(id, tenantId);

    if (payslip.status === PayslipStatus.PAID) {
      throw new BadRequestException('Payslip is already marked as paid');
    }

    await this.payslipRepository.update(id, {
      status: PayslipStatus.PAID,
      paymentDate,
      paymentReference,
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const payslip = await this.findById(id, tenantId);

    // Only allow deleting draft payslips
    if (payslip.status === PayslipStatus.PAID) {
      throw new BadRequestException('Cannot delete paid payslips');
    }

    await this.payslipRepository.remove(payslip);
  }

  async bulkGenerate(
    tenantId: string,
    month: number,
    year: number,
    createdBy: string,
  ): Promise<{
    generated: number;
    skipped: number;
    errors: string[];
  }> {
    const employees = await this.employeeRepository.find({
      where: { tenantId, status: EmployeeStatus.ACTIVE },
    });

    let generated = 0;
    let skipped = 0;
    const errors: string[] = [];

    for (const employee of employees) {
      try {
        // Check if payslip already exists
        const existing = await this.findByEmployeeAndPeriod(
          employee.id,
          month,
          year,
          tenantId,
        );

        if (existing) {
          skipped++;
          continue;
        }

        const payslipNumber = `PAY-${employee.employeeCode}-${year}${month.toString().padStart(2, '0')}`;

        await this.generatePayslip({
          tenantId,
          employeeId: employee.id,
          month,
          year,
          payslipNumber,
          createdBy,
        });

        generated++;
      } catch (error) {
        errors.push(`Failed for ${employee.name}: ${error.message}`);
      }
    }

    return { generated, skipped, errors };
  }

  async getPayrollStats(tenantId: string, month?: number, year?: number): Promise<{
    totalPayslips: number;
    totalPayrollAmount: number;
    paid: number;
    pending: number;
    draft: number;
    byMonth: { month: number; year: number; count: number; totalAmount: number }[];
  }> {
    const where: any = { tenantId };

    if (month && year) {
      where.month = month;
      where.year = year;
    }

    const payslips = await this.payslipRepository.find({ where });

    let totalPayrollAmount = 0;
    let paid = 0;
    let pending = 0;
    let draft = 0;
    const byMonthMap = new Map<string, { month: number; year: number; count: number; totalAmount: number }>();

    payslips.forEach(payslip => {
      const amount = Number(payslip.netSalary) || 0;
      totalPayrollAmount += amount;

      if (payslip.status === PayslipStatus.PAID) {
        paid++;
      } else if (payslip.status === PayslipStatus.DRAFT) {
        draft++;
      } else {
        pending++;
      }

      const key = `${payslip.year}-${payslip.month}`;
      if (!byMonthMap.has(key)) {
        byMonthMap.set(key, {
          month: payslip.month,
          year: payslip.year,
          count: 0,
          totalAmount: 0,
        });
      }

      const monthData = byMonthMap.get(key)!;
      monthData.count++;
      monthData.totalAmount += amount;
    });

    const byMonth = Array.from(byMonthMap.values()).sort((a, b) => {
      if (a.year !== b.year) return b.year - a.year;
      return b.month - a.month;
    });

    return {
      totalPayslips: payslips.length,
      totalPayrollAmount,
      paid,
      pending,
      draft,
      byMonth,
    };
  }

  private getWorkingDays(year: number, month: number): number {
    // Calculate working days excluding Sundays
    const date = new Date(year, month - 1, 1);
    const lastDay = new Date(year, month, 0).getDate();
    let workingDays = 0;

    for (let day = 1; day <= lastDay; day++) {
      const currentDate = new Date(year, month - 1, day);
      if (currentDate.getDay() !== 0) {
        // 0 is Sunday
        workingDays++;
      }
    }

    return workingDays;
  }
}
