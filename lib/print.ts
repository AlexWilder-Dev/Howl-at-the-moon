/**
 * The print vocabulary. Every reveal on the site is one of these five moves:
 * squeegee WIPE, type STAMP (with misregistration kiss), photo PASTE-UP,
 * self-TYPING mono, and DRAWN annotation. All of them ride the springs and
 * animate transform/opacity/clip-path only.
 *
 * Convention: an element's FINAL state is its plain CSS state. Timelines
 * animate deltas back to zero, so `showFinal` is just "clear the deltas".
 */
import { gsap } from 'gsap';
import { DURATION } from './springs';

const CLIP_HIDDEN = 'inset(0% 0% 100% 0%)';
const CLIP_SHOWN = 'inset(0% 0% 0% 0%)';

/** Squeegee pass: the bar sweeps down the stage, laying the field behind it. */
export function wipe(field: Element, bar: Element | null, fast = false): gsap.core.Timeline {
  const tl = gsap.timeline();
  const d = fast ? DURATION.snappy * 0.7 : DURATION.snappy;
  tl.fromTo(
    field,
    { clipPath: CLIP_HIDDEN, autoAlpha: 1 },
    { clipPath: CLIP_SHOWN, duration: d, ease: 'spring.snappy' },
    0
  );
  if (bar) {
    tl.fromTo(
      bar,
      { y: '-12vh', autoAlpha: 1 },
      { y: '112vh', duration: d, ease: 'spring.snappy' },
      0
    ).set(bar, { autoAlpha: 0 });
  }
  return tl;
}

/** Reset a field so the next wipe starts from a blank bed. */
export function clearField(field: Element) {
  gsap.set(field, { clipPath: CLIP_HIDDEN });
}

/** Display type stamps down; the aria-hidden duplicate kisses in a beat late. */
export function stamp(el: Element, opts: { from?: number; pop?: number } = {}): gsap.core.Timeline {
  const tl = gsap.timeline();
  const dup = el.querySelector<HTMLElement>('.dw-dup');
  const main = el.querySelector<HTMLElement>('.dw-main') ?? el;
  tl.set(el, { autoAlpha: 1 }, 0)
    .fromTo(
      main,
      { scale: opts.pop ?? 1.09, y: '-0.1em', autoAlpha: 0, rotation: opts.from ?? 0 },
      {
        scale: 1, y: 0, rotation: 0,
        autoAlpha: 1,
        duration: DURATION.snappy,
        ease: 'spring.snappy',
      },
      0
    );
  if (dup) {
    tl.fromTo(
      dup,
      { x: 13, y: -11, autoAlpha: 0 },
      { x: 0, y: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
      0.07
    );
  }
  return tl;
}

/** Wheatpaste slap: scale down onto the wall with a skew wobble that settles. */
export function pasteUp(el: Element): gsap.core.Timeline {
  const tl = gsap.timeline();
  tl.set(el, { autoAlpha: 1 }, 0)
    .fromTo(
      el,
      { scale: 1.13, rotation: 3, autoAlpha: 0 },
      { scale: 1, rotation: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
      0
    )
    .fromTo(
      el,
      { skewX: 2.5 },
      { skewX: 0, duration: DURATION.soft, ease: 'spring.soft' },
      0.05
    );
  return tl;
}

/** Small ephemera (chips, stubs) slap on with more attitude than a word. */
export function chipStamp(el: Element): gsap.core.Timeline {
  return gsap.timeline()
    .set(el, { autoAlpha: 1 }, 0)
    .fromTo(
      el,
      { scale: 1.35, rotation: -6, autoAlpha: 0 },
      { scale: 1, rotation: 0, autoAlpha: 1, duration: DURATION.snappy, ease: 'spring.snappy' },
      0
    );
}

/**
 * Self-typing mono. The element carries its full text in data-text (and in its
 * SSR text content); we clear and re-type it. Height is pinned first so the
 * poster never reflows around it.
 */
export function typeLine(node: Element, opts: { cps?: number } = {}): gsap.core.Timeline {
  const el = node as HTMLElement;
  const target = el.querySelector<HTMLElement>('.typed-text') ?? el;
  const full = el.dataset.text ?? target.textContent ?? '';
  const state = { n: 0 };
  const dur = Math.min(full.length / (opts.cps ?? 46), 1.35);
  const tl = gsap.timeline();
  tl.call(() => {
    el.style.minHeight = `${el.offsetHeight}px`;
    el.classList.add('typing');
    target.textContent = '';
  })
    .set(el, { autoAlpha: 1 })
    .to(state, {
      n: full.length,
      duration: dur,
      ease: 'none',
      onUpdate: () => {
        target.textContent = full.slice(0, Math.round(state.n));
      },
    })
    .call(() => {
      target.textContent = full;
      el.classList.remove('typing');
    });
  return tl;
}

/** Restore a typed line to its final printed state without animating. */
export function settleTyped(node: Element) {
  const el = node as HTMLElement;
  const target = el.querySelector<HTMLElement>('.typed-text') ?? el;
  target.textContent = el.dataset.text ?? target.textContent ?? '';
  el.classList.remove('typing');
}

/** Hand annotation draws itself on: dash from full length to zero. */
export function drawStroke(svg: Element, fast = false): gsap.core.Timeline {
  const tl = gsap.timeline();
  const paths = svg.querySelectorAll<SVGPathElement>('path');
  tl.set(svg, { autoAlpha: 1 }, 0);
  paths.forEach((p, i) => {
    const len = p.getTotalLength();
    tl.fromTo(
      p,
      { strokeDasharray: len, strokeDashoffset: len },
      {
        strokeDashoffset: 0,
        duration: (fast ? 0.55 : 1) * DURATION.snappy,
        ease: 'spring.snappy',
      },
      i * 0.12
    );
  });
  return tl;
}

/** Everything printable in a scene is marked data-print. */
export function hideAllPrints(root: HTMLElement) {
  const items = root.querySelectorAll<HTMLElement>('[data-print]');
  gsap.killTweensOf(items);
  gsap.set(items, { autoAlpha: 0, x: 0, y: 0, scale: 1, rotation: 0, skewX: 0 });
}

export function showAllPrints(root: HTMLElement) {
  const items = root.querySelectorAll<HTMLElement>('[data-print]');
  gsap.killTweensOf(items);
  gsap.set(items, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotation: 0, skewX: 0 });
  root.querySelectorAll<HTMLElement>('[data-kind="typed"]').forEach(settleTyped);
  root.querySelectorAll<SVGPathElement>('[data-kind="draw"] path').forEach((p) => {
    gsap.set(p, { strokeDashoffset: 0, strokeDasharray: 'none' });
  });
  root.querySelectorAll<HTMLElement>('.field').forEach((f) => gsap.set(f, { clipPath: CLIP_SHOWN, autoAlpha: 1 }));
  root.querySelectorAll<HTMLElement>('.squeegee').forEach((b) => gsap.set(b, { autoAlpha: 0 }));
}

/** Deterministic torn-paper clip polygon (so SSR and client agree). */
export function tornPolygon(seed: number, teeth = 14, depth = 1.6): string {
  let s = seed >>> 0 || 1;
  const rnd = () => {
    s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0;
    return s / 0xffffffff;
  };
  const pts: string[] = [];
  const edge = (n: number, fx: (t: number, w: number) => [number, number]) => {
    for (let i = 0; i <= n; i++) {
      const w = rnd() * depth;
      const [x, y] = fx(i / n, w);
      pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
  };
  edge(teeth, (t, w) => [t * 100, w]);
  edge(Math.round(teeth * 0.7), (t, w) => [100 - w, t * 100]);
  edge(teeth, (t, w) => [100 - t * 100, 100 - w]);
  edge(Math.round(teeth * 0.7), (t, w) => [w, 100 - t * 100]);
  return `polygon(${pts.join(', ')})`;
}
