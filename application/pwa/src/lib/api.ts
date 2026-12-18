import { env } from '@/config/env';

const API_URL = env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');

const DEFAULT_TIMEOUT = 15000;

interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
}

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
  options?: ApiRequestOptions,
): Promise<T> {
  const {
    timeoutMs = DEFAULT_TIMEOUT,
    signal: requestSignal,
    ...requestOptions
  } = options ?? {};

  const timeoutSignal = AbortSignal.timeout(timeoutMs);

  const signal = requestSignal
    ? AbortSignal.any([requestSignal, timeoutSignal])
    : timeoutSignal;

  const response = await fetch(`${API_URL}${path}`, {
    ...requestOptions,
    signal,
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

  const normalizedPath = path.replace(/^\/api\/uploads\//, 'uploads/');

  return new URL(normalizedPath, `${API_URL}/`).href;
}
