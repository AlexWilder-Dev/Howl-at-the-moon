'use client';

/**
 * The stage: a scene state machine, not a scrollbar. Wheel, touch, keyboard
 * and menu links all express INTENT (+1 / −1 / jump); the machine decides
 * whether that means a HOLD sub-beat, a handover to a FLOW scene's inner
 * scroll, or a full scene transition — and it never strands the user
 * mid-transition: reversals flip the running timeline, inputs queue at most
 * one scene ahead, and a decisive flick skips through HOLD beats.
 */
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode, type RefObject,
} from 'react';
import { gsap } from 'gsap';
import { SCENES, sceneIndexById, type MoonCfg } from '@/lib/scenes';
import { PALETTES, type Palette } from '@/lib/palettes';
import { DURATION, prefersReducedMotion } from '@/lib/springs';

export type SceneAPI = {
  el: HTMLElement;
  /** wipe + full poster print (fast = howl re-print) */
  printIn(fast?: boolean): gsap.core.Timeline;
  /** build-or-get the i-th HOLD beat as a paused, replayable timeline */
  beat(i: number): gsap.core.Timeline;
  hideAll(): void;
  showFinal(): void;
  setAmbient(on: boolean): void;
  /** FLOW scenes: can the inner scroller consume a move in this direction? */
  canScroll?(dir: 1 | -1): boolean;
  /** FLOW scenes: keyboard nudge for the inner scroller */
  scrollBy?(dir: 1 | -1): void;
};

export type MoonHandle = {
  /** steer to a scene's config (sprung) or set instantly */
  to(cfg: MoonCfg, immediate?: boolean): void;
  pulse(): void;
};

type StageCtxType = {
  stageOn: boolean;
  staticMode: boolean;
  /** false while the press warms up (loader on stage); flips on beginShow() */
  showBegun: boolean;
  beginShow(): void;
  activeIndex: number;
  menuOpen: boolean;
  setMenuOpen(open: boolean): void;
  register(id: string, api: SceneAPI): () => void;
  goTo(index: number): void;
  howl(): void;
  paletteFor(id: string): Palette;
  bindMoon(handle: MoonHandle | null): void;
  /** Scene-driven override: FLOW dock scrub (immediate) or a sprung adoption
   *  like BOOK's O-counter. Pass null to release back to scene configs. */
  moonScrub(cfg: MoonCfg | null, immediate?: boolean): void;
  stageRootRef: RefObject<HTMLDivElement | null>;
};

const StageCtx = createContext<StageCtxType | null>(null);

export const useStage = () => {
  const ctx = useContext(StageCtx);
  if (!ctx) throw new Error('useStage outside StageProvider');
  return ctx;
};

export function StageProvider({ children }: { children: ReactNode }) {
  const apis = useRef(new Map<string, SceneAPI>());
  const stageRootRef = useRef<HTMLDivElement | null>(null);
  const moonRef = useRef<MoonHandle | null>(null);
  const moonScrubRef = useRef<MoonCfg | null>(null);

  const [stageOn, setStageOn] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const [showBegun, setShowBegun] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpenState] = useState(false);
  // palette cycling from THE HOWL: sceneId -> steps forward through PALETTES
  const [shift, setShift] = useState<Record<string, number>>({});
  const [howlTick, setHowlTick] = useState(0);

  const idxRef = useRef(0);
  const beatRef = useRef(0);
  const trans = useRef<{ tl: gsap.core.Timeline; from: number; to: number } | null>(null);
  const queued = useRef<0 | 1 | -1>(0);
  const lockUntil = useRef(0);
  const lastDir = useRef(0);
  const menuOpenRef = useRef(false);
  const stageOnRef = useRef(false);
  const showBegunRef = useRef(false);
  const intentRef = useRef<(dir: 1 | -1, fast: boolean, fromQueue?: boolean, source?: 'wheel' | 'touch' | 'key') => void>(() => {});
  const goToRef = useRef<(to: number) => void>(() => {});

  const api = (i: number) => apis.current.get(SCENES[i].id);

  const paletteFor = useCallback(
    (id: string): Palette => {
      const def = SCENES[sceneIndexById(id)];
      const s = shift[id] ?? 0;
      return PALETTES[(def.palette + s) % PALETTES.length];
    },
    [shift]
  );
  const paletteForRef = useRef(paletteFor);
  paletteForRef.current = paletteFor;

  const setStageVars = useCallback((p: Palette, dur: number) => {
    const el = stageRootRef.current;
    if (!el) return;
    if (dur <= 0) {
      el.style.setProperty('--bg', p.bg);
      el.style.setProperty('--fg', p.fg);
    } else {
      gsap.to(el, { '--bg': p.bg, '--fg': p.fg, duration: dur, ease: 'power2.out' });
    }
  }, []);

  const isMobile = () =>
    typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;

  const moonCfgFor = (i: number): MoonCfg =>
    isMobile() ? SCENES[i].moonMobile : SCENES[i].moon;

  const settle = useCallback((to: number, dir: 1 | -1) => {
    const fromApi = api(idxRef.current);
    const toApi = api(to);
    // belt-and-braces vs. focus-induced scroll of clipped scene boxes
    if (toApi) {
      toApi.el.scrollLeft = 0;
      toApi.el.scrollTop = 0;
    }
    if (fromApi) {
      gsap.set(fromApi.el, { visibility: 'hidden', zIndex: 0, yPercent: 0, rotation: 0 });
      fromApi.setAmbient(false);
    }
    if (toApi) {
      gsap.set(toApi.el, { zIndex: 2 });
      toApi.setAmbient(true);
    }
    idxRef.current = to;
    beatRef.current = dir > 0 ? 0 : SCENES[to].beats;
    setActiveIndex(to);
    history.replaceState(null, '', `#${SCENES[to].id}`);
    setStageVars(paletteForRef.current(SCENES[to].id), 0.45);
    moonScrubRef.current = null;
    moonRef.current?.to(moonCfgFor(to));
    trans.current = null;
    lastDir.current = dir;
    lockUntil.current = performance.now() + 300;
    if (queued.current) {
      const q = queued.current;
      queued.current = 0;
      // honour at most one queued step once we've settled
      intentRef.current(q, false, true);
    }
  }, [setStageVars]);

  const goTo = useCallback((to: number) => {
    to = Math.max(0, Math.min(SCENES.length - 1, to));
    if (stageOnRef.current && !showBegunRef.current) return; // press still warming up
    if (!stageOnRef.current) {
      // document mode: plain anchor scroll
      document.getElementById(SCENES[to].id)?.scrollIntoView();
      return;
    }
    if (trans.current) trans.current.tl.progress(1); // menu jump mid-flight: finish instantly
    const from = idxRef.current;
    if (to === from) return;
    const dir: 1 | -1 = to > from ? 1 : -1;
    const a = api(from);
    const b = api(to);
    if (!a || !b) return;
    a.setAmbient(false);

    if (dir > 0) {
      // the finished print is pulled off the bed; the next is squeegeed in beneath
      b.hideAll();
      gsap.set(b.el, { visibility: 'inherit', zIndex: 1, yPercent: 0, rotation: 0 });
      gsap.set(a.el, { zIndex: 2, transformOrigin: '30% 100%' });
      const printTl = b.printIn();
      const tl = gsap.timeline({
        onComplete: () => settle(to, dir),
        onReverseComplete: () => {
          printTl.kill();
          b.hideAll();
          gsap.set(b.el, { visibility: 'hidden', zIndex: 0 });
          trans.current = null;
          queued.current = 0;
          a.setAmbient(true);
          lockUntil.current = performance.now() + 200;
        },
      });
      tl.to(a.el, { yPercent: -116, rotation: -3.5, duration: DURATION.soft, ease: 'spring.soft' }, 0);
      trans.current = { tl, from, to };
    } else {
      // going back: the previous finished print slides back down over the stage
      b.showFinal();
      gsap.set(b.el, {
        visibility: 'inherit', zIndex: 3, yPercent: -116, rotation: -3.5,
        transformOrigin: '30% 100%',
      });
      const tl = gsap.timeline({
        onComplete: () => settle(to, dir),
        onReverseComplete: () => {
          gsap.set(b.el, { visibility: 'hidden', zIndex: 0, yPercent: 0, rotation: 0 });
          trans.current = null;
          queued.current = 0;
          a.setAmbient(true);
          lockUntil.current = performance.now() + 200;
        },
      });
      tl.to(b.el, { yPercent: 0, rotation: 0, duration: DURATION.soft, ease: 'spring.soft' }, 0);
      trans.current = { tl, from, to };
    }
  }, [settle]);
  goToRef.current = goTo;

  const intent = useCallback((dir: 1 | -1, fast: boolean, fromQueue = false, source: 'wheel' | 'touch' | 'key' = 'key') => {
    if (!stageOnRef.current || !showBegunRef.current || menuOpenRef.current) return;
    const now = performance.now();

    if (trans.current) {
      const { tl, from, to } = trans.current;
      const tDir = to > from ? 1 : -1;
      const effDir = tl.reversed() ? -tDir : tDir;
      if (dir === effDir) {
        // only deliberate key presses queue ahead; gesture momentum never does
        if (source === 'key') queued.current = dir;
      } else {
        tl.reversed(!tl.reversed()); // honour reversals instantly
        queued.current = 0;
      }
      return;
    }

    if (!fromQueue && now < lockUntil.current && dir === lastDir.current) return;

    const i = idxRef.current;
    const def = SCENES[i];
    const s = api(i);
    if (!s) return;

    if (def.mode === 'flow' && s.canScroll?.(dir)) return; // the inner flow consumes it

    if (def.mode === 'hold') {
      if (dir > 0 && beatRef.current < def.beats) {
        if (fast) {
          for (let b = beatRef.current; b < def.beats; b++) s.beat(b).progress(1);
          beatRef.current = def.beats;
          goToRef.current(i + 1);
        } else {
          s.beat(beatRef.current).timeScale(1).play(0);
          beatRef.current++;
          lastDir.current = dir;
          lockUntil.current = now + 330;
        }
        return;
      }
      if (dir < 0 && beatRef.current > 0) {
        if (fast) {
          for (let b = beatRef.current - 1; b >= 0; b--) s.beat(b).pause(0);
          beatRef.current = 0;
          goToRef.current(i - 1);
        } else {
          beatRef.current--;
          s.beat(beatRef.current).timeScale(1.5).reverse();
          lastDir.current = dir;
          lockUntil.current = now + 280;
        }
        return;
      }
    }

    goToRef.current(i + dir);
  }, []);
  intentRef.current = intent;

  const setMenuOpen = useCallback((open: boolean) => {
    menuOpenRef.current = open;
    setMenuOpenState(open);
  }, []);

  const register = useCallback((id: string, sceneApi: SceneAPI) => {
    apis.current.set(id, sceneApi);
    return () => {
      apis.current.delete(id);
    };
  }, []);

  const howl = useCallback(() => {
    const id = SCENES[idxRef.current].id;
    setShift((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
    setHowlTick((t) => t + 1);
  }, []);

  // After a howl, the active scene re-prints in its next palette — fast, joyful.
  useEffect(() => {
    if (howlTick === 0) return;
    const i = idxRef.current;
    const s = api(i);
    const p = paletteForRef.current(SCENES[i].id);
    setStageVars(p, 0.3);
    moonRef.current?.pulse();
    if (!stageOnRef.current || !s) return; // static mode: instant palette swap only
    s.setAmbient(false);
    s.hideAll();
    s.printIn(true);
    const played = beatRef.current;
    for (let b = 0; b < played; b++) s.beat(b).progress(1);
    const t = window.setTimeout(() => s.setAmbient(true), 900);
    return () => window.clearTimeout(t);
  }, [howlTick, setStageVars]);

  // ── Stage activation ──────────────────────────────────────────────────────
  useEffect(() => {
    if (prefersReducedMotion()) {
      setStaticMode(true);
      return;
    }
    stageOnRef.current = true;
    setStageOn(true);
    document.body.classList.add('stage-on');

    const initial = location.hash ? sceneIndexById(location.hash.slice(1)) : 0;
    idxRef.current = initial;
    beatRef.current = 0;
    setActiveIndex(initial);
    SCENES.forEach((def, i) => {
      const s = apis.current.get(def.id);
      if (!s) return;
      gsap.set(s.el, i === initial ? { visibility: 'inherit', zIndex: 2 } : { visibility: 'hidden', zIndex: 0 });
      s.hideAll();
    });
    setStageVars(paletteForRef.current(SCENES[initial].id), 0);
    // park the moon below the frame; it rises when the show begins
    const cfg0 = moonCfgFor(initial);
    moonRef.current?.to({ ...cfg0, y: cfg0.y + 0.6 }, true);
    if (location.hash.slice(1) !== SCENES[initial].id) {
      history.replaceState(null, '', `#${SCENES[initial].id}`);
    }

    // ── input wiring: one machine, four drivers ──
    // One gesture = one scene, hard: after any wheel-driven step, further
    // same-direction deltas are ignored until the stream goes quiet for a
    // beat (a real gesture break). Momentum tails can never chain scenes.
    const wheelAcc = { v: 0, ts: 0, needGap: false };
    const GESTURE_GAP = 260;
    const onWheel = (e: WheelEvent) => {
      if (menuOpenRef.current) return;
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const i = idxRef.current;
      if (SCENES[i].mode === 'flow' && !trans.current && api(i)?.canScroll?.(dy > 0 ? 1 : -1)) {
        wheelAcc.v = 0;
        return; // native/Lenis inner scroll
      }
      e.preventDefault();
      const now = performance.now();
      const gap = now - wheelAcc.ts;
      wheelAcc.ts = now;
      const dir: 1 | -1 = dy > 0 ? 1 : -1;

      if (trans.current) {
        // mid-transition: reversals count, momentum in the same direction doesn't
        intentRef.current(dir, false, false, 'wheel');
        wheelAcc.v = 0;
        wheelAcc.needGap = true;
        return;
      }
      if (wheelAcc.needGap) {
        if (gap >= GESTURE_GAP) wheelAcc.needGap = false;
        else return;
      }
      if (Math.sign(dy) !== Math.sign(wheelAcc.v)) wheelAcc.v = 0;
      if (gap > 320) wheelAcc.v = 0;
      wheelAcc.v += dy;
      const threshold = SCENES[idxRef.current].mode === 'flow' ? 140 : 60;
      if (Math.abs(wheelAcc.v) >= threshold) {
        wheelAcc.v = 0;
        wheelAcc.needGap = true;
        intentRef.current(dir, Math.abs(dy) > 130, false, 'wheel');
      }
    };

    const touch = { y: 0, t: 0, active: false };
    const onTouchStart = (e: TouchEvent) => {
      touch.y = e.touches[0].clientY;
      touch.t = performance.now();
      touch.active = true;
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touch.active || menuOpenRef.current) return;
      touch.active = false;
      const dy = touch.y - e.changedTouches[0].clientY; // swipe up = forward
      const dt = Math.max(1, performance.now() - touch.t);
      const v = Math.abs(dy) / dt;
      const dir: 1 | -1 = dy > 0 ? 1 : -1;
      const i = idxRef.current;
      if (SCENES[i].mode === 'flow' && !trans.current && api(i)?.canScroll?.(dir)) return;
      const threshold = SCENES[i].mode === 'flow' ? 90 : 48;
      if (Math.abs(dy) > threshold || v > 0.55) {
        intentRef.current(dir, v > 1.15 || Math.abs(dy) > 220, false, 'touch');
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (menuOpenRef.current) return;
      const t = e.target as HTMLElement;
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
      // let Space keep activating focused controls
      if (e.key === ' ' && t && t.closest('button, a, [role="button"]')) return;
      const i = idxRef.current;
      const flowApi = SCENES[i].mode === 'flow' ? api(i) : null;
      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault();
          if (flowApi?.canScroll?.(1)) flowApi.scrollBy?.(1);
          else intentRef.current(1, false);
          break;
        case ' ':
          e.preventDefault();
          intentRef.current(e.shiftKey ? -1 : 1, false);
          break;
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          if (flowApi?.canScroll?.(-1)) flowApi.scrollBy?.(-1);
          else intentRef.current(-1, false);
          break;
        case 'Home':
          e.preventDefault();
          goToRef.current(0);
          break;
        case 'End':
          e.preventDefault();
          goToRef.current(SCENES.length - 1);
          break;
      }
    };

    const onHash = () => {
      const target = sceneIndexById(location.hash.slice(1));
      if (target !== idxRef.current) goToRef.current(target);
    };

    const onResize = () => {
      if (!moonScrubRef.current) moonRef.current?.to(moonCfgFor(idxRef.current), true);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('keydown', onKey);
    window.addEventListener('hashchange', onHash);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('hashchange', onHash);
      window.removeEventListener('resize', onResize);
      document.body.classList.remove('stage-on');
      stageOnRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const bindMoon = useCallback((h: MoonHandle | null) => {
    moonRef.current = h;
  }, []);

  /** The loader calls this once the press is "warmed up": the opening poster
   *  prints and the moon rises off the horizon. */
  const beginShow = useCallback(() => {
    if (showBegunRef.current) return;
    showBegunRef.current = true;
    setShowBegun(true);
    if (!stageOnRef.current) return;
    const s = api(idxRef.current);
    if (s) {
      s.printIn();
      s.setAmbient(true);
    }
    // a scene may already have claimed the moon (BOOK's O) — don't stomp it
    moonRef.current?.to(moonScrubRef.current ?? moonCfgFor(idxRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moonScrub = useCallback((cfg: MoonCfg | null, immediate = true) => {
    moonScrubRef.current = cfg;
    if (cfg) moonRef.current?.to(cfg, immediate);
  }, []);

  const value = useMemo<StageCtxType>(
    () => ({
      stageOn, staticMode, showBegun, beginShow, activeIndex, menuOpen, setMenuOpen,
      register, goTo, howl, paletteFor, bindMoon, moonScrub, stageRootRef,
    }),
    [stageOn, staticMode, showBegun, beginShow, activeIndex, menuOpen, setMenuOpen, register, goTo, howl, paletteFor, bindMoon, moonScrub]
  );

  return <StageCtx.Provider value={value}>{children}</StageCtx.Provider>;
}
