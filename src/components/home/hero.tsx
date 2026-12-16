import { ArrowRight, Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { SwapText } from '@/components/motion/swap-text';
import { Contour } from '@/components/shared/contour';
import { DISTRICTS, MONTHS } from '@/lib/constants';
import { dateParts } from '@/lib/format';
import type { Batch } from '@/lib/types';

const after = (seconds: number) => ({ '--d': `${seconds}s` }) as CSSProperties;

/** The home hero. When the next open batch is known it is offered in the pill above the heading. */
export function Hero({ nextBatch }: { nextBatch?: Batch | null }) {
  const next = nextBatch ? dateParts(nextBatch.harvestDate) : null;
  return (
    <section className="kh-dusk kh-hero">
      <Contour />
      <div className="kh-pic"><Image src="/photos/hero.jpg" alt="Farmers carrying rice sheaves across a golden field" fill priority sizes="100vw" /></div>
      <div className="kh-wrap kh-col kh-g32 kh-ctr pt-37">
        {nextBatch && next && (
          <Link className="kh-pill kh-blur" style={after(0.1)} href={`/batches/${nextBatch._id}`}>
            <b>{next.day} {next.month}</b>
            <span className="kh-shim">{nextBatch.cropName} is the next harvest</span>
            <ArrowRight className="kh-i" aria-hidden="true" />
          </Link>
        )}
        <h1 className="kh-d0">
          <span className="kh-sr">Pre-order this season’s harvest straight from the farmer</span>
          <span aria-hidden="true">
            <SlideUpText>Pre-order this season’s</SlideUpText><br />
            <SwapText items={['aromatic rice', 'mustard honey', 'vine tomatoes', 'ripe mangoes', 'river hilsa']} /><br />
            <SlideUpText delay={0.28}>straight from the farmer</SlideUpText>
          </span>
        </h1>
        <p className="kh-lead kh-blur max-w-[32em]" style={after(0.7)}>Pick a harvest date, book your kilos and pay now. It leaves the field for your door.</p>
        <div className="kh-row kh-wrapx kh-blur justify-center" style={after(0.85)}>
          <Link className="kh-btn kh-ac kh-xl kh-go" href="/batches">Browse harvests<ArrowRight className="kh-i" aria-hidden="true" /></Link>
          <Link className="kh-btn kh-inv kh-xl" href="/register?type=operator">Sell your harvest</Link>
        </div>
      </div>
      <div className="kh-wrap" style={{ paddingBottom: 48 }}>
        <form className="kh-dock kh-blur" style={after(1)} action="/batches" method="get">
          <div className="kh-f">
            <label htmlFor="hq">Crop</label>
            <input className="kh-in" id="hq" name="search" placeholder="Mango, rice, honey" />
          </div>
          <div className="kh-f kh-hs">
            <label htmlFor="hd">Grown in</label>
            <select className="kh-in" id="hd" name="district" defaultValue="">
              <option value="">Any district</option>
              {DISTRICTS.map((district) => <option key={district} value={district}>{district}</option>)}
            </select>
          </div>
          <div className="kh-f kh-hs">
            <label htmlFor="hm">Harvest month</label>
            <select className="kh-in" id="hm" name="month" defaultValue="">
              <option value="">Any month</option>
              {MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
            </select>
          </div>
          <button type="submit" className="kh-btn"><Search className="kh-i" aria-hidden="true" />Search</button>
        </form>
      </div>
    </section>
  );
}
