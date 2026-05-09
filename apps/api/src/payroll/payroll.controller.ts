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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import {
  PayrollService,
  GeneratePayslipData,
  UpdatePayslipData,
} from './payroll.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PayslipStatus } from '../database/entities/payslip.entity';

@ApiTags('Payroll')
@Controller('payroll')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PayrollController {
  constructor(private readonly payrollService: PayrollService) {}

  @Post()
  @ApiOperation({ summary: 'Generate payslip' })
  async create(@Body() createDto: GeneratePayslipData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const payslip = await this.payrollService.generatePayslip({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: payslip,
      message: 'Payslip generated successfully',
    };
  }

  @Post('bulk')
  @ApiOperation({ summary: 'Bulk generate payslips for all active employees' })
  async bulkGenerate(
    @Body('month') month: number,
    @Body('year') year: number,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const result = await this.payrollService.bulkGenerate(
      tenantId,
      month,
      year,
      createdBy,
    );

    return {
      success: true,
      data: result,
      message: `Generated ${result.generated} payslips, skipped ${result.skipped}`,
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all payslips' })
  @ApiQuery({ name: 'employeeId', required: false })
  @ApiQuery({ name: 'month', required: false, type: Number })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'status', required: false, enum: PayslipStatus })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('employeeId') employeeId?: string,
    @Query('month') month?: number,
    @Query('year') year?: number,
    @Query('status') status?: PayslipStatus,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.payrollService.findAll({
      tenantId,
      employeeId,
      month,
      year,
      status,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get payroll statistics' })
  @ApiQuery({ name: 'month', required: false, type: Number })
  @ApiQuery({ name: 'year', required: false, type: Number })
  async getStats(
    @Query('month') month?: number,
    @Query('year') year?: number,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const stats = await this.payrollService.getPayrollStats(tenantId, month, year);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get payroll enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        status: Object.values(PayslipStatus),
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payslip by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const payslip = await this.payrollService.findById(id, tenantId);

    return {
      success: true,
      data: payslip,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update payslip' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePayslipData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const payslip = await this.payrollService.update(id, tenantId, {
      ...updateDto,
      updatedBy,
    });

    return {
      success: true,
      data: payslip,
      message: 'Payslip updated successfully',
    };
  }

  @Post(':id/mark-paid')
  @ApiOperation({ summary: 'Mark payslip as paid' })
  async markAsPaid(
    @Param('id') id: string,
    @Body('paymentDate') paymentDate: string,
    @Body('paymentReference') paymentReference: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const payslip = await this.payrollService.markAsPaid(
      id,
      tenantId,
      new Date(paymentDate),
      paymentReference,
      updatedBy,
    );

    return {
      success: true,
      data: payslip,
      message: 'Payslip marked as paid successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete payslip' })
  async remove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.payrollService.delete(id, tenantId);

    return {
      success: true,
      message: 'Payslip deleted successfully',
    };
  }
}
