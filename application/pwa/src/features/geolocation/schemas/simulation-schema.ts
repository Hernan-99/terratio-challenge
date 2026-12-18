import { z } from 'zod';

const decimalInput = z
  .string()
  .regex(/^-?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/, 'Ingresa un numero valido.')
  .transform((value) => Number(value.replace(',', '.')));

export const simulationSchema = z.object({
  lat: decimalInput.pipe(
    z
      .number()
      .min(-85, 'La latitud minima es -85.')
      .max(85, 'La latitud maxima es 85.'),
  ),

  long: decimalInput.pipe(
    z
      .number()
      .min(-180, 'La longitud minima es -180.')
      .max(180, 'La longitud maxima es 180.'),
  ),

  accuracy: decimalInput.pipe(
    z
      .number()
      .positive('La presicion debe ser mayor que 0.')
      .max(100000, 'La precision maxima es de 100000 metros.'),
  ),
});

export type SimulationInput = z.input<typeof simulationSchema>;

export type SimulationOutput = z.infer<typeof simulationSchema>;
