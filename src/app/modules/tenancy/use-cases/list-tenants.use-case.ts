import { Injectable } from '@nestjs/common'
import { TenancyService } from '../services/tenancy.service'

@Injectable()
export class ListTenantsUseCase {
  constructor(private readonly service: TenancyService) {}
  execute(...args: Parameters<TenancyService['findAll']>): ReturnType<TenancyService['findAll']> {
    return this.service.findAll(...args)
  }
}
