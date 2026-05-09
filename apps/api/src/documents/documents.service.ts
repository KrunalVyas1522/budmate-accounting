import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, Between } from 'typeorm';
import {
  ScannedDocument,
  DocumentType,
  DocumentStatus,
  ExtractedDataStatus,
} from '../database/entities/scanned-document.entity';

export interface CreateDocumentData {
  tenantId: string;
  originalFilename: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  documentType?: DocumentType;
  notes?: string;
  tags?: string;
  uploadedBy: string;
}

export interface UpdateDocumentData {
  documentType?: DocumentType;
  extractedData?: ScannedDocument['extractedData'];
  extractedDataStatus?: ExtractedDataStatus;
  extractedEntityId?: string;
  extractedEntityType?: string;
  notes?: string;
  tags?: string;
}

export interface ProcessOCRData {
  ocrRawText: string;
  ocrConfidenceScore: number;
  extractedData: ScannedDocument['extractedData'];
  extractedVendorName?: string;
  extractedVendorGstin?: string;
  extractedInvoiceNumber?: string;
  extractedInvoiceDate?: Date;
  extractedTotalAmount?: number;
}

export interface FindAllDocumentsOptions {
  tenantId: string;
  status?: DocumentStatus;
  documentType?: DocumentType;
  extractedDataStatus?: ExtractedDataStatus;
  search?: string;
  dateFrom?: Date;
  dateTo?: Date;
  skip?: number;
  take?: number;
}

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(ScannedDocument)
    private readonly documentRepository: Repository<ScannedDocument>,
  ) {}

  async create(data: CreateDocumentData): Promise<ScannedDocument> {
    const document = this.documentRepository.create({
      ...data,
      documentType: data.documentType || DocumentType.OTHER,
      status: DocumentStatus.PENDING,
      extractedDataStatus: ExtractedDataStatus.PENDING_REVIEW,
      ocrConfidenceScore: 0,
    });

    return this.documentRepository.save(document);
  }

  async findAll(options: FindAllDocumentsOptions): Promise<{
    data: ScannedDocument[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      tenantId,
      status,
      documentType,
      extractedDataStatus,
      search,
      dateFrom,
      dateTo,
      skip = 0,
      take = 20,
    } = options;

    const where: any = { tenantId };

    if (status) {
      where.status = status;
    }

    if (documentType) {
      where.documentType = documentType;
    }

    if (extractedDataStatus) {
      where.extractedDataStatus = extractedDataStatus;
    }

    if (search) {
      where.originalFilename = Like(`%${search}%`);
    }

    if (dateFrom && dateTo) {
      where.uploadedAt = Between(dateFrom, dateTo);
    }

    const [data, total] = await this.documentRepository.findAndCount({
      where,
      skip,
      take,
      order: { uploadedAt: 'DESC' },
      relations: ['uploader'],
    });

    return {
      data,
      total,
      page: Math.floor(skip / take) + 1,
      limit: take,
    };
  }

  async findById(id: string, tenantId: string): Promise<ScannedDocument> {
    const document = await this.documentRepository.findOne({
      where: { id, tenantId },
      relations: ['uploader'],
    });

    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    return document;
  }

  async update(
    id: string,
    tenantId: string,
    data: UpdateDocumentData,
    updatedBy: string,
  ): Promise<ScannedDocument> {
    await this.findById(id, tenantId);

    await this.documentRepository.update(id, {
      ...data,
      updatedBy,
    });

    return this.findById(id, tenantId);
  }

  async delete(id: string, tenantId: string): Promise<void> {
    const document = await this.findById(id, tenantId);
    await this.documentRepository.remove(document);
  }

  async processOCR(
    id: string,
    tenantId: string,
    data: ProcessOCRData,
  ): Promise<ScannedDocument> {
    const document = await this.findById(id, tenantId);

    if (document.status === DocumentStatus.PROCESSED) {
      throw new BadRequestException('Document is already processed');
    }

    await this.documentRepository.update(id, {
      status: DocumentStatus.PROCESSED,
      processedAt: new Date(),
      ocrRawText: data.ocrRawText,
      ocrConfidenceScore: data.ocrConfidenceScore,
      extractedData: data.extractedData,
      extractedVendorName: data.extractedVendorName,
      extractedVendorGstin: data.extractedVendorGstin,
      extractedInvoiceNumber: data.extractedInvoiceNumber,
      extractedInvoiceDate: data.extractedInvoiceDate,
      extractedTotalAmount: data.extractedTotalAmount,
    });

    return this.findById(id, tenantId);
  }

  async verifyExtractedData(
    id: string,
    tenantId: string,
    verifiedBy: string,
    extractedEntityId?: string,
    extractedEntityType?: string,
  ): Promise<ScannedDocument> {
    const document = await this.findById(id, tenantId);

    if (document.status !== DocumentStatus.PROCESSED) {
      throw new BadRequestException('Document must be processed before verification');
    }

    await this.documentRepository.update(id, {
      status: DocumentStatus.VERIFIED,
      verifiedAt: new Date(),
      verifiedBy,
      extractedDataStatus: ExtractedDataStatus.APPROVED,
      extractedEntityId,
      extractedEntityType,
    });

    return this.findById(id, tenantId);
  }

  async rejectExtractedData(
    id: string,
    tenantId: string,
    reason?: string,
  ): Promise<ScannedDocument> {
    const document = await this.findById(id, tenantId);

    await this.documentRepository.update(id, {
      extractedDataStatus: ExtractedDataStatus.REJECTED,
      notes: reason ? `${document.notes || ''}\nRejected: ${reason}`.trim() : document.notes,
    });

    return this.findById(id, tenantId);
  }

  async markAsFailed(
    id: string,
    tenantId: string,
    errorMessage: string,
  ): Promise<ScannedDocument> {
    const document = await this.findById(id, tenantId);

    await this.documentRepository.update(id, {
      status: DocumentStatus.FAILED,
      notes: errorMessage,
    });

    return this.findById(id, tenantId);
  }

  async getDocumentStats(tenantId: string): Promise<{
    total: number;
    pending: number;
    processing: number;
    processed: number;
    verified: number;
    failed: number;
    byType: Record<DocumentType, number>;
    pendingReview: number;
    approved: number;
    rejected: number;
  }> {
    const documents = await this.documentRepository.find({ where: { tenantId } });

    const byType = {} as Record<DocumentType, number>;
    Object.values(DocumentType).forEach(type => {
      byType[type] = 0;
    });

    let pending = 0;
    let processing = 0;
    let processed = 0;
    let verified = 0;
    let failed = 0;
    let pendingReview = 0;
    let approved = 0;
    let rejected = 0;

    documents.forEach(doc => {
      byType[doc.documentType]++;

      switch (doc.status) {
        case DocumentStatus.PENDING:
          pending++;
          break;
        case DocumentStatus.PROCESSING:
          processing++;
          break;
        case DocumentStatus.PROCESSED:
          processed++;
          break;
        case DocumentStatus.VERIFIED:
          verified++;
          break;
        case DocumentStatus.FAILED:
          failed++;
          break;
      }

      switch (doc.extractedDataStatus) {
        case ExtractedDataStatus.PENDING_REVIEW:
          pendingReview++;
          break;
        case ExtractedDataStatus.APPROVED:
          approved++;
          break;
        case ExtractedDataStatus.REJECTED:
          rejected++;
          break;
      }
    });

    return {
      total: documents.length,
      pending,
      processing,
      processed,
      verified,
      failed,
      byType,
      pendingReview,
      approved,
      rejected,
    };
  }

  async getDocumentsByEntity(
    tenantId: string,
    entityType: string,
    entityId: string,
  ): Promise<ScannedDocument[]> {
    return this.documentRepository.find({
      where: {
        tenantId,
        extractedEntityType: entityType,
        extractedEntityId: entityId,
      },
      order: { uploadedAt: 'DESC' },
    });
  }

  async getDocumentsPendingReview(
    tenantId: string,
    skip = 0,
    take = 20,
  ): Promise<{
    data: ScannedDocument[];
    total: number;
  }> {
    const [data, total] = await this.documentRepository.findAndCount({
      where: {
        tenantId,
        status: DocumentStatus.PROCESSED,
        extractedDataStatus: ExtractedDataStatus.PENDING_REVIEW,
      },
      skip,
      take,
      order: { processedAt: 'DESC' },
    });

    return { data, total };
  }
}
