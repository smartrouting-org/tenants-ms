import { Injectable } from '@nestjs/common'
import { AuthService } from '../services/auth.service'

@Injectable()
export class LoginAuthUseCase {
  constructor(private readonly service: AuthService) {}
  execute(...args: Parameters<AuthService['generateJwtToken']>): ReturnType<AuthService['generateJwtToken']> {
    return this.service.generateJwtToken(...args)
  }
}
