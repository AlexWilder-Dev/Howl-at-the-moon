import { tornPolygon } from '@/lib/print';
import { asset } from '@/lib/asset';
import type { CSSProperties } from 'react';

/**
 * A photo pasted to the wall: cream paper backing, deterministic torn edge,
 * static rotation owned by CSS (GSAP animates deltas back to zero on top).
 * `duotone` names a scene whose live palette drives the SVG duotone filter.
 */
export function Wheatpaste({
  src, alt, width, height, rot = 0, seed = 7, duotone, className, eager = false, print = true,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  rot?: number;
  seed?: number;
  duotone?: string;
  className?: string;
  eager?: boolean;
  /** false = not part of the scene's print choreography (e.g. inside a FLOW scroller) */
  print?: boolean;
}) {
  const printAttrs = print ? { 'data-print': '', 'data-kind': 'paste' } : {};
  return (
    <figure
      className={`wheatpaste ${className ?? ''}`}
      {...printAttrs}
      style={{ '--rot': `${rot}deg` } as CSSProperties}
    >
      <span className="wp-paper" style={{ clipPath: tornPolygon(seed) }}>
        <img
          src={asset(src)}
          alt={alt}
          width={width}
          height={height}
          loading={eager ? undefined : 'lazy'}
          decoding="async"
          style={duotone ? { filter: `url(#duo-${duotone})` } : undefined}
        />
      </span>
    </figure>
  );
}
