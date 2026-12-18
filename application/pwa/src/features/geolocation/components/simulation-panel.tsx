import { GpsPosition } from '@/types/geolocation';
import { useState } from 'react';
import { SIMULATION_POINTS } from '../simulation-points';

interface SimulationPanel {
  active: boolean;
  onApply: (position: GpsPosition) => void;
  onDisable: () => void;
}
export function SimulationPanel({
  active,
  onApply,
  onDisable,
}: SimulationPanel) {
  const [latitude, setLatitude] = useState('-27.2064');
  const [longitude, setLongitude] = useState('-61.185');
  const [accuracy, setAccuracy] = useState('10');

  const applyPreset = (position: GpsPosition) => {
    setLatitude(String(position.lat));
    setLongitude(String(position.long));
    setAccuracy(String(position.accuracy));

    onApply(position);
  };

  const applyManualPosition = () => {
    onApply({
      lat: Number(latitude),
      long: Number(longitude),
      accuracy: Number(accuracy),
    });
  };

  const valid =
    latitude.trim() !== '' &&
    longitude.trim() !== '' &&
    accuracy.trim() !== '' &&
    Number.isFinite(Number(latitude)) &&
    Number.isFinite(Number(longitude)) &&
    Number.isFinite(Number(accuracy)) &&
    Math.abs(Number(latitude)) <= 85 &&
    Math.abs(Number(longitude)) <= 180 &&
    Number(accuracy) > 0 &&
    Number(accuracy) <= 100000;

  const inputClass =
    'min-h-12 w-full rounded-lg border border-border bg-white px-3';

  return (
    <details
      className="rounded-xl border border-border bg-surface p-4"
      open={active || undefined}
    >
      <summary className="cursor-pointer font-semibold">
        Simular ubicación
        {active && ' Activa'}
      </summary>

      <div className="mt-4 space-y-4">
        <label className="block text-sm font-medium">
          Puntos de prueba
          <select
            className={`${inputClass} mt-1`}
            value=""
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
              type="number"
              step="any"
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
              className={inputClass}
            />
          </label>

          <label className="text-sm">
            Longitud
            <input
              type="number"
              step="any"
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <label className="block text-sm">
          Precisión (metros)
          <input
            type="number"
            min="1"
            step="any"
            value={accuracy}
            onChange={(event) => setAccuracy(event.target.value)}
            className={inputClass}
          />
        </label>

        <button
          type="button"
          disabled={!valid}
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
            Volver al GPS real
          </button>
        )}
      </div>
    </details>
  );
}
