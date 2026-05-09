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
  DocumentsService,
  CreateDocumentData,
  UpdateDocumentData,
  ProcessOCRData,
} from './documents.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  DocumentType,
  DocumentStatus,
  ExtractedDataStatus,
} from '../database/entities/scanned-document.entity';

@ApiTags('Documents')
@Controller('documents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new document record' })
  async create(@Body() createDto: CreateDocumentData, @Request() req) {
    const tenantId = req.user.tenantId;
    const uploadedBy = req.user.userId;

    const document = await this.documentsService.create({
      ...createDto,
      tenantId,
      uploadedBy,
    });

    return {
      success: true,
      data: document,
      message: 'Document created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all documents' })
  @ApiQuery({ name: 'status', required: false, enum: DocumentStatus })
  @ApiQuery({ name: 'documentType', required: false, enum: DocumentType })
  @ApiQuery({ name: 'extractedDataStatus', required: false, enum: ExtractedDataStatus })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('status') status?: DocumentStatus,
    @Query('documentType') documentType?: DocumentType,
    @Query('extractedDataStatus') extractedDataStatus?: ExtractedDataStatus,
    @Query('search') search?: string,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.documentsService.findAll({
      tenantId,
      status,
      documentType,
      extractedDataStatus,
      search,
      dateFrom: dateFrom ? new Date(dateFrom) : undefined,
      dateTo: dateTo ? new Date(dateTo) : undefined,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('pending-review')
  @ApiOperation({ summary: 'Get documents pending OCR review' })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async getPendingReview(
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.documentsService.getDocumentsPendingReview(
      tenantId,
      (page - 1) * limit,
      limit,
    );

    return {
      success: true,
      data: result.data,
      total: result.total,
      page,
      limit,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get document statistics' })
  async getStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.documentsService.getDocumentStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get document enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        documentType: Object.values(DocumentType),
        status: Object.values(DocumentStatus),
        extractedDataStatus: Object.values(ExtractedDataStatus),
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const document = await this.documentsService.findById(id, tenantId);

    return {
      success: true,
      data: document,
    };
  }

  @Get('by-entity/:type/:entityId')
  @ApiOperation({ summary: 'Get documents by entity type and ID' })
  async getByEntity(
    @Param('type') entityType: string,
    @Param('entityId') entityId: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const documents = await this.documentsService.getDocumentsByEntity(
      tenantId,
      entityType,
      entityId,
    );

    return {
      success: true,
      data: documents,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update document' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateDocumentData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const document = await this.documentsService.update(id, tenantId, updateDto, updatedBy);

    return {
      success: true,
      data: document,
      message: 'Document updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete document' })
  async remove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.documentsService.delete(id, tenantId);

    return {
      success: true,
      message: 'Document deleted successfully',
    };
  }

  @Post(':id/process-ocr')
  @ApiOperation({ summary: 'Process OCR on document' })
  async processOCR(
    @Param('id') id: string,
    @Body() processDto: ProcessOCRData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const document = await this.documentsService.processOCR(id, tenantId, processDto);

    return {
      success: true,
      data: document,
      message: 'Document processed successfully',
    };
  }

  @Post(':id/verify')
  @ApiOperation({ summary: 'Verify extracted data' })
  async verify(
    @Param('id') id: string,
    @Body('extractedEntityId') extractedEntityId: string,
    @Body('extractedEntityType') extractedEntityType: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const verifiedBy = req.user.userId;

    const document = await this.documentsService.verifyExtractedData(
      id,
      tenantId,
      verifiedBy,
      extractedEntityId,
      extractedEntityType,
    );

    return {
      success: true,
      data: document,
      message: 'Document verified successfully',
    };
  }

  @Post(':id/reject')
  @ApiOperation({ summary: 'Reject extracted data' })
  async reject(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const document = await this.documentsService.rejectExtractedData(id, tenantId, reason);

    return {
      success: true,
      data: document,
      message: 'Extracted data rejected',
    };
  }

  @Post(':id/fail')
  @ApiOperation({ summary: 'Mark document as failed' })
  async markFailed(
    @Param('id') id: string,
    @Body('errorMessage') errorMessage: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const document = await this.documentsService.markAsFailed(id, tenantId, errorMessage);

    return {
      success: true,
      data: document,
      message: 'Document marked as failed',
    };
  }
}
