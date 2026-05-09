import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Tenant } from './tenant.entity';
import { User } from './user.entity';

export enum ItemType {
  PRODUCT = 'PRODUCT',
  SERVICE = 'SERVICE',
}

export enum ItemUnit {
  NOS = 'NOS',
  PCS = 'PCS',
  KG = 'KG',
  GM = 'GM',
  LTR = 'LTR',
  ML = 'ML',
  BOX = 'BOX',
  SET = 'SET',
  MTR = 'MTR',
  SQFT = 'SQFT',
  HRS = 'HRS',
  DAYS = 'DAYS',
  OTHER = 'OTHER',
}

@Entity('items')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'itemType'])
@Index(['tenantId', 'hsnCode'])
@Index(['tenantId', 'sku'])
export class Item {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 50, nullable: true })
  sku: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    type: 'enum',
    enum: ItemType,
    default: ItemType.PRODUCT,
    name: 'item_type',
  })
  itemType: ItemType;

  @Column({ type: 'varchar', length: 8, nullable: true, name: 'hsn_code' })
  hsnCode: string;

  @Column({
    type: 'enum',
    enum: ItemUnit,
    default: ItemUnit.NOS,
    name: 'unit',
  })
  unit: ItemUnit;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'sale_price' })
  salePrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, name: 'purchase_price' })
  purchasePrice: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, name: 'tax_rate' })
  taxRate: number;

  @Column({ type: 'boolean', default: true })
  status: boolean;

  // Inventory tracking (for products)
  @Column({ type: 'boolean', default: false, name: 'track_inventory' })
  trackInventory: boolean;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'opening_stock' })
  openingStock: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0 })
  stock: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, name: 'low_stock_alert' })
  lowStockAlert: number;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'category' })
  category: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  imageUrl: string;

  // Audit Fields
  @Column({ type: 'uuid', name: 'created_by' })
  createdBy: string;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'created_by' })
  creator: User;

  @Column({ type: 'uuid', name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
