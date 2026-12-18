import axios, { type AxiosRequestConfig } from 'axios';
import { env } from '@/config/env';

const API_URL = env.NEXT_PUBLIC_API_URL.replace(/\/+$/, '');
const DEFAULT_TIMEOUT = 15000;

const api = axios.create({
  baseURL: API_URL,
  timeout: DEFAULT_TIMEOUT,
});

interface ApiRequestOptions {
  method?: AxiosRequestConfig['method'];
  body?: unknown;
  signal?: AbortSignal;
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

export const apiReq = async <T>(
  path: string,
  options?: ApiRequestOptions,
): Promise<T> => {
  try {
    const { data } = await api.request<T>({
      url: path,
      method: options?.method ?? 'GET',
      data: options?.body,
      signal: options?.signal,
      timeout: options?.timeoutMs ?? DEFAULT_TIMEOUT,
    });

    return data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new ApiError(
        error.response.status,
        `API request failed with status ${error.response.status}`,
      );
    }

    throw error;
  }
};

export const getPhotoUrl = (path: string | null): string | null => {
  if (!path) {
    return null;
  }
  const normalizedPath = path.replace(/^\/api\/uploads\//, 'uploads/');
  return new URL(normalizedPath, `${API_URL}/`).href;
};
