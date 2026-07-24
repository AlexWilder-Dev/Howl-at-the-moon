'use client';

import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useStage } from './stage/StageContext';
import { HowlMark } from './HowlMark';
import { DURATION } from '@/lib/springs';

/**
 * The press warms up: mark, ink bar, counter. Purely theatrical — when the
 * fake run hits 100% the sheet is pulled off the bed and the show begins.
 * Never rendered under reduced motion (the stage never activates there).
 */
export function Loader() {
  const { stageOn, beginShow } = useStage();
  const [gone, setGone] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const pctRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!stageOn) return;
    const root = rootRef.current;
    const bar = barRef.current;
    const pct = pctRef.current;
    if (!root || !bar || !pct) return;
    const state = { p: 0 };
    const tl = gsap.timeline({
      onComplete: () => {
        beginShow();
        gsap.to(root, {
          yPercent: -112,
          rotation: -3,
          duration: DURATION.soft,
          ease: 'spring.soft',
          delay: 0.08,
          onComplete: () => setGone(true),
        });
      },
    });
    tl.fromTo(
      root.querySelectorAll('.loader-mark, .loader-bar, .loader-line'),
      { y: 16, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy', stagger: 0.07 },
      0
    );
    tl.to(
      state,
      {
        p: 100,
        duration: 1.3,
        ease: 'power2.inOut',
        onUpdate: () => {
          bar.style.transform = `scaleX(${state.p / 100})`;
          pct.textContent = String(Math.round(state.p));
        },
      },
      0.25
    );
    return () => {
      tl.kill();
    };
  }, [stageOn, beginShow]);

  if (!stageOn || gone) return null;

  return (
    <div className="loader" ref={rootRef} role="status" aria-label="Loading">
      <HowlMark className="loader-mark" />
      <div className="loader-bar" aria-hidden="true">
        <span ref={barRef} />
      </div>
      <p className="loader-line" aria-hidden="true">
        inking the screens · <span ref={pctRef}>0</span>%
      </p>
    </div>
  );
}
