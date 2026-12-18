import { BadRequestException, Provider, Scope } from '@nestjs/common'
import { REQUEST } from '@nestjs/core'
import { Request } from 'express'
import { TenancyService } from './services/tenancy.service'
import { TenantConnectionsService } from './tenant-connections.service'

export const TENANT_CONNECTION = 'TENANT_CONNECTION'

export const TenantProvider: Provider = {
  provide: TENANT_CONNECTION,
  inject: [REQUEST, TenancyService, TenantConnectionsService],
  scope: Scope.REQUEST,
  useFactory: async (req: Request, tenants: TenancyService, connections: TenantConnectionsService) => {
    const name = req.params.tenant
    if (typeof name !== 'string' || !(await tenants.findOne(name))) {
      throw new BadRequestException('This tenant does not exist')
    }
    return connections.get(name)
  },
}
