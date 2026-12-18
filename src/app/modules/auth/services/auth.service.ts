import {
  PersistenceConflict,
  inList,
  isTenantAccount,
  type TenantDatabase,
  type RepositoryPort,
  type UserRecord,
  type RoleRecord,
  type TenantAccount,
} from '../../../resilience/contracts'
import { Injectable } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import * as bcrypt from 'bcrypt'
import { RoleType } from '../../roles/roletype.enum'
import { PayloadToken } from '../models/token.model'
import { TenancyService } from '../../tenancy/services/tenancy.service'
import { TenantConnectionsService } from '../../tenancy/tenant-connections.service'
@Injectable()
export class AuthService {
  constructor(
    private tenancyService: TenancyService,
    private connections: TenantConnectionsService,
    private jwtService: JwtService,
  ) {}
  async validate(email: string, password: string, tenant?: string) {
    if (tenant) {
      if (!(await this.tenancyService.findOne(tenant))) return null
      const connection = await this.connections.get(tenant)
      const user = await connection.getRepository('users').findOne({
        where: { email },
      })
      if (!user) return null
      const isMatch = await bcrypt.compare(password, user.password)
      if (user && isMatch) {
        return user
      }
    } else {
      const tenancy: TenantAccount = (await this.tenancyService.findByEmail(email)) as TenantAccount
      if (!tenancy) return null
      const isMatch = await bcrypt.compare(password, tenancy.password)
      if (tenancy && isMatch) {
        return tenancy
      }
    }
    return null
  }
  generateJwtToken(user) {
    const payload: PayloadToken = {
      roles: isTenantAccount(user) ? [RoleType.TENANT] : user.roles.map((r) => r.name as RoleType),
      sub: user.id,
    }
    return {
      access_token: this.jwtService.sign(payload),
      user,
    }
  }
}
