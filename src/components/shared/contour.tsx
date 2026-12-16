'use client';

import { useEffect, useRef } from 'react';
import { startContour } from '@/lib/contour';

/** Animated field contours. Place inside a "kh-dusk" element. */
export function Contour({ centre = 50 }: { centre?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => (ref.current ? startContour(ref.current, centre) : undefined), [centre]);
  return <canvas ref={ref} className="kh-contour" aria-hidden="true" />;
}
