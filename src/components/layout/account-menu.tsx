'use client';

import { ChevronDown, LayoutDashboard, LogOut, UserRound } from 'lucide-react';
import Link from 'next/link';
import { AvatarBadge } from '@/components/shared/avatar-badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { DASHBOARD, ROLE_LABEL } from '@/lib/config';
import type { SessionUser } from '@/lib/types';
import { useLogOut } from './use-log-out';

export function AccountMenu({ user }: { user: SessionUser }) {
  const logOut = useLogOut();
  const item = 'min-h-11 gap-3 px-3 text-base';
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<button type="button" className="kh-btn kh-gh kh-s px-1.5!" aria-label={`Account menu for ${user.name}`} />}>
        <AvatarBadge name={user.name} image={user.image} />
        <ChevronDown className="kh-i" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-64 rounded-[20px] p-2">
        <div className="kh-col kh-g8 px-3 py-2">
          <span className="kh-h4">{user.name}</span>
          <span className="kh-row kh-g8"><span className="kh-bdg kh-ok kh-plain">{ROLE_LABEL[user.role]}</span></span>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={item} render={<Link href={DASHBOARD[user.role]} />}><LayoutDashboard className="size-5" aria-hidden="true" />Dashboard</DropdownMenuItem>
        <DropdownMenuItem className={item} render={<Link href="/dashboard/profile" />}><UserRound className="size-5" aria-hidden="true" />Profile</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className={item} onClick={logOut}><LogOut className="size-5" aria-hidden="true" />Log out</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
