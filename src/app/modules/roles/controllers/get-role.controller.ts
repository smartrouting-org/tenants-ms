import { Controller, Patch, Post, Get, Param, Body, Delete } from '@nestjs/common'
import { CreateRoleDto, ReadRoleDto, UpdateRoleDto } from '../dtos/role.dto'
import { GetRoleUseCase } from '../use-cases/get-role.use-case'

@Controller('roles')
export class GetRoleController {
  constructor(private readonly useCase: GetRoleUseCase) {}
  @Get(':roleId')
  getRole(@Param('roleId') roleId: number): Promise<ReadRoleDto> {
    return this.useCase.execute(roleId)
  }
}
