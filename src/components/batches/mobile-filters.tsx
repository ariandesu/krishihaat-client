'use client';

import { SlidersHorizontal, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Drawer, DrawerContent, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { CROP_CATEGORIES, DISTRICTS, MONTHS } from '@/lib/constants';
import { SORT_OPTIONS, type BatchFilterValues } from './batch-filters';
import { batchesHref } from './pagination';

const EMPTY: BatchFilterValues = { search: '', category: '', district: '', month: '', sort: 'harvest-asc' };

/** The phone filter button and bottom drawer. Choices are kept locally until the drawer is confirmed. */
export function MobileFilters({ values, total }: { values: BatchFilterValues; total: number }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<BatchFilterValues>(values);

  const isCurrent =
    pending.search.trim() === values.search &&
    pending.category === values.category &&
    pending.district === values.district &&
    pending.month === values.month &&
    pending.sort === values.sort;
  const showLabel = isCurrent ? `Show ${total} ${total === 1 ? 'batch' : 'batches'}` : 'Show batches';

  const close = () => {
    setOpen(false);
    setPending(values);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    router.push(batchesHref({ ...pending, search: pending.search.trim() }, 1));
    close();
  };

  return (
    <Drawer open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <DrawerTrigger render={<button type="button" className="kh-btn kh-mob" />}>
        <SlidersHorizontal className="kh-i" aria-hidden="true" />Filter and sort
      </DrawerTrigger>
      <DrawerContent>
        <form className="kh-col kh-g24 overflow-y-auto px-4 pt-3 pb-6" onSubmit={submit}>
          <div className="kh-row kh-between">
            <DrawerTitle className="kh-h3">Filter and sort</DrawerTitle>
            <button type="button" className="kh-ib" aria-label="Close filters" onClick={close}>
              <X className="kh-i" aria-hidden="true" />
            </button>
          </div>
          <div className="kh-f">
            <label htmlFor="msearch">Search</label>
            <input
              className="kh-in"
              id="msearch"
              name="search"
              type="search"
              placeholder="Batch or crop name"
              value={pending.search}
              onChange={(event) => setPending({ ...pending, search: event.target.value })}
            />
          </div>
          <div className="kh-col kh-g8">
            <span className="kh-lab" id="mcategory-label">Crop category</span>
            <div className="kh-chips" role="group" aria-labelledby="mcategory-label">
              <button type="button" className="kh-chip" aria-pressed={!pending.category} onClick={() => setPending({ ...pending, category: '' })}>All crops</button>
              {CROP_CATEGORIES.map((category) => (
                <button
                  key={category}
                  type="button"
                  className="kh-chip"
                  aria-pressed={pending.category === category}
                  onClick={() => setPending({ ...pending, category: pending.category === category ? '' : category })}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
          <div className="kh-f">
            <label htmlFor="mdistrict">District</label>
            <select className="kh-in" id="mdistrict" name="district" value={pending.district} onChange={(event) => setPending({ ...pending, district: event.target.value })}>
              <option value="">All districts</option>
              {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
            </select>
          </div>
          <div className="kh-f">
            <label htmlFor="mmonth">Harvest month</label>
            <select className="kh-in" id="mmonth" name="month" value={pending.month} onChange={(event) => setPending({ ...pending, month: event.target.value })}>
              <option value="">Any month</option>
              {MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
            </select>
          </div>
          <div className="kh-f">
            <label htmlFor="msort">Sort by</label>
            <select className="kh-in" id="msort" name="sort" value={pending.sort} onChange={(event) => setPending({ ...pending, sort: event.target.value })}>
              {SORT_OPTIONS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <div className="kh-two" style={{ gridTemplateColumns: '1fr 1.6fr', gap: 12 }}>
            <button type="button" className="kh-btn kh-out" onClick={() => setPending(EMPTY)}>Clear</button>
            <button type="submit" className="kh-btn">{showLabel}</button>
          </div>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
