import { ArrowUpRight } from 'lucide-react';
import Link from 'next/link';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { SplitFlap } from '@/components/motion/split-flap';
import { dateParts, kg, taka } from '@/lib/format';
import type { Batch } from '@/lib/types';
import { LiveNotice } from './live-notice';

/** The split-flap board of the next harvests to book, soonest first. A null list means the API failed. */
export function HarvestBoard({ batches }: { batches: Batch[] | null }) {
  return (
    <section style={{ background: 'var(--paper)', paddingBlock: 'clamp(64px,8cqw,112px)' }}>
      <div className="kh-wrap kh-col kh-g48">
        <div className="kh-row kh-between kh-split" style={{ alignItems: 'flex-end', gap: 24 }}>
          <h2 className="kh-h2" style={{ maxWidth: '10em' }}><SlideUpText inView>Next off the field</SlideUpText></h2>
          <p className="kh-lead kh-mut" style={{ maxWidth: '24em' }}>The next five harvests you can still book, soonest first.</p>
        </div>
        {batches === null ? (
          <LiveNotice />
        ) : batches.length === 0 ? (
          <p className="kh-lead kh-mut">No open harvest batches are listed right now.</p>
        ) : (
          <div className="kh-board kh-rise">
            <div className="kh-ln kh-hd kh-sm" style={{ color: '#a9c6b5', paddingBlock: 8 }}>
              <span style={{ width: 201 }}>Harvest</span><span>Crop</span><span>District</span><span>Available</span><span style={{ textAlign: 'right' }}>Price</span><span />
            </div>
            {batches.map((batch, index) => {
              const { day, month } = dateParts(batch.harvestDate);
              return (
                <Link key={batch._id} className="kh-ln" href={`/batches/${batch._id}`}>
                  <span className="kh-sr">{batch.cropName}, harvest {day} {month}</span>
                  <SplitFlap text={`${day.padStart(2, ' ')} ${month}`} length={6} row={index} tone="date" />
                  <SplitFlap text={batch.cropName} length={14} row={index} />
                  <span className="kh-ds" style={{ fontSize: 18 }}>{batch.district}</span>
                  <span className="kh-ds kh-b">{kg(batch.availableKg)} left</span>
                  <span className="kh-h3" style={{ textAlign: 'right' }}>{taka(batch.pricePerKg)}<span className="kh-sm" style={{ fontWeight: 400 }}> /kg</span></span>
                  <span className="kh-rd"><ArrowUpRight className="kh-i" aria-hidden="true" /></span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
