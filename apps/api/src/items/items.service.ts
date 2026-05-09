import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import {
  Item,
  ItemType,
  ItemUnit,
} from '../database/entities/item.entity';

export interface CreateItemData {
  tenantId: string;
  sku?: string;
  name: string;
  description?: string;
  itemType?: ItemType;
  hsnCode?: string;
  unit?: ItemUnit;
  salePrice?: number;
  purchasePrice?: number;
  taxRate?: number;
  trackInventory?: boolean;
  openingStock?: number;
  lowStockAlert?: number;
  category?: string;
  imageUrl?: string;
  createdBy: string;
}

export interface UpdateItemData extends Partial<CreateItemData> {
  status?: boolean;
  stock?: number;
}

export interface FindAllItemsOptions {
  tenantId: string;
  itemType?: ItemType;
  status?: boolean;
  category?: string;
  search?: string;
  lowStock?: boolean;
  skip?: number;
  take?: number;
}

@Injectable()
export class ItemsService {
  constructor(
    @InjectRepository(Item)
    private readonly itemRepository: Repository<Item>,
  ) {}

  async create(data: CreateItemData): Promise<Item> {
    // Check for duplicate SKU if provided
    if (data.sku) {
      const existing = await this.itemRepository.findOne({
        where: { tenantId: data.tenantId, sku: data.sku },
      });
      if (existing) {
        throw new BadRequestException(
          `Item with SKU ${data.sku} already exists`,
        );
      }
    }

    // Check for duplicate name
    const existingName = await this.itemRepository.findOne({
      where: { tenantId: data.tenantId, name: data.name },
    });
    if (existingName) {
      throw new BadRequestException(
        `Item with name ${data.name} already exists`,
      );
    }

    const stock = data.trackInventory ? (data.openingStock || 0) : 0;

    const item = this.itemRepository.create({
      ...data,
      itemType: data.itemType || ItemType.PRODUCT,
      unit: data.unit || ItemUnit.NOS,
      salePrice: data.salePrice || 0,
      purchasePrice: data.purchasePrice || 0,
      taxRate: data.taxRate || 0,
      trackInventory: data.trackInventory || false,
      openingStock: data.openingStock || 0,
      stock,
      lowStockAlert: data.lowStockAlert || 0,
      status: true,
    });

    return this.itemRepository.save(item);
  }

  async findAll(options: FindAllItemsOptions): Promise<{
    data: Item[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      tenantId,
      itemType,
      status,
      category,
      search,
      lowStock,
      skip = 0,
      take = 20,
    } = options;

    const where: any = { tenantId };

    if (itemType) {
      where.itemType = itemType;
    }

    if (status !== undefined) {
      where.status = status;
    }

    if (category) {
      where.category = category;
    }

    if (search) {
      where.name = Like(`%${search}%`);
    }

    if (lowStock) {
      where.trackInventory = true;
      // This is a simplified check - in production, you'd use a raw query
      // or a subquery to check stock < lowStockAlert
    }

    const [data, total] = await this.itemRepository.findAndCount({
      where,
      skip,
      take,
      order: { createdAt: 'DESC' },
      relations: ['creator'],
    });

    // Filter low stock items in memory if requested
    let filteredData = data;
    if (lowStock) {
      filteredData = data.filter(
        item => item.trackInventory && item.stock <= item.lowStockAlert,
      );
    }

    return {
      data: filteredData,
      total: lowStock ? filteredData.length : total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<Item> {
    const item = await this.itemRepository.findOne({
      where: { id, tenantId },
      relations: ['creator'],
    });

    if (!item) {
      throw new NotFoundException(`Item with ID ${id} not found`);
    }

    return item;
  }

  async findBySKU(sku: string, tenantId: string): Promise<Item | null> {
    return this.itemRepository.findOne({
      where: { sku, tenantId },
      relations: ['creator'],
    });
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateItemData,
  ): Promise<Item> {
    const item = await this.findById(id, tenantId);

    // Check for duplicate SKU if being changed
    if (data.sku && data.sku !== item.sku) {
      const existing = await this.itemRepository.findOne({
        where: { tenantId, sku: data.sku },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Item with SKU ${data.sku} already exists`,
        );
      }
    }

    // Check for duplicate name if being changed
    if (data.name && data.name !== item.name) {
      const existing = await this.itemRepository.findOne({
        where: { tenantId, name: data.name },
      });
      if (existing && existing.id !== id) {
        throw new BadRequestException(
          `Item with name ${data.name} already exists`,
        );
      }
    }

    // If enabling inventory tracking, set opening stock
    if (data.trackInventory && !item.trackInventory) {
      data.stock = data.openingStock || 0;
    }

    await this.itemRepository.update(id, data);
    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const item = await this.findById(id, tenantId);
    await this.itemRepository.remove(item);
  }

  async adjustStock(
    id: string,
    tenantId: string,
    quantity: number,
    reason?: string,
    updatedBy?: string,
  ): Promise<Item> {
    const item = await this.findById(id, tenantId);

    if (!item.trackInventory) {
      throw new BadRequestException('Cannot adjust stock for non-inventory items');
    }

    const newStock = item.stock + quantity;

    if (newStock < 0) {
      throw new BadRequestException('Stock cannot be negative');
    }

    await this.itemRepository.update(id, {
      stock: newStock,
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async getItemStats(tenantId: string): Promise<{
    total: number;
    active: number;
    inactive: number;
    products: number;
    services: number;
    lowStock: number;
    byCategory: Record<string, number>;
  }> {
    const items = await this.itemRepository.find({ where: { tenantId } });

    const byCategory: Record<string, number> = {};
    let active = 0;
    let inactive = 0;
    let products = 0;
    let services = 0;
    let lowStock = 0;

    items.forEach(item => {
      // Count by category
      const cat = item.category || 'Uncategorized';
      byCategory[cat] = (byCategory[cat] || 0) + 1;

      // Count by status
      if (item.status) {
        active++;
      } else {
        inactive++;
      }

      // Count by type
      if (item.itemType === ItemType.PRODUCT) {
        products++;
      } else {
        services++;
      }

      // Count low stock
      if (item.trackInventory && item.stock <= item.lowStockAlert) {
        lowStock++;
      }
    });

    return {
      total: items.length,
      active,
      inactive,
      products,
      services,
      lowStock,
      byCategory,
    };
  }

  async getCategories(tenantId: string): Promise<string[]> {
    const items = await this.itemRepository.find({
      where: { tenantId },
      select: ['category'],
    });

    const categories = new Set(items.map(i => i.category || 'Uncategorized'));
    return Array.from(categories);
  }
}
