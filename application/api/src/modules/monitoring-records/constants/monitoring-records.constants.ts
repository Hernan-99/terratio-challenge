export const PESTS = [
  'Chinche',
  'Isoca',
  'Trips',
  'Arañuela',
  'Pulgón',
] as const;

export type Pest = (typeof PESTS)[number];

export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
