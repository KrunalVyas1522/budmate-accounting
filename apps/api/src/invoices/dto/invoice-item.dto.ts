import {
  IsString,
  IsNumber,
  IsOptional,
  Min,
  Length,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class InvoiceItemDto {
  @ApiProperty({ example: 'Product Name or Service Description' })
  @IsString()
  description: string;

  @ApiProperty({ example: '8517', description: 'HSN/SAC Code' })
  @IsString()
  @Length(2, 8)
  hsnCode: string;

  @ApiProperty({ example: 2, description: 'Quantity' })
  @IsNumber()
  @Min(0.01)
  quantity: number;

  @ApiProperty({ example: 'pieces', description: 'Unit of measure' })
  @IsString()
  unit: string;

  @ApiProperty({ example: 10000.0, description: 'Rate per unit' })
  @IsNumber()
  @Min(0)
  rate: number;

  @ApiProperty({ example: 18, description: 'GST tax rate percentage' })
  @IsNumber()
  @Min(0)
  taxRate: number;

  @ApiPropertyOptional({ example: 0, description: 'Discount amount' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;
}
