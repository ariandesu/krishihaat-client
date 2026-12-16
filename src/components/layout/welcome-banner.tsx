import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';

/** The contour banner at the top of each overview. Pass a link-button as children. */
export function WelcomeBanner({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <section className="kh-hi kh-dusk">
      <Contour centre={78} />
      <div className="kh-col kh-g8">
        <h1 className="kh-h1"><SlideUpText>{title}</SlideUpText></h1>
        {text && <p className="kh-lead text-[#c5dacd]">{text}</p>}
      </div>
      {children}
    </section>
  );
}
