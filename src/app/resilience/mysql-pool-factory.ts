import { Injectable, Logger } from '@nestjs/common'
import { createHash } from 'node:crypto'
import { ConfigService } from '@nestjs/config'
import { DataSource } from 'typeorm'
import * as mysql from 'mysql2'
import { User } from '../modules/users/entities/user.entity'
import { Role } from '../modules/roles/entities/role.entity'
import { TenantAccount, TenantPool, TenantPoolFactory, PersistenceOverloaded, PersistenceUnavailable } from './contracts'
import { ResilienceSettings } from './settings'
import { TenantSchema1800000000000 } from './tenant-schema.migration'
import { mysqlSession, destroyMysqlSession } from './mysql-session'
import { tenantRepository } from './typeorm-repositories'
import { throwIfAborted } from './lifecycle'

// Owns all sockets created for this tenant, including initialization/migrations.
export class MysqlSocketOwner {
  private readonly sockets = new Set<mysql.PoolConnection>()
  private readonly busy = new Set<mysql.PoolConnection>()
  private closed = false
  readonly driver = {
    ...mysql,
    createPool: (options: mysql.PoolOptions) => {
      const pool = mysql.createPool(options)
      pool.on('acquire', (client) => this.busy.add(client))
      pool.on('release', (client) => this.busy.delete(client))
      pool.on('connection', (client) => {
        if (this.closed) {
          destroyMysqlSession(client)
          return
        }
        this.sockets.add(client)
        const remove = () => {
          this.sockets.delete(client)
          this.busy.delete(client)
        }
        client.once('end', remove)
        client.once('error', remove)
        const transport = (client as unknown as { stream?: { once(event: 'close', listener: () => void): void } }).stream
        transport?.once('close', remove)
      })
      return pool
    },
  }
  forceClose(): void {
    this.closed = true
    for (const client of this.sockets) destroyMysqlSession(client)
    this.sockets.clear()
    this.busy.clear()
  }
  stats(): { open: number; busy: number } {
    return { open: this.sockets.size, busy: this.busy.size }
  }
}
@Injectable()
export class TenantProvisioner {
  constructor(private readonly config: ConfigService) {}
  async provision(account: TenantAccount, pool: DataSource, signal: AbortSignal): Promise<void> {
    if (!/^tenant_[a-zA-Z0-9_]{1,56}$/.test(account.dbName) || !/^[a-zA-Z0-9_]{1,32}$/.test(account.dbUser))
      throw new Error('Nombre o usuario de base tenant inválido')
    const admin = new DataSource({
      type: 'mysql',
      host: this.config.get('TENANTS_MS_DB_HOST'),
      port: Number(this.config.get('TENANTS_MS_DB_PORT') ?? 3306),
      username: this.config.get('TENANTS_MS_PROVISIONER_USER'),
      password: this.config.get('TENANTS_MS_PROVISIONER_PASSWORD'),
      connectTimeout: 5000,
      extra: { allowPublicKeyRetrieval: !Number(this.config.get('TENANTS_MS_DB_SSL')) },
    })
    await admin.initialize()
    try {
      await this.provisionWithAdmin(admin, account, pool, signal)
    } finally {
      if (admin.isInitialized) await admin.destroy()
    }
  }
  async provisionWithAdmin(admin: DataSource, account: TenantAccount, pool: DataSource, signal: AbortSignal): Promise<void> {
    if (!/^tenant_[a-zA-Z0-9_]{1,56}$/.test(account.dbName) || !/^[a-zA-Z0-9_]{1,32}$/.test(account.dbUser))
      throw new Error('Nombre o usuario de base tenant inválido')
    const user = account.dbUser.toLowerCase()
    if (
      [this.config.get('TENANTS_MS_DB_USER'), this.config.get('TENANTS_MS_PROVISIONER_USER')].some(
        (reserved) => String(reserved ?? '').toLowerCase() === user,
      )
    ) {
      throw new Error('El usuario de base tenant debe ser distinto de las cuentas de aplicación y provisionamiento')
    }
    const lock = createHash('sha256')
      .update('tenant-bootstrap:' + account.dbName)
      .digest('hex')
    await mysqlSession(admin, signal, async (runner) => {
      const rows: { acquired: number }[] = await runner.query('SELECT GET_LOCK(?, 5) AS acquired', [lock])
      if (Number(rows[0]?.acquired) !== 1) throw new PersistenceOverloaded('Aprovisionamiento tenant ocupado')
      let failed = false
      let failure: unknown
      try {
        throwIfAborted(signal)
        await runner.query('CREATE DATABASE IF NOT EXISTS ' + admin.driver.escape(account.dbName))
        await runner.query('CREATE USER IF NOT EXISTS ?@? IDENTIFIED BY ?', [account.dbUser, '%', account.dbPassword])
        await runner.query('ALTER USER ?@? IDENTIFIED BY ?', [account.dbUser, '%', account.dbPassword])
        await runner.query('REVOKE ALL PRIVILEGES, GRANT OPTION FROM ?@?', [account.dbUser, '%'])
        await runner.query('GRANT ALL PRIVILEGES ON ' + admin.driver.escape(account.dbName) + '.* TO ?@?', [account.dbUser, '%'])
        throwIfAborted(signal)
        await pool.initialize()
        throwIfAborted(signal)
        await pool.runMigrations({ transaction: 'none' })
      } catch (error) {
        failed = true
        failure = error
      } finally {
        // On abort mysqlSession destroys the physical session, releasing GET_LOCK.
        if (!signal.aborted) {
          try {
            await runner.query('SELECT RELEASE_LOCK(?)', [lock])
          } catch (error) {
            destroyMysqlSession(await runner.connect())
            if (!failed) {
              failed = true
              failure = error
            }
          }
        }
      }
      if (failed) throw failure
    })
  }
}
@Injectable()
export class MysqlTenantPoolFactory extends TenantPoolFactory {
  private readonly logger = new Logger(MysqlTenantPoolFactory.name)
  constructor(
    private readonly config: ConfigService,
    private readonly settings: ResilienceSettings,
    private readonly provisioner: TenantProvisioner,
  ) {
    super()
  }
  async create(account: TenantAccount, signal: AbortSignal): Promise<TenantPool> {
    const name = account.name
    throwIfAborted(signal)
    if (!/^tenant_[a-zA-Z0-9_]{1,56}$/.test(account.dbName) || !/^[a-zA-Z0-9_]{1,32}$/.test(account.dbUser)) {
      throw new PersistenceUnavailable('Credenciales o nombre de base tenant inválidos')
    }
    const owner = new MysqlSocketOwner()
    const source = new DataSource({
      type: 'mysql',
      driver: owner.driver,
      host: account.dbHost,
      port: Number(account.dbPort),
      username: account.dbUser,
      password: account.dbPassword,
      database: account.dbName,
      ssl: Boolean(Number(this.config.get('TENANTS_MS_DB_SSL'))),
      connectTimeout: this.settings.connectMs,
      extra: {
        connectionLimit: this.settings.poolSize,
        waitForConnections: false,
        enableKeepAlive: true,
        allowPublicKeyRetrieval: !Number(this.config.get('TENANTS_MS_DB_SSL')),
      },
      entities: [User, Role],
      synchronize: false,
      migrations: [TenantSchema1800000000000],
    })
    let rejectAbort: (error: unknown) => void = () => undefined
    const aborted = new Promise<never>((_, reject) => {
      rejectAbort = reject
    })
    const abort = () => {
      owner.forceClose()
      rejectAbort(signal.reason)
    }
    signal.addEventListener('abort', abort, { once: true })
    const provisioning = this.provisioner.provision(account, source, signal)
    void provisioning
      .finally(() => {
        if (signal.aborted && source.isInitialized) void source.destroy().catch(() => undefined)
      })
      .catch(() => undefined)
    try {
      await Promise.race([provisioning, aborted])
      throwIfAborted(signal)
      return {
        health: (s) => mysqlSession(source, s, (runner) => runner.query('SELECT 1')).then(() => undefined),
        repository: (entity, s) => tenantRepository(source, entity, s),
        forceClose: () => owner.forceClose(),
        stats: () => owner.stats(),
        close: async (s) => {
          const force = () => owner.forceClose()
          s.addEventListener('abort', force, { once: true })
          try {
            if (s.aborted) owner.forceClose()
            if (source.isInitialized) await source.destroy()
          } finally {
            s.removeEventListener('abort', force)
          }
        },
      }
    } catch (error) {
      owner.forceClose()
      if (source.isInitialized) void source.destroy().catch(() => this.logger.error('Error al cerrar pool fallido'))
      throw signal.aborted ? signal.reason : error
    } finally {
      signal.removeEventListener('abort', abort)
    }
  }
}
