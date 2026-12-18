import { Injectable, Logger, Optional } from '@nestjs/common'
import { ResilienceEngine } from '@shared/resilience'
import { ResilienceSettings } from './settings'
import { isAvailabilityFailure, isServerFailure } from './availability'
import { PersistenceTelemetry, NullPersistenceTelemetry } from '../monitoring/persistence-telemetry'
@Injectable()
export class OpossumExecutor extends ResilienceEngine {
  constructor(settings: ResilienceSettings, @Optional() telemetry: PersistenceTelemetry = new NullPersistenceTelemetry()) {
    super(
      { ...settings, maxScopes: settings.maxTenants, scopeConcurrency: settings.tenantConcurrency },
      {
        sharedScope: 'mysql-server',
        isTransient: isServerFailure,
        isSharedFailure: isServerFailure,
        isScopeFailure: isAvailabilityFailure,
        observer: telemetry,
        logger: new Logger(OpossumExecutor.name),
      },
    )
  }
}
