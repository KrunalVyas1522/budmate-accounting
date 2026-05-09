import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PurchasesController } from './purchases.controller';
import { PurchasesService } from './purchases.service';
import { Purchase } from '../database/entities/purchase.entity';
import { Contact } from '../database/entities/contact.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Purchase, Contact])],
  controllers: [PurchasesController],
  providers: [PurchasesService],
  exports: [PurchasesService],
})
export class PurchasesModule {}
