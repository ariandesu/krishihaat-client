import { CirclePlus, LayoutDashboard, ReceiptText, ShoppingBasket, Sprout, UserRound, UsersRound, Wheat, type LucideIcon } from 'lucide-react';
import type { Role } from '@/lib/constants';

type DashboardLink = { href: string; label: string; icon: LucideIcon };
const profile: DashboardLink = { href: '/dashboard/profile', label: 'Profile', icon: UserRound };

export const DASHBOARD_LINKS: Record<Role, DashboardLink[]> = {
  user: [
    { href: '/dashboard/user', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/user/orders', label: 'My orders', icon: ShoppingBasket },
    { href: '/dashboard/user/payments', label: 'Payments', icon: ReceiptText },
    profile,
  ],
  operator: [
    { href: '/dashboard/operator', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/operator/add-batch', label: 'Add batch', icon: CirclePlus },
    { href: '/dashboard/operator/my-batches', label: 'My batches', icon: Wheat },
    profile,
  ],
  admin: [
    { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboard },
    { href: '/dashboard/admin/crops', label: 'Crops', icon: Sprout },
    { href: '/dashboard/admin/users', label: 'Users', icon: UsersRound },
    { href: '/dashboard/admin/batches', label: 'All batches', icon: Wheat },
    { href: '/dashboard/admin/transactions', label: 'Transactions', icon: ReceiptText },
    profile,
  ],
};

/** The overview links only match exactly, because every other page sits under them. */
export const isCurrent = (pathname: string, href: string) => (href.split('/').length === 3 && href !== profile.href ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));
