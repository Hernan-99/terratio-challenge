'use client';

import { useCallback, useEffect, useState } from 'react';

import { useLiveQuery } from 'dexie-react-hooks';

import { apiFetch } from '@/lib/api';
import { db } from '@/lib/db';

import { useOnlineStatus } from '@/hooks/use-online-status';

import type { Field } from '@/types/field';

const EMPTY_FIELDS: Field[] = [];

let latestRequest = 0;

async function fetchAndStoreFields(signal?: AbortSignal): Promise<void> {
  const requestId = ++latestRequest;

  const fields = await apiFetch<Field[]>('/fields', {
    signal,
  });

  if (signal?.aborted || requestId !== latestRequest) {
    return;
  }

  await db.transaction('rw', db.fields, db.metadata, async () => {
    if (signal?.aborted || requestId !== latestRequest) {
      return;
    }

    await db.fields.clear();
    await db.fields.bulkPut(fields);

    await db.metadata.put({
      key: 'fieldsUpdatedAt',
      value: new Date().toISOString(),
    });
  });
}
export function useFields() {
  const online = useOnlineStatus();

  const [refreshing, setRefreshing] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const storedFields = useLiveQuery(
    () => db.fields.orderBy('id').toArray(),
    [],
  );

  const metadata = useLiveQuery(() => db.metadata.get('fieldsUpdatedAt'), []);

  const refresh = useCallback(async () => {
    if (!navigator.onLine) {
      return;
    }

    setRefreshing(true);
    setError(null);

    try {
      await fetchAndStoreFields();
    } catch {
      setError('No se pudieron actualizar los lotes');
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!online) {
      return;
    }

    const controller = new AbortController();

    fetchAndStoreFields(controller.signal)
      .then(() => {
        if (!controller.signal.aborted) {
          setError(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('No se pudieron actualizar los lotes');
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setInitializing(false);
        }
      });

    return () => controller.abort();
  }, [online]);

  return {
    fields: storedFields ?? EMPTY_FIELDS,
    loading: storedFields === undefined,
    refreshing: online && (initializing || refreshing),
    error,
    online,
    lastUpdatedAt: metadata?.value ?? null,
    refresh,
  };
}
