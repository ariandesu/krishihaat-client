import { Contour } from '@/components/shared/contour';

function SkeletonCard() {
  return (
    <div className="kh-card" aria-hidden="true">
      <span className="kh-sk block" style={{ aspectRatio: '5/4', borderRadius: 18 }} />
      <div className="kh-bd">
        <span className="kh-sk h-6 w-4/5" />
        <span className="kh-sk h-4 w-1/2" />
        <span className="kh-sk h-4 w-3/5" />
        <span className="kh-sk h-2" style={{ marginTop: 20 }} />
        <div className="kh-row kh-between">
          <span className="kh-sk h-[30px] w-[90px]" />
          <span className="kh-sk h-11 w-28" />
        </div>
      </div>
    </div>
  );
}

export default function LoadingBatches() {
  return (
    <main className="kh-tint" aria-busy="true">
      <section className="kh-dusk kh-ph2">
        <Contour />
        <div className="kh-wrap kh-col kh-g16 kh-ctr">
          <span className="kh-sk h-16" style={{ width: 'min(560px,80%)' }} />
          <span className="kh-sk h-6" style={{ width: 'min(420px,70%)' }} />
        </div>
      </section>
      <div className="kh-wrap kh-col kh-g32 kh-lift" style={{ paddingBottom: 104 }}>
        <span className="kh-sk block" style={{ height: 76, borderRadius: 24 }} />
        <div className="kh-row" style={{ justifyContent: 'center' }} aria-hidden="true">
          {[128, 96, 120, 104, 88, 112, 96].map((width, index) => <span key={`${width}-${index}`} className="kh-sk h-11" style={{ width }} />)}
        </div>
        <div className="kh-grid3">
          {[0, 1, 2, 3, 4, 5].map((key) => <SkeletonCard key={key} />)}
        </div>
      </div>
    </main>
  );
}
