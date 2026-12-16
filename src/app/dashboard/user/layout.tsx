import { requireRole } from '@/lib/session';

export default async function UserLayout({ children }: { children: React.ReactNode }) {
  await requireRole('user');
  return children;
}
