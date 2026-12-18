import { CATALOG_REPOSITORY } from '../../../resilience/contracts'
import { Inject } from '@nestjs/common'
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
import { ConflictException, Injectable } from '@nestjs/common'
import * as bcrypt from 'bcrypt'
import { CreateTenantDto } from '../dtos/create-tenant.dto'
import { ReadTenantDto } from '../dtos/read-tenant.dto'
import { plainToInstance } from 'class-transformer'
@Injectable()
export class TenancyService {
  constructor(
    @Inject(CATALOG_REPOSITORY)
    private readonly tenantRepository: RepositoryPort<TenantAccount>,
  ) {}
  async findAll(): Promise<ReadTenantDto[]> {
    const tenants = await this.tenantRepository.find()
    return tenants.map((tenant) => plainToInstance(ReadTenantDto, tenant))
  }
  async findOne(name: string) {
    return await this.tenantRepository.findOne({ where: { name } })
  }
  async findByEmail(email: string) {
    return await this.tenantRepository.findOne({ where: { email } })
  }
  async create(tenant: CreateTenantDto): Promise<ReadTenantDto> {
    const existingByName = await this.tenantRepository.findOne({ where: { name: tenant.name } })
    if (existingByName) throw new ConflictException('Ya existe un tenant con ese nombre')
    const existingByEmail = await this.tenantRepository.findOne({ where: { email: tenant.email } })
    if (existingByEmail) throw new ConflictException('Ya existe un tenant con ese correo')
    const existingDatabaseUser = await this.tenantRepository.findOne({ where: { dbUser: tenant.dbUser } })
    if (existingDatabaseUser) throw new ConflictException('El usuario de base de datos ya está asignado a otro tenant')
    const newTenant: TenantAccount = this.tenantRepository.create(tenant)
    const hashPassword = await bcrypt.hash(tenant.password, 10)
    newTenant.password = hashPassword
    let createdTenant: TenantAccount
    try {
      createdTenant = await this.tenantRepository.save(newTenant)
    } catch (error) {
      const duplicate = error as {
        code?: string
        driverError?: {
          code?: string
        }
      }
      if (duplicate.code === 'ER_DUP_ENTRY' || duplicate.driverError?.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('Ya existe un tenant con ese nombre o correo')
      }
      throw error
    }
    return plainToInstance(ReadTenantDto, createdTenant)
  }
}
