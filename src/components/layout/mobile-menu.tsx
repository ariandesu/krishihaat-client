'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { DASHBOARD } from '@/lib/config';
import type { SessionUser } from '@/lib/types';
import { NAV_LINKS, isActive } from './nav-links';
import { useLogOut } from './use-log-out';

export function MobileMenu({ pathname, user }: { pathname: string; user: SessionUser | null }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const logOut = useLogOut();
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerTrigger render={<button type="button" className="kh-ib kh-burger" aria-label="Open menu" />}>
        <Menu className="kh-i" aria-hidden="true" />
      </DrawerTrigger>
      <DrawerContent>
        <div className="px-4 pb-6">
          <DrawerTitle className="kh-h3 py-3">Menu</DrawerTitle>
          <nav className="flex flex-col" aria-label="Main">
            {NAV_LINKS.map(({ href, label }) => {
              const current = isActive(pathname, href);
              return <Link key={href} href={href} onClick={close} aria-current={current ? 'page' : undefined} className={`kh-h3 flex min-h-15 items-center border-b ${current ? 'text-primary dark:text-[#8fd6a9]' : ''}`}>{label}</Link>;
            })}
          </nav>
          <div className="kh-row kh-between mt-4"><span className="kh-h4">Dark mode</span><ThemeToggle /></div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {user ? (
              <>
                <button type="button" className="kh-btn kh-out" onClick={() => { close(); void logOut(); }}>Log out</button>
                <Link className="kh-btn" href={DASHBOARD[user.role]} onClick={close}>Dashboard</Link>
              </>
            ) : (
              <>
                <Link className="kh-btn kh-out" href="/login" onClick={close}>Log in</Link>
                <Link className="kh-btn" href="/register" onClick={close}>Register</Link>
              </>
            )}
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
