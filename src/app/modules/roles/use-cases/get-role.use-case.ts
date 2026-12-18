import { Injectable } from '@nestjs/common'
import { RolesService } from '../services/roles.service'

@Injectable()
export class GetRoleUseCase {
  constructor(private readonly service: RolesService) {}
  execute(...args: Parameters<RolesService['get']>): ReturnType<RolesService['get']> {
    return this.service.get(...args)
  }
}
