import { ConfigService } from '@nestjs/config'
import { Injectable } from '@nestjs/common'
@Injectable()
export class ResilienceSettings {
  readonly errorPercent: number
  readonly minimumRequests: number
  readonly windowMs: number
  readonly resetMs: number
  readonly operationMs: number
  readonly maxTenants: number
  readonly concurrency: number
  readonly tenantConcurrency: number
  readonly idleMs: number
  readonly drainMs: number
  readonly connectMs: number
  readonly poolSize: number
  readonly retryAttempts: number
  readonly retryBaseMs: number
  readonly retryMaxMs: number
  constructor(config: ConfigService) {
    const circuitValue = (key: string, legacyKey: string, fallback: number, max = 2147483647) => {
      const moduleKey = 'TENANTS_MS_' + key.slice('RESILIENCE_'.length)
      const raw = config.get(moduleKey) ?? config.get(key) ?? config.get(legacyKey) ?? fallback
      const n = Number(raw)
      if (!Number.isSafeInteger(n) || n <= 0 || n > max) throw new Error(moduleKey + ' / ' + key + ' inválido')
      return n
    }
    const value = (key: string, fallback: number, max = 2147483647) => {
      const n = Number(config.get(key) ?? fallback)
      if (!Number.isSafeInteger(n) || n <= 0 || n > max) throw new Error(key + ' inválido')
      return n
    }
    this.errorPercent = circuitValue('RESILIENCE_CB_ERROR_PERCENT', 'TENANT_CB_ERROR_PERCENT', 50, 99)
    this.minimumRequests = circuitValue('RESILIENCE_CB_MIN_REQUESTS', 'TENANT_CB_MIN_REQUESTS', 5)
    this.windowMs = circuitValue('RESILIENCE_CB_WINDOW_MS', 'TENANT_CB_WINDOW_MS', 10000)
    this.resetMs = circuitValue('RESILIENCE_CB_RESET_MS', 'TENANT_CB_RESET_MS', 30000)
    this.operationMs = value('TENANT_DB_OPERATION_TIMEOUT_MS', 10000)
    this.maxTenants = value('TENANT_CB_MAX_TENANTS', 100)
    this.concurrency = value('TENANT_DB_MAX_CONCURRENT', 20)
    this.tenantConcurrency = value('TENANT_DB_TENANT_CONCURRENT', 5)
    this.idleMs = value('TENANT_DB_IDLE_MS', 300000)
    this.drainMs = value('TENANT_DB_SHUTDOWN_MS', 15000)
    this.connectMs = Math.min(value('TENANT_DB_CONNECT_TIMEOUT_MS', 5000), this.operationMs)
    this.poolSize = value('TENANT_DB_POOL_SIZE', 5)
    this.retryAttempts = circuitValue('RESILIENCE_RETRY_ATTEMPTS', 'TENANT_DB_RETRY_ATTEMPTS', 3, 5)
    this.retryBaseMs = circuitValue('RESILIENCE_RETRY_BASE_MS', 'TENANT_DB_RETRY_BASE_MS', 100)
    this.retryMaxMs = circuitValue('RESILIENCE_RETRY_MAX_MS', 'TENANT_DB_RETRY_MAX_MS', 1000)
    if (this.retryMaxMs < this.retryBaseMs) throw new Error('RESILIENCE_RETRY_MAX_MS inválido')
  }
}
