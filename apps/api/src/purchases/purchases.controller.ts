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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import {
  PurchasesService,
  CreatePurchaseData,
  UpdatePurchaseData,
} from './purchases.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { PurchaseStatus } from '../database/entities/purchase.entity';

@ApiTags('Purchases')
@Controller('purchases')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new purchase bill' })
  async create(@Body() createDto: CreatePurchaseData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.sub;

    const purchase = await this.purchasesService.create({
      ...createDto,
      tenantId,
      createdBy,
      purchaseDate: new Date(createDto.purchaseDate),
      dueDate: new Date(createDto.dueDate),
    });

    return {
      success: true,
      data: purchase,
      message: 'Purchase created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all purchases' })
  @ApiQuery({ name: 'status', required: false, enum: PurchaseStatus })
  @ApiQuery({ name: 'vendorId', required: false })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'minAmount', required: false, type: Number })
  @ApiQuery({ name: 'maxAmount', required: false, type: Number })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('status') status?: PurchaseStatus,
    @Query('vendorId') vendorId?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('minAmount') minAmount?: number,
    @Query('maxAmount') maxAmount?: number,
    @Query('search') search?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.purchasesService.findAll({
      tenantId,
      status,
      vendorId,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      minAmount,
      maxAmount,
      search,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      data: result.data,
      meta: {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: Math.ceil(result.total / result.limit),
      },
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get purchase statistics' })
  async getStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.purchasesService.getPurchaseStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get purchase enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        status: Object.values(PurchaseStatus),
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get purchase by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const purchase = await this.purchasesService.findById(id, tenantId);

    return {
      success: true,
      data: purchase,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update purchase' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdatePurchaseData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.sub;

    const purchase = await this.purchasesService.update(
      id,
      tenantId,
      {
        ...updateDto,
        purchaseDate: updateDto.purchaseDate ? new Date(updateDto.purchaseDate) : undefined,
        dueDate: updateDto.dueDate ? new Date(updateDto.dueDate) : undefined,
      },
      updatedBy,
    );

    return {
      success: true,
      data: purchase,
      message: 'Purchase updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete purchase' })
  async remove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.purchasesService.delete(id, tenantId);

    return {
      success: true,
      message: 'Purchase deleted successfully',
    };
  }

  @Post(':id/send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Send purchase bill to vendor' })
  async sendToVendor(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const purchase = await this.purchasesService.sendToVendor(id, tenantId);

    return {
      success: true,
      data: purchase,
      message: 'Purchase sent to vendor successfully',
    };
  }

  @Post(':id/payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record payment for purchase' })
  async recordPayment(
    @Param('id') id: string,
    @Body('amount') amount: number,
    @Body('paymentDate') paymentDate: string,
    @Body('paymentReference') paymentReference: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.sub;

    const purchase = await this.purchasesService.recordPayment(
      id,
      tenantId,
      amount,
      new Date(paymentDate),
      paymentReference,
      updatedBy,
    );

    return {
      success: true,
      data: purchase,
      message: 'Payment recorded successfully',
    };
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel purchase' })
  async cancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.sub;

    const purchase = await this.purchasesService.cancel(id, tenantId, reason, updatedBy);

    return {
      success: true,
      data: purchase,
      message: 'Purchase cancelled successfully',
    };
  }
}
