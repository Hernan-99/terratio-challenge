import { Module } from '@nestjs/common';
import { MonitoringRecordsController } from './monitoring-records.controller.js';
import { MonitoringRecordsService } from './monitoring-records.service.js';
import { UploadsController } from './uploads.controller.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MonitoringRecord } from './entities/monitoring-record.entity.js';
import { FieldsModule } from '../fields/fields.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([MonitoringRecord]), FieldsModule],
  controllers: [MonitoringRecordsController, UploadsController],
  providers: [MonitoringRecordsService],
})
export class MonitoringRecordsModule {}
