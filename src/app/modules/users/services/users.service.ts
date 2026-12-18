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
import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException, Scope } from '@nestjs/common'
import * as bcrypt from 'bcrypt'
import { status } from '../../../shared/entity-status.enum'
import { plainToInstance } from 'class-transformer'
import { TENANT_CONNECTION } from '../../tenancy/tenancy.provider'
import { CreateUserDto, ReadUserDto } from '../dtos'
// por cada request que se ejecute se crea una nueva instancia
// de esta clase con sus dependencias
@Injectable({ scope: Scope.REQUEST })
export class UsersService {
  private readonly userRepository: RepositoryPort<UserRecord>
  private readonly roleRepository: RepositoryPort<RoleRecord>
  constructor(
    @Inject(TENANT_CONNECTION)
    connection: TenantDatabase,
  ) {
    this.userRepository = connection.getRepository('users')
    this.roleRepository = connection.getRepository('roles')
  }
  async create(createUserDto: CreateUserDto): Promise<ReadUserDto> {
    const roleNames = [...new Set(createUserDto.roles ?? ['GENERAL'])]
    const roles = await this.roleRepository.find({
      where: { name: inList(roleNames), status: status.ACTIVE },
    })
    const missingRoles = roleNames.filter((name) => !roles.some((role) => role.name === name))
    if (missingRoles.length) {
      throw new BadRequestException(`Roles not found or inactive: ${missingRoles.join(', ')}`)
    }
    const newUser: UserRecord = this.userRepository.create({ ...createUserDto, roles })
    const hashPassword = await bcrypt.hash(createUserDto.password, 10)
    newUser.password = hashPassword
    try {
      const createdUser = await this.userRepository.save(newUser)
      return plainToInstance(ReadUserDto, createdUser)
    } catch (error) {
      if (error instanceof PersistenceConflict) {
        throw new ConflictException('A user with this email already exists')
      }
      throw error
    }
  }
  async findByEmail(email: string) {
    return this.userRepository.findOne({ where: { email } })
  }
  findAll() {
    return this.userRepository.find({})
  }
  async update(id: number, user: UserRecord): Promise<void> {
    await this.userRepository.update(id, user)
  }
  async delete(id: number): Promise<void> {
    const userExist: UserRecord = await this.userRepository.findOne({
      where: { id, status: status.ACTIVE },
    })
    if (!userExist) {
      throw new NotFoundException('user not found')
    }
    await this.userRepository.update(id, { status: 'INACTIVE' })
  }
  async setRoleToUser(userId: number, roleId: number) {
    const userExist: UserRecord = await this.userRepository.findOne({
      where: { id: userId, status: status.ACTIVE },
    })
    if (!userExist) {
      throw new NotFoundException('user not found')
    }
    const roleExist: RoleRecord = await this.roleRepository.findOne({
      where: { id: roleId, status: status.ACTIVE },
    })
    if (!roleExist) {
      throw new NotFoundException('role not found')
    }
    userExist.roles = [...userExist.roles, roleExist]
    await this.userRepository.save(userExist)
    return true
  }
}
