import { describe, expect, it } from 'vitest';
import { SIMULATION_POINTS } from '@/features/geolocation/simulation-points';
import { fieldsFixture } from '@/tests/fixtures/fields.fixture';
import { detectField } from './field-detection';

describe('detectField', () => {
  it.each([
    {
      pointId: 1,
      expectedStatus: 'detected',
      expectedIds: [1],
    },
    {
      pointId: 2,
      expectedStatus: 'ambiguous',
      expectedIds: [1, 2],
    },
    {
      pointId: 3,
      expectedStatus: 'detected',
      expectedIds: [4],
    },
    {
      pointId: 4,
      expectedStatus: 'ambiguous',
      expectedIds: [2, 4],
    },
    {
      pointId: 5,
      expectedStatus: 'outside',
      expectedIds: [],
    },
  ])(
    'should correctly detect simulation point $pointId',
    ({ pointId, expectedStatus, expectedIds }) => {
      const simulation = SIMULATION_POINTS.find((item) => item.id === pointId);

      if (!simulation) {
        throw new Error(`Simulation point ${pointId} not found.`);
      }

      const result = detectField(fieldsFixture, simulation.position);

      expect(result.status).toBe(expectedStatus);

      const fieldIds =
        result.status === 'detected'
          ? [result.field.id]
          : result.status === 'ambiguous'
            ? result.candidates.map((field) => field.id)
            : [];

      expect(fieldIds.sort((a, b) => a - b)).toEqual(expectedIds);
    },
  );

  it('should return unavailable without a GPS position', () => {
    expect(detectField(fieldsFixture, null)).toEqual({
      status: 'unavailable',
    });
  });

  it('should return unavailable when there are no fields', () => {
    expect(detectField([], SIMULATION_POINTS[0].position)).toEqual({
      status: 'unavailable',
    });
  });
});
