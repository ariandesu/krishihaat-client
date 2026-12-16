import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { BatchCard } from '@/components/batches/batch-card';
import { BatchFilters } from '@/components/batches/batch-filters';
import { EmptyBatches } from '@/components/batches/empty-batches';
import { MobileFilters } from '@/components/batches/mobile-filters';
import { Pagination, type BatchQuery } from '@/components/batches/pagination';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { CROP_CATEGORIES, DISTRICTS } from '@/lib/constants';
import { getBatches, getCrops } from '@/lib/server-api';

export const metadata: Metadata = { title: 'Harvest batches', description: 'Search open harvests by crop, district and month, and pre-order by the kilo.' };

const SORTS = ['harvest-asc', 'price-asc', 'price-desc', 'newest'] as const;

const firstValue = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value);

/** Keeps only values the API understands, so a stray URL never reaches it. */
function readFilters(searchParams: Record<string, string | string[] | undefined>) {
  const search = (firstValue(searchParams.search) ?? '').trim();
  const category = firstValue(searchParams.category) ?? '';
  const district = firstValue(searchParams.district) ?? '';
  const month = Number(firstValue(searchParams.month));
  const sort = firstValue(searchParams.sort) ?? '';
  const page = Math.max(1, Math.floor(Number(firstValue(searchParams.page))) || 1);
  return {
    search,
    category: (CROP_CATEGORIES as readonly string[]).includes(category) ? category : '',
    district: (DISTRICTS as readonly string[]).includes(district) ? district : '',
    month: Number.isInteger(month) && month >= 1 && month <= 12 ? String(month) : '',
    sort: (SORTS as readonly string[]).includes(sort) ? sort : 'harvest-asc',
    page,
  };
}

export default async function BatchesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const filters = readFilters(await searchParams);
  const query: BatchQuery = {
    search: filters.search || undefined,
    category: filters.category || undefined,
    district: filters.district || undefined,
    month: filters.month || undefined,
    sort: filters.sort,
  };
  let result = await getBatches({ ...query, page: String(filters.page) });
  if (result.totalPages > 0 && filters.page > result.totalPages) {
    result = await getBatches({ ...query, page: String(result.totalPages) });
  }
  const { batches, total, page, totalPages } = result;

  let seasonHint: string | undefined;
  if (batches.length === 0 && filters.search) {
    const crops = await getCrops().catch(() => []);
    const crop = crops.find((item) => item.name.toLowerCase() === filters.search.toLowerCase());
    if (crop) seasonHint = `${crop.name} is usually picked from ${crop.season}. Try another district, or see what is open now.`;
  }

  const totalText = total === 1 ? '1 open batch from verified farms.' : `${total} open batches from verified farms.`;

  return (
    <main className="kh-tint">
      <section className="kh-dusk kh-ph2">
        <Contour />
        <div className="kh-wrap kh-col kh-g16 kh-ctr">
          <h1 className="kh-d1"><SlideUpText>Find your next harvest</SlideUpText></h1>
          <p className="kh-lead kh-blur" style={{ color: '#c5dacd', '--d': '.5s' } as CSSProperties}>{totalText}</p>
        </div>
      </section>
      <div className="kh-wrap kh-col kh-g32 kh-lift" style={{ paddingBottom: 104 }}>
        <BatchFilters values={filters} />
        <MobileFilters key={JSON.stringify(filters)} values={filters} total={total} />
        {batches.length === 0 ? (
          <EmptyBatches search={filters.search} district={filters.district} seasonHint={seasonHint} />
        ) : (
          <>
            <div className="kh-grid3">
              {batches.map((batch) => <BatchCard key={batch._id} batch={batch} />)}
            </div>
            <Pagination page={page} totalPages={totalPages} query={query} />
          </>
        )}
      </div>
    </main>
  );
}
