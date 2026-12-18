import { Controller, Patch, Post, Get, Param, Body, Delete } from '@nestjs/common'
import { CreateRoleDto, ReadRoleDto, UpdateRoleDto } from '../dtos/role.dto'
import { RolesService } from '../services/roles.service'

@Controller('roles')
export class RolesController {
  constructor(private readonly _roleService: RolesService) {}

  @Get(':roleId')
  getRole(@Param('roleId') roleId: number): Promise<ReadRoleDto> {
    return this._roleService.get(roleId)
  }
  @Get()
  getRoles(): Promise<ReadRoleDto[]> {
    return this._roleService.getAll()
  }
  @Post()
  createRole(@Body() createRoleDto: Partial<CreateRoleDto>): Promise<ReadRoleDto> {
    return this._roleService.create(createRoleDto)
  }
  @Patch(':roleId')
  updateRole(@Param('roleId') roleId: number, @Body() role: Partial<UpdateRoleDto>): Promise<ReadRoleDto> {
    return this._roleService.update(roleId, role)
  }
  @Delete(':roleId')
  deleteRole(@Param('roleId') roleId: number) {
    return this._roleService.delete(roleId)
  }
}
