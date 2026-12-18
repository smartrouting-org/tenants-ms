import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { CreateTenantDto } from '../dtos/create-tenant.dto'
import { ReadTenantDto } from '../dtos/read-tenant.dto'
import { ListTenantsUseCase } from '../use-cases/list-tenants.use-case'

@ApiTags('tenants')
@Controller('tenants')
export class ListTenantsController {
  constructor(private readonly useCase: ListTenantsUseCase) {}
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all tenants' })
  findAll(): Promise<ReadTenantDto[]> {
    return this.useCase.execute()
  }
}
