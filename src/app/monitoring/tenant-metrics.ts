import { Injectable } from '@nestjs/common'
import { Counter, Gauge, Histogram, Registry, collectDefaultMetrics } from '@prometheus-io/client'
import { PersistenceTelemetry, MetricSources } from './persistence-telemetry'
import { TenantDatabaseProbe } from './database-probe'

const kind = (scope: string) => (scope === 'mysql-server' ? 'server' : scope === 'catalog' ? 'catalog' : 'tenant')
@Injectable()
export class TenantMetrics extends PersistenceTelemetry {
  readonly registry = new Registry()
  private readers: MetricSources = {}
  private pending?: Promise<string>
  private readonly operations: Counter<'scope' | 'operation' | 'outcome'>
  private readonly duration: Histogram<'scope' | 'operation'>
  private readonly rejections: Counter<'scope' | 'reason'>
  private readonly transitions: Counter<'scope' | 'state'>
  private readonly circuits: Gauge<'scope' | 'state'>
  private readonly enabled: Gauge
  private readonly pools: Gauge<'kind'>
  private readonly connections: Gauge<'kind'>
  private readonly concurrency: Gauge<'kind'>
  private readonly dbUp: Gauge
  private readonly dbSections: Gauge<'section'>
  private readonly db: Record<string, Gauge | Counter> = {}
  private readonly http: Counter<'method' | 'status_class'>
  private readonly httpDuration: Histogram<'method'>
  constructor(private readonly probe: TenantDatabaseProbe) {
    super()
    this.registry.setDefaultLabels({ microservice: 'tenants-ms' })
    collectDefaultMetrics({ register: this.registry, prefix: 'tenant_' })
    const registers = [this.registry]
    this.operations = new Counter({
      name: 'tenant_db_operations_total',
      help: 'Completed logical persistence operations',
      labelNames: ['scope', 'operation', 'outcome'],
      registers,
    })
    this.duration = new Histogram({
      name: 'tenant_db_operation_duration_seconds',
      help: 'Logical persistence operation latency',
      labelNames: ['scope', 'operation'],
      buckets: [0.005, 0.01, 0.05, 0.1, 0.5, 1, 2, 5, 10, 30],
      registers,
    })
    this.rejections = new Counter({
      name: 'tenant_resilience_rejections_total',
      help: 'Requests rejected before executing I/O',
      labelNames: ['scope', 'reason'],
      registers,
    })
    this.transitions = new Counter({
      name: 'tenant_circuit_transitions_total',
      help: 'Actual circuit state transitions',
      labelNames: ['scope', 'state'],
      registers,
    })
    this.circuits = new Gauge({
      name: 'tenant_circuit_count',
      help: 'Current circuits grouped by scope and state',
      labelNames: ['scope', 'state'],
      registers,
    })
    this.enabled = new Gauge({ name: 'tenant_resilience_enabled', help: '1 if a resilience executor registered its metric sources', registers })
    this.pools = new Gauge({ name: 'tenant_db_pools', help: 'Tenant pool registry counts and active leases', labelNames: ['kind'], registers })
    this.connections = new Gauge({ name: 'tenant_db_pool_connections', help: 'Actual owned mysql2 tenant sessions', labelNames: ['kind'], registers })
    this.concurrency = new Gauge({
      name: 'tenant_resilience_concurrency',
      help: 'Actual active operations and configured process limit',
      labelNames: ['kind'],
      registers,
    })
    this.dbUp = new Gauge({ name: 'tenant_db_server_up', help: 'Last bounded MySQL monitor probe succeeded', registers })
    this.dbSections = new Gauge({
      name: 'tenant_db_collection_up',
      help: 'Per-section MySQL monitoring availability',
      labelNames: ['section'],
      registers,
    })
    for (const name of [
      'connections',
      'active_connections',
      'connection_limit',
      'size_bytes',
      'queries_total',
      'slow_queries_total',
      'lock_wait_milliseconds_total',
      'disk_reads_total',
      'cache_requests_total',
      'latency_operations_total',
      'query_seconds_total',
    ]) {
      const options = { name: 'tenant_db_server_' + name, help: 'MySQL statistic ' + name, registers }
      this.db[name] = name.endsWith('_total') ? new Counter(options) : new Gauge(options)
    }
    this.http = new Counter({
      name: 'tenant_http_requests_total',
      help: 'HTTP requests excluding the scrape endpoint',
      labelNames: ['method', 'status_class'],
      registers,
    })
    this.httpDuration = new Histogram({ name: 'tenant_http_duration_seconds', help: 'HTTP response duration', labelNames: ['method'], registers })
  }
  sources(readers: MetricSources): void {
    this.readers = { ...this.readers, ...readers }
    if (readers.circuits)
      for (const scope of ['tenant', 'catalog', 'server']) {
        for (const reason of ['capacity', 'circuit_open', 'stopped']) this.rejections.inc({ scope, reason }, 0)
        for (const state of ['open', 'closed', 'half_open']) this.transitions.inc({ scope, state }, 0)
      }
  }
  completed(scope: string, operation: string, outcome: 'success' | 'failure' | 'timeout', seconds: number): void {
    const label = ['health', 'find', 'findOne', 'save', 'update', 'operation'].includes(operation) ? operation : 'operation'
    for (const result of ['success', 'failure', 'timeout']) this.operations.inc({ scope: kind(scope), operation: label, outcome: result }, 0)
    this.operations.inc({ scope: kind(scope), operation: label, outcome })
    this.duration.observe({ scope: kind(scope), operation: label }, Math.max(0, seconds))
  }
  rejected(scope: string, reason: 'capacity' | 'circuit_open' | 'stopped'): void {
    this.rejections.inc({ scope: kind(scope), reason })
  }
  transition(scope: string, state: 'closed' | 'open' | 'half_open'): void {
    this.transitions.inc({ scope: kind(scope), state })
  }
  private async render(): Promise<string> {
    const reading = await this.probe.snapshot()
    this.dbUp.set(reading.up)
    this.dbSections.reset()
    for (const metric of Object.values(this.db)) {
      metric.reset()
      metric.remove()
    }
    for (const [section, value] of Object.entries(reading.sections)) this.dbSections.set({ section }, value)
    for (const [key, value] of Object.entries(reading.values)) {
      const metric = this.db[key]
      if (metric instanceof Counter) metric.inc(value)
      else if (metric) metric.set(value)
    }
    this.enabled.set(this.readers.circuits ? 1 : 0)
    this.circuits.reset()
    this.pools.reset()
    this.connections.reset()
    this.concurrency.reset()
    if (this.readers.circuits) {
      for (const scope of ['tenant', 'catalog', 'server']) for (const state of ['open', 'closed', 'half_open']) this.circuits.set({ scope, state }, 0)
      for (const c of this.readers.circuits()) this.circuits.inc({ scope: kind(c.scope), state: c.state })
    }
    if (this.readers.pools) {
      const p = this.readers.pools()
      this.pools.set({ kind: 'registered' }, p.registered)
      this.pools.set({ kind: 'active_leases' }, p.active)
      this.pools.set({ kind: 'initializing' }, p.initializing)
      if (p.open !== undefined && p.busy !== undefined) {
        this.connections.set({ kind: 'open' }, p.open)
        this.connections.set({ kind: 'busy' }, p.busy)
        this.connections.set({ kind: 'idle' }, Math.max(0, p.open - p.busy))
      }
    }
    if (this.readers.concurrency) {
      const c = this.readers.concurrency()
      this.concurrency.set({ kind: 'active' }, c.active)
      this.concurrency.set({ kind: 'limit' }, c.limit)
    }
    return this.registry.metrics()
  }
  metrics(): Promise<string> {
    return (this.pending ??= this.render().finally(() => {
      this.pending = undefined
    }))
  }
  middleware() {
    return (
      req: { url: string; method?: string },
      res: {
        statusCode: number
        setHeader(name: string, value: string): void
        end(body?: string): void
        once(event: string, callback: () => void): void
      },
      next: () => void,
    ): void => {
      if (req.url.split('?')[0] === '/metrics') {
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.end()
          return
        }
        void this.metrics()
          .then((body) => {
            res.setHeader('Content-Type', this.registry.contentType)
            res.end(body)
          })
          .catch(() => {
            res.statusCode = 503
            res.end('Metrics unavailable')
          })
        return
      }
      if (req.url.split('?')[0] === '/docs-json') {
        next()
        return
      }
      const method = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'].includes(req.method ?? '') ? req.method! : 'OTHER'
      const end = this.httpDuration.startTimer({ method })
      res.once('finish', () => {
        end()
        this.http.inc({ method, status_class: Math.floor(res.statusCode / 100) + 'xx' })
      })
      next()
    }
  }
}
