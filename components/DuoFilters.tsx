'use client';

import { useStage } from './stage/StageContext';
import { duo, rgb01 } from '@/lib/palettes';

const DUO_SCENES = ['seisiun', 'also-true', 'book'] as const;

/**
 * Two-ink photo filters, one per scene that duotones its paste-ups. They read
 * the scene's LIVE palette, so a HOWL re-print re-inks the photos too.
 */
export function DuoFilters() {
  const { paletteFor } = useStage();
  return (
    <svg className="duo-defs" width="0" height="0" aria-hidden="true" focusable="false">
      <defs>
        {DUO_SCENES.map((id) => {
          const p = paletteFor(id);
          const { dark, light } = duo(p);
          const d = rgb01(dark);
          const l = rgb01(light);
          return (
            <filter id={`duo-${id}`} key={id} colorInterpolationFilters="sRGB">
              <feColorMatrix
                type="matrix"
                values="0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0"
              />
              <feComponentTransfer>
                <feFuncR type="table" tableValues={`${d[0].toFixed(3)} ${l[0].toFixed(3)}`} />
                <feFuncG type="table" tableValues={`${d[1].toFixed(3)} ${l[1].toFixed(3)}`} />
                <feFuncB type="table" tableValues={`${d[2].toFixed(3)} ${l[2].toFixed(3)}`} />
              </feComponentTransfer>
            </filter>
          );
        })}
      </defs>
    </svg>
  );
}
