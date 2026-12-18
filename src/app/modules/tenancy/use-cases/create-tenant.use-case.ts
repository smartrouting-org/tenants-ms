import { Injectable } from '@nestjs/common'
import { TenancyService } from '../services/tenancy.service'

@Injectable()
export class CreateTenantUseCase {
  constructor(private readonly service: TenancyService) {}
  execute(...args: Parameters<TenancyService['create']>): ReturnType<TenancyService['create']> {
    return this.service.create(...args)
  }
}
