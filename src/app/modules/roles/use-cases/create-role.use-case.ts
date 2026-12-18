import { Injectable } from '@nestjs/common'
import { RolesService } from '../services/roles.service'

@Injectable()
export class CreateRoleUseCase {
  constructor(private readonly service: RolesService) {}
  execute(...args: Parameters<RolesService['create']>): ReturnType<RolesService['create']> {
    return this.service.create(...args)
  }
}
