'use client';
import { Save } from 'lucide-react';
import { PESTS, type Pest } from '@/types/monitoring-record';
import type { Field } from '@/types/field';
import { useMonitoringForm } from '../hooks/use-monitoring-form';
import { MonitoringObservationInput } from './monitoring-observation-input';
import { MonitoringPhotoInput } from './monitoring-photo-input';

interface MonitoringFormProps {
  fields: Field[];
  detectedFieldId: number | null;
}

function getInputClass(invalid: boolean) {
  return `mt-1 min-h-12 w-full rounded-lg border bg-white px-3 outline-none transition-colors ${
    invalid
      ? 'border-red-500 focus:ring-2 focus:ring-red-200'
      : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
  }`;
}

export const MonitoringForm = ({
  fields,
  detectedFieldId,
}: MonitoringFormProps) => {
  const {
    fieldId,
    setManualFieldId,
    pest,
    setPest,
    count,
    setCount,
    observation,
    setObservation,
    observationExceeded,
    photo,
    photoPreview,
    photoError,
    selectPhoto,
    removePhoto,
    clearPhotoError,
    fieldErrors,
    saving,
    error,
    success,
    handleSubmit,
  } = useMonitoringForm(fields, detectedFieldId);

  return (
    <section className="rounded-xl border border-border bg-surface p-4">
      <h2 className="text-lg font-semibold">Nuevo monitoreo</h2>

      <p className="mt-1 text-sm text-muted">
        Podes registrar un monitoreo sin conexion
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
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            disabled={saving}
            value={count}
            aria-invalid={!!fieldErrors.count}
            aria-describedby={
              fieldErrors.count ? 'monitoring-count-error' : undefined
            }
            onChange={(event) => {
              const value = event.currentTarget.value;

              if (!/^[0-9]*$/.test(value)) {
                event.currentTarget.value = count;
                return;
              }
 
              setCount(value);
            }}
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

        <MonitoringObservationInput
          value={observation}
          disabled={saving}
          onChange={setObservation}
        />

        <MonitoringPhotoInput
          photo={photo}
          preview={photoPreview}
          error={fieldErrors.photo}
          selectionError={photoError}
          disabled={saving}
          onSelect={selectPhoto}
          onRemove={removePhoto}
          onClearError={clearPhotoError}
        />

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
};
