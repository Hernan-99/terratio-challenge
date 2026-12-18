import { describe, expect, it } from 'vitest';
import {
  area,
  center,
  distance,
  featureCollection,
  point,
  polygon,
} from '@turf/turf';
import type { GpsPosition } from '@/types/geolocation';
import { fieldsFixture } from '@/tests/fixtures/fields.fixture';
import { translateFields } from './field-traslation';

const targetPosition: GpsPosition = {
  lat: -34.82,
  long: -58.39,
  accuracy: 10,
};

describe('translateFields', () => {
  it('should return an empty array when there are no fields', () => {
    expect(translateFields([], targetPosition)).toEqual([]);
  });

  it('should preserve field identities and properties', () => {
    const translated = translateFields(fieldsFixture, targetPosition);
    expect(translated).toHaveLength(fieldsFixture.length);
    expect(
      translated.map(({ id, name, crop }) => ({
        id,
        name,
        crop,
      })),
    ).toEqual(
      fieldsFixture.map(({ id, name, crop }) => ({
        id,
        name,
        crop,
      })),
    );
  });

  it('should not mutate the original field geometries', () => {
    const original = structuredClone(fieldsFixture);
    translateFields(fieldsFixture, targetPosition);
    expect(fieldsFixture).toEqual(original);
  });

  it('should move the fields around the target position', () => {
    const translated = translateFields(fieldsFixture, targetPosition);
    const collection = featureCollection(
      translated.map((field) => polygon(field.geometry.coordinates)),
    );
    const translatedCenter = center(collection);
    const target = point([targetPosition.long, targetPosition.lat]);
    const offset = distance(translatedCenter, target, {
      units: 'meters',
    });
    expect(offset).toBeLessThan(30);
  });

  it('should approximately preserve the area of each field', () => {
    const translated = translateFields(fieldsFixture, targetPosition);

    for (const originalField of fieldsFixture) {
      const translatedField = translated.find(
        (field) => field.id === originalField.id,
      );

      expect(translatedField).toBeDefined();

      if (!translatedField) {
        throw new Error('Translated field not found.');
      }

      const originalArea = area(polygon(originalField.geometry.coordinates));
      const translatedArea = area(
        polygon(translatedField.geometry.coordinates),
      );

      const relativeDifference =
        Math.abs(translatedArea - originalArea) / originalArea;

      expect(relativeDifference).toBeLessThan(0.01);
    }
  });

  it('should approximately preserve distances between fields', () => {
    const translated = translateFields(fieldsFixture, targetPosition);

    for (let i = 0; i < fieldsFixture.length; i++) {
      for (let j = i + 1; j < fieldsFixture.length; j++) {
        const originalDistance = distance(
          center(polygon(fieldsFixture[i].geometry.coordinates)),
          center(polygon(fieldsFixture[j].geometry.coordinates)),
          { units: 'meters' },
        );

        const translatedDistance = distance(
          center(polygon(translated[i].geometry.coordinates)),
          center(polygon(translated[j].geometry.coordinates)),
          { units: 'meters' },
        );

        const relativeDifference =
          Math.abs(translatedDistance - originalDistance) / originalDistance;
        expect(relativeDifference).toBeLessThan(0.01);
      }
    }
  });
});
