// nuestro proyecto tiene que estar preparado para que pueda
// usar multiples bases de datos por eso creo un array de Providers

import { TypeOrmModule } from '@nestjs/typeorm'
import config from '../config/config'
import { DataSourceOptions } from 'typeorm'
import { ConfigType } from '@nestjs/config'

export const databaseProviders = [
  TypeOrmModule.forRootAsync({
    inject: [config.KEY],
    async useFactory(configService: ConfigType<typeof config>) {
      const { host, dbName, ssl, port, username, password } = configService.postgres
      const options = {
        ssl: Boolean(+ssl),
        type: 'postgres' as const,
        host: host,
        port: Number(port),
        username,
        password,
        database: dbName,
        entities: [__dirname + '/../**/*.entity{.ts,.js}'],
        migrations: [__dirname + '/migrations/*{.ts,.js}'],
      } as DataSourceOptions
      return options
    },
  }),
]
