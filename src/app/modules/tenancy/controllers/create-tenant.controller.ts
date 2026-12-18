import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { CreateTenantDto } from '../dtos/create-tenant.dto'
import { ReadTenantDto } from '../dtos/read-tenant.dto'
import { CreateTenantUseCase } from '../use-cases/create-tenant.use-case'

@ApiTags('tenants')
@Controller('tenants')
export class CreateTenantController {
  constructor(private readonly useCase: CreateTenantUseCase) {}
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'create a tenant' })
  create(@Body() tenant: CreateTenantDto): Promise<ReadTenantDto> {
    return this.useCase.execute(tenant)
  }
}
