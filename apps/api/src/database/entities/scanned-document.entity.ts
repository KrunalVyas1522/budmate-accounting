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

export enum DocumentType {
  INVOICE = 'INVOICE',
  RECEIPT = 'RECEIPT',
  BILL = 'BILL',
  EXPENSE_RECEIPT = 'EXPENSE_RECEIPT',
  BANK_STATEMENT = 'BANK_STATEMENT',
  GST_RETURN = 'GST_RETURN',
  TAX_DOCUMENT = 'TAX_DOCUMENT',
  CONTRACT = 'CONTRACT',
  ID_PROOF = 'ID_PROOF',
  ADDRESS_PROOF = 'ADDRESS_PROOF',
  OTHER = 'OTHER',
}

export enum DocumentStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  PROCESSED = 'PROCESSED',
  FAILED = 'FAILED',
  VERIFIED = 'VERIFIED',
}

export enum ExtractedDataStatus {
  PENDING_REVIEW = 'PENDING_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  MODIFIED = 'MODIFIED',
}

@Entity('scanned_documents')
@Index(['tenantId', 'status'])
@Index(['tenantId', 'documentType'])
@Index(['tenantId', 'uploadedAt'])
@Index(['tenantId', 'extractedEntityId'])
export class ScannedDocument {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid', name: 'tenant_id' })
  tenantId: string;

  @ManyToOne(() => Tenant, (tenant) => tenant.id, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'tenant_id' })
  tenant: Tenant;

  @Column({ type: 'varchar', length: 255, name: 'original_filename' })
  originalFilename: string;

  @Column({ type: 'varchar', length: 500, name: 'file_url' })
  fileUrl: string;

  @Column({ type: 'varchar', length: 100 })
  mimeType: string;

  @Column({ type: 'bigint', name: 'file_size' })
  fileSize: number;

  @Column({
    type: 'enum',
    enum: DocumentType,
    default: DocumentType.OTHER,
    name: 'document_type',
  })
  documentType: DocumentType;

  @Column({
    type: 'enum',
    enum: DocumentStatus,
    default: DocumentStatus.PENDING,
  })
  status: DocumentStatus;

  @Column({ type: 'int', default: 0, name: 'ocr_confidence_score' })
  ocrConfidenceScore: number;

  @Column({ type: 'text', nullable: true, name: 'ocr_raw_text' })
  ocrRawText: string;

  @Column({ type: 'jsonb', nullable: true, name: 'extracted_data' })
  extractedData: {
    vendorName?: string;
    vendorGstin?: string;
    invoiceNumber?: string;
    invoiceDate?: string;
    dueDate?: string;
    totalAmount?: number;
    taxAmount?: number;
    cgst?: number;
    sgst?: number;
    igst?: number;
    items?: Array<{
      description: string;
      hsnCode: string;
      quantity: number;
      rate: number;
      amount: number;
    }>;
    [key: string]: any;
  };

  @Column({
    type: 'enum',
    enum: ExtractedDataStatus,
    default: ExtractedDataStatus.PENDING_REVIEW,
    name: 'extracted_data_status',
  })
  extractedDataStatus: ExtractedDataStatus;

  @Column({ type: 'uuid', name: 'extracted_entity_id', nullable: true })
  extractedEntityId: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'extracted_entity_type' })
  extractedEntityType: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'extracted_vendor_name' })
  extractedVendorName: string;

  @Column({ type: 'varchar', length: 15, nullable: true, name: 'extracted_vendor_gstin' })
  extractedVendorGstin: string;

  @Column({ type: 'varchar', length: 50, nullable: true, name: 'extracted_invoice_number' })
  extractedInvoiceNumber: string;

  @Column({ type: 'date', nullable: true, name: 'extracted_invoice_date' })
  extractedInvoiceDate: Date;

  @Column({ type: 'decimal', precision: 12, scale: 2, nullable: true, name: 'extracted_total_amount' })
  extractedTotalAmount: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'varchar', length: 255, nullable: true, name: 'tags' })
  tags: string;

  // Audit Fields
  @Column({ type: 'uuid', name: 'uploaded_by' })
  uploadedBy: string;

  @ManyToOne(() => User, (user) => user.id)
  @JoinColumn({ name: 'uploaded_by' })
  uploader: User;

  @Column({ type: 'uuid', name: 'updated_by', nullable: true })
  updatedBy: string;

  @CreateDateColumn({ name: 'uploaded_at' })
  uploadedAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'processed_at' })
  processedAt: Date;

  @Column({ type: 'timestamp', nullable: true, name: 'verified_at' })
  verifiedAt: Date;

  @Column({ type: 'uuid', name: 'verified_by', nullable: true })
  verifiedBy: string;
}
