/**
 * The six print pairs. Values are the contrast-verified finals — every pair
 * clears 4.5:1 (see SHOWBILL.md), so mono/body and display type both pass on
 * either polarity. SPICE BAG was the only pair adjusted (lightness only):
 * bg #D6491F → #C6441D, fg #FFF1DE → #FFF4E6.
 */
export type Palette = {
  name: string;
  bg: string;
  fg: string;
};

export const PALETTES: readonly Palette[] = [
  { name: 'MOONRISE', bg: '#191A2E', fg: '#E9B658' },
  { name: 'SPICE BAG', bg: '#C6441D', fg: '#FFF4E6' },
  { name: 'THE SESSION', bg: '#1D6B3C', fg: '#F6CFE0' },
  { name: 'THE POUR', bg: '#0E0D0B', fg: '#F2E9DC' },
  { name: 'GOLDEN HOUR', bg: '#E9B658', fg: '#0E0D0B' },
  { name: 'LAST ORDERS', bg: '#C9C3E6', fg: '#392046' },
];

function luminance(hex: string): number {
  const f = (v: number) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  const n = parseInt(hex.slice(1), 16);
  return 0.2126 * f(n >> 16) + 0.7152 * f((n >> 8) & 255) + 0.0722 * f(n & 255);
}

/** Duotone endpoints for photo filters: shadows take the darker ink of the
 *  pair, highlights the lighter — regardless of which one is the field. */
export function duo(p: Palette): { dark: string; light: string } {
  return luminance(p.bg) < luminance(p.fg)
    ? { dark: p.bg, light: p.fg }
    : { dark: p.fg, light: p.bg };
}

/** 0..1 RGB triple for SVG feComponentTransfer tables. */
export function rgb01(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
