import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common'
import { ApiOperation, ApiTags } from '@nestjs/swagger'
import { CreateTenantDto } from '../dtos/create-tenant.dto'
import { ReadTenantDto } from '../dtos/read-tenant.dto'
import { TenancyService } from '../services/tenancy.service'

@ApiTags('tenants')
@Controller('tenants')
export class TenancyController {
  constructor(private readonly tenantService: TenancyService) {}

  // @Roles(Role.ADMIN)
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all tenants' })
  findAll(): Promise<ReadTenantDto[]> {
    return this.tenantService.findAll()
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'create a tenant' })
  create(@Body() tenant: CreateTenantDto): Promise<ReadTenantDto> {
    return this.tenantService.create(tenant)
  }
  // @Post('login')
  // // @UsePipes(ValidationPipe)
  // async validateUserByEmail(@Body() authLoginUserDto: AuthLoginUserDto) {
  //   debugger;
  //   const { email, password } = authLoginUserDto;
  //   return await this.tenantService.validateTenantByEmail(email, password);
  // }
}
