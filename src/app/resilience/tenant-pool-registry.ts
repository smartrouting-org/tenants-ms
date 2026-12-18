import { BeforeApplicationShutdown, Injectable, Logger, OnApplicationShutdown, Optional } from '@nestjs/common'
import {
  PersistenceOverloaded,
  PersistenceUnavailable,
  ResilienceExecutor,
  TenantAccount,
  TenantDatabase,
  TenantPool,
  TenantPoolFactory,
  TenantRecords,
  RepositoryPort,
} from './contracts'
import { ResilienceSettings } from './settings'
import { untilDeadline, throwIfAborted } from './lifecycle'
import { PersistenceTelemetry, NullPersistenceTelemetry } from '../monitoring/persistence-telemetry'
interface Entry {
  pool: Promise<TenantPool>
  resolved?: TenantPool
  active: number
  lastUsed: number
  retiring?: Promise<void>
}
@Injectable()
export class TenantPoolRegistry implements BeforeApplicationShutdown, OnApplicationShutdown {
  private readonly logger = new Logger(TenantPoolRegistry.name)
  private readonly pools = new Map<string, Entry>()
  private stopping = false
  private shutdown?: Promise<void>
  private readonly timer: ReturnType<typeof setInterval>
  constructor(
    private readonly factory: TenantPoolFactory,
    private readonly executor: ResilienceExecutor,
    private readonly settings: ResilienceSettings,
    @Optional() private readonly telemetry: PersistenceTelemetry = new NullPersistenceTelemetry(),
  ) {
    this.timer = setInterval(
      () => {
        void this.evictIdle()
      },
      Math.min(settings.idleMs, 30000),
    )
    this.timer.unref()
    this.telemetry.sources({
      pools: () => {
        const entries = [...this.pools.values()]
        const stats = entries.map((e) => e.resolved?.stats?.()).filter((s): s is { open: number; busy: number } => Boolean(s))
        return {
          registered: entries.length,
          active: entries.reduce((n, e) => n + e.active, 0),
          initializing: entries.filter((e) => !e.resolved).length,
          ...(stats.length ? { open: stats.reduce((n, s) => n + s.open, 0), busy: stats.reduce((n, s) => n + s.busy, 0) } : {}),
        }
      },
    })
  }
  async get(account: TenantAccount): Promise<TenantDatabase> {
    const name = account.name
    const metadata = await this.run(
      account,
      async (pool, signal) => {
        await pool.health(signal)
        return pool
      },
      'health',
      true,
    )
    return { getRepository: <K extends keyof TenantRecords>(entity: K) => this.repository(account, entity, metadata) }
  }
  private async run<T>(
    account: TenantAccount,
    operation: (pool: TenantPool, signal: AbortSignal) => Promise<T>,
    operationName = 'operation',
    readOnly = false,
  ): Promise<T> {
    const name = account.name
    if (this.stopping) {
      this.telemetry.rejected(name, 'stopped')
      throw new PersistenceUnavailable('Servicio detenido')
    }
    // Initialization includes CREATE DATABASE and migrations: never replay it automatically.
    const retryReads = readOnly && Boolean(this.pools.get(name)?.resolved)
    return this.executor.execute(
      'tenant:' + name,
      async (signal) => {
        throwIfAborted(signal)
        if (this.stopping) throw new PersistenceUnavailable('Servicio detenido')
        let entry = this.pools.get(name)
        if (retryReads && !entry?.resolved) throw new PersistenceUnavailable('Pool no disponible; inicializa una nueva solicitud')
        if (entry?.retiring) {
          this.telemetry.rejected(name, 'capacity')
          throw new PersistenceOverloaded('Pool en cierre')
        }
        if (!entry) {
          if (this.pools.size >= this.settings.maxTenants) {
            this.telemetry.rejected(name, 'capacity')
            throw new PersistenceOverloaded('Límite de pools alcanzado')
          }
          entry = { pool: Promise.resolve().then(() => this.factory.create(account, signal)), active: 0, lastUsed: Date.now() }
          this.pools.set(name, entry)
        }
        const current = entry
        current.active++
        try {
          let pool: TenantPool
          try {
            pool = await current.pool
            current.resolved = pool
          } catch (error) {
            if (this.pools.get(name) === current) this.pools.delete(name)
            throw error
          }
          throwIfAborted(signal)
          return await operation(pool, signal)
        } finally {
          current.active--
          current.lastUsed = Date.now()
          if (this.stopping && current.active === 0) void this.retire(name, current, Date.now())
        }
      },
      operationName,
      retryReads ? 'read-only' : 'none',
    )
  }
  private repository<K extends keyof TenantRecords>(account: TenantAccount, entity: K, metadata: TenantPool): RepositoryPort<TenantRecords[K]> {
    const name = account.name
    return {
      create: (input) => metadata.repository(entity, new AbortController().signal).create(input),
      find: (options) => this.run(account, (pool, s) => pool.repository(entity, s).find(options), 'find', true),
      findOne: (options) => this.run(account, (pool, s) => pool.repository(entity, s).findOne(options), 'findOne', true),
      save: (value) => this.run(account, (pool, s) => pool.repository(entity, s).save(value), 'save'),
      update: (id, value) => this.run(account, (pool, s) => pool.repository(entity, s).update(id, value), 'update'),
    }
  }
  private retire(name: string, entry: Entry, deadline = Date.now() + this.settings.drainMs): Promise<void> {
    if (entry.retiring) return entry.retiring
    if (entry.active !== 0) return Promise.resolve()
    entry.retiring = (async () => {
      const pool = await entry.pool.catch(() => undefined)
      if (pool) {
        const controller = new AbortController()
        let failed = false
        const closing = Promise.resolve()
          .then(() => pool.close(controller.signal))
          .catch(() => {
            failed = true
          })
        if (!(await untilDeadline(closing, deadline)) || failed) {
          controller.abort()
          pool.forceClose()
        }
      }
      if (this.pools.get(name) === entry) this.pools.delete(name)
      this.executor.forget('tenant:' + name)
    })().catch(() => {
      this.logger.error('No se pudo cerrar pool tenant: ' + name)
      entry.retiring = undefined
    })
    return entry.retiring
  }
  private async evictIdle(): Promise<void> {
    await Promise.all(
      [...this.pools].filter(([, e]) => e.active === 0 && Date.now() - e.lastUsed >= this.settings.idleMs).map(([name, e]) => this.retire(name, e)),
    )
  }
  beforeApplicationShutdown(): Promise<void> {
    return this.onApplicationShutdown()
  }
  onApplicationShutdown(): Promise<void> {
    return (this.shutdown ??= this.shutdownWithinBudget())
  }
  private async shutdownWithinBudget(): Promise<void> {
    this.stopping = true
    clearInterval(this.timer)
    const deadline = Date.now() + this.settings.drainMs
    await this.executor.stop(deadline)
    await untilDeadline(
      Promise.all(
        [...this.pools].map(async ([name, e]) => {
          if (e.active === 0) await this.retire(name, e, deadline)
          else
            void e.pool.then(
              (pool) => pool.forceClose(),
              () => undefined,
            )
        }),
      ),
      deadline,
    )
    // A closing pool cannot extend the total shutdown budget.
    for (const entry of this.pools.values())
      void entry.pool.then(
        (pool) => pool.forceClose(),
        () => undefined,
      )
  }
}
