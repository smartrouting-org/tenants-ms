import { Module } from '@nestjs/common'
import { PassportModule } from '@nestjs/passport'
import { JwtModule } from '@nestjs/jwt'
import { ConfigType } from '@nestjs/config'
import config from '../../config/config'
import { AuthService } from './services/auth.service'
import { LoginAuthController } from './controllers/login-auth.controller'
import { LoginAuthUseCase } from './use-cases/login-auth.use-case'
import { JwtStrategy } from './strategies/jwt.strategy'
import { LocalStrategy } from './strategies/local.strategy'
import { TenancyModule } from '../tenancy/tenancy.module'
// import { AuthenticationMiddleware } from './middleware';

@Module({
  imports: [
    TenancyModule,
    PassportModule, // useFactory me permite injectar dependencias
    JwtModule.registerAsync({
      inject: [config.KEY],
      useFactory: (configService: ConfigType<typeof config>) => {
        return {
          secret: configService.jwtSecret,
          signOptions: { expiresIn: '10d' },
        }
      },
    }),
  ],
  providers: [LoginAuthUseCase, AuthService, LocalStrategy, JwtStrategy],
  controllers: [LoginAuthController],
  exports: [AuthService, LocalStrategy, JwtStrategy],
})
export class AuthModule {
  // public configure(consumer: MiddlewareConsumer) {
  //   consumer
  //     .apply(AuthenticationMiddleware)
  //     .forRoutes({ path: 'api/auth/login', method: RequestMethod.POST });
  // }
}
