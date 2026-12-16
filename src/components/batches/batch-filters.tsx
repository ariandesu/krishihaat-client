'use client';

import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef } from 'react';
import { CROP_CATEGORIES, DISTRICTS, MONTHS } from '@/lib/constants';
import { batchesHref, type BatchQuery } from './pagination';

export type BatchFilterValues = {
  search: string;
  category: string;
  district: string;
  month: string;
  sort: string;
};

export const SORT_OPTIONS = [
  { value: 'harvest-asc', label: 'Harvest date: soonest' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'newest', label: 'Newest first' },
] as const;

/** The desktop search dock and category chips. Every change goes into the URL and returns to page 1. */
export function BatchFilters({ values }: { values: BatchFilterValues }) {
  const router = useRouter();
  const searchRef = useRef<HTMLInputElement>(null);

  const apply = (patch: Partial<BatchQuery>) => {
    const query: BatchQuery = {
      search: searchRef.current?.value.trim() ?? values.search,
      category: values.category,
      district: values.district,
      month: values.month,
      sort: values.sort,
      ...patch,
    };
    router.push(batchesHref(query, 1));
  };

  return (
    <>
      <form
        className="kh-dock kh-dsk [grid-template-columns:1.5fr_1fr_1fr_1fr_auto]"
        style={{ maxWidth: 'none' }}
        onSubmit={(event) => { event.preventDefault(); apply({}); }}
      >
        <div className="kh-f">
          <label htmlFor="q">Search</label>
          <input
            ref={searchRef}
            key={values.search}
            className="kh-in"
            id="q"
            name="search"
            type="search"
            placeholder="Batch or crop name"
            defaultValue={values.search}
          />
        </div>
        <div className="kh-f">
          <label htmlFor="dist">District</label>
          <select className="kh-in" id="dist" name="district" value={values.district} onChange={(event) => apply({ district: event.target.value })}>
            <option value="">All districts</option>
            {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
          </select>
        </div>
        <div className="kh-f">
          <label htmlFor="bmonth">Harvest month</label>
          <select className="kh-in" id="bmonth" name="month" value={values.month} onChange={(event) => apply({ month: event.target.value })}>
            <option value="">Any month</option>
            {MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
          </select>
        </div>
        <div className="kh-f">
          <label htmlFor="sort">Sort by</label>
          <select className="kh-in" id="sort" name="sort" value={values.sort} onChange={(event) => apply({ sort: event.target.value })}>
            {SORT_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <button type="submit" className="kh-btn"><Search className="kh-i" aria-hidden="true" />Search</button>
      </form>
      <div className="kh-chips kh-dsk" role="group" aria-label="Crop category" style={{ justifyContent: 'center' }}>
        <button type="button" className="kh-chip" aria-pressed={!values.category} onClick={() => apply({ category: '' })}>All crops</button>
        {CROP_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className="kh-chip"
            aria-pressed={values.category === category}
            onClick={() => apply({ category: values.category === category ? '' : category })}
          >
            {category}
          </button>
        ))}
      </div>
    </>
  );
}
