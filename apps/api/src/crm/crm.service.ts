import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import {
  CRMLead,
  LeadStatus,
  LeadSource,
  LeadPriority,
} from '../database/entities/crm-lead.entity';

export interface CreateLeadData {
  tenantId: string;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  source: LeadSource;
  status?: LeadStatus;
  priority?: LeadPriority;
  estimatedValue?: number;
  probability?: number;
  expectedCloseDate?: Date;
  assignedTo?: string;
  notes?: string;
  createdBy: string;
}

export interface UpdateLeadData extends Partial<CreateLeadData> {
  status?: LeadStatus;
  lostReason?: string;
  actualCloseDate?: Date;
  convertedToContactId?: string;
  convertedToInvoiceId?: string;
  convertedAt?: Date;
}

export interface FindAllLeadsOptions {
  tenantId: string;
  status?: LeadStatus;
  source?: LeadSource;
  priority?: LeadPriority;
  assignedTo?: string;
  search?: string;
  skip?: number;
  take?: number;
}

@Injectable()
export class CrmService {
  constructor(
    @InjectRepository(CRMLead)
    private readonly leadRepository: Repository<CRMLead>,
  ) {}

  async create(data: CreateLeadData): Promise<CRMLead> {
    // Validate probability range
    if (data.probability !== undefined && (data.probability < 0 || data.probability > 100)) {
      throw new BadRequestException('Probability must be between 0 and 100');
    }

    const lead = this.leadRepository.create({
      ...data,
      status: data.status || LeadStatus.NEW,
      priority: data.priority || LeadPriority.MEDIUM,
      estimatedValue: data.estimatedValue || 0,
      probability: data.probability || 0,
    });

    return this.leadRepository.save(lead);
  }

  async findAll(options: FindAllLeadsOptions): Promise<{
    data: CRMLead[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { tenantId, status, source, priority, assignedTo, search, skip = 0, take = 20 } = options;

    const where: any = { tenantId };

    if (status) {
      where.status = status;
    }

    if (source) {
      where.source = source;
    }

    if (priority) {
      where.priority = priority;
    }

    if (assignedTo) {
      where.assignedTo = assignedTo;
    }

    if (search) {
      where.name = Like(`%${search}%`);
    }

    const [data, total] = await this.leadRepository.findAndCount({
      where,
      skip,
      take,
      order: { createdAt: 'DESC' },
      relations: ['assignee', 'creator'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<CRMLead> {
    const lead = await this.leadRepository.findOne({
      where: { id, tenantId },
      relations: ['assignee', 'creator'],
    });

    if (!lead) {
      throw new NotFoundException(`Lead with ID ${id} not found`);
    }

    return lead;
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateLeadData,
  ): Promise<CRMLead> {
    const lead = await this.findById(id, tenantId);

    // Validate probability if being updated
    if (data.probability !== undefined && (data.probability < 0 || data.probability > 100)) {
      throw new BadRequestException('Probability must be between 0 and 100');
    }

    await this.leadRepository.update(id, data);
    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const lead = await this.findById(id, tenantId);
    await this.leadRepository.remove(lead);
  }

  async convertToContact(
    id: string,
    tenantId: string,
    contactId: string,
  ): Promise<CRMLead> {
    const lead = await this.findById(id, tenantId);
    
    await this.leadRepository.update(id, {
      status: LeadStatus.WON,
      convertedToContactId: contactId,
      convertedAt: new Date(),
      actualCloseDate: new Date(),
    });

    return this.findById(id, tenantId);
  }

  async getLeadStats(tenantId: string): Promise<{
    total: number;
    byStatus: Record<LeadStatus, number>;
    bySource: Record<LeadSource, number>;
    totalEstimatedValue: number;
    wonValue: number;
  }> {
    const leads = await this.leadRepository.find({ where: { tenantId } });

    const byStatus = {} as Record<LeadStatus, number>;
    const bySource = {} as Record<LeadSource, number>;

    // Initialize counters
    Object.values(LeadStatus).forEach(status => byStatus[status] = 0);
    Object.values(LeadSource).forEach(source => bySource[source] = 0);

    let totalEstimatedValue = 0;
    let wonValue = 0;

    leads.forEach(lead => {
      byStatus[lead.status]++;
      bySource[lead.source]++;
      totalEstimatedValue += Number(lead.estimatedValue) || 0;
      if (lead.status === LeadStatus.WON) {
        wonValue += Number(lead.estimatedValue) || 0;
      }
    });

    return {
      total: leads.length,
      byStatus,
      bySource,
      totalEstimatedValue,
      wonValue,
    };
  }
}
