import { Controller, Patch, Post, Get, Param, Body, Delete } from '@nestjs/common'
import { CreateRoleDto, ReadRoleDto, UpdateRoleDto } from '../dtos/role.dto'
import { CreateRoleUseCase } from '../use-cases/create-role.use-case'

@Controller('roles')
export class CreateRoleController {
  constructor(private readonly useCase: CreateRoleUseCase) {}
  @Post()
  createRole(@Body() createRoleDto: Partial<CreateRoleDto>): Promise<ReadRoleDto> {
    return this.useCase.execute(createRoleDto)
  }
}
