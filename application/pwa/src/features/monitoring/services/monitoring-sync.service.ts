import { apiFetch, ApiError } from '@/lib/api';
import { db } from '@/lib/db';

import type {
  LocalMonitoringRecord,
  MonitoringRecord,
} from '@/types/monitoring-record';

export interface SyncResult {
  synced: number;
  failed: number;
}

interface SyncSnapshot {
  syncing: boolean;
  lastResult: SyncResult | null;
  error: string | null;
}

const INITIAL_SNAPSHOT: SyncSnapshot = {
  syncing: false,
  lastResult: null,
  error: null,
};

let snapshot = INITIAL_SNAPSHOT;

let activeSync: Promise<SyncResult> | null = null;
let syncRequested = false;

const listeners = new Set<() => void>();

export const subscribeSync = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getSyncSnapshot = (): SyncSnapshot => {
  return snapshot;
};

export const getServerSyncSnapshot = (): SyncSnapshot => {
  return INITIAL_SNAPSHOT;
};

const updateSnapshot = (changes: Partial<SyncSnapshot>): void => {
  snapshot = {
    ...snapshot,
    ...changes,
  };

  listeners.forEach((listener) => listener());
};

const createRequestBody = (record: LocalMonitoringRecord): FormData => {
  const body = new FormData();

  body.append('id', record.id);
  body.append('fieldId', String(record.fieldId));
  body.append('pest', record.pest);
  body.append('count', String(record.count));
  body.append('recordedAt', record.recordedAt);

  if (record.observation) {
    body.append('observation', record.observation);
  }

  if (record.photo) {
    const extension =
      record.photo.type === 'image/png'
        ? 'png'
        : record.photo.type === 'image/webp'
          ? 'webp'
          : 'jpg';

    body.append('photo', record.photo, `${record.id}.${extension}`);
  }

  return body;
};

const getSyncError = (error: unknown): string => {
  if (error instanceof ApiError) {
    switch (error.status) {
      case 400:
        return 'El servidor rechazó los datos del monitoreo.';

      case 404:
        return 'El lote ya no está disponible en el servidor.';

      case 413:
        return 'La fotografía supera el tamaño permitido.';

      default:
        return `Error del servidor (${error.status}).`;
    }
  }

  return 'No se pudo completar el envío del monitoreo.';
};

const synchronizeRecord = async (
  record: LocalMonitoringRecord,
): Promise<void> => {
  const response = await apiFetch<MonitoringRecord>('/monitoring-records', {
    method: 'POST',
    body: createRequestBody(record),
    timeoutMs: 30000,
  });

  if (response.id !== record.id) {
    throw new Error('Unexpected monitoring record ID.');
  }

  await db.transaction(
    'rw',
    db.monitoringRecords,
    db.remoteMonitoringRecords,
    async () => {
      await db.monitoringRecords.update(record.id, {
        status: 'synced',
        syncedAt: new Date().toISOString(),
        syncError: null,
        photoUrl: response.photoUrl,
      });

      await db.remoteMonitoringRecords.put(response);
    },
  );
};

const runSync = async (): Promise<SyncResult> => {
  const result: SyncResult = {
    synced: 0,
    failed: 0,
  };

  const attemptedIds = new Set<string>();

  do {
    syncRequested = false;

    if (!navigator.onLine) {
      break;
    }

    const records = await db.monitoringRecords
      .where('status')
      .anyOf(['pending', 'error'])
      .toArray();

    records.sort((a, b) => a.recordedAt.localeCompare(b.recordedAt));

    for (const record of records) {
      if (!navigator.onLine) {
        return result;
      }

      if (attemptedIds.has(record.id)) {
        continue;
      }

      attemptedIds.add(record.id);

      try {
        await synchronizeRecord(record);

        result.synced += 1;
      } catch (error) {
        await db.monitoringRecords
          .where('id')
          .equals(record.id)
          .filter((current) => current.status !== 'synced')
          .modify({
            status: 'error',
            syncError: getSyncError(error),
          });

        result.failed += 1;

        if (
          !(error instanceof ApiError) ||
          error.status >= 500 ||
          error.status === 429
        ) {
          return result;
        }
      }
    }
  } while (syncRequested);

  return result;
};

const runWithLock = async (): Promise<SyncResult> => {
  if ('locks' in navigator && navigator.locks) {
    return navigator.locks.request(
      'terratio-monitoring-sync',
      { mode: 'exclusive' },
      runSync,
    );
  }

  return runSync();
};

export const syncMonitoringRecords = (): Promise<SyncResult> => {
  syncRequested = true;

  if (activeSync) {
    return activeSync;
  }

  activeSync = Promise.resolve()
    .then(runWithLock)
    .then((result) => {
      updateSnapshot({
        lastResult: result,
        error: null,
      });

      return result;
    })
    .catch((error: unknown) => {
      updateSnapshot({
        error: 'No se pudo completar la sincronización.',
      });

      throw error;
    })
    .finally(() => {
      activeSync = null;

      updateSnapshot({
        syncing: false,
      });
    });

  updateSnapshot({
    syncing: true,
    error: null,
  });

  return activeSync;
};
