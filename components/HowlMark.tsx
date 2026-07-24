import mark from '@/lib/mark.json';

const ORDER = ['H', 'SHAMROCK', 'W', 'L'] as const;

/**
 * The real wordmark, traced from their black-howl.png: H, shamrock-for-O, W, L.
 * Each glyph is its own group so the shamrock can spin, rock and take clicks
 * independently. Painted with currentColor so it prints in any palette.
 */
export function HowlMark({ className }: { className?: string }) {
  const { viewW, viewH, glyphs } = mark as {
    viewW: number;
    viewH: number;
    glyphs: Record<(typeof ORDER)[number], { d: string; x: number; y: number; w: number; h: number }>;
  };
  return (
    <svg
      className={className}
      viewBox={`0 0 ${viewW} ${viewH}`}
      aria-hidden="true"
      focusable="false"
    >
      {ORDER.map((k) => {
        const g = glyphs[k];
        return (
          <g key={k} className={`mk mk-${k.toLowerCase()}`} transform={`translate(${g.x} ${g.y})`}>
            <path d={g.d} fill="currentColor" />
          </g>
        );
      })}
    </svg>
  );
}
