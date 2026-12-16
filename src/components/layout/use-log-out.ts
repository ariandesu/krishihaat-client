'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { useSWRConfig } from 'swr';
import { logOut } from '@/lib/auth-client';

/** Logs out, forgets everything loaded for this account, and goes home. */
export function useLogOut() {
  const router = useRouter();
  const { mutate } = useSWRConfig();
  return async () => {
    try {
      await logOut();
      await mutate(() => true, undefined, { revalidate: false });
      toast.success('You are logged out');
      router.push('/');
      router.refresh();
    } catch {
      toast.error('You could not be logged out. Please try again.');
    }
  };
}
