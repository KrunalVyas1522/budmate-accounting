import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InvoicesService } from './invoices.service';
import { InvoicesController } from './invoices.controller';
import { Invoice } from '../database/entities/invoice.entity';
import { Contact } from '../database/entities/contact.entity';
import { Tenant } from '../database/entities/tenant.entity';
import { ContactsService } from '../contacts/contacts.service';
import { EmailService } from '../email/email.service';

@Module({
  imports: [TypeOrmModule.forFeature([Invoice, Contact, Tenant])],
  controllers: [InvoicesController],
  providers: [InvoicesService, ContactsService, EmailService],
  exports: [InvoicesService],
})
export class InvoicesModule {}
