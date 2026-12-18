import { BadRequestException, ClassSerializerInterceptor, INestApplication, ValidationPipe } from '@nestjs/common'
import { Reflector } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'

export function configureApp(app: INestApplication): void {
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
      exceptionFactory: (errors) =>
        new BadRequestException({
          statusCode: 400,
          error: 'Bad Request',
          message: 'Los datos enviados no son válidos',
          details: errors.map(({ property, constraints }) => ({ field: property, messages: Object.values(constraints ?? {}) })),
        }),
    }),
  )
  app.setGlobalPrefix('{:tenant/}api')
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)))
  const options = new DocumentBuilder().setTitle('Nest Modular - API').setDescription('API para multitenancy').setVersion('1.0').build()
  const document = SwaggerModule.createDocument(app, options)
  SwaggerModule.setup('docs', app, document, {
    explorer: true,
    swaggerOptions: { filter: true, showRequestDuration: true },
  })
  app.enableCors()
}
