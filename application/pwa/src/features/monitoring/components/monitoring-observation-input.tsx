import { MAX_OBSERVATION_LENGTH } from '../schemas/monitoring-schema';

interface Props {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}

export const MonitoringObservationInput = ({
  value,
  disabled,
  onChange,
}: Props) => {
  const length = value.length;
  const exceeded = length > MAX_OBSERVATION_LENGTH;
  const nearLimit = length >= MAX_OBSERVATION_LENGTH * 0.95;

  return (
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
        disabled={disabled}
        value={value}
        placeholder="Escribí una observación sobre el monitoreo..."
        aria-invalid={exceeded}
        aria-describedby={
          exceeded
            ? 'monitoring-observation-counter monitoring-observation-error'
            : 'monitoring-observation-counter'
        }
        onChange={(event) => onChange(event.target.value)}
        className={`mt-1 w-full resize-y rounded-lg border bg-white p-3 outline-none transition-colors ${
          exceeded
            ? 'border-red-500 focus:ring-2 focus:ring-red-200'
            : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
        }`}
      />

      <div className="mt-1 flex items-start justify-between gap-3">
        <div className="flex-1">
          {exceeded && (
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
            exceeded
              ? 'text-red-600'
              : nearLimit
                ? 'text-amber-600'
                : 'text-muted'
          }`}
        >
          {length}/{MAX_OBSERVATION_LENGTH}
        </p>
      </div>
    </div>
  );
};
