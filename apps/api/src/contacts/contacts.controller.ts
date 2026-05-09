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
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ContactsService } from './contacts.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateContactDto, UpdateContactDto, FindContactsDto } from './dto';

@ApiTags('Contacts')
@Controller('contacts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new contact (customer/vendor)' })
  @ApiResponse({ status: 201, description: 'Contact created successfully' })
  @ApiResponse({ status: 400, description: 'Invalid GSTIN or duplicate' })
  async create(@Body() createDto: CreateContactDto, @Request() req) {
    const contact = await this.contactsService.create({
      ...createDto,
      tenantId: req.user.tenantId,
    });
    return {
      success: true,
      data: contact,
      message: 'Contact created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all contacts with pagination and filters' })
  @ApiResponse({ status: 200, description: 'List of contacts' })
  async findAll(@Query() query: FindContactsDto, @Request() req) {
    const result = await this.contactsService.findAll({
      tenantId: req.user.tenantId,
      type: query.type,
      status: query.status,
      search: query.search,
      skip: ((query.page || 1) - 1) * (query.limit || 20),
      take: query.limit || 20,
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
  @ApiOperation({ summary: 'Get contact by ID' })
  @ApiResponse({ status: 200, description: 'Contact details' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async findOne(@Param('id') id: string, @Request() req) {
    const contact = await this.contactsService.findById(id, req.user.tenantId);
    return {
      success: true,
      data: contact,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update contact details' })
  @ApiResponse({ status: 200, description: 'Contact updated' })
  @ApiResponse({ status: 404, description: 'Contact not found' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateContactDto,
    @Request() req,
  ) {
    const contact = await this.contactsService.update(
      id,
      req.user.tenantId,
      updateDto,
    );
    return {
      success: true,
      data: contact,
      message: 'Contact updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Soft delete contact (mark as inactive)' })
  @ApiResponse({ status: 200, description: 'Contact deactivated' })
  async remove(@Param('id') id: string, @Request() req) {
    await this.contactsService.delete(id, req.user.tenantId);
    return {
      success: true,
      message: 'Contact deactivated successfully',
    };
  }
}
