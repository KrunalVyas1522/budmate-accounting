import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
  BadRequestException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { CrmService, CreateLeadData, UpdateLeadData } from './crm.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { LeadStatus, LeadSource, LeadPriority } from '../database/entities/crm-lead.entity';

@ApiTags('CRM')
@Controller('crm')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CrmController {
  constructor(private readonly crmService: CrmService) {}

  @Post('leads')
  @ApiOperation({ summary: 'Create a new lead' })
  async createLead(@Body() createDto: CreateLeadData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const lead = await this.crmService.create({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: lead,
      message: 'Lead created successfully',
    };
  }

  @Get('leads')
  @ApiOperation({ summary: 'List all leads' })
  @ApiQuery({ name: 'status', required: false, enum: LeadStatus })
  @ApiQuery({ name: 'source', required: false, enum: LeadSource })
  @ApiQuery({ name: 'priority', required: false, enum: LeadPriority })
  @ApiQuery({ name: 'assignedTo', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAllLeads(
    @Query('status') status?: LeadStatus,
    @Query('source') source?: LeadSource,
    @Query('priority') priority?: LeadPriority,
    @Query('assignedTo') assignedTo?: string,
    @Query('search') search?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.crmService.findAll({
      tenantId,
      status,
      source,
      priority,
      assignedTo,
      search,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('leads/:id')
  @ApiOperation({ summary: 'Get lead by ID' })
  async findOneLead(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const lead = await this.crmService.findById(id, tenantId);

    return {
      success: true,
      data: lead,
    };
  }

  @Put('leads/:id')
  @ApiOperation({ summary: 'Update lead' })
  async updateLead(
    @Param('id') id: string,
    @Body() updateDto: UpdateLeadData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const lead = await this.crmService.update(id, tenantId, {
      ...updateDto,
      updatedBy,
    });

    return {
      success: true,
      data: lead,
      message: 'Lead updated successfully',
    };
  }

  @Delete('leads/:id')
  @ApiOperation({ summary: 'Delete lead' })
  async removeLead(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.crmService.delete(id, tenantId);

    return {
      success: true,
      message: 'Lead deleted successfully',
    };
  }

  @Post('leads/:id/convert')
  @ApiOperation({ summary: 'Convert lead to contact' })
  async convertLead(
    @Param('id') id: string,
    @Body('contactId') contactId: string,
    @Request() req,
  ) {
    if (!contactId) {
      throw new BadRequestException('contactId is required');
    }

    const tenantId = req.user.tenantId;
    const lead = await this.crmService.convertToContact(id, tenantId, contactId);

    return {
      success: true,
      data: lead,
      message: 'Lead converted to contact successfully',
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get CRM statistics' })
  async getStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.crmService.getLeadStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get CRM enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        leadStatus: Object.values(LeadStatus),
        leadSource: Object.values(LeadSource),
        leadPriority: Object.values(LeadPriority),
      },
    };
  }
}
