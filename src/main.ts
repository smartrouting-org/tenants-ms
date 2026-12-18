import { TenantMetrics } from './app/monitoring/tenant-metrics'
import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { configureApp } from './app.setup'
import { Logger } from '@nestjs/common'
async function bootstrap() {
  const app = await NestFactory.create(AppModule)
  // tenant-metrics-bootstrap
  app.use(app.get(TenantMetrics).middleware())
  configureApp(app)
  app.enableShutdownHooks()
  await app.listen(process.env.PORT || AppModule.port)
  Logger.log(`🚀 Application is running on: http://localhost:${AppModule.port}`)
}
void bootstrap()
