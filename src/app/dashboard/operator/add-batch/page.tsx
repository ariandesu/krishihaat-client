'use client';

import { Package } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useAccount } from '@/lib/auth-client';
import { BatchForm } from '@/components/operator/batch-form';
import { EmptyState } from '@/components/shared/states';

export default function OperatorAddBatchPage() {
  const { user, isPending } = useAccount();
  const router = useRouter();
  const isVerified = user?.isVerified ?? false;

  if (isPending) {
    return (
      <div className="kh-col kh-g16" aria-busy="true" aria-label="Loading">
        <span className="kh-sk h-10 w-64" />
        <span className="kh-sk block" style={{ height: 420, borderRadius: 24 }} />
      </div>
    );
  }

  if (!isVerified) {
    return (
      <>
        <div className="kh-note">
          <svg className="kh-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 6v6l4 2" />
          </svg>
          <p>Your account is waiting for admin verification. You can create batches after you are verified.</p>
        </div>
        <h1 className="kh-h1">Add a batch</h1>
        <EmptyState icon={Package} title="Verification needed" text="Once you are verified, you can add your first harvest here.">
          <button className="kh-btn" type="button" disabled>Add a batch</button>
        </EmptyState>
      </>
    );
  }

  return (
    <>
      <h1 className="kh-h1">Add a batch</h1>
      <div className="kh-row kh-split" style={{ alignItems: 'flex-start', gap: '24px' }}>
        <BatchForm onSuccess={() => router.push('/dashboard/operator/my-batches')} />
        <aside className="kh-panel kh-pad kh-col kh-g16" style={{ width: '320px', flex: 'none' }}>
          <h2 className="kh-h3">Listed by</h2>
          <dl className="kh-kv">
            <dt>Name</dt>
            <dd>{user?.name}</dd>
            <dt>Email</dt>
            <dd style={{ overflowWrap: 'anywhere' }}>{user?.email}</dd>
            <dt>Farm</dt>
            <dd>{user?.farmName}</dd>
          </dl>
        </aside>
      </div>
    </>
  );
}
