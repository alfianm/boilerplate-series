import axios, {
  AxiosError,
  AxiosHeaders,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

import { apiBaseUrl } from '@/lib/env';
import { authToken } from '@/lib/auth-token';
import type { ApiErrorResponse, ApiResponse } from '@/types/api.types';
import type { RefreshResponseData } from '@/types/auth.types';

interface RetriableConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
  _skipAuth?: boolean;
}

export const apiClient = axios.create({
  baseURL: apiBaseUrl,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const cfg = config as RetriableConfig;
  if (cfg._skipAuth) return config;

  const token = authToken.get();
  if (token) {
    const headers =
      config.headers instanceof AxiosHeaders ? config.headers : new AxiosHeaders(config.headers);
    headers.set('Authorization', `Bearer ${token}`);
    config.headers = headers;
  }
  return config;
});

let refreshPromise: Promise<string | null> | null = null;

async function performRefresh(): Promise<string | null> {
  try {
    const res = await axios.post<ApiResponse<RefreshResponseData>>(
      `${apiBaseUrl}/auth/refresh`,
      {},
      { withCredentials: true },
    );
    const newToken = res.data?.data?.accessToken ?? null;
    if (newToken) {
      authToken.set(newToken);
      return newToken;
    }
    authToken.clear();
    return null;
  } catch {
    authToken.clear();
    return null;
  }
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const originalConfig = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (
      status === 401 &&
      originalConfig &&
      !originalConfig._retry &&
      !originalConfig.url?.includes('/auth/refresh') &&
      !originalConfig.url?.includes('/auth/login') &&
      !originalConfig.url?.includes('/auth/register')
    ) {
      originalConfig._retry = true;

      refreshPromise = refreshPromise ?? performRefresh();
      const newToken = await refreshPromise;
      refreshPromise = null;

      if (newToken) {
        const headers =
          originalConfig.headers instanceof AxiosHeaders
            ? originalConfig.headers
            : new AxiosHeaders(originalConfig.headers);
        headers.set('Authorization', `Bearer ${newToken}`);
        originalConfig.headers = headers;
        return apiClient.request(originalConfig);
      }
    }

    return Promise.reject(error);
  },
);

export function extractErrorMessage(error: unknown, fallback = 'Terjadi kesalahan'): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message ?? error.message ?? fallback;
  }
  if (error instanceof Error) return error.message;
  return fallback;
}

export function extractFieldErrors(
  error: unknown,
): Array<{ field: string; message: string }> | null {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.errors ?? null;
  }
  return null;
}

export type { AxiosRequestConfig };
