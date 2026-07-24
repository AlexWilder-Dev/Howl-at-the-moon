import type { ElementType } from 'react';

/**
 * Mono copy that types itself when its scene prints. Screen readers get the
 * full text immediately (visually-hidden span); the animated pass is
 * aria-hidden. Final state is the full line, so no JS means no loss.
 */
export function TypedLine({
  text,
  as: Tag = 'p',
  className,
}: {
  text: string;
  as?: ElementType;
  className?: string;
}) {
  return (
    <Tag className={`typed ${className ?? ''}`} data-print="" data-kind="typed" data-text={text}>
      <span className="sr-only">{text}</span>
      <span className="typed-vis" aria-hidden="true">
        <span className="typed-text">{text}</span>
        <span className="typed-caret" />
      </span>
    </Tag>
  );
}
