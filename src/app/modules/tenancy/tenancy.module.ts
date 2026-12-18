import { ResilienceModule } from '../../resilience/resilience.module'
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ListTenantsController } from './controllers/list-tenants.controller'
import { ListTenantsUseCase } from './use-cases/list-tenants.use-case'
import { CreateTenantController } from './controllers/create-tenant.controller'
import { CreateTenantUseCase } from './use-cases/create-tenant.use-case'
import { Tenancy } from './entities/tenancy.entity'
import { TenantProvider } from './tenancy.provider'
import { TenancyService } from './services/tenancy.service'
import { TenantConnectionsService } from './tenant-connections.service'
@Module({
  imports: [ResilienceModule, TypeOrmModule.forFeature([Tenancy])],
  providers: [ListTenantsUseCase, CreateTenantUseCase, TenancyService, TenantProvider, TenantConnectionsService],
  controllers: [ListTenantsController, CreateTenantController],
  exports: [TenantProvider, TenancyService, TenantConnectionsService, TypeOrmModule],
})
export class TenancyModule {}
