'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { useAccount } from '@/lib/auth-client';

const KEY = 'kh-google-login';

/** Remembers, for this tab, that the browser left for Google. */
export const expectGoogleLogin = () => sessionStorage.setItem(KEY, '1');

/** Google returns with a full page load, so the login toast has to be shown after it. */
export function GoogleLoginToast() {
  const { user, isPending } = useAccount();
  useEffect(() => {
    if (isPending || !sessionStorage.getItem(KEY)) return;
    sessionStorage.removeItem(KEY);
    if (user) toast.success('You are logged in');
  }, [user, isPending]);
  return null;
}
