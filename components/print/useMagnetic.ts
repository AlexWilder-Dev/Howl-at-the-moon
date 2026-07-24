'use client';

import { useEffect, useRef } from 'react';
import { SPRINGS, SpringValue, addTick, prefersReducedMotion } from '@/lib/springs';

/** Fine-pointer magnetism: the element leans toward the cursor on the shared
 *  idle-aware ticker and springs home on leave. No-op on touch. */
export function useMagnetic<T extends HTMLElement>(strength = 0.3) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const sx = new SpringValue(SPRINGS.snappy);
    const sy = new SpringValue(SPRINGS.snappy);
    const tick = (dt: number) => {
      const x = sx.step(dt);
      const y = sy.step(dt);
      el.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px)`;
      return !(sx.idle && sy.idle);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      sx.to((e.clientX - (r.left + r.width / 2)) * strength);
      sy.to((e.clientY - (r.top + r.height / 2)) * strength);
      addTick(tick);
    };
    const onLeave = () => {
      sx.to(0);
      sy.to(0);
      addTick(tick);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);

  return ref;
}
