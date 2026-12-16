import { ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { FarmImage } from '@/components/shared/farm-image';

/** The farmer story panel at the end of the home page. */
export function FarmerStory() {
  return (
    <section className="kh-tint" style={{ padding: '0 clamp(12px,2cqw,24px) clamp(64px,8cqw,112px)' }}>
      <div className="kh-story">
        <div className="kh-im"><FarmImage src="/photos/farmer.jpg" alt="A farmer in a woven hat standing in a green field" sizes="(max-width: 640px) 100vw, 1200px" /></div>
        <div className="kh-col kh-g32" style={{ padding: 'clamp(24px,5cqw,72px)', maxWidth: 760 }}>
          <h2 className="kh-h2" style={{ fontSize: 'clamp(40px,5.2cqw,76px)' }}>
            Grow it knowing it is{' '}
            <span className="kh-mark">
              already sold
              <svg viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 13C60 4 130 4 180 9s80 5 116-3" /></svg>
            </span>
          </h2>
          <p className="kh-lead" style={{ color: '#dceee1' }}>Set your own price per kilo and see who is buying before you pick. If a storm takes the crop, cancel the batch and buyers are marked for a refund.</p>
          <div className="kh-row kh-wrapx">
            <Link className="kh-btn kh-ac kh-xl kh-go" href="/register?type=operator">Register your farm<ArrowRight className="kh-i" aria-hidden="true" /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
