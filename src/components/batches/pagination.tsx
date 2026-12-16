import Link from 'next/link';

export type BatchQuery = {
  search?: string;
  category?: string;
  district?: string;
  month?: string;
  sort?: string;
};

/** Builds a /batches URL from the current filters. Empty values and the first page are left out. */
export function batchesHref(query: BatchQuery, page = 1): string {
  const params = new URLSearchParams();
  if (query.search) params.set('search', query.search);
  if (query.category) params.set('category', query.category);
  if (query.district) params.set('district', query.district);
  if (query.month) params.set('month', query.month);
  if (query.sort && query.sort !== 'harvest-asc') params.set('sort', query.sort);
  if (page > 1) params.set('page', String(page));
  const text = params.toString();
  return text ? `/batches?${text}` : '/batches';
}

export function Pagination({ page, totalPages, query }: { page: number; totalPages: number; query: BatchQuery }) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);
  return (
    <nav className="kh-pages" aria-label="Pages" style={{ justifyContent: 'center', marginTop: 16 }}>
      {page > 1 ? (
        <Link className="kh-btn kh-out kh-s" href={batchesHref(query, page - 1)}>Previous</Link>
      ) : (
        <button type="button" className="kh-btn kh-out kh-s" disabled>Previous</button>
      )}
      {pages.map((number) => (
        <Link key={number} className="kh-pg" href={batchesHref(query, number)} aria-current={number === page ? 'page' : undefined}>{number}</Link>
      ))}
      {page < totalPages ? (
        <Link className="kh-btn kh-out kh-s" href={batchesHref(query, page + 1)}>Next</Link>
      ) : (
        <button type="button" className="kh-btn kh-out kh-s" disabled>Next</button>
      )}
    </nav>
  );
}
