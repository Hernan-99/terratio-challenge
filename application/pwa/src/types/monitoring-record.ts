export const PESTS = [
  'Chinche',
  'Isoca',
  'Trips',
  'Arañuela',
  'Pulgón',
] as const;

export type Pest = (typeof PESTS)[number];

export interface MonitoringRecord {
  id: string;
  fieldId: number;
  pests: Pest;
  count: number;
  observation: string;
  photoUrl: string;
  recordedAt: string;
  createdAt: string;
}
