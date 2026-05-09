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
import {
  ComplianceService,
  CreateGSTReturnData,
  UpdateGSTReturnData,
  CreateReminderData,
  UpdateReminderData,
} from './compliance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GSTRType, FilingStatus } from '../database/entities/gst-return.entity';
import {
  ComplianceType,
  ReminderPriority,
  ReminderStatus,
} from '../database/entities/compliance-reminder.entity';

@ApiTags('Compliance')
@Controller('compliance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ComplianceController {
  constructor(private readonly complianceService: ComplianceService) {}

  // ==================== GST Returns ====================

  @Post('gst-returns')
  @ApiOperation({ summary: 'Create a new GST return' })
  async createGSTReturn(@Body() createDto: CreateGSTReturnData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const gstReturn = await this.complianceService.createGSTReturn({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: gstReturn,
      message: 'GST Return created successfully',
    };
  }

  @Get('gst-returns')
  @ApiOperation({ summary: 'List all GST returns' })
  @ApiQuery({ name: 'gstrType', required: false, enum: GSTRType })
  @ApiQuery({ name: 'status', required: false, enum: FilingStatus })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'month', required: false, type: Number })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAllGSTReturns(
    @Query('gstrType') gstrType?: GSTRType,
    @Query('status') status?: FilingStatus,
    @Query('year') year?: number,
    @Query('month') month?: number,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.complianceService.findAllGSTReturns({
      tenantId,
      gstrType,
      status,
      year,
      month,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('gst-returns/stats')
  @ApiOperation({ summary: 'Get GST return statistics' })
  async getGSTStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.complianceService.getGSTStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('gst-returns/enums')
  @ApiOperation({ summary: 'Get GST return enum values' })
  getGSTEnums() {
    return {
      success: true,
      data: {
        gstrType: Object.values(GSTRType),
        filingStatus: Object.values(FilingStatus),
      },
    };
  }

  @Get('gst-returns/:id')
  @ApiOperation({ summary: 'Get GST return by ID' })
  async findOneGSTReturn(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const gstReturn = await this.complianceService.findGSTReturnById(id, tenantId);

    return {
      success: true,
      data: gstReturn,
    };
  }

  @Put('gst-returns/:id')
  @ApiOperation({ summary: 'Update GST return' })
  async updateGSTReturn(
    @Param('id') id: string,
    @Body() updateDto: UpdateGSTReturnData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;
    const filedBy = updateDto.status === FilingStatus.FILED ? req.user.userId : undefined;

    const gstReturn = await this.complianceService.updateGSTReturn(id, tenantId, {
      ...updateDto,
      updatedBy,
      filedBy,
    });

    return {
      success: true,
      data: gstReturn,
      message: 'GST Return updated successfully',
    };
  }

  @Delete('gst-returns/:id')
  @ApiOperation({ summary: 'Delete GST return' })
  async removeGSTReturn(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.complianceService.deleteGSTReturn(id, tenantId);

    return {
      success: true,
      message: 'GST Return deleted successfully',
    };
  }

  // ==================== Compliance Reminders ====================

  @Post('reminders')
  @ApiOperation({ summary: 'Create a compliance reminder' })
  async createReminder(@Body() createDto: CreateReminderData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const reminder = await this.complianceService.createReminder({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: reminder,
      message: 'Reminder created successfully',
    };
  }

  @Get('reminders')
  @ApiOperation({ summary: 'List all reminders' })
  @ApiQuery({ name: 'type', required: false, enum: ComplianceType })
  @ApiQuery({ name: 'status', required: false, enum: ReminderStatus })
  @ApiQuery({ name: 'priority', required: false, enum: ReminderPriority })
  @ApiQuery({ name: 'assignedTo', required: false })
  @ApiQuery({ name: 'dueBefore', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAllReminders(
    @Query('type') type?: ComplianceType,
    @Query('status') status?: ReminderStatus,
    @Query('priority') priority?: ReminderPriority,
    @Query('assignedTo') assignedTo?: string,
    @Query('dueBefore') dueBefore?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.complianceService.findAllReminders({
      tenantId,
      type,
      status,
      priority,
      assignedTo,
      dueBefore: dueBefore ? new Date(dueBefore) : undefined,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('reminders/upcoming')
  @ApiOperation({ summary: 'Get upcoming reminders' })
  @ApiQuery({ name: 'days', required: false, type: Number })
  async getUpcomingReminders(
    @Query('days') days = 7,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const reminders = await this.complianceService.getUpcomingReminders(tenantId, days);

    return {
      success: true,
      data: reminders,
    };
  }

  @Get('reminders/stats')
  @ApiOperation({ summary: 'Get compliance statistics' })
  async getComplianceStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.complianceService.getComplianceStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('reminders/enums')
  @ApiOperation({ summary: 'Get reminder enum values' })
  getReminderEnums() {
    return {
      success: true,
      data: {
        complianceType: Object.values(ComplianceType),
        priority: Object.values(ReminderPriority),
        status: Object.values(ReminderStatus),
      },
    };
  }

  @Get('reminders/:id')
  @ApiOperation({ summary: 'Get reminder by ID' })
  async findOneReminder(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const reminder = await this.complianceService.findReminderById(id, tenantId);

    return {
      success: true,
      data: reminder,
    };
  }

  @Put('reminders/:id')
  @ApiOperation({ summary: 'Update reminder' })
  async updateReminder(
    @Param('id') id: string,
    @Body() updateDto: UpdateReminderData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const reminder = await this.complianceService.updateReminder(id, tenantId, {
      ...updateDto,
      updatedBy,
    });

    return {
      success: true,
      data: reminder,
      message: 'Reminder updated successfully',
    };
  }

  @Post('reminders/:id/complete')
  @ApiOperation({ summary: 'Complete a reminder' })
  async completeReminder(
    @Param('id') id: string,
    @Body('notes') notes: string,
    @Body('documentUrl') documentUrl: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const completedBy = req.user.userId;

    const reminder = await this.complianceService.completeReminder(
      id,
      tenantId,
      completedBy,
      notes,
      documentUrl,
    );

    return {
      success: true,
      data: reminder,
      message: 'Reminder completed successfully',
    };
  }

  @Delete('reminders/:id')
  @ApiOperation({ summary: 'Delete reminder' })
  async removeReminder(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.complianceService.deleteReminder(id, tenantId);

    return {
      success: true,
      message: 'Reminder deleted successfully',
    };
  }
}
