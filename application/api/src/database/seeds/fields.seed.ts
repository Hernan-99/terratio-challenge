import { readFile } from 'node:fs/promises';
import z from 'zod';
import dataSource from '../data-source.js';
import { Field } from '../../modules/fields/entities/field.entity.js';

const positionSchema = z.tuple([
  z.number().min(-180).max(180),
  z.number().min(-90).max(90),
]);

const geoJsonSchema = z.object({
  type: z.literal('FeatureCollection'),

  features: z
    .array(
      z.object({
        type: z.literal('Feature'),
        properties: z.object({
          id: z.number().int().positive().max(2147483647),
          nombre: z.string().trim().min(1).max(150),
          cultivo: z.string().trim().min(1).max(100),
        }),

        geometry: z.object({
          type: z.literal('Polygon'),
          coordinates: z.array(z.array(positionSchema).min(4)).min(1),
        }),
      }),
    )
    .min(1),
});

async function seed(): Promise<void> {
  try {
    const content = await readFile(
      new URL('./fields.geojson', import.meta.url),
      'utf-8',
    );

    const geoJson = geoJsonSchema.parse(JSON.parse(content));

    const fields = geoJson.features.map((feat) => ({
      id: feat.properties.id,
      name: feat.properties.nombre,
      crop: feat.properties.cultivo,
      geometry: feat.geometry,
    }));

    await dataSource.initialize();

    await dataSource
      .getRepository(Field)
      .createQueryBuilder()
      .insert()
      .into(Field)
      .values(fields)
      .orIgnore()
      .execute();

    console.log(`Fields seed completed: ${fields.length} fields processed.`);
  } finally {
    if (dataSource.isInitialized) {
      await dataSource.destroy();
    }
  }
}

seed().catch((error: unknown) => {
  console.error('Fields seed failed:', error);
  process.exitCode = 1;
});
