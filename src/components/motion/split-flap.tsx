import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

/** One row of split-flap tiles, padded to a fixed length. Decorative: label the row itself for screen readers. */
export function SplitFlap({ text, length, row = 0, tone = 'leaf' }: { text: string; length: number; row?: number; tone?: 'leaf' | 'date' }) {
  return (
    <span className={cn('kh-flap', tone === 'date' ? 'kh-r' : 'kh-n')} aria-hidden="true">
      {[...text.toUpperCase().slice(0, length).padEnd(length)].map((char, index) => (
        <i key={index} className={char === ' ' ? 'kh-e' : undefined} style={{ '--i': index, '--r': row } as CSSProperties}>{char.trim()}</i>
      ))}
    </span>
  );
}
