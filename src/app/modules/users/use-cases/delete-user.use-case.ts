import { Injectable } from '@nestjs/common'
import { UsersService } from '../services/users.service'

@Injectable()
export class DeleteUserUseCase {
  constructor(private readonly service: UsersService) {}
  execute(...args: Parameters<UsersService['delete']>): ReturnType<UsersService['delete']> {
    return this.service.delete(...args)
  }
}
