import { API_URL } from './config';
import { ApiError, readResponse } from './errors';

let cached: { token: string; expires: number } | null = null;
let pending: Promise<string> | null = null;

export const clearToken = () => { cached = null; };

const expiry = (token: string) => {
  const payload = token.split('.')[1] ?? '';
  return (JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/'))) as { exp: number }).exp * 1000;
};

/** Gets a short-lived token for the signed-in account. It stays in memory and is never stored. */
async function getToken(): Promise<string> {
  if (cached && cached.expires - Date.now() > 30_000) return cached.token;
  pending ??= fetch('/api/auth/token')
    .then((response) => readResponse<{ token: string }>(response))
    .then(({ token }) => { cached = { token, expires: expiry(token) }; return token; })
    .catch((error: unknown) => { throw error instanceof ApiError && error.status === 401 ? new ApiError(401, 'Please log in to continue') : error; })
    .finally(() => { pending = null; });
  return pending;
}

type Options = { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown };

async function send(path: string, { method = 'GET', body }: Options, token: string) {
  return fetch(`${API_URL}/api${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body !== undefined && { 'Content-Type': 'application/json' }) },
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
}

/** Calls a protected API route from the browser. Example: api<Order[]>('/orders/my') */
export async function api<T>(path: string, options: Options = {}): Promise<T> {
  let response = await send(path, options, await getToken());
  if (response.status === 401) {
    clearToken();
    response = await send(path, options, await getToken());
  }
  return readResponse<T>(response);
}
