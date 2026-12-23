'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { authClient } from '@/lib/auth-client';
import { expectGoogleLogin } from './google-login-toast';

export function GoogleButton({ next }: { next: string }) {
  const [busy, setBusy] = useState(false);

  const start = async () => {
    setBusy(true);
    const { error } = await authClient.signIn.social({ provider: 'google', callbackURL: next, errorCallbackURL: '/login?error=google' });
    if (!error) expectGoogleLogin();
    // Without an error the browser is already leaving for Google.
    if (error) {
      toast.error('Google login is not available right now. Please use your email.');
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className="kh-btn kh-out kh-full" disabled={busy} onClick={start}>
        <svg className="kh-i" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285f4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-2 3.2-4.8 3.2-8.1Z" />
          <path fill="#34a853" d="M12 23c3 0 5.5-1 7.3-2.6l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.900 0-5.300-1.900-6.200-4.500H2.200V17A11 11 0 0 0 12 23Z" />
          <path fill="#fbbc05" d="M5.800 14.200a6.600 6.600 0 0 1 0-4.300V7H2.200a11 11 0 0 0 0 10l3.600-2.800Z" />
          <path fill="#ea4335" d="M12 5.400c1.600 0 3.100.6 4.200 1.600l3.200-3.100A11 11 0 0 0 2.200 7l3.600 2.900C6.700 7.300 9.100 5.400 12 5.400Z" />
        </svg>
        Continue with Google
      </button>
      <div className="kh-row kh-mut kh-sm">
        <span className="kh-grow h-px bg-border" />or use your email<span className="kh-grow h-px bg-border" />
      </div>
    </>
  );
}
