import { Global, Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'
import { ConfigModule } from '@nestjs/config'
import { ResilienceExecutor, TenantPoolFactory, CATALOG_REPOSITORY } from './contracts'
import { ResilienceSettings } from './settings'
import { OpossumExecutor } from './opossum-executor'
import { MysqlTenantPoolFactory, TenantProvisioner } from './mysql-pool-factory'
import { TypeormCatalogRepository } from './typeorm-repositories'
import { TenantPoolRegistry } from './tenant-pool-registry'
import { PersistenceHttpFilter } from './persistence-http.filter'
import { TenantMonitoringModule } from '../monitoring/monitoring.module'
@Global()
@Module({
  imports: [ConfigModule, TenantMonitoringModule],
  providers: [
    ResilienceSettings,
    TenantProvisioner,
    TenantPoolRegistry,
    { provide: ResilienceExecutor, useClass: OpossumExecutor },
    { provide: TenantPoolFactory, useClass: MysqlTenantPoolFactory },
    { provide: CATALOG_REPOSITORY, useClass: TypeormCatalogRepository },
    { provide: APP_FILTER, useClass: PersistenceHttpFilter },
  ],
  exports: [ResilienceExecutor, TenantPoolRegistry, CATALOG_REPOSITORY],
})
export class ResilienceModule {}
