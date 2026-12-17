'use client';

import { useEffect, useRef, useState, type SubmitEvent } from 'react';
import Image from 'next/image';

import { syncMonitoringRecords } from './monitoring-sync';

import { Camera, Save, Trash2 } from 'lucide-react';

import { PESTS, type Pest } from '@/types/monitoring-record';

import type { Field } from '@/types/field';

import {
  monitoringSchema,
  MAX_PHOTO_SIZE,
  MAX_OBSERVATION_LENGTH,
  ALLOWED_PHOTO_TYPES,
  type MonitoringInput,
} from './schemas/monitoring-schema';

import { saveMonitoringRecord } from './monitoring-storage';

interface MonitoringFormProps {
  fields: Field[];
  detectedFieldId: number | null;
}

type FieldErrors = Partial<Record<keyof MonitoringInput, string>>;

function getInputClass(invalid: boolean) {
  return `mt-1 min-h-12 w-full rounded-lg border bg-white px-3 outline-none transition-colors ${
    invalid
      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
      : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
  }`;
}

export function MonitoringForm({
  fields,
  detectedFieldId,
}: MonitoringFormProps) {
  const [manualFieldId, setManualFieldId] = useState<number | null>(null);

  const [pest, setPest] = useState<Pest>('Chinche');
  const [count, setCount] = useState('');
  const [observation, setObservation] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  const [submitted, setSubmitted] = useState(false);

  const [photoError, setPhotoError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview);
      }
    };
  }, [photoPreview]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const savingRef = useRef(false);

  const preferredFieldId = manualFieldId ?? detectedFieldId;

  const fieldId = fields.some((field) => field.id === preferredFieldId)
    ? preferredFieldId
    : null;

  const observationLength = observation.length;

  const observationExceeded = observationLength > MAX_OBSERVATION_LENGTH;

  const observationNearLimit =
    observationLength >= MAX_OBSERVATION_LENGTH * 0.95;

  const validation = monitoringSchema.safeParse({
    fieldId,
    pest,
    count: count.trim() === '' ? NaN : Number(count),
    observation,
    photo,
  });

  const fieldErrors: FieldErrors = {};

  if (submitted && !validation.success) {
    for (const issue of validation.error.issues) {
      const field = issue.path[0] as keyof MonitoringInput;

      fieldErrors[field] ??= issue.message;
    }
  }

  function selectPhoto(file: File | null) {
    if (!file) {
      return;
    }

    setError(null);
    setSuccess(null);
    setPhotoError(null);

    let validationError: string | null = null;

    if (file.size === 0) {
      validationError = 'La fotografía está vacía.';
    } else if (file.size > MAX_PHOTO_SIZE) {
      validationError = 'La fotografía no puede superar los 5 MB.';
    } else if (!ALLOWED_PHOTO_TYPES.includes(file.type)) {
      validationError = 'Seleccioná una imagen JPEG, PNG o WebP.';
    }

    if (validationError) {
      setPhotoError(validationError);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      return;
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function removePhoto() {
    setPhoto(null);
    setPhotoPreview(null);
    setPhotoError(null);

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }
  async function handleSubmit(
    event: SubmitEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();

    if (savingRef.current) {
      return;
    }

    setSubmitted(true);
    setError(null);
    setSuccess(null);

    if (!validation.success || photoError) {
      return;
    }

    savingRef.current = true;
    setSaving(true);

    try {
      await saveMonitoringRecord(validation.data);

      setCount('');
      setObservation('');
      removePhoto();
      setSubmitted(false);

      setSuccess('Monitoreo guardado en el dispositivo.');

      if (navigator.onLine) {
        void syncMonitoringRecords().catch(() => {
          // The record remains stored locally for a future retry.
        });
      }
    } catch {
      setError('No se pudo guardar el monitoreo. Intentá nuevamente.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h2 className="text-lg font-semibold">Nuevo monitoreo</h2>

      <p className="mt-1 text-sm text-muted">
        Podés registrar un monitoreo sin conexión.
      </p>

      <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-4">
        <div>
          <label
            htmlFor="monitoring-field"
            className="block text-sm font-medium"
          >
            Lote <span className="text-red-600">*</span>
          </label>

          <select
            id="monitoring-field"
            required
            value={fieldId ?? ''}
            disabled={saving}
            aria-invalid={!!fieldErrors.fieldId}
            aria-describedby={
              fieldErrors.fieldId ? 'monitoring-field-error' : undefined
            }
            onChange={(event) =>
              setManualFieldId(
                event.target.value ? Number(event.target.value) : null,
              )
            }
            className={getInputClass(!!fieldErrors.fieldId)}
          >
            <option value="">Seleccionar lote</option>

            {fields.map((field) => (
              <option key={field.id} value={field.id}>
                {field.name} — {field.crop}
              </option>
            ))}
          </select>

          {fieldErrors.fieldId && (
            <p
              id="monitoring-field-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {fieldErrors.fieldId}
            </p>
          )}
        </div>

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

        <div>
          <label
            htmlFor="monitoring-pest"
            className="block text-sm font-medium"
          >
            Plaga <span className="text-red-600">*</span>
          </label>

          <select
            id="monitoring-pest"
            required
            value={pest}
            disabled={saving}
            aria-invalid={!!fieldErrors.pest}
            aria-describedby={
              fieldErrors.pest ? 'monitoring-pest-error' : undefined
            }
            onChange={(event) => setPest(event.target.value as Pest)}
            className={getInputClass(!!fieldErrors.pest)}
          >
            {PESTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {fieldErrors.pest && (
            <p
              id="monitoring-pest-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {fieldErrors.pest}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="monitoring-count"
            className="block text-sm font-medium"
          >
            Conteo (0 a 50) <span className="text-red-600">*</span>
          </label>

          <input
            id="monitoring-count"
            type="number"
            inputMode="numeric"
            min="0"
            max="50"
            step="1"
            required
            disabled={saving}
            value={count}
            aria-invalid={!!fieldErrors.count}
            aria-describedby={
              fieldErrors.count ? 'monitoring-count-error' : undefined
            }
            onChange={(event) => setCount(event.target.value)}
            placeholder="Ej. 12"
            className={getInputClass(!!fieldErrors.count)}
          />

          {fieldErrors.count && (
            <p
              id="monitoring-count-error"
              role="alert"
              className="mt-1 text-xs text-red-600"
            >
              {fieldErrors.count}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="monitoring-observation"
            className="block text-sm font-medium"
          >
            Observación (opcional)
          </label>

          <textarea
            id="monitoring-observation"
            rows={4}
            disabled={saving}
            value={observation}
            placeholder="Escribí una observación sobre el monitoreo..."
            aria-invalid={observationExceeded}
            aria-describedby={
              observationExceeded
                ? 'monitoring-observation-counter monitoring-observation-error'
                : 'monitoring-observation-counter'
            }
            onChange={(event) => setObservation(event.target.value)}
            className={`mt-1 w-full resize-y rounded-lg border bg-white p-3 outline-none transition-colors ${
              observationExceeded
                ? 'border-red-500 focus:ring-2 focus:ring-red-200'
                : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
            }`}
          />

          <div className="mt-1 flex items-start justify-between gap-3">
            <div className="flex-1">
              {observationExceeded && (
                <p
                  id="monitoring-observation-error"
                  role="alert"
                  className="text-xs text-red-600"
                >
                  La observación no puede superar los {MAX_OBSERVATION_LENGTH}{' '}
                  caracteres.
                </p>
              )}
            </div>

            <p
              id="monitoring-observation-counter"
              className={`shrink-0 text-xs font-medium tabular-nums ${
                observationExceeded
                  ? 'text-red-600'
                  : observationNearLimit
                    ? 'text-amber-600'
                    : 'text-muted'
              }`}
            >
              {observationLength}/{MAX_OBSERVATION_LENGTH}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-medium">Fotografía (opcional)</p>

          {photo && photoPreview && (
            <div className="overflow-hidden rounded-xl border border-border bg-background">
              <div className="relative aspect-video w-full">
                <Image
                  src={photoPreview}
                  alt="Vista previa de la fotografía del monitoreo"
                  fill
                  unoptimized
                  className="object-contain"
                />
              </div>

              <div className="border-t border-border p-3">
                <p className="truncate text-sm font-medium">{photo.name}</p>

                <p className="mt-1 text-xs text-muted">
                  {(photo.size / (1024 * 1024)).toFixed(2)} MB
                </p>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            id="monitoring-photo"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            disabled={saving}
            onChange={(event) => selectPhoto(event.target.files?.[0] ?? null)}
            className="hidden"
          />

          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm font-medium transition-colors hover:bg-primary/5 disabled:opacity-50"
            >
              <Camera size={20} />

              {photo ? 'Cambiar fotografía' : 'Adjuntar fotografía'}
            </button>

            {photo && (
              <button
                type="button"
                disabled={saving}
                onClick={removePhoto}
                aria-label="Eliminar fotografía"
                title="Eliminar fotografía"
                className="flex min-h-12 items-center justify-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={18} />
                Quitar
              </button>
            )}
          </div>

          {(photoError || fieldErrors.photo) && (
            <div className="space-y-2">
              <p role="alert" className="text-xs text-red-600">
                {photoError || fieldErrors.photo}
              </p>

              {photoError && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setPhotoError(null)}
                  className="text-xs font-medium text-primary underline"
                >
                  Descartar selección inválida
                </button>
              )}
            </div>
          )}

          {!photo && (
            <p className="text-xs text-muted">
              JPEG, PNG o WebP. Tamaño máximo: 5 MB.
            </p>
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
          disabled={
            saving || fields.length === 0 || observationExceeded || !!photoError
          }
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 font-medium text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={20} />

          {saving ? 'Guardando...' : 'Guardar monitoreo'}
        </button>
      </form>
    </section>
  );
}
