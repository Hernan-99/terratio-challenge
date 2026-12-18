import { ROUTES } from '@/config/routes';
import { getSyncSnapshot } from '@/features/monitoring/services/monitoring-sync.service';
import { useOnlineStatus } from '@/hooks/use-online-status';
import { useUpdate } from '@/hooks/use-update';
import { Download, LoaderCircle } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface Props {
  syncing: boolean;
}

export const VersionUpdateBanner = ({ syncing }: Props) => {
  const pathname = usePathname();
  const online = useOnlineStatus();

  const { waitingWorker, updateAvailable, updating, error, applyUpdate } =
    useUpdate();

  const [dismissedWorker, setDismissedWorker] = useState<ServiceWorker | null>(
    null,
  );

  const isMonitoringPage = pathname === ROUTES.monitoring;
  const blocked = syncing || isMonitoringPage || !online;

  if (!updateAvailable || waitingWorker === dismissedWorker) {
    return null;
  }

  const handleUpdate = (): void => {
    if (blocked || getSyncSnapshot().syncing) {
      return;
    }

    applyUpdate();
  };

  return (
    <section
      role="status"
      aria-label="Actualización disponible"
      className="space-y-3 rounded-xl border border-green-200 bg-green-50 p-4"
    >
      <div className="flex items-start gap-3">
        <div className="rounded-lg bg-green-100 p-2 text-primary">
          <Download size={22} />
        </div>

        <div className="flex-1">
          <h2 className="font-semibold text-green-900">
            Nueva versión disponible
          </h2>

          <p className="mt-1 text-sm text-green-800">
            Actualizá Terratio para acceder a las últimas mejoras.
          </p>
        </div>
      </div>

      {isMonitoringPage && (
        <p className="text-xs text-amber-800">
          Guardá tu monitoreo y salí del formulario antes de actualizar.
        </p>
      )}

      {syncing && (
        <p className="text-xs text-amber-800">
          Esperá a que finalice la sincronización.
        </p>
      )}

      {!online && (
        <p className="text-xs text-amber-800">
          Conectate a Internet para actualizar.
        </p>
      )}

      {error && (
        <p role="alert" className="text-xs text-red-700">
          {error}
        </p>
      )}

      <div className="flex gap-2">
        <button
          type="button"
          disabled={updating}
          onClick={() => setDismissedWorker(waitingWorker)}
          className="min-h-11 flex-1 rounded-lg border border-green-200 bg-white px-3 text-sm font-medium text-green-800 disabled:opacity-50"
        >
          Más tarde
        </button>

        <button
          type="button"
          disabled={updating || blocked}
          onClick={handleUpdate}
          className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updating ? (
            <>
              <LoaderCircle size={16} className="animate-spin" />
              Actualizando...
            </>
          ) : (
            'Actualizar ahora'
          )}
        </button>
      </div>
    </section>
  );
};
