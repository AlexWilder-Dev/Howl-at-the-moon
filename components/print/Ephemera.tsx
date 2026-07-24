import type { CSSProperties, ReactNode } from 'react';

/** Perforated-edge ticket stub for session times. */
export function TicketStub({
  big, small, rot = 0, className,
}: {
  big: string;
  small?: string;
  rot?: number;
  className?: string;
}) {
  return (
    <div
      className={`stub ${className ?? ''}`}
      data-print=""
      data-kind="chip"
      style={{ '--rot': `${rot}deg` } as CSSProperties}
    >
      <span className="stub-punch" aria-hidden="true" />
      <span className="stub-big">{big}</span>
      {small ? <span className="stub-small">{small}</span> : null}
    </div>
  );
}

/** Rubber-stamp chip: bordered mono shout, always a little crooked. */
export function Chip({
  children, rot = -6, className,
}: {
  children: ReactNode;
  rot?: number;
  className?: string;
}) {
  return (
    <span
      className={`chip ${className ?? ''}`}
      data-print=""
      data-kind="chip"
      style={{ '--rot': `${rot}deg` } as CSSProperties}
    >
      {children}
    </span>
  );
}

const PRESETS = {
  arrow: {
    viewBox: '0 0 130 100',
    paths: ['M8 10 C 28 44, 58 62, 102 74', 'M78 76 L 104 75 L 92 52'],
  },
  circle: {
    viewBox: '0 0 240 100',
    paths: [
      'M120 10 C 48 8, 14 26, 16 50 C 18 78, 74 94, 126 91 C 182 88, 226 72, 224 46 C 222 22, 172 8, 104 12',
    ],
  },
  underline: {
    viewBox: '0 0 300 26',
    paths: ['M4 16 C 60 6, 122 22, 172 13 C 222 5, 262 18, 296 11'],
  },
} as const;

/** Hand annotation that draws itself on (stroke dash reveal). */
export function Annotation({
  kind, className, strokeWidth = 7,
}: {
  kind: keyof typeof PRESETS;
  className?: string;
  strokeWidth?: number;
}) {
  const preset = PRESETS[kind];
  return (
    <svg
      className={`anno anno-${kind} ${className ?? ''}`}
      viewBox={preset.viewBox}
      data-print=""
      data-kind="draw"
      aria-hidden="true"
      focusable="false"
    >
      {preset.paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}
