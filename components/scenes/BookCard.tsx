'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Flip } from 'gsap/Flip';
import { CONTENT } from '@/lib/content';
import { DURATION, prefersReducedMotion } from '@/lib/springs';
import { useMagnetic } from '../print/useMagnetic';

gsap.registerPlugin(Flip);

type DateChip = { label: string; sub: string; day: number };

/** Last seating is two hours before close: 1am Fri/Sat, 11pm otherwise. */
const slotsFor = (day: number) => {
  const lastSeat = day === 5 || day === 6 ? 23 : 21;
  const out: string[] = [];
  for (let h = 12; h <= lastSeat; h++) out.push(`${h}:00`);
  return out;
};

const STEP_TITLES = ['How many?', 'When?', 'What time?', 'Sorted.'];

/**
 * The booking poster's ticket: a compact Tebi-style flow (mock), FLIPped
 * between steps, that hands off to the real Tebi page at the end.
 */
export function BookCard() {
  const [step, setStep] = useState(0);
  const [guests, setGuests] = useState<number | null>(null);
  const [dateIdx, setDateIdx] = useState<number | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [dates, setDates] = useState<DateChip[]>([]);
  const cardRef = useRef<HTMLDivElement>(null);
  const flipState = useRef<ReturnType<typeof Flip.getState> | null>(null);
  const ctaRef = useMagnetic<HTMLAnchorElement>(0.22);

  useEffect(() => {
    const out: DateChip[] = [];
    const now = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(now);
      d.setDate(now.getDate() + i);
      out.push({
        label:
          i === 0
            ? 'TODAY'
            : i === 1
              ? 'TMRW'
              : d.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase(),
        sub: d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase(),
        day: d.getDay(),
      });
    }
    setDates(out);
  }, []);

  const go = (next: number) => {
    if (!prefersReducedMotion() && cardRef.current) {
      flipState.current = Flip.getState(cardRef.current);
    }
    setStep(next);
  };

  useLayoutEffect(() => {
    if (!flipState.current || !cardRef.current) return;
    Flip.from(flipState.current, {
      duration: DURATION.snappy,
      ease: 'spring.snappy',
      scale: true,
    });
    gsap.fromTo(
      cardRef.current.querySelectorAll('[data-bc]'),
      { y: 14, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy', stagger: 0.035 }
    );
    flipState.current = null;
  }, [step]);

  const picked = dateIdx != null ? dates[dateIdx] : null;

  return (
    <div className="bc" ref={cardRef}>
      <header className="bc-head">
        <span className="bc-dots" aria-hidden="true">
          {STEP_TITLES.map((_, i) => (
            <span key={i} className={`bc-dot ${i <= step ? 'on' : ''}`} />
          ))}
        </span>
        <h3 className="bc-title" data-bc="">
          {STEP_TITLES[step]}
        </h3>
        {step > 0 && step < 3 ? (
          <button type="button" className="bc-back" onClick={() => go(step - 1)}>
            ← back
          </button>
        ) : null}
      </header>

      {step === 0 && (
        <div className="bc-step" role="group" aria-label="Number of guests">
          <div className="bc-grid bc-grid-guests">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                data-bc=""
                className={`bc-chip ${guests === n ? 'sel' : ''}`}
                onClick={() => {
                  setGuests(n);
                  go(1);
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="bc-note" data-bc="">
            7 or more? <a href={CONTENT.phoneHref}>Ring us — {CONTENT.phoneShort}</a>
          </p>
        </div>
      )}

      {step === 1 && (
        <div className="bc-step" role="group" aria-label="Date">
          <div className="bc-grid bc-grid-dates">
            {dates.map((d, i) => (
              <button
                key={i}
                type="button"
                data-bc=""
                className={`bc-chip bc-chip-date ${dateIdx === i ? 'sel' : ''}`}
                onClick={() => {
                  setDateIdx(i);
                  go(2);
                }}
              >
                <span>{d.label}</span>
                <small>{d.sub}</small>
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && picked && (
        <div className="bc-step" role="group" aria-label="Time">
          <div className="bc-grid bc-grid-times">
            {slotsFor(picked.day).map((t) => (
              <button
                key={t}
                type="button"
                data-bc=""
                className={`bc-chip ${time === t ? 'sel' : ''}`}
                onClick={() => {
                  setTime(t);
                  go(3);
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 3 && picked && (
        <div className="bc-step bc-ticket">
          <p className="bc-ticket-big" data-bc="">
            TABLE FOR {guests}
          </p>
          <p className="bc-ticket-sub" data-bc="">
            {picked.label} {picked.sub} · {time}
          </p>
          <a
            ref={ctaRef}
            className="bc-cta"
            data-bc=""
            href={CONTENT.tebiUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {CONTENT.book.cta}
          </a>
          <p className="bc-via" data-bc="">
            {CONTENT.book.viaLine} {CONTENT.book.orRing}{' '}
            <a href={CONTENT.phoneHref}>{CONTENT.phoneShort}</a>.
          </p>
          <button type="button" className="bc-back bc-again" data-bc="" onClick={() => go(0)}>
            ← start again
          </button>
        </div>
      )}
    </div>
  );
}
