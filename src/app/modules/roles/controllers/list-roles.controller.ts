import { Controller, Patch, Post, Get, Param, Body, Delete } from '@nestjs/common'
import { CreateRoleDto, ReadRoleDto, UpdateRoleDto } from '../dtos/role.dto'
import { ListRolesUseCase } from '../use-cases/list-roles.use-case'

@Controller('roles')
export class ListRolesController {
  constructor(private readonly useCase: ListRolesUseCase) {}
  @Get()
  getRoles(): Promise<ReadRoleDto[]> {
    return this.useCase.execute()
  }
}
