import { Inject, Injectable } from '@nestjs/common'
import { TenantPoolRegistry } from '../../resilience/tenant-pool-registry'
import { CATALOG_REPOSITORY, type RepositoryPort, type TenantAccount, type TenantDatabase } from '../../resilience/contracts'
@Injectable()
export class TenantConnectionsService {
  // tenant-circuit-breaker-v4
  constructor(
    private readonly registry: TenantPoolRegistry,
    @Inject(CATALOG_REPOSITORY) private readonly catalog: RepositoryPort<TenantAccount>,
  ) {}
  async get(name: string): Promise<TenantDatabase> {
    const account = await this.catalog.findOne({ where: { name } })
    if (!account) throw new Error('Tenant no encontrado')
    return this.registry.get(account)
  }
}
