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
import { EmployeesService, CreateEmployeeData, UpdateEmployeeData } from './employees.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  EmployeeStatus,
  EmploymentType,
} from '../database/entities/employee.entity';

@ApiTags('Employees')
@Controller('employees')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new employee' })
  async create(@Body() createDto: CreateEmployeeData, @Request() req) {
    const tenantId = req.user.tenantId;
    const createdBy = req.user.userId;

    const employee = await this.employeesService.create({
      ...createDto,
      tenantId,
      createdBy,
    });

    return {
      success: true,
      data: employee,
      message: 'Employee created successfully',
    };
  }

  @Get()
  @ApiOperation({ summary: 'List all employees' })
  @ApiQuery({ name: 'status', required: false, enum: EmployeeStatus })
  @ApiQuery({ name: 'department', required: false })
  @ApiQuery({ name: 'employmentType', required: false, enum: EmploymentType })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(
    @Query('status') status?: EmployeeStatus,
    @Query('department') department?: string,
    @Query('employmentType') employmentType?: EmploymentType,
    @Query('search') search?: string,
    @Query('page') page = 1,
    @Query('limit') limit = 20,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;

    const result = await this.employeesService.findAll({
      tenantId,
      status,
      department,
      employmentType,
      search,
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      success: true,
      ...result,
    };
  }

  @Get('stats')
  @ApiOperation({ summary: 'Get employee statistics' })
  async getStats(@Request() req) {
    const tenantId = req.user.tenantId;
    const stats = await this.employeesService.getEmployeeStats(tenantId);

    return {
      success: true,
      data: stats,
    };
  }

  @Get('departments')
  @ApiOperation({ summary: 'Get all departments' })
  async getDepartments(@Request() req) {
    const tenantId = req.user.tenantId;
    const departments = await this.employeesService.getDepartments(tenantId);

    return {
      success: true,
      data: departments,
    };
  }

  @Get('enums')
  @ApiOperation({ summary: 'Get employee enum values' })
  getEnums() {
    return {
      success: true,
      data: {
        status: Object.values(EmployeeStatus),
        employmentType: Object.values(EmploymentType),
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get employee by ID' })
  async findOne(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    const employee = await this.employeesService.findById(id, tenantId);

    return {
      success: true,
      data: employee,
    };
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update employee' })
  async update(
    @Param('id') id: string,
    @Body() updateDto: UpdateEmployeeData,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const updatedBy = req.user.userId;

    const employee = await this.employeesService.update(id, tenantId, {
      ...updateDto,
      updatedBy,
    });

    return {
      success: true,
      data: employee,
      message: 'Employee updated successfully',
    };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete employee' })
  async remove(@Param('id') id: string, @Request() req) {
    const tenantId = req.user.tenantId;
    await this.employeesService.delete(id, tenantId);

    return {
      success: true,
      message: 'Employee deleted successfully',
    };
  }

  @Post(':id/terminate')
  @ApiOperation({ summary: 'Terminate employee' })
  async terminate(
    @Param('id') id: string,
    @Body('terminatedAt') terminatedAt: string,
    @Request() req,
  ) {
    const tenantId = req.user.tenantId;
    const employee = await this.employeesService.terminate(
      id,
      tenantId,
      new Date(terminatedAt),
    );

    return {
      success: true,
      data: employee,
      message: 'Employee terminated successfully',
    };
  }
}
