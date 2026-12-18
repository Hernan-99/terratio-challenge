import { Field } from '@/types/field';
import { GpsPosition } from '@/types/geolocation';
import {
  bearing,
  center,
  destination,
  distance,
  featureCollection,
  point,
  polygon,
} from '@turf/turf';

export function translateFields(
  fields: Field[],
  position: GpsPosition,
): Field[] {
  if (fields.length === 0) {
    return [];
  }
  const collection = featureCollection(
    fields.map((field) => polygon(field.geometry.coordinates)),
  );

  const origin = center(collection);
  const target = point([position.long, position.lat]);

  return fields.map((field) => ({
    ...field,

    geometry: {
      type: 'Polygon',
      coordinates: field.geometry.coordinates.map((ring) =>
        ring.map((coordinate) => {
          const vertex = point(coordinate);

          const offset = distance(origin, vertex, {
            units: 'metres',
          });

          if (offset === 0) {
            return [...target.geometry.coordinates];
          }

          const direction = bearing(origin, vertex);

          return destination(target, offset, direction, {
            units: 'meters',
          }).geometry.coordinates;
        }),
      ),
    },
  }));
}
