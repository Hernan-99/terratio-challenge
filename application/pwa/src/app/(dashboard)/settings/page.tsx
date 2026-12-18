'use client';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/config/routes';
import type { GpsPosition } from '@/types/geolocation';
import { RefreshCw } from 'lucide-react';
import { useFieldContext } from '@/providers/field-provider';
import { SimulationPanel } from '@/features/geolocation/components/simulation-panel';
import { SyncStatus } from '@/features/monitoring/components/sync-status';
import { FieldStatus } from '@/features/fields/components/field-status';

export default function SettingsPage() {
  const {
    fields,
    online,
    refreshing,
    lastUpdatedAt,
    error,
    refresh,
    simulatedPosition,
    applySimulation,
    disableSimulation,
    detection,
  } = useFieldContext();

  const router = useRouter();

  const handleApplySimulation = (position: GpsPosition): void => {
    applySimulation(position);
    router.push(ROUTES.map);
  };

  return (
    <>
      <section>
        <h1 className="text-2xl font-bold">Configuración</h1>

        <p className="mt-1 text-sm text-muted">
          Datos locales y herramientas de prueba.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Herramientas de prueba</h2>

        <SimulationPanel
          active={simulatedPosition !== null}
          onApply={handleApplySimulation}
          onDisable={disableSimulation}
        />

        {simulatedPosition && <FieldStatus detection={detection} />}
      </section>

      <SyncStatus />

      <section className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <h2 className="font-semibold">Datos de lotes</h2>

        <p className="text-sm text-muted">{fields.length} lotes almacenados.</p>

        <p className="text-xs text-muted">
          Última actualización:{' '}
          {lastUpdatedAt
            ? new Date(lastUpdatedAt).toLocaleString('es-AR')
            : 'Sin actualizar'}
        </p>

        {error && <p className="text-sm text-amber-800">{error}</p>}

        <button
          type="button"
          disabled={!online || refreshing}
          onClick={() => void refresh()}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border text-sm disabled:opacity-50"
        >
          <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />

          {refreshing ? 'Actualizando...' : 'Actualizar lotes'}
        </button>
      </section>
    </>
  );
}
