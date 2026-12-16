'use client';

import { createAuthClient } from 'better-auth/react';
import { clearToken } from './api';
import type { SessionUser } from './types';

// The API's login routes are reached through this site (see next.config.ts), so no address is needed.
export const authClient = createAuthClient({ basePath: '/api/auth' });

/** The signed-in account, kept up to date across the page. */
export function useAccount() {
  const { data, isPending, refetch } = authClient.useSession();
  return { user: (data?.user as SessionUser | undefined) ?? null, isPending, refresh: refetch };
}

export async function logOut() {
  clearToken();
  await authClient.signOut();
}
