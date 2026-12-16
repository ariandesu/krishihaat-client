import Link from 'next/link';
import { Contour } from '@/components/shared/contour';
import { LogoMark } from '@/components/shared/logo';
import { CROP_CATEGORIES } from '@/lib/constants';

const EXPLORE = [['/batches', 'Harvest batches'], ['/assistant', 'AI assistant'], ['/about', 'How it works'], ['/register', 'Sell your harvest']] as const;
const SOCIAL = [
  { label: 'Facebook', href: 'https://facebook.com', path: 'M14 8.500V6.600c0-.9.2-1.400 1.500-1.400H17V2h-2.600C11.300 2 10 3.600 10 6.200v2.300H8V12h2v10h4V12h2.700l.4-3.500H14Z' },
  { label: 'X', href: 'https://x.com', path: 'M17.700 3h3.100l-6.800 7.700L22 21h-6.300l-4.900-6.400L5.200 21H2.100l7.200-8.300L1.700 3h6.400l4.400 5.900L17.700 3Zm-1.100 16.200h1.700L7.200 4.700H5.400l11.200 14.500Z' },
  { label: 'YouTube', href: 'https://youtube.com', path: 'M21.600 7.200a2.500 2.500 0 0 0-1.800-1.800C18.200 5 12 5 12 5s-6.200 0-7.800.4A2.500 2.500 0 0 0 2.400 7.200 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.800 2.500 2.500 0 0 0 1.800 1.800C5.800 19 12 19 12 19s6.200 0 7.800-.4a2.500 2.500 0 0 0 1.800-1.800A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.800ZM10 15V9l5.200 3L10 15Z' },
];

export function SiteFooter() {
  return (
    <footer className="kh-foot">
      <Contour />
      <div className="kh-wrap">
        <div className="kh-cols">
          <div className="kh-col kh-g16">
            <span className="kh-logo kh-white"><LogoMark /><span>KrishiHaat</span></span>
            <p className="kh-lead max-w-[17em]">Order the harvest before it is picked.</p>
            <div className="kh-row kh-g4">
              {SOCIAL.map(({ label, href, path }) => (
                <a key={label} className="kh-ib" href={href} aria-label={label} target="_blank" rel="noreferrer">
                  <svg className="kh-i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={path} /></svg>
                </a>
              ))}
            </div>
          </div>
          <div>
            <h3>Explore</h3>
            <ul>{EXPLORE.map(([href, label]) => <li key={href}><Link href={href}>{label}</Link></li>)}</ul>
          </div>
          <div>
            <h3>Crops</h3>
            <ul>{CROP_CATEGORIES.map((category) => <li key={category}><Link href={`/batches?category=${encodeURIComponent(category)}`}>{category}</Link></li>)}</ul>
          </div>
          <div>
            <h3>Contact</h3>
            <ul>
              <li><a href="mailto:hello@krishihaat.example">hello@krishihaat.example</a></li>
              <li><a href="tel:+8801555555555">+880 1555 555 555</a></li>
              <li className="max-w-[15em] pt-2">Farmgate, Dhaka 1215, Bangladesh</li>
            </ul>
          </div>
        </div>
        <div className="kh-end kh-sm kh-row kh-between kh-wrapx">
          <span>© {new Date().getFullYear()} KrishiHaat</span>
          <Link href="/about#photo-credits">Photo credits</Link>
        </div>
      </div>
      <div className="kh-word" aria-hidden="true">KrishiHaat</div>
    </footer>
  );
}
