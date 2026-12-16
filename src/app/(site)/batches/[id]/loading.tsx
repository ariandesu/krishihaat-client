export default function LoadingBatchDetails() {
  return (
    <main className="kh-tint" aria-busy="true">
      <div className="kh-wrap" style={{ maxWidth: 1400, padding: '104px clamp(12px,2cqw,32px) 0' }}>
        <span className="kh-sk block" style={{ minHeight: 640, height: 640, borderRadius: 36 }} />
      </div>
      <div className="kh-wrap" style={{ paddingBlock: '40px 112px' }}>
        <div className="kh-row kh-split" style={{ alignItems: 'flex-start', gap: 40 }}>
          <div className="kh-grow kh-col kh-g24" aria-hidden="true">
            <div className="kh-panel kh-row" style={{ padding: 28, gap: 28 }}>
              <span className="kh-sk flex-none" style={{ width: 148, height: 148, borderRadius: '50%' }} />
              <span className="kh-col kh-g8 kh-grow"><span className="kh-sk h-8 w-2/3" /><span className="kh-sk h-5 w-1/2" /></span>
            </div>
            <div className="kh-three">
              {[0, 1, 2].map((key) => (
                <div key={key} className="kh-panel kh-pad kh-col kh-g8"><span className="kh-sk h-4 w-1/2" /><span className="kh-sk h-8 w-3/4" /></div>
              ))}
            </div>
            <div className="kh-panel kh-col kh-g16" style={{ padding: 28 }}>
              <span className="kh-sk h-7 w-1/3" />
              <span className="kh-sk h-5 w-full" />
              <span className="kh-sk h-5 w-5/6" />
              <span className="kh-sk h-5 w-2/3" />
            </div>
            <div className="kh-panel kh-row" style={{ padding: '24px 28px', gap: 20 }}>
              <span className="kh-sk flex-none" style={{ width: 64, height: 64, borderRadius: 20 }} />
              <span className="kh-col kh-g8 kh-grow"><span className="kh-sk h-6 w-1/2" /><span className="kh-sk h-4 w-1/3" /></span>
              <span className="kh-sk h-8 w-28" />
            </div>
          </div>
          <div style={{ width: 430, flex: 'none' }} aria-hidden="true">
            <span className="kh-sk block" style={{ height: 560, borderRadius: 28 }} />
          </div>
        </div>
      </div>
    </main>
  );
}
