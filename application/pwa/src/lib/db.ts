import { Field } from '@/types/field';
import {
  LocalMonitoringRecord,
  MonitoringRecord,
} from '@/types/monitoring-record';
import Dexie, { Table } from 'dexie';

const DB_NAME = 'terratiodb';
interface AppMetadata {
  key: string;
  value: string;
}

class TerratioDatabase extends Dexie {
  fields!: Table<Field, number>;
  monitoringRecords!: Table<LocalMonitoringRecord, string>;
  remoteMonitoringRecords!: Table<MonitoringRecord, string>;
  metadata!: Table<AppMetadata, string>;

  constructor() {
    super(DB_NAME);

    this.version(1).stores({
      fields: 'id',
      monitoringRecords: 'id, fieldId, status, recordedAt',
      metadata: 'key',
    });

    this.version(2).stores({
      remoteMonitoringRecords: 'id, fieldId, recordedAt',
    });
  }
}

export const db = new TerratioDatabase();
