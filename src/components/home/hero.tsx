import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { SwapText } from '@/components/motion/swap-text';
import { Contour } from '@/components/shared/contour';

const after = (seconds: number) => ({ '--d': `${seconds}s` }) as CSSProperties;

export function Hero() {
  return (
    <section className="kh-dusk kh-hero">
      <Contour />
      <div className="kh-pic"><Image src="/photos/hero.jpg" alt="Farmers carrying rice sheaves across a golden field" fill priority sizes="100vw" /></div>
      <div className="kh-wrap kh-col kh-g32 kh-ctr pt-37">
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
          <Link className="kh-btn kh-inv kh-xl" href="/register">Sell your harvest</Link>
        </div>
      </div>
    </section>
  );
}
