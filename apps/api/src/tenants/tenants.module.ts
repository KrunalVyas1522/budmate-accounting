import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TenantsService } from './tenants.service';
import { Tenant } from '../database/entities/tenant.entity';
import { TenantMembership } from '../database/entities/tenant-membership.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Tenant, TenantMembership])],
  providers: [TenantsService],
  exports: [TenantsService],
})
export class TenantsModule {}
