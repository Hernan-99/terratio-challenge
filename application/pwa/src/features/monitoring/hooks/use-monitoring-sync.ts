'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '@/lib/db';
import { useOnlineStatus } from '@/hooks/use-online-status';
import {
  getServerSyncSnapshot,
  getSyncSnapshot,
  subscribeSync,
  syncMonitoringRecords,
} from '../services/monitoring-sync.service';

export function useMonitoringSync(autoSync = false) {
  const online = useOnlineStatus();

  const snapshot = useSyncExternalStore(
    subscribeSync,
    getSyncSnapshot,
    getServerSyncSnapshot,
  );

  const counts = useLiveQuery(
    async () =>
      db.transaction('r', db.monitoringRecords, async () => {
        const [pendingCount, errorCount, syncedCount] = await Promise.all([
          db.monitoringRecords.where('status').equals('pending').count(),

          db.monitoringRecords.where('status').equals('error').count(),

          db.monitoringRecords.where('status').equals('synced').count(),
        ]);

        return {
          pendingCount,
          errorCount,
          syncedCount,
        };
      }),
    [],
    {
      pendingCount: 0,
      errorCount: 0,
      syncedCount: 0,
    },
  );

  useEffect(() => {
    if (!autoSync || !online) {
      return;
    }

    void syncMonitoringRecords().catch(() => {});
  }, [autoSync, online]);

  async function sync(): Promise<void> {
    if (!navigator.onLine) {
      return;
    }

    try {
      await syncMonitoringRecords();
    } catch {}
  }

  return {
    online,
    ...snapshot,
    ...counts,
    sync,
  };
}
