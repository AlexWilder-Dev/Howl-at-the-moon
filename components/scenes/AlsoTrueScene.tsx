'use client';

import { gsap } from 'gsap';
import { useStageScene, SceneShell } from '../stage/useScene';
import { DisplayWord } from '../print/DisplayWord';
import { Wheatpaste } from '../print/Wheatpaste';
import { TypedLine } from '../print/TypedLine';
import { CONTENT } from '@/lib/content';
import { DURATION, drift } from '@/lib/springs';
import { wipe, stamp, pasteUp, typeLine } from '@/lib/print';

/**
 * 04 · ALSO TRUE — HOLD · THE POUR. Five sub-beats: four true things stamp in
 * one per tick, then the best image they own slaps on big.
 */
export function AlsoTrueScene() {
  const { rootRef, palette } = useStageScene('also-true', (root) => {
    const q = gsap.utils.selector(root);
    return {
      printIn(fast) {
        // land on the poster and the four true things stamp in one at a time,
        // the dog landing last
        const tl = gsap.timeline();
        if (fast) tl.timeScale(1.55);
        tl.add(wipe(q('.field')[0], q('.squeegee')[0], fast), 0);
        tl.add(typeLine(q('.at-eyebrow')[0]), 0.28);
        for (let i = 0; i < 4; i++) {
          const at = 0.6 + i * 0.32;
          tl.add(stamp(q(`.at-row-${i} .at-word`)[0]), at);
          tl.fromTo(
            q(`.at-row-${i} .at-tail`),
            { x: -10, autoAlpha: 0 },
            { x: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
            at + 0.14
          );
        }
        tl.add(pasteUp(q('.at-sport')[0]), 0.8);
        tl.add(pasteUp(q('.at-dog')[0]), 1.95);
        return tl;
      },
      ambient: () => [
        gsap.to(q('.at-dog'), {
          y: -8, rotation: 0.8, duration: drift(4), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
        gsap.to(q('.at-sport'), {
          y: 5, duration: drift(6), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
      ],
    };
  });

  return (
    <SceneShell
      id="also-true"
      ariaLabel="Also true — rugby on the big screen, quiz night, rotating craft beer, dogs welcome"
      rootRef={rootRef}
      palette={palette}
    >
      <TypedLine text="ALSO TRUE:" className="at-eyebrow" />
      <ul className="at-list">
        {CONTENT.alsoTrue.map((row, i) => (
          <li key={row.word} className={`at-row at-row-${i}`}>
            <DisplayWord text={row.word} as="span" className="at-word" />
            <span className="at-tail" data-print="">
              — {row.tail}
            </span>
          </li>
        ))}
      </ul>
      <Wheatpaste
        src="/img/sport.webp"
        alt="The crowd mid-roar in front of the big screen"
        width={806}
        height={806}
        rot={3}
        seed={31}
        duotone="also-true"
        className="at-sport"
      />
      <Wheatpaste
        src="/img/dog.webp"
        alt="A very good pub dog sitting behind a pint of Guinness"
        width={891}
        height={1024}
        rot={-3}
        seed={41}
        className="at-dog"
      />
    </SceneShell>
  );
}
