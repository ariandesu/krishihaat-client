import { SlideUpText } from '@/components/motion/slide-up-text';
import credits from '@/lib/photo-credits.json';

/** Credits for the photographs used on this site. */
export function PhotoCredits() {
  return (
    <section id="photo-credits" className="kh-tint" style={{ padding: '0 clamp(12px,2cqw,24px) 112px' }}>
      <div className="kh-wrap kh-col kh-g32" style={{ maxWidth: 980 }}>
        <div className="kh-col kh-g16">
          <h2 className="kh-h2"><SlideUpText inView>Photo credits</SlideUpText></h2>
          <p className="kh-lead kh-mut" style={{ maxWidth: '36em' }}>The photographs on this site come from Wikimedia Commons and WordPress.org. Each title links to its source page.</p>
        </div>
        <ul className="kh-col kh-g16">
          {credits.map((credit) => (
            <li key={credit.key} className="kh-panel kh-pad kh-col kh-g4">
              <a className="kh-link" href={credit.source} target="_blank" rel="noreferrer">{credit.title}</a>
              <p className="kh-sm kh-mut">
                by {credit.by} ·{' '}
                <a className="kh-link" href={credit.licenceUrl} target="_blank" rel="noreferrer">{credit.licence}</a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
