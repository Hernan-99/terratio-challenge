export const PESTS = [
  'Chinche',
  'Isoca',
  'Trips',
  'Arañuela',
  'Pulgón',
] as const;

export type Pest = (typeof PESTS)[number];

export type SyncStatus = 'pending' | 'synced' | 'error';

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

export interface LocalMonitoringRecord {
  id: string;
  fieldId: number;
  fieldName: string;
  pest: Pest;
  count: number;
  observation: string | null;
  photo: Blob | null;
  photoUrl: string | null;
  recordedAt: string;
  status: SyncStatus;
  syncedAt: string | null;
  syncError: string | null;
}
