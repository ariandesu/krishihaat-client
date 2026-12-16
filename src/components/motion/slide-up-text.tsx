import type { CSSProperties } from 'react';
import { cn } from '@/lib/utils';

type Props = { children: string; /** Seconds to wait before the first word. */ delay?: number; /** Play as the text scrolls into view. */ inView?: boolean; className?: string };

/** Words slide up one after another. Same timing as Spell UI's Slide Up Text, in CSS so the text is readable before JavaScript loads. */
export function SlideUpText({ children, delay = 0, inView, className }: Props) {
  return (
    <span className={cn('kh-up', inView && 'kh-inv', className)} style={{ '--d': `${delay}s` } as CSSProperties}>
      <span className="kh-sr">{children}</span>
      <span aria-hidden="true">
        {children.split(' ').map((word, index) => (
          <span key={index}>
            <span className="kh-w"><span style={{ '--i': index } as CSSProperties}>{word}</span></span>{' '}
          </span>
        ))}
      </span>
    </span>
  );
}
