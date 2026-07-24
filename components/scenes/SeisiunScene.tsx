'use client';

import { gsap } from 'gsap';
import { useStageScene, SceneShell } from '../stage/useScene';
import { useStage } from '../stage/StageContext';
import { DisplayWord } from '../print/DisplayWord';
import { Wheatpaste } from '../print/Wheatpaste';
import { TypedLine } from '../print/TypedLine';
import { TicketStub, Annotation } from '../print/Ephemera';
import { CONTENT } from '@/lib/content';
import { DURATION, drift } from '@/lib/springs';
import { wipe, stamp, pasteUp, typeLine, chipStamp, drawStroke } from '@/lib/print';
import { sceneIndexById } from '@/lib/scenes';

/**
 * 03 · TRAD SESSIONS (seisiún) — ARRIVE · THE SESSION. The whole poster
 * prints itself on arrival: title, stubs, photo, then the invitation.
 */
export function SeisiunScene() {
  const { goTo } = useStage();
  const { rootRef, palette } = useStageScene('seisiun', (root) => {
    const q = gsap.utils.selector(root);
    return {
      printIn(fast) {
        const tl = gsap.timeline();
        if (fast) tl.timeScale(1.55);
        tl.add(wipe(q('.field')[0], q('.squeegee')[0], fast), 0);
        tl.add(stamp(q('.w-trad')[0]), 0.2);
        tl.add(stamp(q('.w-sessions')[0]), 0.34);
        tl.fromTo(
          q('.sesh-sub'),
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
          0.52
        );
        tl.add(chipStamp(q('.stub-sat')[0]), 0.68);
        tl.add(chipStamp(q('.stub-sun')[0]), 0.86);
        tl.add(pasteUp(q('.sesh-photo')[0]), 1.05);
        tl.add(typeLine(q('.sesh-intro')[0]), 1.2);
        tl.fromTo(
          q('.sesh-body'),
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
          1.85
        );
        tl.fromTo(
          q('.sesh-book'),
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
          2.1
        );
        tl.add(drawStroke(q('.sesh-circle')[0] as unknown as SVGElement, true), 2.3);
        return tl;
      },
      ambient: () => [
        gsap.to(q('.stub-sat'), {
          rotation: -1.8, y: -4, duration: drift(5), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
        gsap.to(q('.stub-sun'), {
          rotation: 1.6, y: 3, duration: drift(7), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
        gsap.to(q('.sesh-photo'), {
          y: -6, duration: drift(4), ease: 'sine.inOut', yoyo: true, repeat: -1,
        }),
      ],
    };
  });

  return (
    <SceneShell
      id="seisiun"
      ariaLabel="Trad sessions — live seisiún, Saturday 2 to 4pm and Sunday 6 to 8pm"
      rootRef={rootRef}
      palette={palette}
    >
      <div className="sesh-title">
        <DisplayWord text="TRAD" as="h2" className="w-trad" />
        <DisplayWord text="SESSIONS" as="p" className="w-sessions" />
        <p className="sesh-sub" data-print="">
          · {CONTENT.session.sub} ·
        </p>
      </div>
      <div className="sesh-stubs">
        <TicketStub
          big={CONTENT.session.satStub}
          small="LIVE SEISIÚN · ADMIT EVERYONE"
          rot={-5}
          className="stub-sat"
        />
        <TicketStub
          big={CONTENT.session.sunStub}
          small="LIVE SEISIÚN · ADMIT EVERYONE"
          rot={3.5}
          className="stub-sun"
        />
      </div>
      <Wheatpaste
        src="/img/session.webp"
        alt="The session table — fiddles, bows and pints between tunes"
        width={824}
        height={1024}
        rot={-2}
        seed={23}
        duotone="seisiun"
        className="sesh-photo"
      />
      <div className="sesh-copy">
        <TypedLine text={CONTENT.session.intro} className="sesh-intro" />
        <p className="sesh-body" data-print="">
          {CONTENT.session.body}
        </p>
        <p className="sesh-book" data-print="">
          <span className="sesh-ring">
            <button
              type="button"
              className="link-strong sesh-booklink"
              onClick={() => goTo(sceneIndexById('book'))}
            >
              {CONTENT.session.bookHere}
            </button>
            <Annotation kind="circle" className="sesh-circle" strokeWidth={5} />
          </span>{' '}
          {CONTENT.session.bookTail}
        </p>
      </div>
    </SceneShell>
  );
}
