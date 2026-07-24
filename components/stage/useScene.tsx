'use client';

import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { useStage, type SceneAPI } from './StageContext';
import { sceneIndexById } from '@/lib/scenes';
import { hideAllPrints, showAllPrints } from '@/lib/print';

export type SceneBuild = {
  printIn(fast: boolean): gsap.core.Timeline;
  /** HOLD sub-beat builders, one per beat */
  beats?: (() => gsap.core.Timeline)[];
  /** ambient life while the scene holds the stage; return killable tweens */
  ambient?: () => (gsap.core.Tween | gsap.core.Timeline)[];
  canScroll?(dir: 1 | -1): boolean;
  scrollBy?(dir: 1 | -1): void;
  onHideAll?(): void;
  onShowFinal?(): void;
};

/**
 * Wires a scene component into the stage machine. The builder runs once on
 * mount; palette swaps ride CSS variables so timelines stay valid across
 * THE HOWL re-prints.
 */
export function useStageScene(id: string, build: (root: HTMLElement) => SceneBuild) {
  const stage = useStage();
  const rootRef = useRef<HTMLElement | null>(null);
  const buildRef = useRef(build);
  buildRef.current = build;

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const b = buildRef.current(root);
    const beatCache = new Map<number, gsap.core.Timeline>();
    let ambient: (gsap.core.Tween | gsap.core.Timeline)[] = [];
    let current: gsap.core.Timeline | null = null;

    const api: SceneAPI = {
      el: root,
      printIn: (fast = false) => {
        current?.kill();
        current = b.printIn(fast);
        return current;
      },
      beat: (i: number) => {
        let tl = beatCache.get(i);
        if (!tl) {
          tl = b.beats![i]();
          tl.pause(0);
          beatCache.set(i, tl);
        }
        return tl;
      },
      hideAll: () => {
        current?.kill();
        current = null;
        beatCache.forEach((tl) => tl.pause(0));
        hideAllPrints(root);
        b.onHideAll?.();
      },
      showFinal: () => {
        current?.kill();
        current = null;
        (b.beats ?? []).forEach((_, i) => api.beat(i).progress(1).pause());
        showAllPrints(root);
        b.onShowFinal?.();
      },
      setAmbient: (on: boolean) => {
        ambient.forEach((t) => t.kill());
        ambient = on && b.ambient ? b.ambient() : [];
      },
      canScroll: b.canScroll,
      scrollBy: b.scrollBy,
    };

    const unregister = stage.register(id, api);
    return () => {
      unregister();
      current?.kill();
      beatCache.forEach((tl) => tl.kill());
      ambient.forEach((t) => t.kill());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, stage.register]);

  return {
    rootRef,
    palette: stage.paletteFor(id),
    staticMode: stage.staticMode,
    stageOn: stage.stageOn,
    active: stage.activeIndex === sceneIndexById(id),
  };
}

/** Shared scene shell: colour field + squeegee bar + content layer. */
export function SceneShell({
  id, ariaLabel, className, rootRef, palette, children,
}: {
  id: string;
  ariaLabel: string;
  className?: string;
  rootRef: React.MutableRefObject<HTMLElement | null>;
  palette: { bg: string; fg: string };
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      ref={(el) => { rootRef.current = el; }}
      className={`scene scene-${id} ${className ?? ''}`}
      style={{ '--bg': palette.bg, '--fg': palette.fg } as CSSProperties}
      aria-label={ariaLabel}
    >
      <div className="field" aria-hidden="true" />
      <div className="squeegee" aria-hidden="true" />
      <div className="scene-inner">{children}</div>
    </section>
  );
}
