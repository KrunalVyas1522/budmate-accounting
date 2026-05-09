import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { appConfig, databaseConfig } from './config';
import { DatabaseModule } from './database/database.module';

// Feature modules
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TenantsModule } from './tenants/tenants.module';
import { EmailModule } from './email/email.module';
import { ContactsModule } from './contacts/contacts.module';
import { InvoicesModule } from './invoices/invoices.module';
import { ExpensesModule } from './expenses/expenses.module';
import { PurchasesModule } from './purchases/purchases.module';
import { EmployeesModule } from './employees/employees.module';
import { PayrollModule } from './payroll/payroll.module';
import { PaymentsModule } from './payments/payments.module';
import { BankAccountsModule } from './bank-accounts/bank-accounts.module';
import { CrmModule } from './crm/crm.module';
import { ComplianceModule } from './compliance/compliance.module';
import { DocumentsModule } from './documents/documents.module';
import { ItemsModule } from './items/items.module';

@Module({
  imports: [
    // Configuration
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig],
      validationSchema: appConfig.schema,
    }),
    
    // Rate limiting
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),
    
    // Database
    DatabaseModule,
    
    // Feature modules
    AuthModule,
    UsersModule,
    TenantsModule,
    EmailModule,
    ContactsModule,
    InvoicesModule,
    ExpensesModule,
    PurchasesModule,
    EmployeesModule,
    PayrollModule,
    PaymentsModule,
    BankAccountsModule,
    CrmModule,
    ComplianceModule,
    DocumentsModule,
    ItemsModule,
  ],
})
export class AppModule {}
