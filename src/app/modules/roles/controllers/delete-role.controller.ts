import { Controller, Patch, Post, Get, Param, Body, Delete } from '@nestjs/common'
import { CreateRoleDto, ReadRoleDto, UpdateRoleDto } from '../dtos/role.dto'
import { DeleteRoleUseCase } from '../use-cases/delete-role.use-case'

@Controller('roles')
export class DeleteRoleController {
  constructor(private readonly useCase: DeleteRoleUseCase) {}
  @Delete(':roleId')
  deleteRole(@Param('roleId') roleId: number) {
    return this.useCase.execute(roleId)
  }
}
