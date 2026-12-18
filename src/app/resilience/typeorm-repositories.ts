import { DataSource, In, type EntityTarget, type ObjectLiteral } from 'typeorm'
import { Injectable } from '@nestjs/common'
import { User } from '../modules/users/entities/user.entity'
import { Role } from '../modules/roles/entities/role.entity'
import { Tenancy } from '../modules/tenancy/entities/tenancy.entity'
import { Criteria, RepositoryPort, ResilienceExecutor, TenantAccount, TenantRecords } from './contracts'
import { mysqlSession } from './mysql-session'

function where<T>(criteria?: Criteria<T>): ObjectLiteral | undefined {
  return (
    criteria &&
    Object.fromEntries(
      Object.entries(criteria).map(([key, value]) => [
        key,
        value && typeof value === 'object' && 'inValues' in value ? In((value as { inValues: unknown[] }).inValues) : value,
      ]),
    )
  )
}
export function repository<T>(source: DataSource, entity: EntityTarget<ObjectLiteral>, signal: AbortSignal): RepositoryPort<T> {
  return {
    create: (input) => source.getRepository(entity).create(input) as T,
    find: (options) => mysqlSession(source, signal, (r) => r.manager.getRepository(entity).find({ where: where(options?.where) })) as Promise<T[]>,
    findOne: (options) =>
      mysqlSession(source, signal, (r) => r.manager.getRepository(entity).findOne({ where: where(options.where) })) as Promise<T | null>,
    save: (value) => mysqlSession(source, signal, (r) => r.manager.getRepository(entity).save(value)) as Promise<T>,
    update: async (id, value) => {
      await mysqlSession(source, signal, (r) => r.manager.getRepository(entity).update(id, value))
    },
  }
}
export function tenantRepository<K extends keyof TenantRecords>(source: DataSource, name: K, signal: AbortSignal): RepositoryPort<TenantRecords[K]> {
  return repository(source, name === 'users' ? User : Role, signal)
}
@Injectable()
export class TypeormCatalogRepository implements RepositoryPort<TenantAccount> {
  constructor(
    private readonly source: DataSource,
    private readonly executor: ResilienceExecutor,
  ) {}
  create(input: Partial<TenantAccount>): TenantAccount {
    return this.source.getRepository(Tenancy).create(input)
  }
  find(options?: { where?: Criteria<TenantAccount> }): Promise<TenantAccount[]> {
    return this.executor.execute('catalog', (signal) => repository<TenantAccount>(this.source, Tenancy, signal).find(options), 'find', 'read-only')
  }
  findOne(options: { where: Criteria<TenantAccount> }): Promise<TenantAccount | null> {
    return this.executor.execute(
      'catalog',
      (signal) => repository<TenantAccount>(this.source, Tenancy, signal).findOne(options),
      'findOne',
      'read-only',
    )
  }
  save(value: Partial<TenantAccount>): Promise<TenantAccount> {
    return this.executor.execute('catalog', (signal) => repository<TenantAccount>(this.source, Tenancy, signal).save(value), 'save')
  }
  update(id: number, value: Partial<TenantAccount>): Promise<void> {
    return this.executor.execute('catalog', (signal) => repository<TenantAccount>(this.source, Tenancy, signal).update(id, value), 'update')
  }
}
