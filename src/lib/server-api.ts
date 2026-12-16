import 'server-only';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { API_URL } from './config';
import { ApiError, readResponse } from './errors';
import type { Batch, BatchPage, Crop } from './types';

async function get<T>(path: string): Promise<T> {
  return readResponse<T>(await fetch(`${API_URL}/api${path}`, { cache: 'no-store', signal: AbortSignal.timeout(15_000) }));
}

/** Open batches. Pass the page's own search params straight through. */
export const getBatches = (params: Record<string, string | undefined>) => {
  const query = new URLSearchParams(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1])));
  return get<BatchPage>(`/batches?${query}`);
};
export const getCrops = () => get<Crop[]>('/crops');

/** One batch, or the Not Found page. Loaded once per request, for the page and its title. */
export const getBatch = cache(async (id: string): Promise<Batch> => {
  try {
    return await get<Batch>(`/batches/${encodeURIComponent(id)}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error;
  }
});
