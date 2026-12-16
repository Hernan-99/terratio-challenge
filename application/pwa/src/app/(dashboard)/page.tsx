'use client';
import { useEffect, useMemo, useState } from 'react';
import { LocateFixed, MapPin, RefreshCw, Sprout } from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { Field } from '@/types/field';
import dynamic from 'next/dynamic';
import { GpsPosition } from '@/types/geolocation';
import { useGeolocation } from '@/features/geolocation/hooks/use-geolocation';
import { translateFields } from '@/features/fields/field-traslation';
import { detectField } from '@/features/fields/field-detection';
import { FieldStatus } from '@/features/fields/field-status';
import { SimulationPanel } from '@/features/geolocation/simulation-panel';
import { FieldsCarousel } from '@/features/fields/components/fields-carousel';

const FieldMap = dynamic(
  () => import('@/features/fields/field-map').then((module) => module.FieldMap),
  {
    ssr: false,

    loading: () => (
      <div className="flex h-96 items-center justify-center rounded-xl bg-surface">
        Cargando mapa...
      </div>
    ),
  },
);

export default function HomePage() {
  const [fields, setFields] = useState<Field[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const [simulatedPosition, setSimulatedPosition] =
    useState<GpsPosition | null>(null);

  const [translationAnchor, setTranslationAnchor] =
    useState<GpsPosition | null>(null);

  const gps = useGeolocation();

  useEffect(() => {
    const controller = new AbortController();

    async function loadFields() {
      try {
        const data = await apiFetch<Field[]>('/fields', {
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setFields(data);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('No se pudo obtener los lotes.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadFields();

    return () => controller.abort();
  }, [attempt]);

  const position = simulatedPosition ?? gps.position;

  const visibleFields = useMemo(
    () =>
      translationAnchor ? translateFields(fields, translationAnchor) : fields,
    [fields, translationAnchor],
  );

  const detection = useMemo(
    () => detectField(visibleFields, position),
    [visibleFields, position],
  );

  const detectedFieldId =
    detection.status === 'detected' ? detection.field.id : null;

  function retry() {
    setLoading(true);
    setError(null);
    setAttempt((value) => value + 1);
  }

  function applySimulation(position: GpsPosition) {
    setTranslationAnchor(null);
    setSimulatedPosition(position);
  }

  function toggleTranslation() {
    if (translationAnchor) {
      setTranslationAnchor(null);
      return;
    }

    if (!gps.position) {
      return;
    }

    setSimulatedPosition(null);
    setTranslationAnchor({ ...gps.position });
  }

  return (
    <main className="mx-auto min-h-dvh max-w-3xl space-y-4 px-4 py-6">
      <header className="flex items-center gap-3">
        <div className="rounded-xl bg-primary p-3 text-white">
          <Sprout size={28} />
        </div>

        <div>
          <h1 className="text-2xl font-bold">Terratio</h1>

          <p className="text-sm text-muted">Monitoreo de lotes</p>
        </div>
      </header>

      <section className="rounded-xl border border-border bg-surface p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-semibold">Ubicación</p>

            <p className="text-sm text-muted">
              {simulatedPosition
                ? 'GPS simulado'
                : gps.tracking
                  ? 'GPS real activo'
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
          <div className="mt-3 text-sm text-muted">
            <p>Lat: {position.lat.toFixed(6)}</p>

            <p>Lon: {position.long.toFixed(6)}</p>

            <p>Precisión: ±{Math.round(position.accuracy)} m</p>
          </div>
        )}

        {gps.error && !simulatedPosition && (
          <p className="mt-3 text-sm text-red-700">{gps.error}</p>
        )}
      </section>

      {simulatedPosition && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm font-medium text-blue-800">
          Ubicación simulada activa
        </div>
      )}

      {translationAnchor && (
        <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm font-medium text-blue-800">
          Lotes trasladados temporalmente
        </div>
      )}

      {loading && <p className="text-sm text-muted">Cargando lotes...</p>}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>

          <button
            type="button"
            onClick={retry}
            className="mt-3 flex min-h-12 items-center gap-2 rounded-lg bg-primary px-4 text-white"
          >
            <RefreshCw size={18} />
            Reintentar
          </button>
        </div>
      )}

      <FieldMap
        fields={visibleFields}
        position={position}
        detectedFieldId={detectedFieldId}
      />

      <FieldStatus detection={detection} />

      <FieldsCarousel fields={fields} detectedFieldId={detectedFieldId} />

      {/* Herramientas de prueba existentes */}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Herramientas de prueba</h2>

        <SimulationPanel
          active={simulatedPosition !== null}
          onApply={applySimulation}
          onDisable={() => setSimulatedPosition(null)}
        />

        <div className="rounded-xl border border-border bg-surface p-4">
          <h3 className="font-semibold">Trasladar lotes</h3>

          <p className="mt-1 text-sm text-muted">
            Mové los lotes alrededor de tu ubicación real para probar la
            detección caminando.
          </p>

          <button
            type="button"
            disabled={
              !translationAnchor && (!gps.position || fields.length === 0)
            }
            onClick={toggleTranslation}
            className="mt-3 min-h-12 w-full rounded-lg bg-primary px-4 text-sm text-white disabled:opacity-50"
          >
            {translationAnchor
              ? 'Restaurar lotes originales'
              : 'Trasladar a mi ubicación'}
          </button>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Lotes disponibles</h2>

        {fields.map((field) => (
          <article
            key={field.id}
            className={`flex items-center gap-3 rounded-xl border bg-surface p-4 ${
              detectedFieldId === field.id
                ? 'border-green-600'
                : 'border-border'
            }`}
          >
            <MapPin className="text-primary" size={22} />

            <div>
              <h3 className="font-semibold">{field.name}</h3>

              <p className="text-sm text-muted">{field.crop}</p>
            </div>

            {detectedFieldId === field.id && (
              <span className="ml-auto text-xs font-medium text-green-700">
                Detectado
              </span>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}
