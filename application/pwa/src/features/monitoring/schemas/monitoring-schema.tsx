import { PESTS } from '@/types/monitoring-record';
import z from 'zod';

export const MAX_OBSERVATION_LENGTH = 2000;
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const monitoringSchema = z.object({
  fieldId: z
    .number({ error: 'Selecciona un lote' })
    .int('El lote seleccionado no es valido')
    .positive('Selecciona un lote'),
  pest: z.enum(PESTS, {
    error: 'Selecciona una plaga valida',
  }),
  count: z
    .number({ error: 'Ingresa un conteo valido' })
    .int('El conteo debe ser un numero entero')
    .min(0, 'El conteo minimo es de 0')
    .max(50, 'El conteo maximo es de 50'),
  observation: z
    .string()
    .max(
      MAX_OBSERVATION_LENGTH,
      `La obserbacion no puede superar los ${MAX_OBSERVATION_LENGTH} caracteres`,
    )
    .trim(),
  photo: z
    .instanceof(Blob)
    .refine((photo) => photo.size > 0, 'La foto esta vacia')
    .refine(
      (photo) => photo.size <= MAX_PHOTO_SIZE,
      'La foto no debe superar los 5MB',
    )
    .refine(
      (photo) => ALLOWED_PHOTO_TYPES.includes(photo.type),
      'Selecciona un formato de imagen permitido (JPEG, PNG o WEBP)',
    )
    .nullable(),
});

export type MonitoringInput = z.infer<typeof monitoringSchema>;
