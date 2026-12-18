'use client';
import { useEffect, useRef, useState } from 'react';

export const useUpdate = () => {
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(
    null,
  );
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const updateRequestedRef = useRef(false);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (
      process.env.NODE_ENV !== 'production' ||
      !('serviceWorker' in navigator)
    ) {
      return;
    }

    const sw = navigator.serviceWorker;

    let registration: ServiceWorkerRegistration | null = null;
    let installingWorker: ServiceWorker | null = null;
    let previousController = sw.controller;
    let disposed = false;

    const detectWaitingWorker = (): void => {
      if (registration?.waiting && registration.active) {
        setWaitingWorker(registration.waiting);
      }
    };

    const watchInstallingWorker = (): void => {
      installingWorker?.removeEventListener('statechange', detectWaitingWorker);
      installingWorker = registration?.installing ?? null;
      installingWorker?.addEventListener('statechange', detectWaitingWorker);
      detectWaitingWorker();
    };

    const checkForUpdate = (): void => {
      if (!registration || !navigator.onLine) {
        return;
      }

      void registration.update().catch(() => {});
    };

    const handleControllerChange = (): void => {
      const controller = sw.controller;

      if (updateRequestedRef.current && controller) {
        updateRequestedRef.current = false;

        if (timeoutRef.current !== null) {
          window.clearTimeout(timeoutRef.current);
        }

        window.location.reload();
        return;
      }

      if (
        previousController &&
        controller &&
        previousController !== controller
      ) {
        setWaitingWorker(controller);
      }

      previousController = controller;
    };

    sw.addEventListener('controllerchange', handleControllerChange);

    void sw.ready.then((currentRegistration) => {
      if (disposed) {
        return;
      }

      registration = currentRegistration;
      registration.addEventListener('updatefound', watchInstallingWorker);

      watchInstallingWorker();
      checkForUpdate();
    });

    window.addEventListener('focus', checkForUpdate);
    window.addEventListener('online', checkForUpdate);

    return () => {
      disposed = true;

      registration?.removeEventListener('updatefound', watchInstallingWorker);
      installingWorker?.removeEventListener('statechange', detectWaitingWorker);

      sw.removeEventListener('controllerchange', handleControllerChange);

      window.removeEventListener('focus', checkForUpdate);
      window.removeEventListener('online', checkForUpdate);

      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const applyUpdate = (): void => {
    if (!waitingWorker || updateRequestedRef.current) {
      return;
    }

    if (!navigator.onLine) {
      setError('Necesitas conexion para actualizar la aplicacion');
      return;
    }

    setError(null);

    if (navigator.serviceWorker.controller === waitingWorker) {
      window.location.reload();
      return;
    }

    updateRequestedRef.current = true;
    setUpdating(true);

    try {
      waitingWorker.postMessage({
        type: 'SKIP_WAITING',
      });

      timeoutRef.current = window.setTimeout(() => {
        updateRequestedRef.current = false;

        setUpdating(false);
        setError('No se pudo completar la actualizacion. Intenta nuevamente.');
      }, 15000);
    } catch {
      updateRequestedRef.current = false;
      setUpdating(false);
      setError('No se pudo iniciar la actualizacion.');
    }
  };

  return {
    waitingWorker,
    updateAvailable: waitingWorker !== null,
    updating,
    error,
    applyUpdate,
  };
};
