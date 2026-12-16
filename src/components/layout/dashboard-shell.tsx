'use client';

import { ArrowLeft, LogOut, Menu, PanelLeft } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AvatarBadge } from '@/components/shared/avatar-badge';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { useAccount } from '@/lib/auth-client';
import { ROLE_LABEL } from '@/lib/config';
import type { SessionUser } from '@/lib/types';
import { DASHBOARD_LINKS, isCurrent } from './dashboard-links';
import { useLogOut } from './use-log-out';

export function DashboardShell({ account, children }: { account: SessionUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const logOut = useLogOut();
  const [narrow, setNarrow] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // The server's answer shows first. The live session takes over, so profile changes appear at once.
  const user = useAccount().user ?? account;

  const links = (
    <>
      <nav aria-label="Dashboard">
        {DASHBOARD_LINKS[account.role].map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} title={narrow ? label : undefined} aria-label={label} aria-current={isCurrent(pathname, href) ? 'page' : undefined} onClick={() => setMenuOpen(false)}>
            <Icon className="kh-i" aria-hidden="true" /><span>{label}</span>
          </Link>
        ))}
      </nav>
      <nav className="kh-bot" aria-label="Account">
        <Link href="/" aria-label="Back to site"><ArrowLeft className="kh-i" aria-hidden="true" /><span>Back to site</span></Link>
        <button type="button" aria-label="Log out" onClick={logOut}><LogOut className="kh-i" aria-hidden="true" /><span>Log out</span></button>
      </nav>
    </>
  );

  return (
    <div className="kh-dash">
      <aside className={`kh-side sticky top-3.5 h-[calc(100dvh-28px)] ${narrow ? 'kh-narrow' : ''}`}><Logo />{links}</aside>
      <div className="kh-main">
        <div className="kh-bartop">
          <Drawer open={menuOpen} onOpenChange={setMenuOpen}>
            <DrawerTrigger render={<button type="button" className="kh-ib kh-mob place-content-center" aria-label="Open menu" />}><Menu className="kh-i" aria-hidden="true" /></DrawerTrigger>
            <DrawerContent><DrawerTitle className="sr-only">Dashboard menu</DrawerTitle><div className="kh-drawer-links px-4 pb-6">{links}</div></DrawerContent>
          </Drawer>
          <button type="button" className="kh-ib kh-dsk max-lg:hidden" aria-label={narrow ? 'Expand sidebar' : 'Collapse sidebar'} aria-expanded={!narrow} onClick={() => setNarrow((value) => !value)}><PanelLeft className="kh-i" aria-hidden="true" /></button>
          <span className="kh-grow" />
          <ThemeToggle />
          <div className="kh-dsk text-right leading-tight"><span className="kh-b kh-sm block">{user.name}</span><span className="kh-xs kh-mut">{ROLE_LABEL[account.role]}</span></div>
          <Link href="/dashboard/profile" aria-label="Your profile"><AvatarBadge name={user.name} image={user.image} /></Link>
        </div>
        <main className="kh-ct">{children}</main>
      </div>
    </div>
  );
}
