import { Injectable, Logger, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { Strategy } from 'passport-local'
import { AuthService } from '../services/auth.service'
import { Request } from 'express'
/*
Passport verifica la firma del jwt y
decodifica el json luego acciona el metodo validate para validar el json decodificado
de nuestro token
*/
@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  private logger = new Logger(LocalStrategy.name)

  constructor(private authService: AuthService) {
    // cambio los nombres username y password por sus alias al momento de mandar peticion
    super({
      usernameField: 'email',
      passwordField: 'password',
      passReqToCallback: true, // permite pasar el request a la funcion validate
    })
  }

  public async validate(req: Request, email: string, password: string) {
    const tenant = typeof req.params.tenant === 'string' ? req.params.tenant : undefined
    const user = await this.authService.validate(email, password, tenant)
    if (!user) {
      this.logger.error(`Usuario no valido ${email}`)
      throw new UnauthorizedException('not allow')
    }
    return user
  }
}
