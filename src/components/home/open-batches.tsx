import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { BatchCard } from '@/components/batches/batch-card';
import { SlideUpText } from '@/components/motion/slide-up-text';
import type { Batch } from '@/lib/types';
import { LiveNotice } from './live-notice';

/** The latest open harvest batches. A null list means the API failed. */
export function OpenBatches({ batches }: { batches: Batch[] | null }) {
  return (
    <section className="kh-tint" style={{ paddingBlock: 'clamp(64px,8cqw,112px)' }}>
      <div className="kh-wrap kh-col kh-g48">
        <div className="kh-row kh-between kh-wrapx" style={{ alignItems: 'flex-end', gap: 16 }}>
          <h2 className="kh-h2"><SlideUpText inView>Open harvest batches</SlideUpText></h2>
          <Link className="kh-btn kh-out kh-go" href="/batches">See all batches<ArrowRight className="kh-i" aria-hidden="true" /></Link>
        </div>
        {batches === null ? (
          <LiveNotice />
        ) : batches.length === 0 ? (
          <p className="kh-lead kh-mut">No open harvest batches are listed right now.</p>
        ) : (
          <div className="kh-grid3">
            {batches.map((batch) => <BatchCard key={batch._id} batch={batch} />)}
          </div>
        )}
      </div>
    </section>
  );
}
