import type { Metadata } from 'next';
import { Assistant } from '@/components/ai/assistant';
import { SlideUpText } from '@/components/motion/slide-up-text';
import { Contour } from '@/components/shared/contour';

export const metadata: Metadata = { title: 'AI assistant', description: 'Ask which harvests are open to book, when they are picked and what they cost.' };

export default function AssistantPage() {
  return (
    <main className="kh-dusk kh-np min-h-dvh">
      <Contour />
      <div className="kh-wrap kh-col kh-g32 max-w-235! pt-38 pb-14">
        <div className="kh-col kh-g16 kh-ctr">
          <h1 className="kh-d1"><SlideUpText>Ask about the harvest</SlideUpText></h1>
          <p className="kh-lead kh-blur max-w-[30em] text-[#c5dacd]">Say what you need. The assistant looks through today’s open batches and suggests ones you can book.</p>
        </div>
        <Assistant />
      </div>
    </main>
  );
}
