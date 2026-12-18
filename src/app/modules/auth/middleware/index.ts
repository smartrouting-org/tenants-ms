import { BadRequestException, Injectable, NestMiddleware } from '@nestjs/common'
import { NextFunction, Request, Response } from 'express'
import { TenancyService } from '../../tenancy/services/tenancy.service'
import { TenantConnectionsService } from '../../tenancy/tenant-connections.service'

@Injectable()
export class AuthenticationMiddleware implements NestMiddleware {
  constructor(
    private readonly tenants: TenancyService,
    private readonly connections: TenantConnectionsService,
  ) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const name = req.params.tenant
    if (typeof name !== 'string' || !(await this.tenants.findOne(name))) {
      throw new BadRequestException('This tenant does not exist')
    }
    await this.connections.get(name)
    next()
  }
}
