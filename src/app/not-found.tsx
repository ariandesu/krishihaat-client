import Link from 'next/link';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SlideUpText } from '@/components/motion/slide-up-text';

export default function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main className="kh-nf" style={{ position: 'relative', background: '#dceee1', minHeight: 884, overflow: 'hidden' }}>
        <svg className="kh-field" viewBox="0 0 1440 780" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="1060" cy="395" r="150" fill="#c92a4b" />
          <path d="M0 430c180-50 330-44 500-18s330 22 520-10 300-28 420 4v374H0V430Z" fill="#8fc9a3" />
          <path d="M0 480h1440v300H0z" fill="#1f7a48" />
          <g fill="#17603a">
            <path d="M720 480h14l-250 300H250L720 480Z" />
            <path d="M750 480h14l-90 300H530l220-300Z" />
            <path d="M782 480h14l80 300H730l52-300Z" />
            <path d="M814 480h14l250 300H930L814 480Z" />
            <path d="M846 480h14l430 300h-150L846 480Z" />
            <path d="M690 480h14L130 780H-60L690 480Z" />
            <path d="M878 480h14l650 300h-190L878 480Z" />
          </g>
          <g>
            <path d="M1054 330h13v330h-13z" fill="#5b3a1e" />
            <path d="M940 412h242v12H940z" fill="#5b3a1e" />
            <path d="M966 396h190l20 48-46-8-6 132h-128l-6-132-46 8 22-48Z" fill="#0f3d28" />
            <path d="M1061 396h95l20 48-46-8-6 132h-63V396Z" fill="#0b2a1c" />
            <path d="M1010 470h44v40h-44z" fill="#c92a4b" />
            <circle cx="1060" cy="352" r="36" fill="#f3e3bd" />
            <path d="M1060 316a36 36 0 0 1 0 72v-72Z" fill="#dcc793" />
            <path d="M980 334c36-12 54-58 80-58s44 46 80 58c-50 12-110 12-160 0Z" fill="#b98a3c" />
            <path d="M1060 276c26 0 44 46 80 58-25 6-52 9-80 9v-67Z" fill="#96692a" />
            <path d="M1044 352h7M1069 352h7M1049 368c7 5 15 5 22 0" stroke="#14211a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </g>
        </svg>
        <div className="kh-wrap kh-col kh-g24" style={{ position: 'relative', paddingBlock: '160px 300px' }}>
          <h1 className="kh-d1" style={{ maxWidth: '7.5em' }}><SlideUpText>Nothing is planted here</SlideUpText></h1>
          <p className="kh-lead" style={{ maxWidth: '24em' }}>We could not find that page. It may have moved, or the batch may have been removed.</p>
          <div className="kh-row kh-wrapx">
            <Link className="kh-btn" href="/">Back to Home</Link>
            <Link className="kh-btn kh-out" href="/batches">Browse harvests</Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
