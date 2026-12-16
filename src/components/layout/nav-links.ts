export const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/batches', label: 'Harvest batches' },
  { href: '/assistant', label: 'AI assistant' },
  { href: '/about', label: 'About' },
] as const;

export const isActive = (pathname: string, href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`));
