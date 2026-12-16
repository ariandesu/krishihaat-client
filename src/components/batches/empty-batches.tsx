import Link from 'next/link';

/** The no-results panel for the batches page, with a way back to every open batch. */
export function EmptyBatches({ search, district, seasonHint }: { search: string; district: string; seasonHint?: string }) {
  const title = search
    ? `No open batches for "${search}"${district ? ` in ${district}` : ''}`
    : district
      ? `No open batches in ${district}`
      : 'No open batches match your filters';
  const text = seasonHint ?? 'Try a different search or district, or see what is open now.';
  return (
    <div className="kh-col kh-g16" style={{ alignItems: 'center', textAlign: 'center', paddingBlock: 48 }}>
      <svg width="220" height="130" viewBox="0 0 220 130" aria-hidden="true">
        <path d="M30 52h160l-14 70H44L30 52Z" fill="#1f7a48" />
        <path d="M30 52h160l-3 16H33l-3-16Z" fill="#17603a" />
        <path d="M62 68l8 54M98 68l3 54M134 68l-3 54M166 68l-9 54" stroke="#0f3d28" strokeWidth="4" />
        <path d="M58 52C62 4 158 4 162 52" fill="none" stroke="#17603a" strokeWidth="9" />
        <path d="M36 90h148" stroke="#8fc9a3" strokeWidth="4" />
      </svg>
      <h2 className="kh-h2">{title}</h2>
      <p className="kh-lead kh-mut" style={{ maxWidth: '30em' }}>{text}</p>
      <Link className="kh-btn" href="/batches">Clear search and filters</Link>
    </div>
  );
}
