import {
  IsEnum,
  IsString,
  IsOptional,
  IsEmail,
  Length,
  Matches,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ContactType } from '../../database/entities/contact.entity';

export class CreateContactDto {
  @ApiProperty({ enum: ContactType, example: ContactType.CUSTOMER })
  @IsEnum(ContactType)
  type: ContactType;

  @ApiProperty({ example: 'John Doe Enterprises' })
  @IsString()
  displayName: string;

  @ApiPropertyOptional({ example: 'John Doe Enterprises Pvt Ltd' })
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional({ example: '24AAAPS7892L1ZO' })
  @IsOptional()
  @IsString()
  @Length(15, 15)
  @Matches(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, {
    message: 'Invalid GSTIN format',
  })
  gstin?: string;

  @ApiPropertyOptional({ example: 'AAAPS7892L' })
  @IsOptional()
  @IsString()
  @Length(10, 10)
  @Matches(/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/, {
    message: 'Invalid PAN format',
  })
  pan?: string;

  @ApiPropertyOptional({ example: '+91-9876543210' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'contact@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  // Billing Address
  @ApiPropertyOptional({ example: '123 Business Street' })
  @IsOptional()
  @IsString()
  billingLine1?: string;

  @ApiPropertyOptional({ example: 'Floor 2' })
  @IsOptional()
  @IsString()
  billingLine2?: string;

  @ApiPropertyOptional({ example: 'Ahmedabad' })
  @IsOptional()
  @IsString()
  billingCity?: string;

  @ApiPropertyOptional({ example: 'Gujarat' })
  @IsOptional()
  @IsString()
  billingState?: string;

  @ApiPropertyOptional({ example: '380001' })
  @IsOptional()
  @IsString()
  billingPincode?: string;

  @ApiPropertyOptional({ example: 'India' })
  @IsOptional()
  @IsString()
  billingCountry?: string;

  // Shipping Address
  @ApiPropertyOptional({ example: '456 Delivery Road' })
  @IsOptional()
  @IsString()
  shippingLine1?: string;

  @ApiPropertyOptional({ example: 'Warehouse 3' })
  @IsOptional()
  @IsString()
  shippingLine2?: string;

  @ApiPropertyOptional({ example: 'Mumbai' })
  @IsOptional()
  @IsString()
  shippingCity?: string;

  @ApiPropertyOptional({ example: 'Maharashtra' })
  @IsOptional()
  @IsString()
  shippingState?: string;

  @ApiPropertyOptional({ example: '400001' })
  @IsOptional()
  @IsString()
  shippingPincode?: string;

  @ApiPropertyOptional({ example: 'India' })
  @IsOptional()
  @IsString()
  shippingCountry?: string;

  @ApiPropertyOptional({ example: 30, description: 'Payment terms in days' })
  @IsOptional()
  paymentTermsDays?: number;

  @ApiPropertyOptional({ example: 'Key customer from Gujarat' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: 0, description: 'Opening balance amount' })
  @IsOptional()
  openingBalance?: number;
}
