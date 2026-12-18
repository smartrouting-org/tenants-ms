import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { createConnection, type Connection } from 'mysql2/promise'

export interface DatabaseReading {
  up: number
  sections: Record<string, number>
  values: Record<string, number>
}
@Injectable()
export class TenantDatabaseProbe {
  constructor(private readonly config: ConfigService) {}
  async snapshot(): Promise<DatabaseReading> {
    const result: DatabaseReading = { up: 0, sections: {}, values: {} }
    if (this.config.get('TENANT_METRICS_DB_ENABLED') === '0') return result
    let client: Connection | undefined
    let expired = false
    const destroy = () => {
      client?.destroy()
      ;(client as unknown as { connection?: { stream?: { destroy(): void } } })?.connection?.stream?.destroy()
    }
    const work = (async () => {
      const useSsl = Boolean(Number(this.config.get('TENANTS_MS_DB_SSL')))
      client = await createConnection({
        host: this.config.get('TENANTS_MS_DB_HOST'),
        port: Number(this.config.get('TENANTS_MS_DB_PORT') ?? 3306),
        user: this.config.get('TENANTS_MS_DB_USER'),
        password: this.config.get('TENANTS_MS_DB_PASSWORD'),
        database: this.config.get('TENANTS_MS_DB_NAME'),
        connectTimeout: 1000,
        ssl: useSsl ? { rejectUnauthorized: true } : undefined,
      })
      if (expired) {
        destroy()
        return
      }
      const query = async (sql: string, values: unknown[] = []): Promise<any[]> => {
        if (expired) throw new Error('Probe deadline')
        const [rows] = await client!.query({ sql, timeout: 1000 }, values)
        return rows as any[]
      }
      await query('SELECT 1')
      result.up = 1
      const sample = (name: string, value: unknown) => {
        const n = Number(value)
        if (value !== undefined && Number.isFinite(n) && n >= 0) result.values[name] = n
      }
      const section = async (name: string, read: () => Promise<void>) => {
        try {
          await read()
          result.sections[name] = 1
        } catch {
          result.sections[name] = 0
        }
      }
      await section('status', async () => {
        const rows = await query('SHOW GLOBAL STATUS')
        const status = Object.fromEntries(rows.map((r) => [r.Variable_name, r.Value]))
        for (const [metric, key] of Object.entries({
          connections: 'Threads_connected',
          active_connections: 'Threads_running',
          queries_total: 'Questions',
          slow_queries_total: 'Slow_queries',
          lock_wait_milliseconds_total: 'Innodb_row_lock_time',
          disk_reads_total: 'Innodb_buffer_pool_reads',
          cache_requests_total: 'Innodb_buffer_pool_read_requests',
        }))
          sample(metric, status[key])
      })
      await section('sessions', async () => {
        sample('connection_limit', (await query('SELECT @@max_connections AS value'))[0]?.value)
      })
      await section('database', async () => {
        const rows = await query('SELECT coalesce(sum(DATA_LENGTH + INDEX_LENGTH),0) AS value FROM information_schema.TABLES WHERE TABLE_SCHEMA=?', [
          this.config.get('TENANTS_MS_DB_NAME'),
        ])
        sample('size_bytes', rows[0]?.value)
      })
      await section('statements', async () => {
        const rows = await query(
          'SELECT coalesce(sum(COUNT_STAR),0) AS calls, coalesce(sum(SUM_TIMER_WAIT),0)/1000000000000 AS seconds FROM performance_schema.events_statements_summary_by_digest WHERE SCHEMA_NAME=?',
          [this.config.get('TENANTS_MS_DB_NAME')],
        )
        sample('latency_operations_total', rows[0]?.calls)
        sample('query_seconds_total', rows[0]?.seconds)
      })
    })()
    let timer: ReturnType<typeof setTimeout> | undefined
    try {
      await Promise.race([
        work,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            expired = true
            destroy()
            reject(new Error('Probe deadline'))
          }, 3000)
        }),
      ])
      return result
    } catch {
      return { up: 0, sections: {}, values: {} }
    } finally {
      clearTimeout(timer)
      expired = true
      destroy()
      void work.catch(() => undefined)
    }
  }
}
