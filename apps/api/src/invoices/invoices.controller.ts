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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InvoicesService } from './invoices.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  CreateInvoiceDto,
  UpdateInvoiceDto,
  FindInvoicesDto,
  RecordPaymentDto,
} from './dto';

@ApiTags('Invoices')
@Controller('invoices')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InvoicesController {
  constructor(private readonly invoicesService: InvoicesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new invoice' })
  @ApiResponse({ status: 201, description: 'Invoice created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid data' })
  async create(@Body() createDto: CreateInvoiceDto, @Request() req) {
    const invoice = await this.invoicesService.create({
      ...createDto,
      tenantId: req.user.tenantId,
      createdBy: req.user.sub,
      invoiceDate: new Date(createDto.invoiceDate),
      dueDate: new Date(createDto.dueDate),
      items: createDto.items.map((item) => ({
        description: item.description,
        hsnCode: item.hsnCode,
        quantity: item.quantity,
        unit: item.unit,
        rate: item.rate,
        taxRate: item.taxRate,
        discountAmount: item.discountAmount || 0,
        amount: 0, // Will be calculated
        taxAmount: 0, // Will be calculated
        totalAmount: 0, // Will be calculated
      })),
    });

    return {
      success: true,
      data: invoice,
      message: 'Invoice created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all invoices with filters' })
  @ApiResponse({ status: 200, description: 'List of invoices' })
  async findAll(@Query() query: FindInvoicesDto, @Request() req) {
    const result = await this.invoicesService.findAll({
      tenantId: req.user.tenantId,
      status: query.status,
      customerId: query.customerId,
      dateFrom: query.dateFrom ? new Date(query.dateFrom) : undefined,
      dateTo: query.dateTo ? new Date(query.dateTo) : undefined,
      minAmount: query.minAmount,
      maxAmount: query.maxAmount,
      search: query.search,
      skip: ((query.page || 1) - 1) * (query.limit || 20),
      take: query.limit || 20,
      sortBy: query.sortBy,
      sortOrder: query.sortOrder,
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

  @Get(':id')
  @ApiOperation({ summary: 'Get invoice by ID' })
  @ApiResponse({ status: 200, description: 'Invoice details' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async findOne(@Param('id') id: string, @Request() req) {
    const invoice = await this.invoicesService.findById(id, req.user.tenantId);
    return {
      success: true,
      data: invoice,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update invoice' })
  @ApiResponse({ status: 200, description: 'Invoice updated' })
  @ApiResponse({ status: 400, description: 'Cannot modify non-draft invoice' })
  @ApiResponse({ status: 404, description: 'Invoice not found' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateInvoiceDto,
    @Request() req,
  ) {
    const invoice = await this.invoicesService.update(
      id,
      req.user.tenantId,
      {
        ...updateDto,
        invoiceDate: updateDto.invoiceDate
          ? new Date(updateDto.invoiceDate)
          : undefined,
        dueDate: updateDto.dueDate ? new Date(updateDto.dueDate) : undefined,
        items: updateDto.items?.map((item) => ({
          description: item.description,
          hsnCode: item.hsnCode,
          quantity: item.quantity,
          unit: item.unit,
          rate: item.rate,
          taxRate: item.taxRate,
          discountAmount: item.discountAmount || 0,
          amount: 0,
          taxAmount: 0,
          totalAmount: 0,
        })),
      },
      req.user.sub,
    );

    return {
      success: true,
      data: invoice,
      message: 'Invoice updated successfully',
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete draft invoice' })
  @ApiResponse({ status: 200, description: 'Invoice deleted' })
  @ApiResponse({ status: 403, description: 'Can only delete draft invoices' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.invoicesService.delete(id, req.user.tenantId);
    return {
      success: true,
      message: 'Invoice deleted successfully',
    };
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cancel an invoice' })
  @ApiResponse({ status: 200, description: 'Invoice cancelled' })
  @ApiResponse({ status: 400, description: 'Cannot cancel paid invoice' })
  async cancel(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Request() req,
  ) {
    const invoice = await this.invoicesService.cancel(
      id,
      req.user.tenantId,
      reason,
      req.user.sub,
    );
    return {
      success: true,
      data: invoice,
      message: 'Invoice cancelled successfully',
    };
  }

  @Post(':id/send')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark invoice as sent' })
  @ApiResponse({ status: 200, description: 'Invoice marked as sent' })
  async markAsSent(@Param('id') id: string, @Request() req) {
    const invoice = await this.invoicesService.markAsSent(
      id,
      req.user.tenantId,
      req.user.sub,
    );
    return {
      success: true,
      data: invoice,
      message: 'Invoice marked as sent',
    };
  }

  @Post(':id/payment')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record payment for invoice' })
  @ApiResponse({ status: 200, description: 'Payment recorded' })
  @ApiResponse({ status: 400, description: 'Payment exceeds balance' })
  async recordPayment(
    @Param('id') id: string,
    @Body() paymentDto: RecordPaymentDto,
    @Request() req,
  ) {
    const invoice = await this.invoicesService.recordPayment(
      id,
      req.user.tenantId,
      paymentDto.amount,
      req.user.sub,
    );
    return {
      success: true,
      data: invoice,
      message: 'Payment recorded successfully',
    };
  }

  @Get(':id/pdf')
  @ApiOperation({ summary: 'Download invoice PDF', description: 'Coming in Story 3.4' })
  @ApiResponse({ status: 200, description: 'PDF file' })
  async downloadPdf(@Param('id') id: string, @Request() req) {
    // TODO: Implement PDF generation in Story 3.4
    return {
      success: false,
      message: 'PDF generation coming soon',
    };
  }
}
