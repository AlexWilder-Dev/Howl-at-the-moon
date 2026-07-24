'use client';

import { gsap } from 'gsap';
import { useStageScene, SceneShell } from '../stage/useScene';
import { DisplayWord } from '../print/DisplayWord';
import { Wheatpaste } from '../print/Wheatpaste';
import { TypedLine } from '../print/TypedLine';
import { Chip, Annotation } from '../print/Ephemera';
import { CONTENT } from '@/lib/content';
import { DURATION, drift } from '@/lib/springs';
import { wipe, stamp, pasteUp, typeLine, chipStamp, drawStroke } from '@/lib/print';

/** 02 · TACOS — ARRIVE · SPICE BAG. Thrift Taco, seven days. */
export function TacosScene() {
  const { rootRef, palette } = useStageScene('tacos', (root) => {
    const q = gsap.utils.selector(root);
    return {
      printIn(fast) {
        const tl = gsap.timeline();
        if (fast) tl.timeScale(1.55);
        tl.add(wipe(q('.field')[0], q('.squeegee')[0], fast), 0);
        tl.add(stamp(q('.w-tacos')[0]), 0.2);
        tl.add(pasteUp(q('.tacos-photo')[0]), 0.45);
        tl.add(typeLine(q('.tacos-resident')[0]), 0.6);
        tl.add(typeLine(q('.tacos-quote')[0], { cps: 60 }), 1.0);
        tl.add(chipStamp(q('.tacos-chip')[0]), 0.85);
        tl.fromTo(
          q('.tacos-menu'),
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
          1.3
        );
        tl.add(drawStroke(q('.tacos-arrow')[0] as unknown as SVGElement, fast), 1.42);
        return tl;
      },
      ambient: () => [
        gsap.to(q('.tacos-photo'), {
          y: -7, rotation: 0.9, duration: drift(4), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
        gsap.to(q('.tacos-chip'), {
          rotation: 2.4, duration: drift(7), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
      ],
    };
  });

  return (
    <SceneShell
      id="tacos"
      ariaLabel="Food — Thrift Taco, our resident kitchen, seven days a week"
      rootRef={rootRef}
      palette={palette}
    >
      <DisplayWord text="TACOS" as="h2" className="w-tacos" />
      <Wheatpaste
        src="/img/tacos.webp"
        alt="Two friends mid-bite over Thrift Taco trays at the bar"
        width={819}
        height={1024}
        rot={2.5}
        seed={11}
        className="tacos-photo"
      />
      <div className="tacos-copy">
        <TypedLine text={CONTENT.taco.resident} className="tacos-resident" />
        <TypedLine text={`“${CONTENT.taco.quote}”`} className="tacos-quote" />
      </div>
      <Chip rot={-8} className="tacos-chip">SEVEN DAYS A WEEK</Chip>
      <p className="tacos-menu" data-print="">
        {CONTENT.taco.menuLead}{' '}
        <a
          className="link-strong"
          href={CONTENT.taco.igUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {CONTENT.taco.handle} ↗
        </a>
      </p>
      <Annotation kind="arrow" className="tacos-arrow" />
    </SceneShell>
  );
}
