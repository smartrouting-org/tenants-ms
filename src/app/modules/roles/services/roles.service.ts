import {
  PersistenceConflict,
  inList,
  isTenantAccount,
  type TenantDatabase,
  type RepositoryPort,
  type UserRecord,
  type RoleRecord,
  type TenantAccount,
} from '../../../resilience/contracts'
import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common'
import { plainToInstance } from 'class-transformer'
import { CreateRoleDto, ReadRoleDto, UpdateRoleDto } from '../dtos/role.dto'
import { TENANT_CONNECTION } from '../../tenancy/tenancy.provider'
@Injectable()
export class RolesService {
  // constructor(
  //   @InjectRepository(Role) private _roleRepository: Repository<Role>,
  // ) {}
  private readonly roleRepository: RepositoryPort<RoleRecord>
  constructor(
    @Inject(TENANT_CONNECTION)
    connection: TenantDatabase,
  ) {
    this.roleRepository = connection.getRepository('roles')
  }
  async get(roleId: number): Promise<ReadRoleDto> {
    if (!roleId) {
      throw new BadRequestException('roleId is required')
    }
    const role: RoleRecord = await this.roleRepository.findOne({
      where: { id: roleId, status: 'ACTIVE' },
    })
    if (!role) {
      throw new NotFoundException('role not found')
    }
    return plainToInstance(ReadRoleDto, role)
  }
  async getAll(): Promise<ReadRoleDto[]> {
    const roles: RoleRecord[] = await this.roleRepository.find({
      where: { status: 'ACTIVE' },
    })
    return roles.map((role: RoleRecord) => plainToInstance(ReadRoleDto, role))
  }
  async create(createRoleDto: Partial<CreateRoleDto>): Promise<ReadRoleDto> {
    const newRole: RoleRecord = await this.roleRepository.save(createRoleDto)
    return plainToInstance(ReadRoleDto, newRole)
  }
  async update(roleId: number, role: Partial<UpdateRoleDto>): Promise<ReadRoleDto> {
    const foundRole: RoleRecord = await this.roleRepository.findOne({
      where: { id: roleId, status: 'ACTIVE' },
    })
    if (!foundRole) {
      throw new NotFoundException('role not found')
    }
    foundRole.name = role.name
    foundRole.description = role.description
    const updatedRole: RoleRecord = await this.roleRepository.save(foundRole)
    return plainToInstance(ReadRoleDto, updatedRole)
  }
  async delete(roleId: number): Promise<void> {
    const roleExists: RoleRecord = await this.roleRepository.findOne({
      where: { id: roleId, status: 'ACTIVE' },
    })
    if (!roleExists) {
      throw new NotFoundException('role not found')
    }
    await this.roleRepository.update(roleId, { status: 'INACTIVE' })
  }
}
