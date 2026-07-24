'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useStageScene, SceneShell } from '../stage/useScene';
import { useStage } from '../stage/StageContext';
import { DisplayWord } from '../print/DisplayWord';
import { StreetMap } from './StreetMap';
import { CONTENT } from '@/lib/content';
import { asset } from '@/lib/asset';
import { SCENES } from '@/lib/scenes';
import { DURATION } from '@/lib/springs';
import { wipe, stamp } from '@/lib/print';

gsap.registerPlugin(ScrollTrigger);

/** All shots are theirs — pulled from hoxtonpub.com's media library (their
 *  Instagram reposts and press photos). */
const GALLERY = [
  { src: '/img/ext.webp', alt: 'The pub at night — crowd out front under the Howl at the Moon sign', rot: -2.5 },
  { src: '/img/dogcap.webp', alt: 'A chocolate lab in a cap, nose-deep near a Howl glass', rot: 2 },
  { src: '/img/roast.webp', alt: 'Sunday roast with a towering Yorkshire pudding', rot: -1.5 },
  { src: '/img/party.webp', alt: 'A late one on the dance floor', rot: 3 },
  { src: '/img/burgers.webp', alt: 'Two stacked burgers held up to the tiles', rot: 2.5 },
  { src: '/img/platters.webp', alt: 'Sharing platters across the table', rot: -3 },
  { src: '/img/sport.webp', alt: 'The crowd mid-roar in front of the big screen', rot: 1.5 },
  { src: '/img/pint.webp', alt: 'A pint in a Howl-branded glass', rot: -2 },
];

/**
 * 06 · FIND US — FLOW · LAST ORDERS. The only conventional scroll on the site:
 * a Lenis-smoothed inner flow with scrubbed reveals, at the end of which the
 * moon docks — full — and the print run is complete.
 */
export function FindUsScene() {
  const { moonScrub } = useStage();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const { rootRef, palette, active, staticMode, stageOn } = useStageScene('find-us', (root) => {
    const q = gsap.utils.selector(root);
    return {
      printIn(fast) {
        lenisRef.current?.scrollTo(0, { immediate: true });
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
        const tl = gsap.timeline();
        if (fast) tl.timeScale(1.55);
        tl.add(wipe(q('.field')[0], q('.squeegee')[0], fast), 0);
        tl.add(stamp(q('.w-fu178')[0]), 0.2);
        tl.add(stamp(q('.w-fuhox')[0]), 0.32);
        tl.add(stamp(q('.w-fust')[0]), 0.44);
        tl.fromTo(
          q('.fu-hint'),
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.3 },
          0.95
        );
        return tl;
      },
      canScroll(dir) {
        const el = scrollRef.current;
        if (!el) return false;
        return dir > 0
          ? el.scrollTop < el.scrollHeight - el.clientHeight - 1
          : el.scrollTop > 1;
      },
      scrollBy(dir) {
        const el = scrollRef.current;
        if (!el) return;
        const target = el.scrollTop + dir * el.clientHeight * 0.8;
        if (lenisRef.current) lenisRef.current.scrollTo(target);
        else el.scrollTo({ top: target, behavior: 'smooth' });
      },
    };
  });

  // Lenis + scrubbed reveals + the moon dock, alive only while on stage.
  useEffect(() => {
    if (!stageOn || staticMode) return;
    const wrapper = scrollRef.current;
    const content = contentRef.current;
    if (!wrapper || !content) return;

    const lenis = new Lenis({ wrapper, content, duration: 0.9 });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const triggers: ScrollTrigger[] = [];
    const items = gsap.utils.toArray<HTMLElement>('.fu-item', content);
    items.forEach((item) => {
      const tween = gsap.fromTo(
        item,
        { y: 44, autoAlpha: 0 },
        {
          y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy',
          scrollTrigger: {
            trigger: item, scroller: wrapper, start: 'top 88%',
            toggleActions: 'play none none reverse',
          },
        }
      );
      if (tween.scrollTrigger) triggers.push(tween.scrollTrigger);
    });

    const dockSlot = content.querySelector<HTMLElement>('.fu-dock-slot');
    if (dockSlot) {
      triggers.push(
        ScrollTrigger.create({
          scroller: wrapper,
          trigger: content.querySelector('.fu-body'),
          start: 'top 65%',
          endTrigger: dockSlot,
          end: 'center 62%',
          scrub: true,
          onUpdate(self) {
            const r = dockSlot.getBoundingClientRect();
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const base = Math.min(Math.min(vw, vh) * 0.2, 200);
            const mobile = window.matchMedia('(max-width: 767px)').matches;
            const e = mobile ? SCENES[5].moonMobile : SCENES[5].moon;
            const t = {
              x: (r.left + r.width / 2) / vw,
              y: (r.top + r.height / 2) / vh,
              s: r.width / base,
            };
            const p = self.progress;
            moonScrub(
              {
                x: e.x + (t.x - e.x) * p,
                y: e.y + (t.y - e.y) * p,
                s: e.s + (t.s - e.s) * p,
                phase: 1,
              },
              true
            );
          },
        })
      );
    }

    return () => {
      triggers.forEach((t) => t.kill());
      lenis.destroy();
      lenisRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageOn, staticMode]);

  // Drive Lenis only while this scene holds the stage.
  useEffect(() => {
    if (!stageOn || staticMode) return;
    const raf = (time: number) => lenisRef.current?.raf(time * 1000);
    if (active) {
      gsap.ticker.add(raf);
      ScrollTrigger.refresh();
    }
    return () => {
      gsap.ticker.remove(raf);
    };
  }, [active, stageOn, staticMode]);

  return (
    <SceneShell
      id="find-us"
      ariaLabel="Find us — 178 Hoxton Street, London N1 5LH"
      rootRef={rootRef}
      palette={palette}
    >
      <div className="fu-scroll" ref={scrollRef} tabIndex={-1}>
        <div className="fu-content" ref={contentRef}>
          <header className="fu-head">
            <DisplayWord text="178" as="h2" className="w-fu w-fu178" />
            <DisplayWord text="HOXTON" as="p" className="w-fu w-fuhox" />
            <DisplayWord text="STREET" as="p" className="w-fu w-fust" />
            <p className="fu-hint" data-print="">
              the small print ↓
            </p>
          </header>
          <div className="fu-body">
            <StreetMap />
            <p className="fu-item fu-big">LONDON {CONTENT.address.postcode}</p>
            <ul className="fu-item fu-links">
              <li>
                <a href={CONTENT.mapsUrl} target="_blank" rel="noopener noreferrer">Map ↗</a>
              </li>
              <li>
                <a href={CONTENT.phoneHref}>{CONTENT.phoneDisplay}</a>
              </li>
            </ul>
            <ul className="fu-item fu-links">
              <li>
                <a href={CONTENT.instagramUrl} target="_blank" rel="noopener noreferrer">Instagram ↗</a>
              </li>
              <li>
                <a href={CONTENT.tiktokUrl} target="_blank" rel="noopener noreferrer">TikTok ↗</a>
              </li>
              <li>
                <a href={CONTENT.taco.igUrl} target="_blank" rel="noopener noreferrer">
                  Kitchen: {CONTENT.taco.handle} ↗
                </a>
              </li>
            </ul>
            <dl className="fu-item fu-hours">
              {CONTENT.hours.map((h) => (
                <div key={h.days}>
                  <dt>{h.days}</dt>
                  <dd>{h.time}</dd>
                </div>
              ))}
            </dl>
            <p className="fu-item fu-gal-lead">
              {CONTENT.galleryLead}{' '}
              <a href={CONTENT.instagramUrl} target="_blank" rel="noopener noreferrer">
                {CONTENT.instagramHandle} ↗
              </a>
            </p>
            <ul className="fu-gallery">
              {GALLERY.map((g) => (
                <li key={g.src} className="fu-item pol" style={{ '--rot': `${g.rot}deg` } as CSSProperties}>
                  <img src={asset(g.src)} alt={g.alt} width={480} height={480} loading="lazy" decoding="async" />
                </li>
              ))}
            </ul>
            <div className="fu-dock">
              <div className="fu-dock-slot" aria-hidden="true">
                <svg className="fu-static-moon" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
                  <circle cx="50" cy="50" r="48" fill="currentColor" />
                  <g fill="var(--bg)" opacity="0.16">
                    <circle cx="35" cy="37" r="7.5" />
                    <circle cx="61" cy="59" r="10" />
                    <circle cx="53" cy="25" r="4.5" />
                    <circle cx="70" cy="38" r="5" />
                    <circle cx="37" cy="66" r="5.5" />
                  </g>
                </svg>
              </div>
              <p className="fu-runend">{CONTENT.runEnds}</p>
              <p className="fu-footer">{CONTENT.footer}</p>
              <p className="fu-credit">
                Designed by{' '}
                <a href={CONTENT.credit.url} target="_blank" rel="noopener noreferrer">
                  {CONTENT.credit.name} ↗
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </SceneShell>
  );
}
