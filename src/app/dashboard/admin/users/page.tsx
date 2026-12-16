'use client';

import { Search } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { mutate } from 'swr';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { EmptyState, LoadError, TableSkeleton } from '@/components/shared/states';
import { StatusBadge } from '@/components/shared/status-badge';
import { api } from '@/lib/api';
import { ROLE_LABEL } from '@/lib/config';
import { ROLES } from '@/lib/constants';
import { date } from '@/lib/format';
import type { Role, User } from '@/lib/types';
import { useApi } from '@/lib/use-api';

type FilterRole = Role | 'all';

const FILTER_LABELS: Record<FilterRole, string> = {
  all: 'All',
  user: 'Buyers',
  operator: 'Operators',
  admin: 'Admins',
};

/** Chip button for role filter. */
function RoleChip({ role, active, onClick }: { role: FilterRole; active: boolean; onClick: () => void }) {
  return (
    <button type="button" className="kh-chip" aria-pressed={active} onClick={onClick}>
      {FILTER_LABELS[role]}
    </button>
  );
}

/** The users page: table with role chips, verify/unverify operators. */
export default function AdminUsersPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const wanted = searchParams.get('role');
  const filter: FilterRole = wanted && (ROLES as readonly string[]).includes(wanted) ? (wanted as Role) : 'all';
  const [pending, setPending] = useState<{ user: User; action: 'verify' | 'unverify' } | null>(null);

  const query = filter !== 'all' ? `?role=${filter}` : '';
  const users = useApi<User[]>(`/admin/users${query}`);

  const handleFilterChange = (role: FilterRole) => {
    router.push(`/dashboard/admin/users${role !== 'all' ? `?role=${role}` : ''}`);
  };

  const handleVerify = async () => {
    if (!pending) return;
    await api<User>(`/admin/users/${pending.user._id}/verify`, {
      method: 'PATCH',
      body: { isVerified: pending.action === 'verify' },
    });
    toast.success(pending.action === 'verify' ? 'Operator verified' : 'Operator unverified');
    void users.mutate();
    void mutate('/admin/stats');
  };

  return (
    <>
      <h1 className="kh-h1">Users</h1>

      <div className="kh-chips" role="group" aria-label="Filter by role">
        {(['all', ...ROLES] as const).map((role) => (
          <RoleChip key={role} role={role} active={filter === role} onClick={() => handleFilterChange(role)} />
        ))}
      </div>

      {users.isLoading ? (
        <TableSkeleton rows={6} />
      ) : users.error ? (
        <LoadError error={users.error} onRetry={() => users.mutate()} />
      ) : users.data && users.data.length > 0 ? (
        <div className="kh-tw">
          <table className="kh-t kh-stack">
            <thead>
              <tr>
                <th scope="col" style={{ width: '30%' }}>User</th>
                <th scope="col" style={{ width: '12%' }}>Role</th>
                <th scope="col" style={{ width: '14%' }}>District</th>
                <th scope="col" style={{ width: '14%' }}>Joined</th>
                <th scope="col" style={{ width: '16%' }}>Verification</th>
                <th scope="col" style={{ width: '14%' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.data.map((user) => (
                <tr key={user._id}>
                  <th scope="row">
                    <span className="kh-pc">
                      <span className="kh-av">
                        {user.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                      <span>
                        <span className="kh-b">{user.name}</span>
                        <br />
                        <span className="kh-sm kh-mut">{user.email}</span>
                      </span>
                    </span>
                  </th>
                  <td data-l="Role">{ROLE_LABEL[user.role]}</td>
                  <td data-l="District">{user.district ?? '—'}</td>
                  <td className="kh-nw" data-l="Joined">{date(user.createdAt)}</td>
                  <td data-l="Verification">
                    {user.role === 'operator' ? (
                      user.isVerified ? (
                        <StatusBadge status="verified" />
                      ) : (
                        <StatusBadge status="waiting" />
                      )
                    ) : (
                      <span className="kh-mut">Not needed</span>
                    )}
                  </td>
                  <td data-l="Action">
                    {user.role === 'operator' ? (
                      user.isVerified ? (
                        <button
                          type="button"
                          className="kh-btn kh-out kh-s"
                          onClick={() => setPending({ user, action: 'unverify' })}
                        >
                          Unverify
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="kh-btn kh-s"
                          onClick={() => setPending({ user, action: 'verify' })}
                        >
                          Verify
                        </button>
                      )
                    ) : (
                      <span className="kh-mut">Not needed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState icon={Search} title="No users found" text="Try changing the role filter." />
      )}

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => !open && setPending(null)}
        title={pending?.action === 'verify' ? 'Verify this operator?' : 'Unverify this operator?'}
        text={
          pending
            ? pending.action === 'verify'
              ? `Verify ${pending.user.farmName ?? pending.user.name}? They will be able to create batches.`
              : `Unverify ${pending.user.farmName ?? pending.user.name}? They will lose operator privileges.`
            : ''
        }
        confirmLabel={pending?.action === 'verify' ? 'Verify' : 'Unverify'}
        keepLabel={pending?.action === 'verify' ? 'Cancel' : 'Keep verified'}
        onConfirm={handleVerify}
      />
    </>
  );
}
