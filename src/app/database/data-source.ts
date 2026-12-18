import 'reflect-metadata'
import { ConfigModule } from '@nestjs/config'
import { DataSource } from 'typeorm'
import { enviroments } from '../../../enviroments'
import { Tenancy } from '../modules/tenancy/entities/tenancy.entity'
import { User } from '../modules/users/entities/user.entity'
import { Role } from '../modules/roles/entities/role.entity'

ConfigModule.forRoot({
  envFilePath: enviroments[process.env.NODE_ENV as keyof typeof enviroments] || '.env',
})

export default new DataSource({
  type: 'mysql',
  host: process.env.TENANTS_MS_DB_HOST,
  port: Number(process.env.TENANTS_MS_DB_PORT || 3306),
  username: process.env.TENANTS_MS_DB_USER,
  password: process.env.TENANTS_MS_DB_PASSWORD,
  database: process.env.TENANTS_MS_DB_NAME,
  ssl: Boolean(Number(process.env.TENANTS_MS_DB_SSL)),
  extra: {
    allowPublicKeyRetrieval: !Number(process.env.TENANTS_MS_DB_SSL),
  },
  entities: [Tenancy, User, Role],
  migrations: [__dirname + '/migrations/*{.ts,.js}'],
  synchronize: false,
})
