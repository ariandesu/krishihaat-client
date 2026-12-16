import type { CSSProperties } from 'react';

/** Cycles through five phrases with a blur. Decorative: give the real sentence to screen readers separately. */
export function SwapText({ items }: { items: readonly [string, string, string, string, string] }) {
  return (
    <span className="kh-swap" aria-hidden="true">
      {items.map((item, index) => <span key={item} style={{ '--i': index } as CSSProperties}>{item}</span>)}
    </span>
  );
}
