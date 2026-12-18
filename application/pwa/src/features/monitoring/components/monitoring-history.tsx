'use client';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import { useLiveQuery } from 'dexie-react-hooks';
import { Camera, History, RefreshCw } from 'lucide-react';

import { db } from '@/lib/db';
import { getPhotoUrl } from '@/lib/api';
import { useOnlineStatus } from '@/hooks/use-online-status';
import {
  mergeMonitoringHistory,
  refreshMonitoringHistory,
} from '../services/monitoring-history.service';

import type { Field } from '@/types/field';
import { getFieldHistoryRoute } from '@/config/routes';

interface MonitoringHistoryProps {
  fields: Field[];
}

const STATUS_LABELS = {
  pending: 'Pendiente',
  synced: 'Sincronizado',
  error: 'Error',
};

const STATUS_CLASSES = {
  pending: 'bg-amber-50 text-amber-800',
  synced: 'bg-green-50 text-green-800',
  error: 'bg-red-50 text-red-800',
};

function MonitoringPhoto({
  photo,
  photoUrl,
}: {
  photo: Blob | null;
  photoUrl: string | null;
}) {
  const imageRef = useRef<HTMLImageElement>(null);

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const image = imageRef.current;

    if (!image) {
      return;
    }

    const objectUrl = photo ? URL.createObjectURL(photo) : null;

    const src = objectUrl ?? getPhotoUrl(photoUrl);

    if (src) {
      image.src = src;
    }

    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [photo, photoUrl]);

  return (
    <div className="mt-3">
      <Image
        ref={imageRef}
        src="/photo-placeholder.svg"
        alt="Foto del monitoreo"
        width={640}
        height={480}
        unoptimized
        onError={() => setFailed(true)}
        className={`max-h-56 w-full rounded-lg object-contain ${failed ? 'hidden' : ''}`}
      />

      {failed && (
        <p className="flex items-center gap-2 text-xs text-muted">
          <Camera size={14} />
          Foto no disponible
        </p>
      )}
    </div>
  );
}

export function MonitoringHistory({ fields }: MonitoringHistoryProps) {
  const online = useOnlineStatus();

  const searchParams = useSearchParams();
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestedFieldId = Number(searchParams.get('fieldId'));
  const selectedField =
    fields.find((field) => field.id === requestedFieldId) ?? fields[0];
  const fieldId = selectedField?.id ?? null;

  const localRecords = useLiveQuery(
    () =>
      fieldId === null
        ? []
        : db.monitoringRecords.where('fieldId').equals(fieldId).toArray(),
    [fieldId],
  );

  const remoteRecords = useLiveQuery(
    () =>
      fieldId === null
        ? []
        : db.remoteMonitoringRecords.where('fieldId').equals(fieldId).toArray(),
    [fieldId],
  );

  const records = useMemo(
    () => mergeMonitoringHistory(localRecords ?? [], remoteRecords ?? []),
    [localRecords, remoteRecords],
  );

  useEffect(() => {
    if (!online || fieldId === null) {
      return;
    }

    const controller = new AbortController();

    refreshMonitoringHistory(fieldId, controller.signal)
      .then(() => {
        if (!controller.signal.aborted) {
          setError(null);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError('No se pudo actualizar el historial');
        }
      });

    return () => controller.abort();
  }, [online, fieldId]);

  async function refresh() {
    if (!online || fieldId === null) {
      return;
    }

    setRefreshing(true);
    setError(null);

    try {
      await refreshMonitoringHistory(fieldId);
    } catch {
      setError('No se pudo actualizar el historial');
    } finally {
      setRefreshing(false);
    }
  }

  function selectField(fieldId: number): void {
    if (!fields.some((field) => field.id === fieldId)) {
      return;
    }

    setError(null);

    window.history.replaceState(null, '', getFieldHistoryRoute(fieldId));
  }

  return (
    <section className="space-y-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <History size={20} className="text-primary" />
        Historial de monitoreos
      </h2>

      <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
        <label htmlFor="history-field" className="block text-sm font-medium">
          Lote seleccionado
          <select
            id="history-field"
            value={fieldId ?? ''}
            disabled={fields.length === 0}
            onChange={(event) => selectField(Number(event.target.value))}
            className="mt-1 min-h-12 w-full rounded-lg border border-border bg-white px-3 outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
          >
            {fields.length === 0 && (
              <option value="">No hay lotes disponibles</option>
            )}

            {fields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name} — {field.crop}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          disabled={!online || refreshing || fieldId === null}
          onClick={() => void refresh()}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-border text-sm disabled:opacity-50"
        >
          <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />

          {refreshing ? 'Actualizando...' : 'Actualizar historial'}
        </button>

        {selectedField && (
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold">{selectedField.name}</h3>

              <p className="text-xs text-muted">
                Cultivo: {selectedField.crop}
              </p>
            </div>

            {localRecords !== undefined && remoteRecords !== undefined && (
              <span className="text-sm text-muted">
                {records.length}{' '}
                {records.length === 1 ? 'registro' : 'registros'}
              </span>
            )}
          </div>
        )}

        {!online && (
          <p className="text-xs text-muted">
            Mostrando historial almacenado en el dispositivo.
          </p>
        )}

        {error && <p className="text-sm text-amber-800">{error}</p>}
      </div>

      {localRecords === undefined || remoteRecords === undefined ? (
        <p className="text-sm text-muted">Cargando historial...</p>
      ) : records.length === 0 ? (
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-muted">
            {selectedField
              ? `No hay monitoreos almacenados para ${selectedField.name}.`
              : 'No hay lotes disponibles para consultar'}
          </p>
        </div>
      ) : (
        records.map((record) => (
          <article
            key={record.id}
            className="rounded-xl border border-border bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold">{record.pest}</h3>

                <p className="text-sm text-muted">Conteo: {record.count}</p>
              </div>

              <span
                className={`rounded-lg px-2 py-1 text-xs font-medium ${STATUS_CLASSES[record.status]}`}
              >
                {STATUS_LABELS[record.status]}
              </span>
            </div>

            <p className="mt-2 text-xs text-muted">
              {new Date(record.recordedAt).toLocaleString('es-AR')}
            </p>

            {record.observation && (
              <p className="mt-3 text-sm wrap-break-word">
                {record.observation}
              </p>
            )}

            {(record.photo || record.photoUrl) && (
              <MonitoringPhoto
                photo={record.photo}
                photoUrl={record.photoUrl}
              />
            )}
          </article>
        ))
      )}
    </section>
  );
}
