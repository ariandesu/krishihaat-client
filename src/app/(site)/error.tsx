'use client';

import { CircleAlert, RotateCw } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition } from 'react';

export default function SiteErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  // The data comes from the server, so it has to be asked for again.
  const retry = () => startTransition(() => { router.refresh(); reset(); });
  return (
    <main className="kh-tint">
      <div className="kh-wrap" style={{ paddingBlock: 128 }}>
        <div className="kh-panel kh-col kh-g16 items-center px-6 py-16 text-center">
          <span className="kh-vic"><CircleAlert className="kh-i" aria-hidden="true" /></span>
          <h1 className="kh-h2">Something went wrong</h1>
          <p className="kh-mut max-w-[34em]">We could not load this page. Please try again in a moment.</p>
          <div className="kh-row kh-wrapx justify-center">
            <button type="button" className="kh-btn" onClick={retry}>
              <RotateCw className="kh-i" aria-hidden="true" />Try again
            </button>
            <Link className="kh-btn kh-out" href="/">Back to Home</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
