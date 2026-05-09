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
import { ExpensesService } from './expenses.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Expenses')
@Controller('expenses')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new expense' })
  @ApiResponse({ status: 201, description: 'Expense created successfully' })
  async create(@Body() createDto: any, @Request() req) {
    const expense = await this.expensesService.create({
      ...createDto,
      tenantId: req.user.tenantId,
      createdBy: req.user.sub,
      expenseDate: new Date(createDto.expenseDate),
    });

    return {
      success: true,
      data: expense,
      message: 'Expense created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all expenses with filters' })
  async findAll(@Query() query: any, @Request() req) {
    const result = await this.expensesService.findAll({
      tenantId: req.user.tenantId,
      status: query.status,
      category: query.category,
      employeeId: query.employeeId,
      vendorId: query.vendorId,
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
  @ApiOperation({ summary: 'Get expense by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const expense = await this.expensesService.findById(id, req.user.tenantId);
    return {
      success: true,
      data: expense,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update expense' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: any,
    @Request() req,
  ) {
    const expense = await this.expensesService.update(
      id,
      req.user.tenantId,
      {
        ...updateDto,
        expenseDate: updateDto.expenseDate ? new Date(updateDto.expenseDate) : undefined,
      },
      req.user.sub,
    );

    return {
      success: true,
      data: expense,
      message: 'Expense updated successfully',
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete expense' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.expensesService.delete(id, req.user.tenantId);
    return {
      success: true,
      message: 'Expense deleted successfully',
    };
  }

  @Post(':id/approve')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Approve an expense' })
  async approve(@Param('id') id: string, @Request() req) {
    const expense = await this.expensesService.approve(id, req.user.tenantId, req.user.sub);
    return {
      success: true,
      data: expense,
      message: 'Expense approved successfully',
    };
  }

  @Post(':id/reimburse')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Mark expense as reimbursed' })
  async reimburse(@Param('id') id: string, @Request() req) {
    const expense = await this.expensesService.markAsReimbursed(id, req.user.tenantId);
    return {
      success: true,
      data: expense,
      message: 'Expense marked as reimbursed',
    };
  }
}
