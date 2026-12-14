import { Module } from '@nestjs/common';
import { HealthModule } from './modules/health/health.module.js';
import { ConfigModule } from '@nestjs/config';
import { validateEnv } from './config/env.schema.js';
import { appConfig } from './config/app.config.js';
import { databaseConfig } from './config/database.config.js';
import { DatabaseModule } from './database/database.module.js';
import { FieldsModule } from './modules/fields/fields.module.js';
import { MonitoringRecordsModule } from './modules/monitoring-records/monitoring-records.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
      validate: validateEnv,
      load: [appConfig, databaseConfig],
    }),
    HealthModule,
    DatabaseModule,
    FieldsModule,
    MonitoringRecordsModule,
  ],
})
export class AppModule {}
