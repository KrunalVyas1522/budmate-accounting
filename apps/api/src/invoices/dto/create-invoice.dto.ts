import {
  IsUUID,
  IsDateString,
  IsOptional,
  IsString,
  IsNumber,
  Min,
  ValidateNested,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InvoiceItemDto } from './invoice-item.dto';

export class CreateInvoiceDto {
  @ApiProperty({ example: 'uuid-of-customer', description: 'Customer ID' })
  @IsUUID()
  customerId: string;

  @ApiProperty({ example: '2024-01-15', description: 'Invoice date' })
  @IsDateString()
  invoiceDate: string;

  @ApiProperty({ example: '2024-02-15', description: 'Due date' })
  @IsDateString()
  dueDate: string;

  @ApiProperty({ type: [InvoiceItemDto], description: 'Invoice line items' })
  @ValidateNested({ each: true })
  @Type(() => InvoiceItemDto)
  @ArrayMinSize(1)
  items: InvoiceItemDto[];

  @ApiPropertyOptional({ example: 0, description: 'Overall discount amount' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiPropertyOptional({ example: 'Thank you for your business!' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 'Payment due within 30 days' })
  @IsOptional()
  @IsString()
  termsAndConditions?: string;
}
