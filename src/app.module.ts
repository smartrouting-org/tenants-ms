import { TenantMonitoringModule } from './app/monitoring/monitoring.module'
import { Module } from '@nestjs/common'
import { ConfigModule, ConfigService, ConfigType } from '@nestjs/config'
import { UsersModule } from './app/modules/users/users.module'
import * as Joi from 'joi'
import { enviroments } from '../enviroments'
import config from './app/config/config'
import { AuthModule } from './app/modules/auth/auth.module'
import { RolesModule } from './app/modules/roles/roles.module'
import { TenancyModule } from './app/modules/tenancy/tenancy.module'
import { TypeOrmModule } from '@nestjs/typeorm'
import { DataSourceOptions } from 'typeorm'
import { Tenancy } from './app/modules/tenancy/entities/tenancy.entity'
import { User } from './app/modules/users/entities/user.entity'
import { Role } from './app/modules/roles/entities/role.entity'
@Module({
  imports: [
    TenantMonitoringModule,
    // DatabaseModule,
    TenancyModule,
    ConfigModule.forRoot({
      envFilePath: enviroments[process.env.NODE_ENV] || '.env',
      isGlobal: true,
      // validacion de tipado seguro en la configuración
      load: [config],
      // validacion de esquema para variables que nos llegan desde el servidor ej gitlab
      validationSchema: Joi.object().keys({
        JWT_SECRET: Joi.string().required(),
        TENANTS_MS_DB_NAME: Joi.string().required(),
        TENANTS_MS_DB_USER: Joi.string().required(),
        TENANTS_MS_DB_PASSWORD: Joi.string().required(),
        TENANTS_MS_DB_PORT: Joi.number().required(),
        TENANTS_MS_DB_HOST: Joi.string().required(),
        TENANTS_MS_PROVISIONER_USER: Joi.string().required(),
        TENANTS_MS_PROVISIONER_PASSWORD: Joi.string().required(),
      }),
    }),
    TypeOrmModule.forRootAsync({
      inject: [config.KEY],
      useFactory: (configService: ConfigType<typeof config>) => {
        const { host, dbName, username, password, port, ssl } = configService.postgres
        return {
          type: 'mysql',
          host,
          username,
          password,
          port,
          database: dbName,
          // crea todas las entities
          autoLoadEntities: false,
          entities: [Tenancy, User, Role],
          // solo en dev sinchronize: true asi cuando se actualiza el modelo impacta en la db
          synchronize: false,
          ssl,
          connectTimeout: 5000,
          extra: { allowPublicKeyRetrieval: !ssl, waitForConnections: false, connectionLimit: 5 },
        } as DataSourceOptions
      },
    }),
    UsersModule,
    AuthModule,
    RolesModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {
  static port: number
  constructor(private readonly configService: ConfigService) {
    AppModule.port = Number(this.configService.get('PORT', 3000))
  }
}
