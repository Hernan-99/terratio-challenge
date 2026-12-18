import { LocalMonitoringRecord } from '@/types/monitoring-record';
import {
  type MonitoringInput,
  monitoringSchema,
} from '../schemas/monitoring-schema';
import { db } from '@/lib/db';

export const saveMonitoringRecord = async (
  input: MonitoringInput,
): Promise<LocalMonitoringRecord> => {
  const data = monitoringSchema.parse(input);

  return db.transaction(
    'rw',
    db.fields,
    db.monitoringRecords,

    async () => {
      const field = await db.fields.get(data.fieldId);

      if (!field) {
        throw new Error('El lote seleccionado no esta dispinible');
      }

      const record: LocalMonitoringRecord = {
        id: crypto.randomUUID(),
        fieldId: field.id,
        fieldName: field.name,
        pest: data.pest,
        count: data.count,
        observation: data.observation || null,
        photo: data.photo,
        photoUrl: null,
        recordedAt: new Date().toISOString(),
        status: 'pending',
        syncedAt: null,
        syncError: null,
      };

      await db.monitoringRecords.add(record);

      return record;
    },
  );
};
