import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';
import { FarmImage } from '@/components/shared/farm-image';
import { Logo } from '@/components/shared/logo';

type Props = { image: string; alt: string; line: string; wide?: boolean; children: React.ReactNode };

/** Photo on one side, form on the other. */
export function AuthFrame({ image, alt, line, wide, children }: Props) {
  return (
    <main className="kh-np">
      <div className="kh-auth2 min-h-dvh!">
        <div className="kh-im">
          <Contour centre={30} />
          <div className="kh-p"><FarmImage src={image} alt={alt} sizes="(max-width: 900px) 100vw, 50vw" priority /></div>
          <p className="kh-h2"><SlideUpText>{line}</SlideUpText></p>
        </div>
        <div className="grid place-items-center px-6 py-10">
          <div className={`kh-col kh-g24 w-full ${wide ? 'max-w-150' : 'max-w-105'}`}>
            <Logo />
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
