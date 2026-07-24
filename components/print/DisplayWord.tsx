'use client';

import { useEffect, useRef, type ElementType } from 'react';
import { SPRINGS, SpringValue, addTick, prefersReducedMotion } from '@/lib/springs';

/**
 * A display word as a print layer: the visible pass plus an aria-hidden
 * misregistration duplicate (same ink, second strike, 3px off — set in CSS).
 * Letters near a fine pointer lean and swell a touch via the shared ticker.
 */
export function DisplayWord({
  text,
  as: Tag = 'h2',
  className,
  id,
  lean = true,
}: {
  text: string;
  as?: ElementType;
  className?: string;
  id?: string;
  lean?: boolean;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!lean || !el) return;
    if (prefersReducedMotion()) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const sceneEl = el.closest('.scene') ?? document.body;
    const chars = Array.from(el.querySelectorAll<HTMLElement>('.dw-main .dw-ch'));
    if (chars.length === 0) return;
    const springs = chars.map(() => ({
      r: new SpringValue(SPRINGS.snappy),
      s: new SpringValue(SPRINGS.snappy),
    }));
    let rects: { x: number; y: number }[] | null = null;
    const measure = () => {
      rects = chars.map((c) => {
        const r = c.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      });
    };
    const tick = (dt: number) => {
      let busy = false;
      springs.forEach((sp, i) => {
        const r = sp.r.step(dt);
        const s = sp.s.step(dt);
        if (!sp.r.idle || !sp.s.idle) busy = true;
        chars[i].style.transform = `rotate(${r.toFixed(2)}deg) scale(${(1 + s).toFixed(3)})`;
      });
      return busy;
    };
    const onMove = (e: PointerEvent) => {
      if (!rects) measure();
      const reach = Math.max(140, window.innerWidth * 0.11);
      springs.forEach((sp, i) => {
        const c = rects![i];
        const dx = e.clientX - c.x;
        const dy = e.clientY - c.y;
        const d = Math.hypot(dx, dy);
        const inf = Math.max(0, 1 - d / reach);
        sp.r.to(inf * (dx < 0 ? 1 : -1) * 5);
        sp.s.to(inf * 0.055);
      });
      addTick(tick);
    };
    const onLeave = () => {
      springs.forEach((sp) => {
        sp.r.to(0);
        sp.s.to(0);
      });
      addTick(tick);
    };
    const invalidate = () => {
      rects = null;
    };
    sceneEl.addEventListener('pointermove', onMove as EventListener);
    sceneEl.addEventListener('pointerenter', invalidate);
    sceneEl.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', invalidate);
    return () => {
      sceneEl.removeEventListener('pointermove', onMove as EventListener);
      sceneEl.removeEventListener('pointerenter', invalidate);
      sceneEl.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('resize', invalidate);
    };
  }, [lean, text]);

  // ref passed via spread so any `as` tag typechecks
  const refProp = { ref } as Record<string, unknown>;
  return (
    <Tag
      id={id}
      {...refProp}
      className={`dw ${className ?? ''}`}
      aria-label={text}
      data-print=""
      data-kind="word"
    >
      <span className="dw-main" aria-hidden="true">
        {[...text].map((c, i) =>
          c === ' ' ? ' ' : (
            <span key={i} className="dw-ch">
              {c}
            </span>
          )
        )}
      </span>
    </Tag>
  );
}
