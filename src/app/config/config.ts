import { registerAs } from '@nestjs/config'

export default registerAs('config', () => {
  return {
    postgres: {
      dbName: process.env.TENANTS_MS_DB_NAME,
      username: process.env.TENANTS_MS_DB_USER,
      password: process.env.TENANTS_MS_DB_PASSWORD,
      port: parseInt(process.env.TENANTS_MS_DB_PORT, 10),
      host: process.env.TENANTS_MS_DB_HOST,
      ssl: Boolean(+process.env.TENANTS_MS_DB_SSL),
    },
    mysql: {
      dbName: process.env.MYSQL_DB,
      username: process.env.MYSQL_USER,
      password: process.env.MYSQL_ROOT_PASSWORD,
      port: parseInt(process.env.MYSQL_PORT, 10),
      host: process.env.MYSQL_HOST,
      ssl: Boolean(+process.env.TENANTS_MS_DB_SSL),
    },
    jwtSecret: process.env.JWT_SECRET,
  }
})
