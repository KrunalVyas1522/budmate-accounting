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
  ItemsService,
  CreateItemData,
  UpdateItemData,
} from './items.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { ItemType, ItemUnit } from '../database/entities/item.entity';

@ApiTags('Items')
@Controller('items')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new item' })
  async create(@Body() createDto: CreateItemData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const item = await this.itemsService.create({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: item,
      message: 'Item created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all items' })
  @ApiQuery({ name: 'itemType', required: false, enum: ItemType })
  @ApiQuery({ name: 'status', required: false, type: Boolean })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'lowStock', required: false, type: Boolean })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('itemType') itemType?: ItemType,
    @Query('status') status?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('lowStock') lowStock?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.itemsService.findAll({
      tenantId,
      itemType,
      status: status !== undefined ? status === 'true' : undefined,
      category,
      search,
      lowStock: lowStock === 'true',
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get item statistics' })
  async getStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.itemsService.getItemStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all item categories' })
  async getCategories(@Request() req) {
    const tenantId = req.user.tenantId;
    const categories = await this.itemsService.getCategories(tenantId);

    return {
      success: true,
      data: categories,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get item enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        itemType: Object.values(ItemType),
        unit: Object.values(ItemUnit),
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get item by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const item = await this.itemsService.findById(id, tenantId);

    return {
      success: true,
      data: item,
    };
  }

  @Get('sku/:sku')
  @ApiOperation({ summary: 'Get item by SKU' })
  async findBySKU(@Param('sku') sku: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const item = await this.itemsService.findBySKU(sku, tenantId);

    if (!item) {
      return {
        success: false,
        message: 'Item not found',
      };
    }

    return {
      success: true,
      data: item,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update item' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateItemData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const item = await this.itemsService.update(id, tenantId, {
      ...updateDto,
      updatedBy,
    });

    return {
      success: true,
      data: item,
      message: 'Item updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete item' })
  async remove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.itemsService.delete(id, tenantId);

    return {
      success: true,
      message: 'Item deleted successfully',
    };
  }

  @Post(':id/adjust-stock')
  @ApiOperation({ summary: 'Adjust item stock quantity' })
  async adjustStock(
    @Param('id') id: string,
    @Body('quantity') quantity: number,
    @Body('reason') reason: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const item = await this.itemsService.adjustStock(
      id,
      tenantId,
      quantity,
      reason,
      updatedBy,
    );

    return {
      success: true,
      data: item,
      message: `Stock adjusted by ${quantity}`,
    };
  }
}
