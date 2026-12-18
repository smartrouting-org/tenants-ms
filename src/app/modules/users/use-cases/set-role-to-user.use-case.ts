import { Injectable } from '@nestjs/common'
import { UsersService } from '../services/users.service'

@Injectable()
export class SetRoleToUserUseCase {
  constructor(private readonly service: UsersService) {}
  execute(...args: Parameters<UsersService['setRoleToUser']>): ReturnType<UsersService['setRoleToUser']> {
    return this.service.setRoleToUser(...args)
  }
}
