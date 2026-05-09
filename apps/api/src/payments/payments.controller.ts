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
import { PaymentsService, CreatePaymentData, UpdatePaymentData } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PaymentType, PaymentMethod, TransactionStatus, PaymentEntityType } from '../database/entities/payment.entity';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new payment' })
  async create(@Body() createDto: CreatePaymentData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const payment = await this.paymentsService.create({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: payment,
      message: 'Payment created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all payments' })
  @ApiQuery({ name: 'type', required: false, enum: PaymentType })
  @ApiQuery({ name: 'status', required: false, enum: TransactionStatus })
  @ApiQuery({ name: 'entityType', required: false, enum: PaymentEntityType })
  @ApiQuery({ name: 'method', required: false, enum: PaymentMethod })
  @ApiQuery({ name: 'entityId', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('type') type?: PaymentType,
    @Query('status') status?: TransactionStatus,
    @Query('entityType') entityType?: PaymentEntityType,
    @Query('method') method?: PaymentMethod,
    @Query('entityId') entityId?: string,
    @Query('search') search?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.paymentsService.findAll({
      tenantId,
      type,
      status,
      entityType,
      method,
      entityId,
      search,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get payment statistics' })
  async getStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.paymentsService.getPaymentStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get payment enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        paymentType: Object.values(PaymentType),
        paymentMethod: Object.values(PaymentMethod),
        transactionStatus: Object.values(TransactionStatus),
        entityType: Object.values(PaymentEntityType),
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get payment by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const payment = await this.paymentsService.findById(id, tenantId);

    return {
      success: true,
      data: payment,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update payment' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePaymentData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const payment = await this.paymentsService.update(id, tenantId, {
      ...updateDto,
      updatedBy,
    });

    return {
      success: true,
      data: payment,
      message: 'Payment updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete payment' })
  async remove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.paymentsService.delete(id, tenantId);

    return {
      success: true,
      message: 'Payment deleted successfully',
    };
  }

  @Post(':id/refund')
  @ApiOperation({ summary: 'Refund a payment' })
  async refund(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const payment = await this.paymentsService.refund(id, tenantId, reason);

    return {
      success: true,
      data: payment,
      message: 'Payment refunded successfully',
    };
  }

  @Post(':id/reconcile')
  @ApiOperation({ summary: 'Reconcile a payment' })
  async reconcile(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const payment = await this.paymentsService.reconcile(id, tenantId);

    return {
      success: true,
      data: payment,
      message: 'Payment reconciled successfully',
    };
  }
}
