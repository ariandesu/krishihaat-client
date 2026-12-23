'use client';

import { ErrorPanel } from '@/components/shared/error-panel';
import { Logo } from '@/components/shared/logo';

/** For pages without the site header: the dashboard, login and registration. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="kh-tint grid min-h-dvh place-items-center px-4 py-10">
      <div className="kh-col kh-g24 w-full max-w-180 items-center"><Logo /><div className="w-full"><ErrorPanel reset={reset} /></div></div>
    </main>
  );
}
