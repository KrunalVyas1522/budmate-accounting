import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThanOrEqual } from 'typeorm';
import {
  GSTReturn,
  GSTRType,
  FilingStatus,
} from '../database/entities/gst-return.entity';
import {
  ComplianceReminder,
  ComplianceType,
  ReminderPriority,
  ReminderStatus,
} from '../database/entities/compliance-reminder.entity';

// GST Return interfaces
export interface CreateGSTReturnData {
  tenantId: string;
  gstrType: GSTRType;
  year: number;
  month: number;
  periodLabel: string;
  dueDate?: Date;
  taxableValue?: number;
  totalIgst?: number;
  totalCgst?: number;
  totalSgst?: number;
  totalCess?: number;
  totalTaxAmount?: number;
  itcIgst?: number;
  itcCgst?: number;
  itcSgst?: number;
  itcCess?: number;
  totalItc?: number;
  taxPayable?: number;
  taxPaid?: number;
  lateFees?: number;
  interest?: number;
  filingData?: Record<string, any>;
  notes?: string;
  createdBy: string;
}

export interface UpdateGSTReturnData extends Partial<CreateGSTReturnData> {
  status?: FilingStatus;
  filingDate?: Date;
  acknowledgementNumber?: string;
  irn?: string;
  filedBy?: string;
}

export interface FindAllGSTReturnsOptions {
  tenantId: string;
  gstrType?: GSTRType;
  status?: FilingStatus;
  year?: number;
  month?: number;
  skip?: number;
  take?: number;
}

// Compliance Reminder interfaces
export interface CreateReminderData {
  tenantId: string;
  type: ComplianceType;
  title: string;
  description?: string;
  dueDate: Date;
  priority?: ReminderPriority;
  daysBeforeReminder?: number;
  emailNotification?: boolean;
  smsNotification?: boolean;
  assignedTo?: string;
  relatedEntityId?: string;
  relatedEntityType?: string;
  isRecurring?: boolean;
  recurrencePattern?: string;
  createdBy: string;
}

export interface UpdateReminderData extends Partial<CreateReminderData> {
  status?: ReminderStatus;
  completedAt?: Date;
  completedBy?: string;
  completionNotes?: string;
  documentUrl?: string;
}

export interface FindAllRemindersOptions {
  tenantId: string;
  type?: ComplianceType;
  status?: ReminderStatus;
  priority?: ReminderPriority;
  assignedTo?: string;
  dueBefore?: Date;
  skip?: number;
  take?: number;
}

@Injectable()
export class ComplianceService {
  constructor(
    @InjectRepository(GSTReturn)
    private readonly gstReturnRepository: Repository<GSTReturn>,
    @InjectRepository(ComplianceReminder)
    private readonly reminderRepository: Repository<ComplianceReminder>,
  ) {}

  // ==================== GST Return Methods ====================

  async createGSTReturn(data: CreateGSTReturnData): Promise<GSTReturn> {
    // Check for duplicate return for same period and type
    const existing = await this.gstReturnRepository.findOne({
      where: {
        tenantId: data.tenantId,
        gstrType: data.gstrType,
        year: data.year,
        month: data.month,
      },
    });

    if (existing) {
      throw new BadRequestException(
        `GST Return ${data.gstrType} for ${data.periodLabel} already exists`,
      );
    }

    // Calculate total tax amount if not provided
    const totalTaxAmount = data.totalTaxAmount ||
      (data.totalIgst || 0) + (data.totalCgst || 0) + (data.totalSgst || 0) + (data.totalCess || 0);

    // Calculate total ITC if not provided
    const totalItc = data.totalItc ||
      (data.itcIgst || 0) + (data.itcCgst || 0) + (data.itcSgst || 0) + (data.itcCess || 0);

    // Calculate tax payable if not provided
    const taxPayable = data.taxPayable || totalTaxAmount - totalItc;

    const gstReturn = this.gstReturnRepository.create({
      ...data,
      status: FilingStatus.NOT_FILED,
      totalTaxAmount,
      totalItc,
      taxPayable,
    });

    return this.gstReturnRepository.save(gstReturn);
  }

  async findAllGSTReturns(options: FindAllGSTReturnsOptions): Promise<{
    data: GSTReturn[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, gstrType, status, year, month, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (gstrType) {
      where.gstrType = gstrType;
    }

    if (status) {
      where.status = status;
    }

    if (year) {
      where.year = year;
    }

    if (month) {
      where.month = month;
    }

    const [data, total] = await this.gstReturnRepository.findAndCount({
      where,
      skip,
      take,
      order: { year: 'DESC', month: 'DESC' },
      relations: ['creator', 'filer'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findGSTReturnById(id: string, tenantId: string): Promise<GSTReturn> {
    const gstReturn = await this.gstReturnRepository.findOne({
      where: { id, tenantId },
      relations: ['creator', 'filer'],
    });

    if (!gstReturn) {
      throw new NotFoundException(`GST Return with ID ${id} not found`);
    }

    return gstReturn;
  }

  async updateGSTReturn(
    id: string,
    tenantId: string,
    data: UpdateGSTReturnData,
  ): Promise<GSTReturn> {
    const gstReturn = await this.findGSTReturnById(id, tenantId);

    // If filing, set filed date and status
    if (data.status === FilingStatus.FILED && !data.filingDate) {
      data.filingDate = new Date();
    }

    await this.gstReturnRepository.update(id, data);
    return this.findGSTReturnById(id, tenantId);
  }

  async deleteGSTReturn(id: string, tenantId: string): Promise<void> {
    const gstReturn = await this.findGSTReturnById(id, tenantId);

    // Only allow deleting non-filed returns
    if (gstReturn.status === FilingStatus.FILED) {
      throw new BadRequestException('Cannot delete filed GST returns');
    }

    await this.gstReturnRepository.remove(gstReturn);
  }

  async getGSTStats(tenantId: string): Promise<{
    total: number;
    filed: number;
    pending: number;
    overdue: number;
    byType: Record<GSTRType, { total: number; filed: number; taxPayable: number; taxPaid: number }>;
  }> {
    const returns = await this.gstReturnRepository.find({ where: { tenantId } });
    const today = new Date();

    const byType = {} as Record<GSTRType, { total: number; filed: number; taxPayable: number; taxPaid: number }>;

    // Initialize counters
    Object.values(GSTRType).forEach(type => {
      byType[type] = { total: 0, filed: 0, taxPayable: 0, taxPaid: 0 };
    });

    let filed = 0;
    let pending = 0;
    let overdue = 0;

    returns.forEach(ret => {
      byType[ret.gstrType].total++;
      byType[ret.gstrType].taxPayable += Number(ret.taxPayable) || 0;
      byType[ret.gstrType].taxPaid += Number(ret.taxPaid) || 0;

      if (ret.status === FilingStatus.FILED) {
        filed++;
        byType[ret.gstrType].filed++;
      } else {
        pending++;
        if (ret.dueDate && new Date(ret.dueDate) < today) {
          overdue++;
        }
      }
    });

    return {
      total: returns.length,
      filed,
      pending,
      overdue,
      byType,
    };
  }

  // ==================== Compliance Reminder Methods ====================

  async createReminder(data: CreateReminderData): Promise<ComplianceReminder> {
    const reminder = this.reminderRepository.create({
      ...data,
      status: ReminderStatus.PENDING,
      priority: data.priority || ReminderPriority.MEDIUM,
      daysBeforeReminder: data.daysBeforeReminder || 3,
    });

    return this.reminderRepository.save(reminder);
  }

  async findAllReminders(options: FindAllRemindersOptions): Promise<{
    data: ComplianceReminder[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, type, status, priority, assignedTo, dueBefore, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (type) {
      where.type = type;
    }

    if (status) {
      where.status = status;
    }

    if (priority) {
      where.priority = priority;
    }

    if (assignedTo) {
      where.assignedTo = assignedTo;
    }

    if (dueBefore) {
      where.dueDate = LessThanOrEqual(dueBefore);
    }

    const [data, total] = await this.reminderRepository.findAndCount({
      where,
      skip,
      take,
      order: { dueDate: 'ASC' },
      relations: ['assignee', 'creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findReminderById(id: string, tenantId: string): Promise<ComplianceReminder> {
    const reminder = await this.reminderRepository.findOne({
      where: { id, tenantId },
      relations: ['assignee', 'creator', 'completer'],
    });

    if (!reminder) {
      throw new NotFoundException(`Reminder with ID ${id} not found`);
    }

    return reminder;
  }

  async updateReminder(
    id: string,
    tenantId: string,
    data: UpdateReminderData,
  ): Promise<ComplianceReminder> {
    await this.findReminderById(id, tenantId);
    await this.reminderRepository.update(id, data);
    return this.findReminderById(id, tenantId);
  }

  async completeReminder(
    id: string,
    tenantId: string,
    completedBy: string,
    notes?: string,
    documentUrl?: string,
  ): Promise<ComplianceReminder> {
    const reminder = await this.findReminderById(id, tenantId);

    if (reminder.status === ReminderStatus.COMPLETED) {
      throw new BadRequestException('Reminder is already completed');
    }

    await this.reminderRepository.update(id, {
      status: ReminderStatus.COMPLETED,
      completedAt: new Date(),
      completedBy,
      completionNotes: notes,
      documentUrl,
    });

    return this.findReminderById(id, tenantId);
  }

  async deleteReminder(id: string, tenantId: string): Promise<void> {
    const reminder = await this.findReminderById(id, tenantId);
    await this.reminderRepository.remove(reminder);
  }

  async getUpcomingReminders(tenantId: string, days = 7): Promise<ComplianceReminder[]> {
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    return this.reminderRepository.find({
      where: {
        tenantId,
        status: ReminderStatus.PENDING,
        dueDate: Between(today, futureDate),
      },
      order: { dueDate: 'ASC' },
      relations: ['assignee'],
    });
  }

  async getComplianceStats(tenantId: string): Promise<{
    totalReminders: number;
    pending: number;
    completed: number;
    overdue: number;
    byType: Record<ComplianceType, { total: number; pending: number; completed: number }>;
  }> {
    const reminders = await this.reminderRepository.find({ where: { tenantId } });
    const today = new Date();

    const byType = {} as Record<ComplianceType, { total: number; pending: number; completed: number }>;

    // Initialize counters
    Object.values(ComplianceType).forEach(type => {
      byType[type] = { total: 0, pending: 0, completed: 0 };
    });

    let pending = 0;
    let completed = 0;
    let overdue = 0;

    reminders.forEach(reminder => {
      byType[reminder.type].total++;

      if (reminder.status === ReminderStatus.COMPLETED) {
        completed++;
        byType[reminder.type].completed++;
      } else {
        pending++;
        byType[reminder.type].pending++;
        if (new Date(reminder.dueDate) < today) {
          overdue++;
        }
      }
    });

    return {
      totalReminders: reminders.length,
      pending,
      completed,
      overdue,
      byType,
    };
  }
}
