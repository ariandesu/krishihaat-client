import 'server-only';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { API_URL, DASHBOARD } from './config';
import type { Role } from './constants';
import type { SessionUser } from './types';

/** The signed-in account, checked with the API. Runs once per request. */
export const getSession = cache(async (): Promise<SessionUser | null> => {
  const cookie = (await headers()).get('cookie');
  if (!cookie) return null;
  const response = await fetch(`${API_URL}/api/auth/get-session`, { headers: { cookie }, cache: 'no-store', signal: AbortSignal.timeout(15_000) });
  // A failing API must not look like being logged out.
  if (!response.ok) throw new Error(`Session check failed with status ${response.status}`);
  return ((await response.json()) as { user: SessionUser } | null)?.user ?? null;
});

export async function requireSession(): Promise<SessionUser> {
  return (await getSession()) ?? redirect('/login');
}

/** Sends anyone with another role to their own dashboard. */
export async function requireRole(role: Role): Promise<SessionUser> {
  const user = await requireSession();
  if (user.role !== role) redirect(DASHBOARD[user.role]);
  return user;
}
