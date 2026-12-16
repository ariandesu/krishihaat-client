import { ArrowRight, CloudLightning } from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { PhotoCredits } from '@/components/about/photo-credits';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { FarmImage } from '@/components/shared/farm-image';
import { StatusBadge } from '@/components/shared/status-badge';
import type { BatchStatus } from '@/lib/constants';

export const metadata: Metadata = { title: 'About', description: 'How KrishiHaat connects verified farmer groups with city buyers before the harvest.' };

const STEPS: { status: BatchStatus | 'confirmed'; title: string; text: string; image: string }[] = [
  {
    status: 'open',
    title: 'The farm lists a harvest',
    text: 'A verified farmer group posts the crop, the kilos it expects, its price and the day it will pick.',
    image: '/photos/rice.jpg',
  },
  {
    status: 'confirmed',
    title: 'You book and pay',
    text: 'Order by the kilo and pay in full through SSLCommerz. Once your payment is validated, those kilos are yours.',
    image: '/photos/mango.jpg',
  },
  {
    status: 'dispatched',
    title: 'The farm picks and packs',
    text: 'After harvest day the whole batch is sent out, and every order in it moves together.',
    image: '/photos/sheaves.jpg',
  },
  {
    status: 'delivered',
    title: 'It reaches your door',
    text: 'Your order is marked delivered and stays in your history with its payment record.',
    image: '/photos/tomato.jpg',
  },
];

export default function AboutPage() {
  return (
    <main>
      <section className="kh-dusk" style={{ padding: '184px 0 0' }}>
        <Contour />
        <div className="kh-wrap kh-col kh-g24 kh-ctr">
          <h1 className="kh-d0"><SlideUpText>A market that opens before the harvest</SlideUpText></h1>
          <p className="kh-lead kh-blur" style={{ maxWidth: '36em', color: '#dceee1', '--d': '.7s' } as CSSProperties}>
            Mangoes, aromatic rice, honey and river fish often pass through three or four middlemen before they reach a city kitchen. KrishiHaat lets the two ends of that chain deal directly.
          </p>
        </div>
        <div className="relative" style={{ height: 620, marginTop: 64, WebkitMaskImage: 'linear-gradient(transparent,#000 34%)', maskImage: 'linear-gradient(transparent,#000 34%)' }}>
          <FarmImage src="/photos/boats.jpg" alt="Boats loaded with vegetables at a riverside market, seen from above" sizes="100vw" />
        </div>
      </section>

      <section style={{ paddingBlock: 112, background: 'var(--paper)' }}>
        <div className="kh-wrap kh-col" style={{ gap: 72 }}>
          <h2 className="kh-h2 kh-ctr"><SlideUpText inView>One batch, from field to door</SlideUpText></h2>
          <ol className="kh-col" style={{ gap: 56 }}>
            {STEPS.map((step, index) => (
              <li key={step.title} className="kh-bento kh-rise" style={{ alignItems: 'center' }}>
                <div className="kh-c5 relative overflow-hidden" style={{ aspectRatio: '4/3', borderRadius: 28, order: index % 2 === 1 ? 2 : undefined }}>
                  <FarmImage src={step.image} alt="" sizes="(max-width: 1100px) 50vw, 500px" />
                </div>
                <div className="kh-c7 kh-col kh-g16" style={{ padding: 'clamp(8px,4cqw,56px)' }}>
                  <div><StatusBadge status={step.status} /></div>
                  <h3 className="kh-h2" style={{ fontSize: 44 }}>{step.title}</h3>
                  <p className="kh-lead kh-mut" style={{ maxWidth: '30em' }}>{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="kh-note kh-r" style={{ padding: '26px 28px', borderRadius: 24 }}>
            <CloudLightning className="kh-i" aria-hidden="true" />
            <div>
              <p className="kh-h4">If the harvest fails</p>
              <p>Floods and storms happen. The farm cancels the batch, and every paid order in it is marked Refund Pending.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="kh-tint" style={{ padding: '112px 24px' }}>
        <div className="kh-story">
          <div className="kh-im"><FarmImage src="/photos/farmer.jpg" alt="A farmer in a woven hat standing in a green field" sizes="(max-width: 640px) 100vw, 1200px" /></div>
          <div className="kh-col kh-g24" style={{ padding: 'clamp(24px,5cqw,72px)', maxWidth: 720 }}>
            <h2 className="kh-h2" style={{ fontSize: 'clamp(40px,5cqw,72px)' }}>
              We check{' '}
              <span className="kh-mark">
                every farm
                <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 13C60 4 130 4 180 9s80 5 116-3" /></svg>
              </span>{' '}
              before it sells
            </h2>
            <p className="kh-lead" style={{ color: '#dceee1' }}>You pay before you see the produce, so you need to know who is growing it. New operators cannot list a batch until an admin has checked and approved their account.</p>
            <div className="kh-row kh-wrapx">
              <Link className="kh-btn kh-ac kh-xl kh-go" href="/batches">Browse harvests<ArrowRight className="kh-i" aria-hidden="true" /></Link>
              <Link className="kh-btn kh-inv kh-xl" href="/register?type=operator">Register your farm</Link>
            </div>
          </div>
        </div>
      </section>

      <PhotoCredits />
    </main>
  );
}
