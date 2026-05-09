import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ComplianceController } from './compliance.controller';
import { ComplianceService } from './compliance.service';
import { GSTReturn } from '../database/entities/gst-return.entity';
import { ComplianceReminder } from '../database/entities/compliance-reminder.entity';

@Module({
  imports: [TypeOrmModule.forFeature([GSTReturn, ComplianceReminder])],
  controllers: [ComplianceController],
  providers: [ComplianceService],
  exports: [ComplianceService],
})
export class ComplianceModule {}
