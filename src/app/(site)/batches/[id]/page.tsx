import { ArrowRight, MapPin } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CropTips } from '@/components/ai/crop-tips';
import { OrderPanel } from '@/components/checkout/order-panel';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { DateTab } from '@/components/shared/date-tab';
import { FarmImage } from '@/components/shared/farm-image';
import { StatusBadge } from '@/components/shared/status-badge';
import { kg, taka } from '@/lib/format';
import { getBatch } from '@/lib/server-api';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const batch = await getBatch(id);
    return {
      title: batch.title,
      description: batch.description,
      openGraph: {
        title: batch.title,
        description: batch.description,
        images: [{ url: batch.image, alt: batch.cropName }],
      },
    };
  } catch {
    return { title: 'Harvest batch' };
  }
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]!.toUpperCase()).join('');

export default async function BatchDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const batch = await getBatch(id);
  const sold = batch.totalKg - batch.availableKg;
  const percentSold = batch.totalKg > 0 ? Math.round((sold / batch.totalKg) * 100) : 0;
  const soldOut = batch.availableKg <= 0;
  const open = batch.status === 'open';

  return (
    <main className="kh-tint">
      <div className="kh-wrap" style={{ maxWidth: 1400, padding: '104px clamp(12px,2cqw,32px) 0' }}>
        <section className="kh-gal">
          <div className="kh-im"><FarmImage src={batch.image} alt={batch.title} sizes="(max-width: 1400px) 100vw, 1400px" priority /></div>
          <div className="kh-row kh-split kh-between" style={{ width: '100%', alignItems: 'flex-end', gap: 32, padding: 'clamp(20px,4cqw,48px)' }}>
            <div className="kh-col kh-g16">
              <div className="kh-row kh-wrapx kh-g8">
                {open ? <span className="kh-bdg kh-ok">Open for orders</span> : <StatusBadge status={batch.status} />}
                <span className="kh-bdg kh-plain">{batch.category}</span>
                {soldOut && open && <StatusBadge status="sold_out" />}
              </div>
              <h1 className="kh-d1" style={{ maxWidth: '9em' }}><SlideUpText>{batch.title}</SlideUpText></h1>
              <span className="kh-row kh-g8 kh-lead"><MapPin className="kh-i" aria-hidden="true" />{batch.district}, by {batch.farmName}</span>
            </div>
            <DateTab large value={batch.harvestDate} muted={soldOut} />
          </div>
        </section>
      </div>
      <div className="kh-wrap" style={{ paddingBlock: '40px 112px' }}>
        <div className="kh-row kh-split" style={{ alignItems: 'flex-start', gap: 40 }}>
          <div className="kh-grow kh-col kh-g24">
            {open && !soldOut && (
              <a className="kh-btn kh-ac kh-full kh-mob" href="#order">Pre-order from {taka(batch.pricePerKg)} /kg<ArrowRight className="kh-i" aria-hidden="true" /></a>
            )}
            <div className="kh-panel kh-row kh-flow" style={{ padding: 28, gap: 28 }}>
              <div className="kh-ring" style={{ '--p': percentSold } as CSSProperties}>
                <span><span className="kh-num" style={{ fontSize: 38 }}>{percentSold}%</span><br /><span className="kh-sm kh-mut">sold</span></span>
              </div>
              <div className="kh-grow kh-col kh-g8">
                <h2 className="kh-h3" style={{ fontSize: 30 }}>{soldOut ? 'Fully booked' : `${kg(batch.availableKg)} left to book`}</h2>
                <p className="kh-mut">{kg(sold)} of {kg(batch.totalKg)} already sold. Orders close on harvest day.</p>
              </div>
            </div>
            <dl className="kh-three">
              <div className="kh-panel kh-pad"><dt className="kh-mut">Price</dt><dd className="kh-h3" style={{ fontSize: 28 }}>{taka(batch.pricePerKg)} /kg</dd></div>
              <div className="kh-panel kh-pad"><dt className="kh-mut">Minimum order</dt><dd className="kh-h3" style={{ fontSize: 28 }}>{kg(batch.minOrderKg)}</dd></div>
              <div className="kh-panel kh-pad"><dt className="kh-mut">Delivery charge</dt><dd className="kh-h3" style={{ fontSize: 28 }}>{taka(batch.deliveryCharge)}</dd></div>
            </dl>
            <div className="kh-panel kh-col kh-g16" style={{ padding: 28 }}>
              <h2 className="kh-h3">About this batch</h2>
              <p className="kh-lead" style={{ maxWidth: '36em', textWrap: 'pretty' }}>{batch.description}</p>
            </div>
            <div className="kh-panel kh-row kh-flow" style={{ padding: '24px 28px', gap: 20 }}>
              <span className="kh-av" style={{ width: 64, height: 64, fontSize: 23, borderRadius: 20 }} aria-hidden="true">{initials(batch.farmName)}</span>
              <div className="kh-grow">
                <p className="kh-h3">{batch.farmName}</p>
                <p className="kh-mut">Run by {batch.operatorName} in {batch.district}</p>
              </div>
              <StatusBadge status="verified" />
            </div>
            <CropTips batchId={batch._id} cropName={batch.cropName} />
          </div>
          <div style={{ width: 430, flex: 'none', position: 'sticky', top: 104 }}>
            <OrderPanel batch={batch} />
          </div>
        </div>
        <p className="kh-mut" style={{ marginTop: 40 }}>
          <Link className="kh-link" href="/batches">Back to all harvest batches</Link>
        </p>
      </div>
    </main>
  );
}
