'use client';

import { useRef, useState, type FormEvent } from 'react';

import { Camera, Save } from 'lucide-react';

import { PESTS, type Pest } from '@/types/monitoring-record';

import type { Field } from '@/types/field';

import { saveMonitoringRecord } from './monitoring-storage';
import {
  ALLOWED_PHOTO_TYPES,
  MAX_PHOTO_SIZE,
  monitoringSchema,
} from './schemas/monitoring-schema';

interface MonitoringFormProps {
  fields: Field[];
  detectedFieldId: number | null;
}

const inputClass =
  'mt-1 min-h-12 w-full rounded-lg border border-border bg-white px-3';

export const MonitoringForm = ({
  fields,
  detectedFieldId,
}: MonitoringFormProps) => {
  const [manualFieldId, setManualFieldId] = useState<number | null>(null);

  const [pest, setPest] = useState<Pest>('Chinche');
  const [count, setCount] = useState('');
  const [observation, setObservation] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const savingRef = useRef(false);

  const preferredFieldId = manualFieldId ?? detectedFieldId;

  const fieldId = fields.some((field) => field.id === preferredFieldId)
    ? preferredFieldId
    : null;

  function selectPhoto(file: File | null) {
    setError(null);
    setSuccess(null);
    setPhoto(null);

    if (!file) {
      return;
    }

    if (
      file.size === 0 ||
      file.size > MAX_PHOTO_SIZE ||
      !ALLOWED_PHOTO_TYPES.includes(file.type)
    ) {
      setError('Selecciona una imagen JPEG, PNG o WebP de hasta 5 MB');

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      return;
    }

    setPhoto(file);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (savingRef.current) {
      return;
    }

    setError(null);
    setSuccess(null);

    const result = monitoringSchema.safeParse({
      fieldId,
      pest,
      count: count.trim() === '' ? NaN : Number(count),
      observation,
      photo,
    });

    if (!result.success) {
      setError('Selecciona un lote y un conteo entero entre 0 y 50');
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      await saveMonitoringRecord(result.data);

      setCount('');
      setObservation('');
      setPhoto(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      setSuccess('Monitoreo guardado en el dispositivo');
    } catch {
      setError('No se pudo guardar el monitoreo, volve a intentarlo');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h2 className="text-lg font-semibold">Nuevo monitoreo</h2>

      <p className="mt-1 text-sm text-muted">
        Podes registrar un monitoreo sin conexion
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <label className="block text-sm font-medium">
          Lote
          <select
            required
            value={fieldId ?? ''}
            disabled={saving}
            onChange={(event) =>
              setManualFieldId(
                event.target.value ? Number(event.target.value) : null,
              )
            }
            className={inputClass}
          >
            <option value="">Seleccionar lote</option>

            {fields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name} — {field.crop}
              </option>
            ))}
          </select>
        </label>

        {detectedFieldId !== null && (
          <button
            type="button"
            disabled={saving}
            onClick={() => setManualFieldId(null)}
            className="min-h-10 text-sm font-medium text-primary"
          >
            Utilizar lote detectado por GPS
          </button>
        )}

        <label className="block text-sm font-medium">
          Plaga
          <select
            value={pest}
            disabled={saving}
            onChange={(event) => setPest(event.target.value as Pest)}
            className={inputClass}
          >
            {PESTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          Conteo (0 a 50)
          <input
            type="number"
            inputMode="numeric"
            min="0"
            max="50"
            step="1"
            required
            disabled={saving}
            value={count}
            onChange={(event) => setCount(event.target.value)}
            placeholder="Ej. 12"
            className={inputClass}
          />
        </label>

        <label className="block text-sm font-medium">
          Observación (opcional)
          <textarea
            rows={3}
            maxLength={2000}
            disabled={saving}
            value={observation}
            onChange={(event) => setObservation(event.target.value)}
            className="mt-1 w-full rounded-lg border border-border p-3"
          />
        </label>

        <div>
          <label
            htmlFor="monitoring-photo"
            className="flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border px-3"
          >
            <Camera size={20} />

            {photo ? 'Cambiar foto' : 'Tomar foto'}
          </label>

          <input
            ref={fileInputRef}
            id="monitoring-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            disabled={saving}
            onChange={(event) => selectPhoto(event.target.files?.[0] ?? null)}
            className="sr-only"
          />

          {photo && (
            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="truncate text-xs text-muted">{photo.name}</p>

              <button
                type="button"
                disabled={saving}
                onClick={() => {
                  setPhoto(null);

                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                className="text-sm text-red-700"
              >
                Eliminar
              </button>
            </div>
          )}
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        )}

        {success && (
          <p
            role="status"
            className="rounded-lg bg-green-50 p-3 text-sm text-green-800"
          >
            {success}
          </p>
        )}

        <button
          type="submit"
          disabled={saving || fields.length === 0}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 font-medium text-white disabled:opacity-50"
        >
          <Save size={20} />

          {saving ? 'Guardando...' : 'Guardar monitoreo'}
        </button>
      </form>
    </section>
  );
};
