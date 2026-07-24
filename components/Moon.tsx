'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useStage, type MoonHandle } from './stage/StageContext';
import { drift, DURATION, SPRINGS } from '@/lib/springs';
import type { MoonCfg } from '@/lib/scenes';

/**
 * The moon that threads the print run: waxes scene by scene, breathes on an
 * ambient subharmonic, slides into the counter of BOOK's O, and docks full at
 * the end. Painted with the live --fg, so it re-inks with every palette.
 */
export function Moon() {
  const { bindMoon, staticMode } = useStage();
  const wrapRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<SVGCircleElement>(null);
  const awooRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const inner = innerRef.current;
    const shadow = shadowRef.current;
    if (!wrap || !inner || !shadow) return;

    const breath = gsap.to(inner, {
      scale: 1.045,
      duration: drift(6),
      ease: 'sine.inOut',
      yoyo: true,
      repeat: -1,
    });

    const baseSize = () => Math.min(Math.min(window.innerWidth, window.innerHeight) * 0.2, 200);

    const handle: MoonHandle = {
      to(cfg: MoonCfg, immediate = false) {
        const size = baseSize();
        const x = cfg.x * window.innerWidth - size / 2;
        const y = cfg.y * window.innerHeight - size / 2;
        const cx = 50 - 97 * cfg.phase;
        if (immediate) {
          gsap.set(wrap, { x, y, scale: cfg.s, width: size, height: size });
          gsap.set(shadow, { attr: { cx } });
        } else {
          gsap.set(wrap, { width: size, height: size });
          gsap.to(wrap, {
            x, y, scale: cfg.s,
            duration: DURATION.soft, ease: 'spring.soft', overwrite: 'auto',
          });
          gsap.to(shadow, {
            attr: { cx },
            duration: DURATION.soft, ease: 'spring.soft', overwrite: 'auto',
          });
        }
      },
      pulse() {
        gsap.fromTo(
          inner,
          { scale: 1 },
          { scale: 1.16, duration: DURATION.snappy / 2, ease: 'power2.out', yoyo: true, repeat: 1 }
        );
        const layer = awooRef.current;
        if (!layer) return;
        for (let i = 0; i < 3; i++) {
          const s = document.createElement('span');
          s.className = 'awoo';
          s.textContent = 'awoooo';
          s.style.rotate = `${gsap.utils.random(-14, 14)}deg`;
          layer.appendChild(s);
          gsap.fromTo(
            s,
            { autoAlpha: 0, scale: 0.5, x: 0, y: 0 },
            {
              autoAlpha: 1,
              scale: 1.25 + i * 0.35,
              x: gsap.utils.random(-60, 60),
              y: -46 - i * 34,
              duration: 0.5,
              delay: i * 0.11,
              ease: 'power2.out',
              onComplete: () => {
                gsap.to(s, { autoAlpha: 0, duration: 0.3, onComplete: () => s.remove() });
              },
            }
          );
        }
      },
    };

    bindMoon(handle);
    return () => {
      bindMoon(null);
      breath.kill();
    };
  }, [bindMoon, staticMode]);

  if (staticMode) return null;

  return (
    <div className="moon" aria-hidden="true" ref={wrapRef}>
      <div className="moon-inner" ref={innerRef}>
        <svg viewBox="0 0 100 100" focusable="false">
          <defs>
            <mask id="moon-phase-mask">
              <rect x="-30" y="-30" width="160" height="160" fill="#fff" />
              <circle ref={shadowRef} cx="50" cy="50" r="50.5" fill="#000" />
            </mask>
          </defs>
          <circle cx="50" cy="50" r="48" fill="var(--fg)" mask="url(#moon-phase-mask)" />
          {/* craters: a full moon must never read as a plain ball */}
          <g mask="url(#moon-phase-mask)" fill="var(--bg)" opacity="0.16">
            <circle cx="35" cy="37" r="7.5" />
            <circle cx="61" cy="59" r="10" />
            <circle cx="53" cy="25" r="4.5" />
            <circle cx="70" cy="38" r="5" />
            <circle cx="37" cy="66" r="5.5" />
            <circle cx="55" cy="79" r="3.5" />
          </g>
        </svg>
        <div className="awoos" ref={awooRef} />
      </div>
    </div>
  );
}
