'use client';

import { RefreshCw, MapPin } from 'lucide-react';
import { useFieldContext } from '@/providers/field-provider';
import { SimulationPanel } from '@/features/geolocation/components/simulation-panel';
import { SyncStatus } from '@/features/monitoring/components/sync-status';
import { FieldStatus } from '@/features/fields/components/field-status';

export default function SettingsPage() {
  const {
    fields,
    gps,
    online,
    refreshing,
    lastUpdatedAt,
    error,
    refresh,
    simulatedPosition,
    translationAnchor,
    applySimulation,
    disableSimulation,
    toggleTranslation,
    detection,
  } = useFieldContext();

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
          onApply={applySimulation}
          onDisable={disableSimulation}
        />

        {simulatedPosition && <FieldStatus detection={detection} />}

        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <div className="flex items-center gap-2">
            <MapPin size={20} className="text-primary" />

            <h3 className="font-semibold">Trasladar lotes</h3>
          </div>

          <p className="text-sm text-muted">
            Trasladá temporalmente las geometrías alrededor de tu ubicación
            real.
          </p>

          {!gps.position && !translationAnchor && (
            <p className="text-sm text-amber-700">
              Activá el GPS desde la pantalla del mapa.
            </p>
          )}

          <button
            type="button"
            disabled={
              !translationAnchor && (!gps.position || fields.length === 0)
            }
            onClick={toggleTranslation}
            className="min-h-12 w-full rounded-xl bg-primary px-4 text-sm text-white disabled:opacity-50"
          >
            {translationAnchor
              ? 'Restaurar lotes originales'
              : 'Trasladar a mi ubicación'}
          </button>
        </div>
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
