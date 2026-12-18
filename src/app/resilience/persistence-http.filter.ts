import { ArgumentsHost, Catch, ExceptionFilter } from '@nestjs/common'
import { PersistenceConflict, PersistenceUnavailable } from './contracts'
@Catch(PersistenceUnavailable, PersistenceConflict)
export class PersistenceHttpFilter implements ExceptionFilter {
  catch(error: PersistenceUnavailable | PersistenceConflict, host: ArgumentsHost): void {
    if (error instanceof PersistenceConflict) {
      host
        .switchToHttp()
        .getResponse()
        .status(409)
        .json({ statusCode: 409, error: 'Conflict', message: 'Ya existe un tenant con ese nombre o correo' })
      return
    }
    host.switchToHttp().getResponse().status(503).json({ statusCode: 503, message: 'Base de datos temporalmente no disponible' })
  }
}
