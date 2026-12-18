import { Field } from '@/types/field';
import geoJson from './fields.fixtures.json';

export const fieldsFixture: Field[] = geoJson.features.map((feature) => ({
  id: feature.properties.id,
  name: feature.properties.nombre,
  crop: feature.properties.cultivo,

  geometry: {
    type: 'Polygon',
    coordinates: feature.geometry.coordinates,
  },

  updatedAt: '2026-01-01T00:00:00.000Z',
}));
