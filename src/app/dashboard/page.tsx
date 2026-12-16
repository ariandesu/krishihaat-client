import { redirect } from 'next/navigation';
import { DASHBOARD } from '@/lib/config';
import { requireSession } from '@/lib/session';

export default async function DashboardPage() {
  redirect(DASHBOARD[(await requireSession()).role]);
}
