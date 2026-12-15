import type { FieldDetection } from './field-detection';

interface FieldStatusProps {
  detection: FieldDetection;
}

export function FieldStatus({ detection }: FieldStatusProps) {
  switch (detection.status) {
    case 'unavailable':
      return (
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="font-semibold">Esperando ubicación</p>

          <p className="mt-1 text-sm text-muted">
            Activá el GPS o utilizá una ubicación simulada.
          </p>
        </div>
      );

    case 'outside':
      return (
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="font-semibold">Fuera de todo lote</p>

          <p className="mt-1 text-sm text-muted">
            No hay lotes dentro del margen de precisión.
          </p>
        </div>
      );

    case 'detected':
      return (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="text-sm font-medium text-green-700">Lote detectado</p>

          <p className="mt-1 text-xl font-bold text-green-900">
            {detection.field.name}
          </p>

          <p className="text-sm text-green-700">{detection.field.crop}</p>
        </div>
      );

    case 'ambiguous':
      return (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold text-amber-900">Ubicación ambigua</p>

          <p className="mt-1 text-sm text-amber-800">
            La precisión del GPS no permite asignar un lote automáticamente.
          </p>

          <p className="mt-3 text-sm font-medium text-amber-900">
            Lotes posibles:
          </p>

          <ul className="mt-1 list-inside list-disc text-sm text-amber-800">
            {detection.candidates.map((field) => (
              <li key={field.id}>{field.name}</li>
            ))}
          </ul>
        </div>
      );
  }
}
