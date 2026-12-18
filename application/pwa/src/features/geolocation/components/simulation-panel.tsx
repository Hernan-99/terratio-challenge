import { GpsPosition } from '@/types/geolocation';
import { useState } from 'react';
import { SIMULATION_POINTS } from '../simulation-points';
import z from 'zod';
import { simulationSchema } from '../schemas/simulation-schema';

interface SimulationPanel {
  active: boolean;
  onApply: (position: GpsPosition) => void;
  onDisable: () => void;
}

export const SimulationPanel = ({
  active,
  onApply,
  onDisable,
}: SimulationPanel) => {
  const [latitude, setLatitude] = useState('-27.2064');
  const [longitude, setLongitude] = useState('-61.185');
  const [accuracy, setAccuracy] = useState('10');

  const validation = simulationSchema.safeParse({
    lat: latitude,
    long: longitude,
    accuracy,
  });

  const errors = validation.success
    ? null
    : z.flattenError(validation.error).fieldErrors;

  const latitudeError = errors?.lat?.[0];
  const longitudeError = errors?.long?.[0];
  const accuracyError = errors?.accuracy?.[0];

  const applyPreset = (position: GpsPosition) => {
    setLatitude(String(position.lat));
    setLongitude(String(position.long));
    setAccuracy(String(position.accuracy));

    onApply(position);
  };

  const applyManualPosition = (): void => {
    if (!validation.success) {
      return;
    }

    onApply(validation.data);
  };

  const getInputClass = (invalid: boolean) => {
    return `mt-1 min-h-12 w-full rounded-lg border bg-white px-3 outline-none transition-colors ${
      invalid
        ? 'border-red-500 focus:ring-2 focus:ring-red-200'
        : 'border-border focus:border-primary focus:ring-2 focus:ring-primary/20'
    }`;
  };

  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <h3 className="font-semibold">Simular ubicación</h3>

      <div className="mt-4 space-y-4">
        <label className="block text-sm font-medium">
          Puntos de prueba
          <select
            className={getInputClass(false)}
            onChange={(event) => {
              const preset = SIMULATION_POINTS.find(
                (item) => item.id === Number(event.target.value),
              );

              if (preset) {
                applyPreset(preset.position);
              }
            }}
          >
            <option value="" disabled>
              Seleccionar escenario
            </option>

            {SIMULATION_POINTS.map((item) => (
              <option key={item.id} value={item.id}>
                {item.id}. {item.label}
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">
            Latitud
            <input
              id="simulation-latitude"
              type="text"
              inputMode="decimal"
              value={latitude}
              aria-invalid={!!latitudeError}
              aria-describedby={
                latitudeError ? 'simulation-latitude-error' : undefined
              }
              onChange={(event) => {
                const value = event.currentTarget.value;

                if (!/^-?\d*(?:[.,]\d*)?$/.test(value)) {
                  event.currentTarget.value = latitude;
                  return;
                }

                setLatitude(value);
              }}
              className={getInputClass(!!latitudeError)}
            />
            {latitudeError && (
              <p
                id="simulation-latitude-error"
                className="mt-1 text-xs text-red-600"
              >
                {latitudeError}
              </p>
            )}
          </label>

          <label className="text-sm">
            Longitud
            <input
              id="simulation-longitude"
              type="text"
              inputMode="decimal"
              value={longitude}
              aria-invalid={!!longitudeError}
              aria-describedby={
                longitudeError ? 'simulation-longitude-error' : undefined
              }
              onChange={(event) => {
                const value = event.currentTarget.value;

                if (!/^-?\d*(?:[.,]\d*)?$/.test(value)) {
                  event.currentTarget.value = longitude;
                  return;
                }

                setLongitude(value);
              }}
              className={getInputClass(!!longitudeError)}
            />
            {longitudeError && (
              <p
                id="simulation-longitude-error"
                className="mt-1 text-xs text-red-600"
              >
                {longitudeError}
              </p>
            )}
          </label>
        </div>

        <label className="block text-sm">
          Precisión (metros)
          <input
            id="simulation-accuracy"
            type="text"
            inputMode="decimal"
            value={accuracy}
            aria-invalid={!!accuracyError}
            aria-describedby={
              accuracyError ? 'simulation-accuracy-error' : undefined
            }
            onChange={(event) => {
              const value = event.currentTarget.value;

              if (!/^\d*(?:[.,]\d*)?$/.test(value)) {
                event.currentTarget.value = accuracy;
                return;
              }

              setAccuracy(value);
            }}
            className={getInputClass(!!accuracyError)}
          />
          {accuracyError && (
            <p
              id="simulation-accuracy-error"
              className="mt-1 text-xs text-red-600"
            >
              {accuracyError}
            </p>
          )}
        </label>

        <button
          type="button"
          disabled={!validation.data}
          onClick={applyManualPosition}
          className="min-h-12 w-full rounded-lg bg-primary px-4 text-white disabled:opacity-50"
        >
          Aplicar ubicación simulada
        </button>

        {active && (
          <button
            type="button"
            onClick={onDisable}
            className="min-h-12 w-full rounded-lg border border-border"
          >
            Desactivar ubicación simulada
          </button>
        )}
      </div>
    </div>
  );
};
