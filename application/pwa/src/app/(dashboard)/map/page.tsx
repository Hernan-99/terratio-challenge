'use client';

import Link from 'next/link';
import dynamic from 'next/dynamic';
import { LocateFixed, ClipboardPlus, RefreshCw, MapPin } from 'lucide-react';
import { useFieldContext } from '@/providers/field-provider';
import { FieldStatus } from '@/features/fields/components/field-status';
import { ROUTES } from '@/config/routes';

const FieldMap = dynamic(
  () =>
    import('@/features/fields/components/field-map').then(
      (module) => module.FieldMap,
    ),
  {
    ssr: false,

    loading: () => (
      <div className="flex h-96 items-center justify-center rounded-xl bg-surface">
        Cargando mapa...
      </div>
    ),
  },
);

export default function MapPage() {
  const {
    fields,
    gps,
    position,
    visibleFields,
    detection,
    detectedFieldId,
    simulatedPosition,
    translationAnchor,
    refreshing,
    error,
    online,
    refresh,
    toggleTranslation,
  } = useFieldContext();

  return (
    <>
      <section>
        <h1 className="text-2xl font-bold">Mapa de lotes</h1>

        <p className="mt-1 text-sm text-muted">
          Identificá el lote en el que te encontrás.
        </p>
      </section>

      <section className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold">Ubicación GPS</p>

            <p className="text-sm text-muted">
              {simulatedPosition
                ? 'Ubicación simulada'
                : gps.tracking
                  ? 'GPS activo'
                  : 'GPS desactivado'}
            </p>
          </div>

          <button
            type="button"
            onClick={gps.tracking ? gps.stop : gps.start}
            className="flex min-h-12 items-center gap-2 rounded-lg bg-primary px-4 text-sm text-white"
          >
            <LocateFixed size={18} />

            {gps.tracking ? 'Desactivar' : 'Activar GPS'}
          </button>
        </div>

        {position && (
          <div className="space-y-1 text-sm text-muted">
            <p>Lat: {position.lat.toFixed(6)}</p>

            <p>Lon: {position.long.toFixed(6)}</p>

            <p>Precisión: ±{Math.round(position.accuracy)} m</p>
          </div>
        )}

        {gps.tracking && !position && !gps.error && (
          <p className="text-sm text-muted">Obteniendo ubicación...</p>
        )}

        {gps.error && !simulatedPosition && (
          <p role="alert" className="text-sm text-red-700">
            {gps.error}
          </p>
        )}
      </section>

      {simulatedPosition && (
        <div
          role="status"
          className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800"
        >
          <p className="font-medium">Ubicación simulada activa</p>

          <Link href={ROUTES.settings} className="mt-1 inline-block underline">
            Configurar ubicación simulada
          </Link>
        </div>
      )}

      {translationAnchor && (
        <div
          role="status"
          className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800"
        >
          Lotes trasladados temporalmente.
        </div>
      )}

      <FieldStatus detection={detection} />

      {error && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          {error}

          {fields.length > 0 && ' Se muestran los lotes almacenados.'}
        </p>
      )}

      <FieldMap
        fields={visibleFields}
        position={position}
        detectedFieldId={detectedFieldId}
        online={online}
      />

      <section className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin size={20} className="text-primary" />

            <h3 className="font-semibold">Trasladar lotes</h3>
          </div>

          {translationAnchor && (
            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
              Activo
            </span>
          )}
        </div>

        <p className="text-sm text-muted">
          Trasladá temporalmente los lotes alrededor de tu ubicación actual,
          real o simulada.
        </p>

        {!position && !translationAnchor && (
          <p className="text-sm text-amber-700">
            Activá el GPS o establecé una ubicación simulada.
          </p>
        )}

        <button
          type="button"
          disabled={!translationAnchor && (!position || fields.length === 0)}
          onClick={toggleTranslation}
          className="min-h-12 w-full rounded-lg bg-primary px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {translationAnchor
            ? 'Restaurar lotes originales'
            : simulatedPosition
              ? 'Trasladar a ubicación simulada'
              : 'Trasladar a mi ubicación'}
        </button>

        <Link
          href={ROUTES.settings}
          className="block text-center text-sm font-medium text-primary"
        >
          Configurar ubicación simulada
        </Link>
      </section>

      <Link
        href={ROUTES.monitoring}
        className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-medium text-white"
      >
        <ClipboardPlus size={20} />
        Registrar monitoreo
      </Link>

      <button
        type="button"
        disabled={!online || refreshing}
        onClick={() => void refresh()}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-surface text-sm disabled:opacity-50"
      >
        <RefreshCw size={18} className={refreshing ? 'animate-spin' : ''} />

        {refreshing ? 'Actualizando...' : 'Actualizar lotes'}
      </button>
    </>
  );
}
