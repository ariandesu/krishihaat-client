'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button type="button" className="kh-ib kh-tg" aria-label="Switch between light and dark mode" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')}>
      <Moon className="kh-i dark:hidden" aria-hidden="true" />
      <Sun className="kh-i hidden dark:block" aria-hidden="true" />
    </button>
  );
}
