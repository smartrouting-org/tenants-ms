import { Injectable } from '@nestjs/common'
import { RolesService } from '../services/roles.service'

@Injectable()
export class ListRolesUseCase {
  constructor(private readonly service: RolesService) {}
  execute(...args: Parameters<RolesService['getAll']>): ReturnType<RolesService['getAll']> {
    return this.service.getAll(...args)
  }
}
