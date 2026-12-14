import type { DataSourceOptions } from 'typeorm';
import { Field } from '../modules/fields/entities/field.entity.js';
import { MonitoringRecord } from '../modules/monitoring-records/entities/monitoring-record.entity.js';
import { CreateFields1797247542331 } from './migrations/1797247542331-CreateFields.js';
import { CreateMonitoringRecords1797247764621 } from './migrations/1797247764621-CreateMonitoringRecords.js';

export function createDatabaseOptions(url: string): DataSourceOptions {
  return {
    type: 'postgres',
    url,

    entities: [Field, MonitoringRecord],

    migrations: [
      CreateFields1797247542331,
      CreateMonitoringRecords1797247764621,
    ],

    synchronize: false,
    migrationsRun: false,
    logging: ['error'],
  };
}
