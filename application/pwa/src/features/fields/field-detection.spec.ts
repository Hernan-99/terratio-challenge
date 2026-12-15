import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { SIMULATION_POINTS } from '../geolocation/simulation-points';

import type { Field, PolygonGeometry } from '@/types/field';
import { detectField } from './field-detection';

interface SeedFeatureCollection {
  features: {
    properties: {
      id: number;
      nombre: string;
      cultivo: string;
    };

    geometry: PolygonGeometry;
  }[];
}

const seed = JSON.parse(
  readFileSync(
    new URL(
      '../../../../api/src/database/seeds/fields.geojson',
      import.meta.url,
    ),
    'utf8',
  ),
) as SeedFeatureCollection;

const fields: Field[] = seed.features.map((feature) => ({
  id: feature.properties.id,
  name: feature.properties.nombre,
  crop: feature.properties.cultivo,
  geometry: feature.geometry,
  updatedAt: '2026-01-01T00:00:00.000Z',
}));

describe('detectField', () => {
  it.each([
    [1, 1],
    [3, 4],
  ])('detects scenario %i in field %i', (scenarioId, fieldId) => {
    const scenario = SIMULATION_POINTS.find((item) => item.id === scenarioId)!;

    const result = detectField(fields, scenario.position);

    expect(result.status).toBe('detected');

    if (result.status === 'detected') {
      expect(result.field.id).toBe(fieldId);
    }
  });

  it.each([
    [2, [1, 2]],
    [4, [2, 4]],
  ] as const)(
    'returns ambiguous candidates for scenario %i',
    (scenarioId, expectedIds) => {
      const scenario = SIMULATION_POINTS.find(
        (item) => item.id === scenarioId,
      )!;

      const result = detectField(fields, scenario.position);

      expect(result.status).toBe('ambiguous');

      if (result.status === 'ambiguous') {
        expect(result.candidates.map((field) => field.id)).toEqual(expectedIds);
      }
    },
  );

  it('detects a position outside every field', () => {
    const scenario = SIMULATION_POINTS.find((item) => item.id === 5)!;

    expect(detectField(fields, scenario.position)).toEqual({
      status: 'outside',
    });
  });

  it('returns unavailable without a GPS position', () => {
    expect(detectField(fields, null)).toEqual({
      status: 'unavailable',
    });
  });

  it('returns unavailable without fields', () => {
    expect(detectField([], SIMULATION_POINTS[0].position)).toEqual({
      status: 'unavailable',
    });
  });
});
