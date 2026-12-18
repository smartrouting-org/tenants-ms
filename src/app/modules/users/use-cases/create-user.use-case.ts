import { Injectable } from '@nestjs/common'
import { UsersService } from '../services/users.service'

@Injectable()
export class CreateUserUseCase {
  constructor(private readonly service: UsersService) {}
  execute(...args: Parameters<UsersService['create']>): ReturnType<UsersService['create']> {
    return this.service.create(...args)
  }
}
