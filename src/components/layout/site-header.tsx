'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/shared/logo';
import { ThemeToggle } from '@/components/shared/theme-toggle';
import { useAccount } from '@/lib/auth-client';
import { AccountMenu } from './account-menu';
import { MobileMenu } from './mobile-menu';
import { NAV_LINKS, isActive } from './nav-links';

// Batch details opens with a light page, so its menu is light too. Every other page starts with a dark header.
const isLightPage = (pathname: string) => /^\/batches\/.+/.test(pathname);

export function SiteHeader() {
  const pathname = usePathname();
  const { user, isPending } = useAccount();
  return (
    <header className={`kh-top ${isLightPage(pathname) ? '' : 'kh-dk'}`}>
      <div className="kh-wrap">
        <Logo />
        <nav aria-label="Main">
          {NAV_LINKS.map(({ href, label }) => <Link key={href} href={href} aria-current={isActive(pathname, href) ? 'page' : undefined}>{label}</Link>)}
        </nav>
        <div className="kh-row kh-g8 kh-auth">
          <ThemeToggle />
          {isPending ? <span className="size-11" aria-hidden="true" /> : user ? <AccountMenu user={user} /> : (
            <>
              <Link className="kh-btn kh-gh" href="/login">Log in</Link>
              <Link className="kh-btn" href="/register">Register</Link>
            </>
          )}
        </div>
        <MobileMenu pathname={pathname} user={user} />
      </div>
    </header>
  );
}
