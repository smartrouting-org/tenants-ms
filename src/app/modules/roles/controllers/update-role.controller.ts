import { Controller, Patch, Post, Get, Param, Body, Delete } from '@nestjs/common'
import { CreateRoleDto, ReadRoleDto, UpdateRoleDto } from '../dtos/role.dto'
import { UpdateRoleUseCase } from '../use-cases/update-role.use-case'

@Controller('roles')
export class UpdateRoleController {
  constructor(private readonly useCase: UpdateRoleUseCase) {}
  @Patch(':roleId')
  updateRole(@Param('roleId') roleId: number, @Body() role: Partial<UpdateRoleDto>): Promise<ReadRoleDto> {
    return this.useCase.execute(roleId, role)
  }
}
