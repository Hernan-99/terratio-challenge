export const ROUTES = {
  home: '/',
  map: '/map',
  monitoring: '/monitoring',
  history: '/history',
  settings: '/settings',
} as const;

export const APP_ROUTES = Object.values(ROUTES);

export function getFieldHistoryRoute(fieldId: number): string {
  return `${ROUTES.history}?fieldId=${fieldId}`;
}
