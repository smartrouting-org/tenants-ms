export interface CircuitReading {
  scope: string
  state: 'closed' | 'open' | 'half_open'
}
export interface PoolReading {
  registered: number
  active: number
  initializing: number
  open?: number
  busy?: number
}
export interface MetricSources {
  circuits?: () => CircuitReading[]
  pools?: () => PoolReading
  concurrency?: () => { active: number; limit: number }
}
// Infrastructure observer: bounded labels only; no tenant IDs, SQL, credentials or parameters.
export abstract class PersistenceTelemetry {
  abstract completed(scope: string, operation: string, outcome: 'success' | 'failure' | 'timeout', seconds: number): void
  abstract rejected(scope: string, reason: 'capacity' | 'circuit_open' | 'stopped'): void
  abstract transition(scope: string, state: 'closed' | 'open' | 'half_open'): void
  abstract sources(readers: MetricSources): void
}
export class NullPersistenceTelemetry extends PersistenceTelemetry {
  completed(): void {
    return undefined
  }
  rejected(): void {
    return undefined
  }
  transition(): void {
    return undefined
  }
  sources(): void {
    return undefined
  }
}
