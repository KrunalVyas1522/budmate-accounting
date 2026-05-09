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
import { BankAccountsService, CreateBankAccountData, UpdateBankAccountData } from './bank-accounts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { BankAccountType, BankAccountStatus } from '../database/entities/bank-account.entity';

@ApiTags('Bank Accounts')
@Controller('bank-accounts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BankAccountsController {
  constructor(private readonly bankAccountsService: BankAccountsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new bank account' })
  async create(@Body() createDto: CreateBankAccountData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const account = await this.bankAccountsService.create({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: account,
      message: 'Bank account created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all bank accounts' })
  @ApiQuery({ name: 'status', required: false, enum: BankAccountStatus })
  @ApiQuery({ name: 'accountType', required: false, enum: BankAccountType })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('status') status?: BankAccountStatus,
    @Query('accountType') accountType?: BankAccountType,
    @Query('search') search?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.bankAccountsService.findAll({
      tenantId,
      status,
      accountType,
      search,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('default')
  @ApiOperation({ summary: 'Get default bank account' })
  async getDefault(@Request() req) {
    const tenantId = req.user.tenantId;
    const account = await this.bankAccountsService.findDefault(tenantId);

    return {
      success: true,
      data: account,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get bank account statistics' })
  async getStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.bankAccountsService.getBankAccountStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get bank account enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        accountType: Object.values(BankAccountType),
        status: Object.values(BankAccountStatus),
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get bank account by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const account = await this.bankAccountsService.findById(id, tenantId);

    return {
      success: true,
      data: account,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update bank account' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateBankAccountData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const account = await this.bankAccountsService.update(id, tenantId, {
      ...updateDto,
      updatedBy,
    });

    return {
      success: true,
      data: account,
      message: 'Bank account updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete bank account (soft delete)' })
  async remove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.bankAccountsService.delete(id, tenantId);

    return {
      success: true,
      message: 'Bank account closed successfully',
    };
  }

  @Delete(':id/hard')
  @ApiOperation({ summary: 'Hard delete bank account' })
  async hardRemove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.bankAccountsService.hardDelete(id, tenantId);

    return {
      success: true,
      message: 'Bank account permanently deleted',
    };
  }
}
