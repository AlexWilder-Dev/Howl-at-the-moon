export type SceneMode = 'arrive' | 'hold' | 'flow';

export type MoonCfg = {
  /** viewport-fraction position of the moon's centre */
  x: number;
  y: number;
  /** scale multiplier on the base size */
  s: number;
  /** 0 = new, 1 = full */
  phase: number;
};

export type SceneDef = {
  id: string;
  title: string;
  /** label used in the menu overlay (falls back to title) */
  menuLabel?: string;
  mode: SceneMode;
  /** index into PALETTES */
  palette: number;
  /** HOLD sub-beats after the entry print */
  beats: number;
  moon: MoonCfg;
  moonMobile: MoonCfg;
};

/** The running order of the print run. The moon waxes across it and docks full. */
export const SCENES: readonly SceneDef[] = [
  {
    id: 'howl', title: 'Howl', mode: 'arrive', palette: 0, beats: 0,
    moon: { x: 0.88, y: 0.24, s: 0.9, phase: 0.18 },
    moonMobile: { x: 0.84, y: 0.1, s: 0.42, phase: 0.18 },
  },
  {
    id: 'tacos', title: 'Tacos', menuLabel: 'Food', mode: 'arrive', palette: 1, beats: 0,
    moon: { x: 0.56, y: 0.28, s: 0.5, phase: 0.34 },
    moonMobile: { x: 0.84, y: 0.1, s: 0.42, phase: 0.34 },
  },
  // Sessions and sport arrive like everything else: land on the poster, and
  // its elements print in one after another on their own (client note: no
  // per-scroll-tick beats).
  {
    id: 'seisiun', title: 'Seisiún', menuLabel: 'Sessions', mode: 'arrive', palette: 2, beats: 0,
    moon: { x: 0.92, y: 0.26, s: 0.62, phase: 0.5 },
    moonMobile: { x: 0.84, y: 0.1, s: 0.42, phase: 0.5 },
  },
  {
    id: 'also-true', title: 'Also true', menuLabel: 'Sport', mode: 'arrive', palette: 3, beats: 0,
    moon: { x: 0.86, y: 0.16, s: 0.78, phase: 0.72 },
    moonMobile: { x: 0.84, y: 0.1, s: 0.42, phase: 0.72 },
  },
  {
    id: 'book', title: 'Book', mode: 'arrive', palette: 4, beats: 0,
    moon: { x: 0.3, y: 0.42, s: 1.6, phase: 0.92 },
    moonMobile: { x: 0.84, y: 0.1, s: 0.42, phase: 0.92 },
  },
  {
    id: 'find-us', title: 'Find us', mode: 'flow', palette: 5, beats: 0,
    moon: { x: 0.85, y: 0.2, s: 0.8, phase: 1 },
    moonMobile: { x: 0.84, y: 0.1, s: 0.42, phase: 1 },
  },
];

export const sceneIndexById = (id: string) =>
  Math.max(0, SCENES.findIndex((s) => s.id === id));
