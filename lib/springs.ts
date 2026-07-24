/**
 * ONE PHYSICS LANGUAGE
 * ────────────────────
 * Every non-linear motion on this site resolves to one of three damped
 * harmonic oscillators:  m·ẍ + c·ẋ + k·x = 0
 *
 * Those three specs are expressed four ways, and never re-tuned per site:
 *
 *   1. `SPRING.soft` → a GSAP ease + duration, for discrete tweens.
 *   2. `SpringValue`  → an integrator, for continuous interruptible values
 *                       (a tween can't be retargeted mid-flight; this can).
 *   3. `SCRUB.soft`   → ScrollTrigger scrub lag. Scrub smoothing is a
 *                       first-order lag, so its time constant is set equal
 *                       to the matching spring's settle time.
 *   4. `drift(n)`     → ambient loops. An idle float is this same oscillator
 *                       with c = 0, whose exact solution is sine.inOut. Loop
 *                       periods are subharmonics of ambient's natural period,
 *                       so no two ambient loops beat against each other.
 *
 * Durations are DERIVED, never chosen — settle time is found by marching the
 * analytic solution until it stays inside SETTLE_EPS of its target. The ease
 * curve and its duration therefore cannot drift apart.
 */
import { gsap } from 'gsap';

export type SpringSpec = {
  /** kg */ mass: number;
  /** N/m */ stiffness: number;
  /** N·s/m */ damping: number;
};

export const SPRINGS = {
  /** Large elements, big reveals. ζ=0.632, 7.7% overshoot, settles 0.817s. */
  soft: { mass: 1, stiffness: 160, damping: 16 },
  /** UI and small elements. ζ=0.702, 4.5% overshoot, settles 0.453s. */
  snappy: { mass: 1, stiffness: 520, damping: 32 },
  /** Idle / decorative drift. ζ=0.941, no perceptible overshoot, settles 1.434s. */
  ambient: { mass: 1, stiffness: 26, damping: 9.6 },
} as const satisfies Record<string, SpringSpec>;

export type SpringName = keyof typeof SPRINGS;

/** Considered settled once within 0.1% of target and staying there. */
const SETTLE_EPS = 0.001;

/**
 * Analytic solution for a unit step: x(0) = 0, ẋ(0) = 0, x(∞) = 1.
 * Branches on the damping ratio ζ = c / (2·√(k·m)).
 */
export function springSolver({ mass, stiffness, damping }: SpringSpec): (t: number) => number {
  const w0 = Math.sqrt(stiffness / mass);
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));

  if (zeta < 1) {
    // Underdamped: decaying oscillation. This is where overshoot comes from.
    const wd = w0 * Math.sqrt(1 - zeta * zeta);
    return (t) => 1 - Math.exp(-zeta * w0 * t) * (Math.cos(wd * t) + ((zeta * w0) / wd) * Math.sin(wd * t));
  }
  if (zeta === 1) {
    // Critically damped: fastest approach without crossing the target.
    return (t) => 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  }
  // Overdamped: two real roots, no crossing.
  const s = Math.sqrt(zeta * zeta - 1);
  const r1 = -w0 * (zeta - s);
  const r2 = -w0 * (zeta + s);
  return (t) => 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

/** March the solution to find when it's permanently inside SETTLE_EPS. */
export function settleTime(spec: SpringSpec): number {
  const f = springSolver(spec);
  const dt = 1 / 480;
  let last = 0;
  for (let t = dt; t < 12; t += dt) {
    if (Math.abs(f(t) - 1) > SETTLE_EPS) last = t;
  }
  return Math.ceil((last + dt) * 1000) / 1000;
}

export const DURATION: Record<SpringName, number> = {
  soft: settleTime(SPRINGS.soft),
  snappy: settleTime(SPRINGS.snappy),
  ambient: settleTime(SPRINGS.ambient),
};

// ── Expression 1: GSAP eases ────────────────────────────────────────────────
// Registered at module scope so any component's layout effect can use them by
// name regardless of mount order (child effects run before parent effects).
let registered = false;
function registerSpringEases() {
  if (registered) return;
  registered = true;
  (Object.keys(SPRINGS) as SpringName[]).forEach((name) => {
    const f = springSolver(SPRINGS[name]);
    const T = DURATION[name];
    // Clamp the endpoint: f(T) is within SETTLE_EPS of 1, but GSAP wants exact.
    gsap.registerEase(`spring.${name}`, (p) => (p >= 1 ? 1 : f(p * T)));
  });
}
registerSpringEases();

/** Spread into any gsap tween: `gsap.to(el, { y: 0, ...SPRING.soft })` */
export const SPRING: Record<SpringName, { duration: number; ease: string }> = {
  soft: { duration: DURATION.soft, ease: 'spring.soft' },
  snappy: { duration: DURATION.snappy, ease: 'spring.snappy' },
  ambient: { duration: DURATION.ambient, ease: 'spring.ambient' },
};

// ── Expression 3: scrub lag ─────────────────────────────────────────────────
// ScrollTrigger's numeric scrub is an exponential catch-up. Giving it the same
// time constant as the spring means scroll settle and element settle share a
// clock. `lock` is exact coupling, for values that must not lag (the tint).
export const SCRUB = {
  lock: true as const,
  snappy: DURATION.snappy,
  soft: DURATION.soft,
};

// ── Expression 4: ambient loops ─────────────────────────────────────────────
/** Natural period of the ambient oscillator, seconds. */
export const AMBIENT_PERIOD = (2 * Math.PI) / Math.sqrt(SPRINGS.ambient.stiffness / SPRINGS.ambient.mass);

/**
 * Half-cycle duration for a yoyo loop running at the nth subharmonic of the
 * ambient oscillator. `drift(4)` → a 4.93s round trip. Pair with sine.inOut,
 * which is the exact solution of this oscillator with the damper removed.
 */
export const drift = (n: number) => (AMBIENT_PERIOD * n) / 2;

// ── Expression 2: integrator ────────────────────────────────────────────────
/** Sub-step ceiling. Semi-implicit Euler is stable for h < 2/ω₀; snappy's ω₀
 *  is 22.8, so h must stay under 0.088s. 1/120 leaves a wide margin. */
const MAX_H = 1 / 120;

/**
 * A continuously-integrated spring. Retarget it any frame you like — the
 * velocity carries, so it never restarts. This is what the magnetic buttons,
 * pointer parallax and velocity skew run on.
 */
export class SpringValue {
  x: number;
  v = 0;
  target: number;

  constructor(private readonly spec: SpringSpec, initial = 0) {
    this.x = initial;
    this.target = initial;
  }

  /** Jump, killing velocity. */
  set(value: number) {
    this.x = value;
    this.v = 0;
    this.target = value;
  }

  /** Retarget. Velocity is preserved, so this is safe to call every frame. */
  to(value: number) {
    this.target = value;
  }

  /** Advance by dt seconds. Returns the new position. */
  step(dt: number): number {
    const { mass, stiffness, damping } = this.spec;
    const steps = Math.max(1, Math.ceil(dt / MAX_H));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const a = (-stiffness * (this.x - this.target) - damping * this.v) / mass;
      this.v += a * h;
      this.x += this.v * h;
    }
    return this.x;
  }

  /** True once the spring has arrived and stopped. Lets tickers early-out. */
  get idle(): boolean {
    return Math.abs(this.x - this.target) < 1e-4 && Math.abs(this.v) < 1e-4;
  }
}

// ── Reduced-motion guard ────────────────────────────────────────────────────
/** The stage collapses to a plain document when this is true; every consumer
 *  of the motion system must check it before animating. */
export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// ── ONE shared idle-aware ticker ────────────────────────────────────────────
// Continuous consumers (pointer lean, magnetic links, moon steering) register a
// tick fn that returns true while it still has work. When every fn reports
// idle, the master tick detaches from gsap.ticker entirely — a quiet stage
// costs zero per-frame work beyond GSAP's own tweens.
export type TickFn = (dt: number) => boolean;

const tickFns = new Set<TickFn>();
let tickerAttached = false;

function masterTick(_time: number, deltaMS: number) {
  // Clamp dt so a backgrounded tab doesn't return with one giant step.
  const dt = Math.min(deltaMS / 1000, 0.1);
  for (const fn of Array.from(tickFns)) {
    if (!fn(dt)) tickFns.delete(fn);
  }
  if (tickFns.size === 0) {
    gsap.ticker.remove(masterTick);
    tickerAttached = false;
  }
}

/** Register (or re-arm) a tick fn. Safe to call every time the value gets a
 *  new target — the set de-duplicates. */
export function addTick(fn: TickFn) {
  tickFns.add(fn);
  if (!tickerAttached) {
    tickerAttached = true;
    gsap.ticker.add(masterTick);
  }
}

export function removeTick(fn: TickFn) {
  tickFns.delete(fn);
}
