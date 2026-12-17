import { PESTS } from '@/types/monitoring-record';
import z from 'zod';

export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const monitoringSchema = z.object({
  fieldId: z.number().int().positive(),
  pest: z.enum(PESTS),
  count: z.number().int().min(0).max(50),
  observation: z.string().trim().max(2000),
  photo: z
    .instanceof(Blob)
    .refine(
      (photo) => photo.size > 0 && photo.size <= MAX_PHOTO_SIZE,
      'La foto supera el tamaño permitido',
    )
    .refine(
      (photo) => ALLOWED_PHOTO_TYPES.includes(photo.type),
      'El formato de la foto no esta permitido',
    )
    .nullable(),
});

export type MonitoringInput = z.infer<typeof monitoringSchema>;
