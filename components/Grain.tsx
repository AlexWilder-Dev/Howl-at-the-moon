'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { prefersReducedMotion } from '@/lib/springs';
import { asset } from '@/lib/asset';

/**
 * One pre-rasterised noise tile over the whole stage. The shimmer is a
 * stepped transform jitter on an oversized layer — compositor-only, and the
 * closest a screen gets to riso grain.
 */
export function Grain() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return;
    const t = gsap.to(ref.current, {
      x: 'random(-14, 14, 7)',
      y: 'random(-14, 14, 7)',
      duration: 0.42,
      ease: 'steps(1)',
      repeat: -1,
      repeatRefresh: true,
    });
    return () => {
      t.kill();
    };
  }, []);

  // The tile URL lives here rather than in globals.css: CSS url() is left
  // alone by the build, so it would miss the Pages base path.
  return (
    <div
      className="grain"
      aria-hidden="true"
      ref={ref}
      style={{ backgroundImage: `url('${asset('/grain.png')}')` }}
    />
  );
}
