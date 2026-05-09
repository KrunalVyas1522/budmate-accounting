import { PartialType } from '@nestjs/mapped-types';
import { CreateContactDto } from './create-contact.dto';
import { IsEnum, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { ContactStatus } from '../../database/entities/contact.entity';

export class UpdateContactDto extends PartialType(CreateContactDto) {
  @ApiPropertyOptional({ enum: ContactStatus, example: ContactStatus.INACTIVE })
  @IsOptional()
  @IsEnum(ContactStatus)
  status?: ContactStatus;
}
