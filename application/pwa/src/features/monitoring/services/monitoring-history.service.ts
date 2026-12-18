import { apiFetch } from '@/lib/api';
import { db } from '@/lib/db';
import type {
  LocalMonitoringRecord,
  MonitoringRecord,
  SyncStatus,
} from '@/types/monitoring-record';

export interface HistoryRecord {
  id: string;
  fieldId: number;
  pest: MonitoringRecord['pest'];
  count: number;
  observation: string | null;
  photo: Blob | null;
  photoUrl: string | null;
  recordedAt: string;
  status: SyncStatus;
}

export async function refreshMonitoringHistory(
  fieldId: number,
  signal?: AbortSignal,
): Promise<void> {
  const records = await apiFetch<MonitoringRecord[]>(
    `/fields/${fieldId}/monitoring-records`,
    {
      signal,
      cache: 'no-store',
    },
  );

  if (signal?.aborted) {
    return;
  }

  await db.transaction(
    'rw',
    db.remoteMonitoringRecords,
    db.metadata,
    async () => {
      await db.remoteMonitoringRecords
        .where('fieldId')
        .equals(fieldId)
        .delete();

      await db.remoteMonitoringRecords.bulkPut(records);

      await db.metadata.put({
        key: `historyUpdatedAt:${fieldId}`,
        value: new Date().toISOString(),
      });
    },
  );
}

export function mergeMonitoringHistory(
  localRecords: LocalMonitoringRecord[],
  remoteRecords: MonitoringRecord[],
): HistoryRecord[] {
  const records = new Map<string, HistoryRecord>();

  for (const record of localRecords) {
    records.set(record.id, {
      id: record.id,
      fieldId: record.fieldId,
      pest: record.pest,
      count: record.count,
      observation: record.observation,
      photo: record.photo,
      photoUrl: record.photoUrl,
      recordedAt: record.recordedAt,
      status: record.status,
    });
  }

  for (const record of remoteRecords) {
    const local = records.get(record.id);

    records.set(record.id, {
      id: record.id,
      fieldId: record.fieldId,
      pest: record.pest,
      count: record.count,
      observation: record.observation,
      photo: local?.photo ?? null,
      photoUrl: record.photoUrl,
      recordedAt: record.recordedAt,
      status: 'synced',
    });
  }

  return Array.from(records.values()).sort((a, b) =>
    b.recordedAt.localeCompare(a.recordedAt),
  );
}
