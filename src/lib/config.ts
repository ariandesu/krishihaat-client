export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:5000').replace(/\/+$/, '');

/** Empty when Stripe is not set up. Publishable keys are meant to be public. */
export const STRIPE_KEY = process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? '';

/** Where each role lands after logging in. */
export const DASHBOARD = { user: '/dashboard/user', operator: '/dashboard/operator', admin: '/dashboard/admin' } as const;
export const ROLE_LABEL = { user: 'Buyer', operator: 'Operator', admin: 'Admin' } as const;

/** Reads a database id from the address, or null. */
export const idFrom = (value: string | string[] | undefined) => (typeof value === 'string' && /^[a-f\d]{24}$/i.test(value) ? value : null);

/** Only allows redirects to a page on this site. */
export function safeNext(value: string | string[] | null | undefined): string | null {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return null;
  return value;
}
