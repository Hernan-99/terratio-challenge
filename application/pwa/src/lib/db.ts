import { Field } from '@/types/field';
import { LocalMonitoringRecord } from '@/types/monitoring-record';
import Dexie, { Table } from 'dexie';

const DB_NAME = 'terratiodb';

interface AppMetadata {
  key: string;
  value: string;
}

class TerratioDatabase extends Dexie {
  fields!: Table<Field, number>;

  monitoringRecords!: Table<LocalMonitoringRecord, string>;

  metadata!: Table<AppMetadata, string>;

  constructor() {
    super(DB_NAME);

    this.version(1).stores({
      fields: 'id',
      monitoringRecords: 'id, fieldId, status, recordedAt',
      metadata: 'key',
    });
  }
}

export const db = new TerratioDatabase();
