import { Injectable } from '@nestjs/common'
import { RolesService } from '../services/roles.service'

@Injectable()
export class UpdateRoleUseCase {
  constructor(private readonly service: RolesService) {}
  execute(...args: Parameters<RolesService['update']>): ReturnType<RolesService['update']> {
    return this.service.update(...args)
  }
}
