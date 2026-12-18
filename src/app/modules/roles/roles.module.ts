import { Module } from '@nestjs/common'
import { TenancyModule } from '../tenancy/tenancy.module'
import { GetRoleController } from './controllers/get-role.controller'
import { GetRoleUseCase } from './use-cases/get-role.use-case'
import { ListRolesController } from './controllers/list-roles.controller'
import { ListRolesUseCase } from './use-cases/list-roles.use-case'
import { CreateRoleController } from './controllers/create-role.controller'
import { CreateRoleUseCase } from './use-cases/create-role.use-case'
import { UpdateRoleController } from './controllers/update-role.controller'
import { UpdateRoleUseCase } from './use-cases/update-role.use-case'
import { DeleteRoleController } from './controllers/delete-role.controller'
import { DeleteRoleUseCase } from './use-cases/delete-role.use-case'
import { RolesService } from './services/roles.service'

@Module({
  imports: [TenancyModule],
  controllers: [GetRoleController, ListRolesController, CreateRoleController, UpdateRoleController, DeleteRoleController],
  providers: [GetRoleUseCase, ListRolesUseCase, CreateRoleUseCase, UpdateRoleUseCase, DeleteRoleUseCase, RolesService],
})
export class RolesModule {}
