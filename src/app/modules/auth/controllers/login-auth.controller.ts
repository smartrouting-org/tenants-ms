import { Controller, Post, Req, UseGuards } from '@nestjs/common'
import { AuthGuard } from '@nestjs/passport'
import { Request } from 'express'
import { LoginAuthUseCase } from '../use-cases/login-auth.use-case'

@Controller('auth')
export class LoginAuthController {
  constructor(private readonly useCase: LoginAuthUseCase) {}
  @UseGuards(AuthGuard('local'))
  @Post('login')
  login(@Req() req: Request) {
    return this.useCase.execute(req.user)
  }
}
