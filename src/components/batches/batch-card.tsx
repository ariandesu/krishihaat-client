import { ArrowRight, MapPin } from 'lucide-react';
import Link from 'next/link';
import { MotionArticle } from '@/components/motion/motion-reveal';
import { DateTab } from '@/components/shared/date-tab';
import { FarmImage } from '@/components/shared/farm-image';
import { StatusBadge } from '@/components/shared/status-badge';
import { kg, taka } from '@/lib/format';
import type { Batch } from '@/lib/types';
import { cn } from '@/lib/utils';

/** One harvest batch card, used on the home page and the batches page. Equal heights come from the grid. */
export function BatchCard({ batch }: { batch: Batch }) {
  const soldOut = batch.availableKg <= 0;
  const percentLeft = batch.totalKg > 0 ? Math.round((batch.availableKg / batch.totalKg) * 100) : 0;
  return (
    <MotionArticle className={cn('kh-card', soldOut && 'kh-sold')}>
      <div className="kh-ph">
        <FarmImage src={batch.image} alt={batch.cropName} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 400px" />
        <DateTab value={batch.harvestDate} muted={soldOut} />
        <span className="kh-loc"><MapPin className="kh-i" aria-hidden="true" />{batch.district}</span>
        {soldOut && <span className="kh-tag"><StatusBadge status="sold_out" /></span>}
      </div>
      <div className="kh-bd">
        <div className="kh-col kh-g4">
          <h3 className="kh-h3"><Link href={`/batches/${batch._id}`}>{batch.title}</Link></h3>
          <p className="kh-sm kh-mut">{batch.cropName}, {batch.farmName}</p>
        </div>
        <div className="kh-col kh-g8 mt-auto">
          <div className={cn('kh-bar', soldOut && 'kh-off')} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentLeft} aria-label={`${kg(batch.availableKg)} left of ${kg(batch.totalKg)}`}>
            <i style={{ width: `${percentLeft}%` }} />
          </div>
          <div className="kh-row kh-between kh-sm">
            <span className="kh-b">{soldOut ? 'None left' : `${kg(batch.availableKg)} left`}</span>
            <span className="kh-mut">of {kg(batch.totalKg)}</span>
          </div>
        </div>
        <div className="kh-row kh-between">
          <span><span className="kh-price">{taka(batch.pricePerKg)}</span><span className="kh-mut"> /kg</span></span>
          {soldOut ? (
            <button type="button" className="kh-btn kh-s kh-out" disabled>Sold out</button>
          ) : (
            <Link className="kh-btn kh-s kh-go" href={`/batches/${batch._id}`}>View details<ArrowRight className="kh-i" aria-hidden="true" /></Link>
          )}
        </div>
      </div>
    </MotionArticle>
  );
}
