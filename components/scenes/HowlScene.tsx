'use client';

import { gsap } from 'gsap';
import { useStageScene, SceneShell } from '../stage/useScene';
import { useStage } from '../stage/StageContext';
import { HowlMark } from '../HowlMark';
import { TypedLine } from '../print/TypedLine';
import { Annotation } from '../print/Ephemera';
import { CONTENT } from '@/lib/content';
import { DURATION } from '@/lib/springs';
import { wipe, stamp, typeLine, drawStroke } from '@/lib/print';

/** 01 · HOWL — ARRIVE · MOONRISE. The opening print. */
export function HowlScene() {
  const { howl } = useStage();
  const { rootRef, palette } = useStageScene('howl', (root) => {
    const q = gsap.utils.selector(root);
    return {
      printIn(fast) {
        const tl = gsap.timeline();
        if (fast) tl.timeScale(1.55);
        tl.add(wipe(q('.field')[0], q('.squeegee')[0], fast), 0);
        tl.add(stamp(q('.hero-mark')[0]), 0.26);
        tl.add(typeLine(q('.hero-voice')[0]), 0.66);
        tl.add(drawStroke(q('.hero-underline')[0] as unknown as SVGElement, fast), 1.5);
        tl.fromTo(
          q('.hero-hours'),
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
          1.15
        );
        return tl;
      },
    };
  });

  return (
    <SceneShell
      id="howl"
      ariaLabel="Howl at the Moon — the opening poster"
      rootRef={rootRef}
      palette={palette}
    >
      <h1 className="sr-only">
        Howl at the Moon — independent neighbourhood pub, 178 Hoxton Street, London N1 5LH
      </h1>
      <div className="hero-mark dw" data-print="" data-kind="word">
        <span className="dw-main" aria-hidden="true">
          <HowlMark />
        </span>
        <button
          type="button"
          className="hero-sham-hit"
          aria-label="Howl at the moon — re-print this poster in the next colours"
          onClick={howl}
        />
      </div>
      <div className="hero-copy">
        <TypedLine text={CONTENT.voice} className="hero-voice" />
        <Annotation kind="underline" className="hero-underline" strokeWidth={5} />
      </div>
      <p className="hero-hours" data-print="">
        {CONTENT.hoursLine}
      </p>
    </SceneShell>
  );
}
