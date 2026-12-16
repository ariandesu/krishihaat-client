'use client';

import { ProfileForm } from '@/components/profile/profile-form';
import { LoadError, TableSkeleton } from '@/components/shared/states';
import { useApi } from '@/lib/use-api';
import type { User } from '@/lib/types';

/** The account page, shared by every role. Operators also see the farm name. */
export default function ProfilePage() {
  const account = useApi<User>('/users/me');

  return (
    <>
      <h1 className="kh-h1">Profile</h1>
      {account.isLoading ? (
        <TableSkeleton rows={4} />
      ) : account.error ? (
        <LoadError error={account.error} onRetry={() => account.mutate()} />
      ) : account.data ? (
        <ProfileForm user={account.data} onSaved={account.mutate} />
      ) : null}
    </>
  );
}