import type { Metadata } from 'next';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { requireSession } from '@/lib/session';

export const metadata: Metadata = { title: 'Dashboard', robots: { index: false } };

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <DashboardShell account={await requireSession()}>{children}</DashboardShell>;
}
