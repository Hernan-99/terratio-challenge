import z from 'zod';
import { PESTS } from '../constants/monitoring-records.constants.js';

const integerInput = z
  .union([z.number(), z.string().trim().regex(/^\d+$/).transform(Number)])
  .pipe(z.number().int());

export const createMonitoringRecordSchema = z.object({
  id: z.uuidv4().transform((id) => id.toLowerCase()),
  fieldId: integerInput.pipe(z.number().positive().max(2147483647)),
  pest: z.enum(PESTS),
  count: integerInput.pipe(z.number().min(0).max(50)),
  observation: z.string().trim().max(2000).optional(),
  recordedAt: z.iso.datetime(),
});

export type createMonitoringRecordDto = z.infer<
  typeof createMonitoringRecordSchema
>;
