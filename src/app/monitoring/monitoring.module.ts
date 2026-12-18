import { Global, Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TenantMetrics } from './tenant-metrics'
import { TenantDatabaseProbe } from './database-probe'
import { PersistenceTelemetry } from './persistence-telemetry'
@Global()
@Module({
  imports: [ConfigModule],
  providers: [TenantDatabaseProbe, TenantMetrics, { provide: PersistenceTelemetry, useExisting: TenantMetrics }],
  exports: [TenantMetrics, PersistenceTelemetry],
})
export class TenantMonitoringModule {}
