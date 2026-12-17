'use client';

import { useEffect } from 'react';

export function usePersistentStorage(): void {
  useEffect(() => {
    async function requestPersistence() {
      if (!navigator.storage?.persist || !navigator.storage?.persisted) {
        return;
      }

      try {
        const persisted = await navigator.storage.persisted();

        if (!persisted) {
          await navigator.storage.persist();
        }
      } catch {}
    }

    void requestPersistence();
  }, []);
}
