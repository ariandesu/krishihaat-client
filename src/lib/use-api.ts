'use client';

import useSWR from 'swr';
import { api } from './api';
import { ApiError } from './errors';

/** Loads data from a protected route and keeps it fresh. Call mutate() after changing something. Pass null to wait. */
export function useApi<T>(path: string | null) {
  return useSWR<T, Error>(path, (key: string) => api<T>(key), {
    shouldRetryOnError: (error) => !(error instanceof ApiError && error.status < 500),
    errorRetryCount: 2,
  });
}
