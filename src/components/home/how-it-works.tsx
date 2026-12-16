import { Check, ClipboardList, House, Minus, Plus, Truck } from 'lucide-react';
import type { CSSProperties } from 'react';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { DateTab } from '@/components/shared/date-tab';
import { FarmImage } from '@/components/shared/farm-image';
import type { Batch } from '@/lib/types';

const FAN_POSITIONS = [
  { x: '-150px', a: '-13deg' },
  { x: '150px', a: '13deg' },
  { x: '-52px', a: '-4deg' },
  { x: '54px', a: '5deg' },
] as const;

const FALLBACK_PHOTOS = ['/photos/honey.jpg', '/photos/chilli.jpg', '/photos/tomato.jpg', '/photos/mango.jpg'];

/** The rolling digits of the demo total, in the style of the reference. */
function RollingTotal({ value }: { value: number }) {
  const formatted = value.toLocaleString('en-IN');
  return (
    <span className="kh-roll" role="img" aria-label={formatted}>
      {[...formatted].map((char, index) =>
        char === ','
          ? <b key={index}>,</b>
          : (
            <span key={index} style={{ '--i': index } as CSSProperties}>
              {Array.from({ length: 10 }, (_, step) => <b key={step}>{(Number(char) + 1 + step) % 10}</b>)}
            </span>
          ),
      )}
    </span>
  );
}

/** The four steps from choosing a field to opening the box. The fan shows the next real harvests when they are known. */
export function HowItWorks({ batches }: { batches: Batch[] }) {
  const fan = batches.slice(0, 4);
  const first = batches[0];
  const demoTotal = first ? first.pricePerKg * 10 + first.deliveryCharge : 1350;
  return (
    <section className="kh-dusk" style={{ paddingBlock: 'clamp(72px,9cqw,128px)' }}>
      <Contour centre={30} />
      <div className="kh-wrap kh-col kh-g48">
        <div className="kh-col kh-g16 kh-ctr">
          <h2 className="kh-h2"><SlideUpText inView>How KrishiHaat works</SlideUpText></h2>
          <p className="kh-lead" style={{ maxWidth: '28em', color: '#c5dacd' }}>Four steps, from choosing a field to opening the box.</p>
        </div>
        <div className="kh-bento">
          <article className="kh-cell kh-c7 kh-rise">
            <div className="kh-stage">
              {fan.length > 0
                ? fan.map((batch, index) => (
                  <span key={batch._id} className="kh-fan" style={{ '--x': FAN_POSITIONS[index]!.x, '--a': FAN_POSITIONS[index]!.a } as CSSProperties}>
                    <FarmImage src={batch.image} alt="" sizes="170px" />
                    {index !== 1 && <DateTab value={batch.harvestDate} />}
                  </span>
                ))
                : FALLBACK_PHOTOS.map((src, index) => (
                  <span key={src} className="kh-fan" style={{ '--x': FAN_POSITIONS[index]!.x, '--a': FAN_POSITIONS[index]!.a } as CSSProperties}>
                    <FarmImage src={src} alt="" sizes="170px" />
                  </span>
                ))}
            </div>
            <div className="kh-col kh-g8">
              <h3 className="kh-h3" style={{ fontSize: 30 }}>Choose a harvest</h3>
              <p>Every batch shows its farm, district, price and the day it will be picked.</p>
            </div>
          </article>
          <article className="kh-cell kh-c5 kh-rise">
            <div className="kh-stage">
              <div className="kh-lite kh-col kh-g16">
                <div className="kh-row kh-between">
                  <span className="kh-b">Quantity</span>
                  <span className="kh-row kh-g8">
                    <span className="kh-ib" style={{ background: 'var(--ground)' }} aria-hidden="true"><Minus className="kh-i" aria-hidden="true" /></span>
                    <span className="kh-h3">10 kg</span>
                    <span className="kh-ib" style={{ background: 'var(--ground)' }} aria-hidden="true"><Plus className="kh-i" aria-hidden="true" /></span>
                  </span>
                </div>
                <div className="kh-tot" style={{ borderTop: '1px solid var(--line)', paddingTop: 16 }}>
                  <span>Total</span>
                  <span className="kh-num" style={{ fontSize: 42, display: 'inline-flex' }}>৳<RollingTotal value={demoTotal} /></span>
                </div>
              </div>
            </div>
            <div className="kh-col kh-g8">
              <h3 className="kh-h3" style={{ fontSize: 30 }}>Pre-order in kg</h3>
              <p>Book as little as the farm’s minimum. The total updates as you type.</p>
            </div>
          </article>
          <article className="kh-cell kh-c5 kh-rise">
            <div className="kh-stage">
              <div className="kh-lite kh-col kh-g16">
                <div className="kh-row">
                  <span className="kh-av" style={{ background: 'var(--leaf-700)', color: '#fff', padding: 0 }} aria-hidden="true"><Check className="kh-i" aria-hidden="true" /></span>
                  <span><span className="kh-b">Payment validated</span><br /><span className="kh-sm kh-mut">Paid through SSLCommerz</span></span>
                </div>
                <div className="kh-row kh-g8">
                  <span className="kh-bdg kh-plain">bKash</span>
                  <span className="kh-bdg kh-plain">Nagad</span>
                  <span className="kh-bdg kh-plain">Visa</span>
                  <span className="kh-bdg kh-plain">Mastercard</span>
                </div>
              </div>
            </div>
            <div className="kh-col kh-g8">
              <h3 className="kh-h3" style={{ fontSize: 30 }}>Pay securely</h3>
              <p>Pay through SSLCommerz. Your kilos are held once the payment is validated.</p>
            </div>
          </article>
          <article className="kh-cell kh-c7 kh-rise">
            <div className="kh-stage">
              <ol className="kh-trk">
                <li className="kh-ok"><span className="kh-nd"><ClipboardList className="kh-i" aria-hidden="true" /></span>Confirmed</li>
                <li className="kh-now"><span className="kh-nd"><Truck className="kh-i" aria-hidden="true" /></span>Dispatched</li>
                <li><span className="kh-nd"><House className="kh-i" aria-hidden="true" /></span>Delivered</li>
              </ol>
            </div>
            <div className="kh-col kh-g8">
              <h3 className="kh-h3" style={{ fontSize: 30 }}>Get it delivered after harvest</h3>
              <p>The farm picks, packs and sends it. Follow each step from your dashboard.</p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
