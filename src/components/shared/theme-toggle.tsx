'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { AnimatedThemeToggler } from '@/components/ui/animated-theme-toggler';

/** The new theme opens in a circle from this button. CSS picks the icon, so the right one shows before JavaScript loads. */
export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <AnimatedThemeToggler
      className="kh-ib kh-tg"
      aria-label="Switch between light and dark mode"
      aria-pressed={undefined}
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      onThemeChange={setTheme}
    >
      <Moon className="kh-i dark:hidden" aria-hidden="true" />
      <Sun className="kh-i hidden dark:block" aria-hidden="true" />
    </AnimatedThemeToggler>
  );
}
