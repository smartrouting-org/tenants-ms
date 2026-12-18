export {
  ResilienceUnavailable as PersistenceUnavailable,
  ResilienceOverloaded as PersistenceOverloaded,
  ResilienceDeadline as PersistenceDeadline,
  ResilienceExecutor,
  type RetryPolicy,
} from '@shared/resilience'
export class PersistenceConflict extends Error {
  constructor(readonly original?: unknown) {
    super('Registro duplicado')
  }
}
export interface RoleRecord {
  id: number
  name: string
  description: string
  status: string
  createdAt: Date
  updatedAt: Date
}
export interface UserRecord {
  id: number
  email: string
  password: string
  roles: RoleRecord[]
  status: string
  createdAt: Date
  updatedAt: Date
}
export interface TenantAccount {
  id: number
  name: string
  email: string
  password: string
  dbHost: string
  dbName: string
  dbUser: string
  dbPassword: string
  dbPort: string
  createdAt: Date
  updatedAt: Date
}
export function isTenantAccount(account: UserRecord | TenantAccount): account is TenantAccount {
  return 'dbName' in account
}
export interface InValues<T> {
  readonly inValues: readonly T[]
}
export function inList<T>(values: readonly T[]): InValues<T> {
  return { inValues: values }
}
export type Criteria<T> = { [K in keyof T]?: T[K] | InValues<T[K]> }
export interface RepositoryPort<T> {
  create(input: Partial<T>): T
  find(options?: { where?: Criteria<T> }): Promise<T[]>
  findOne(options: { where: Criteria<T> }): Promise<T | null>
  save(value: Partial<T>): Promise<T>
  update(id: number, value: Partial<T>): Promise<void>
}
export interface TenantRecords {
  users: UserRecord
  roles: RoleRecord
}
export interface TenantDatabase {
  getRepository<K extends keyof TenantRecords>(name: K): RepositoryPort<TenantRecords[K]>
}
export interface TenantPool {
  health(signal: AbortSignal): Promise<void>
  repository<K extends keyof TenantRecords>(name: K, signal: AbortSignal): RepositoryPort<TenantRecords[K]>
  close(signal: AbortSignal): Promise<void>
  forceClose(): void
  stats?(): { open: number; busy: number }
}
export abstract class TenantPoolFactory {
  abstract create(account: TenantAccount, signal: AbortSignal): Promise<TenantPool>
}
export const CATALOG_REPOSITORY = Symbol('CATALOG_REPOSITORY')
