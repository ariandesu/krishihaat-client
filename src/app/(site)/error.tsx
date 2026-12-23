'use client';

import { ErrorPanel } from '@/components/shared/error-panel';

export default function SiteErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="kh-tint">
      <div className="kh-wrap" style={{ paddingBlock: 128 }}><ErrorPanel reset={reset} /></div>
    </main>
  );
}
