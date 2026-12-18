import { Injectable } from '@nestjs/common'
import { RolesService } from '../services/roles.service'

@Injectable()
export class DeleteRoleUseCase {
  constructor(private readonly service: RolesService) {}
  execute(...args: Parameters<RolesService['delete']>): ReturnType<RolesService['delete']> {
    return this.service.delete(...args)
  }
}
