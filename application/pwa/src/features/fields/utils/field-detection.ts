import {
  booleanPointInPolygon,
  lineString,
  point,
  pointToLineDistance,
  polygon,
} from '@turf/turf';
import type { Field } from '@/types/field';
import type { GpsPosition } from '@/types/geolocation';

export type FieldDetection =
  | { status: 'unavailable' }
  | { status: 'outside' }
  | { status: 'detected'; field: Field }
  | { status: 'ambiguous'; candidates: Field[] };

export function detectField(
  fields: Field[],
  position: GpsPosition | null,
): FieldDetection {
  if (!position || fields.length === 0) {
    return { status: 'unavailable' };
  }

  const location = point([position.long, position.lat]);

  const results = fields.map((field) => {
    const shape = polygon(field.geometry.coordinates);
    const inside = booleanPointInPolygon(location, shape);

    const distanceToBoundary = Math.min(
      ...field.geometry.coordinates.map((ring) =>
        pointToLineDistance(location, lineString(ring), {
          units: 'meters',
        }),
      ),
    );

    return {
      field,
      inside,
      distanceToBoundary,
    };
  });

  const candidates = results.filter(
    (result) => result.inside || result.distanceToBoundary <= position.accuracy,
  );

  if (candidates.length === 0) {
    return { status: 'outside' };
  }

  const candidate = candidates[0];

  if (
    candidates.length === 1 &&
    candidate.inside &&
    candidate.distanceToBoundary > position.accuracy
  ) {
    return {
      status: 'detected',
      field: candidate.field,
    };
  }

  return {
    status: 'ambiguous',
    candidates: candidates.map((candidate) => candidate.field),
  };
}
