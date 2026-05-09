import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExpensesController } from './expenses.controller';
import { ExpensesService } from './expenses.service';
import { Expense } from '../database/entities/expense.entity';
import { Contact } from '../database/entities/contact.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Expense, Contact])],
  controllers: [ExpensesController],
  providers: [ExpensesService],
  exports: [ExpensesService],
})
export class ExpensesModule {}
