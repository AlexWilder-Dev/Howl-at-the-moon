'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { useStageScene, SceneShell } from '../stage/useScene';
import { useStage } from '../stage/StageContext';
import { DisplayWord } from '../print/DisplayWord';
import { Wheatpaste } from '../print/Wheatpaste';
import { BookCard } from './BookCard';
import { CONTENT } from '@/lib/content';
import { drift } from '@/lib/springs';
import { wipe, stamp, pasteUp } from '@/lib/print';

/** 05 · BOOK — ARRIVE · GOLDEN HOUR. The moon slides into BOOK's first O. */
export function BookScene() {
  const { moonScrub, showBegun } = useStage();
  const { rootRef, palette, active, staticMode, stageOn } = useStageScene('book', (root) => {
    const q = gsap.utils.selector(root);
    return {
      printIn(fast) {
        const tl = gsap.timeline();
        if (fast) tl.timeScale(1.55);
        tl.add(wipe(q('.field')[0], q('.squeegee')[0], fast), 0);
        tl.add(stamp(q('.w-book')[0]), 0.2);
        tl.add(pasteUp(q('.book-card')[0]), 0.5);
        tl.add(pasteUp(q('.book-pint')[0]), 0.72);
        return tl;
      },
      ambient: () => [
        gsap.to(q('.book-pint'), {
          y: -6, rotation: -1, duration: drift(5), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
      ],
    };
  });

  // The eclipse: steer the moon into the counter of BOOK's first O while the
  // poster holds the stage; release it on the way out.
  useEffect(() => {
    if (!active || staticMode || !stageOn || !showBegun) return;
    const root = rootRef.current;
    if (!root) return;
    const measure = () => {
      const oChar = root.querySelector<HTMLElement>('.w-book .dw-main .dw-ch:nth-child(2)');
      if (!oChar) return;
      const r = oChar.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const base = Math.min(Math.min(vw, vh) * 0.2, 200);
      const counter = (r.height * 0.36) / base;
      moonScrub(
        {
          x: (r.left + r.width / 2) / vw,
          y: (r.top + r.height * 0.53) / vh,
          s: counter,
          phase: 0.92,
        },
        false
      );
    };
    const t = window.setTimeout(measure, 750); // after the stamp settles
    window.addEventListener('resize', measure);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', measure);
    };
  }, [active, staticMode, stageOn, showBegun, moonScrub, rootRef]);

  return (
    <SceneShell
      id="book"
      ariaLabel="Book a table — books via Tebi"
      rootRef={rootRef}
      palette={palette}
    >
      <DisplayWord text="BOOK" as="h2" className="w-book" />
      <div className="book-card" data-print="" data-kind="paste">
        <BookCard />
      </div>
      <Wheatpaste
        src="/img/pint.webp"
        alt={`A pint in a ${CONTENT.name} glass`}
        width={700}
        height={700}
        rot={-4}
        seed={47}
        duotone="book"
        className="book-pint"
      />
    </SceneShell>
  );
}
