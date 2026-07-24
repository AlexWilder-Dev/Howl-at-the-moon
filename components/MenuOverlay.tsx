'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { useStage } from './stage/StageContext';
import { SCENES } from '@/lib/scenes';
import { CONTENT } from '@/lib/content';
import { DURATION, prefersReducedMotion } from '@/lib/springs';

/**
 * The full-stage menu: itself printed in, fast, in the current palette
 * (inverted pair so it always reads). Two taps from anywhere to anywhere.
 */
export function MenuOverlay() {
  const { menuOpen, setMenuOpen, goTo, activeIndex } = useStage();
  const ref = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (menuOpen) {
      prevFocus.current = document.activeElement as HTMLElement;
      el.classList.add('open');
      tlRef.current?.kill();
      if (!prefersReducedMotion()) {
        const q = gsap.utils.selector(el);
        const tl = gsap.timeline();
        tl.fromTo(
          el,
          { clipPath: 'inset(0% 0% 100% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: DURATION.snappy, ease: 'spring.snappy' }
        ).fromTo(
          q('.menu-item, .menu-foot'),
          { y: 34, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy', stagger: 0.04 },
          0.1
        );
        tlRef.current = tl;
      } else {
        gsap.set(el, { clipPath: 'none' });
      }
      el.querySelector<HTMLElement>('.menu-item')?.focus();
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setMenuOpen(false);
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }
    if (el.classList.contains('open')) {
      tlRef.current?.kill();
      gsap.to(el, {
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: prefersReducedMotion() ? 0 : DURATION.snappy * 0.6,
        ease: 'power3.in',
        onComplete: () => {
          el.classList.remove('open');
          gsap.set(el, { clearProps: 'clipPath' });
        },
      });
      prevFocus.current?.focus();
    }
  }, [menuOpen, setMenuOpen]);

  return (
    <div id="stage-menu" ref={ref} className="menu" role="dialog" aria-modal="true" aria-label="Menu">
      <nav className="menu-nav" aria-label="Posters">
        <ol className="menu-list">
          {SCENES.slice(1).map((s, i) => {
            const idx = i + 1;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  className="menu-item"
                  aria-current={activeIndex === idx ? 'true' : undefined}
                  onClick={() => {
                    setMenuOpen(false);
                    goTo(idx);
                  }}
                >
                  <span className="menu-idx" aria-hidden="true">{`0${idx + 1}`}</span>
                  <span className="menu-word">{s.menuLabel ?? s.title}</span>
                </button>
              </li>
            );
          })}
          <li>
            <a
              className="menu-item"
              href={CONTENT.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className="menu-idx" aria-hidden="true">↗</span>
              <span className="menu-word">Instagram</span>
            </a>
          </li>
        </ol>
      </nav>
      <p className="menu-foot">
        {CONTENT.address.street} · {CONTENT.address.postcode} · {CONTENT.phoneShort}
      </p>
    </div>
  );
}
