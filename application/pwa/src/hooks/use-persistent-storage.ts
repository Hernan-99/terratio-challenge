'use client';

import { useEffect } from 'react';

export const usePersistentStorage = (): void => {
  useEffect(() => {
    const storage = navigator.storage;
    if (!storage?.persist || !storage?.persist) return;

    const requestPersistence = async (): Promise<void> => {
      try {
        const persisted = await storage.persisted();
        if (persisted) {
          return;
        }

        await storage.persist();
      } catch {}
    };

    void requestPersistence();
  }, []);
};
