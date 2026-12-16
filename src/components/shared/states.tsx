'use client';

import { RotateCw, type LucideIcon } from 'lucide-react';
import { errorMessage } from '@/lib/errors';

/** A friendly "nothing here" panel. */
export function EmptyState({ icon: Icon, title, text, children }: { icon?: LucideIcon; title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="kh-panel kh-col kh-g16 items-center px-6 py-16 text-center">
      {Icon && <span className="kh-vic"><Icon className="kh-i" aria-hidden="true" /></span>}
      <h2 className="kh-h3">{title}</h2>
      {text && <p className="kh-mut max-w-[34em]">{text}</p>}
      {children}
    </div>
  );
}

export function LoadError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  return (
    <div className="kh-note kh-r items-center" role="alert">
      <p className="kh-grow">{errorMessage(error)}</p>
      <button type="button" className="kh-btn kh-out kh-s" onClick={onRetry}><RotateCw className="kh-i" aria-hidden="true" />Try again</button>
    </div>
  );
}

export function StatsSkeleton() {
  return <div className="kh-four" aria-busy="true" aria-label="Loading">{[0, 1, 2, 3].map((key) => <div key={key} className="kh-stat"><span className="kh-sk h-4 w-1/2" /><span className="kh-sk h-10 w-2/3" /></div>)}</div>;
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="kh-panel kh-col p-5" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }, (_, key) => <div key={key} className="kh-row py-2"><span className="kh-sk size-13 flex-none" /><span className="kh-sk h-5 flex-1" /><span className="kh-sk h-5 w-24" /><span className="kh-sk h-7 w-24" /></div>)}
    </div>
  );
}
