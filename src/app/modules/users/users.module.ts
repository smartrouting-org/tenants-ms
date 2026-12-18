import { Module } from '@nestjs/common'
import { ListUsersController } from './controllers/list-users.controller'
import { ListUsersUseCase } from './use-cases/list-users.use-case'
import { CreateUserController } from './controllers/create-user.controller'
import { CreateUserUseCase } from './use-cases/create-user.use-case'
import { DeleteUserController } from './controllers/delete-user.controller'
import { DeleteUserUseCase } from './use-cases/delete-user.use-case'
import { SetRoleToUserController } from './controllers/set-role-to-user.controller'
import { SetRoleToUserUseCase } from './use-cases/set-role-to-user.use-case'
import { UsersService } from './services/users.service'
import { TenancyModule } from '../tenancy/tenancy.module'

@Module({
  imports: [TenancyModule],
  controllers: [ListUsersController, CreateUserController, DeleteUserController, SetRoleToUserController],
  providers: [ListUsersUseCase, CreateUserUseCase, DeleteUserUseCase, SetRoleToUserUseCase, UsersService],
  exports: [UsersService],
})
export class UsersModule {}
