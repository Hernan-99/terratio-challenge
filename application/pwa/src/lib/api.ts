import { env } from '@/config/env';

const API_URL = env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiFetch<T>(
  path: string,
  options?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new ApiError(
      response.status,
      `API request failed with status ${response.status}`,
    );
  }

  return (await response.json()) as T;
}

export function getPhotoUrl(path: string | null): string | null {
  if (!path) {
    return null;
  }

  return new URL(path, API_URL).href;
}
