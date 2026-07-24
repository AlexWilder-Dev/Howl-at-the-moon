'use client';

import { useStage } from './stage/StageContext';
import { HowlMark } from './HowlMark';
import { useMagnetic } from './print/useMagnetic';

/**
 * Persistent top bar: the small H☘WL mark (home) with the shamrock as a
 * secret howl button, and the hamburger for the full-stage menu.
 */
export function Nav() {
  const { goTo, howl, menuOpen, setMenuOpen } = useStage();
  const burgerRef = useMagnetic<HTMLButtonElement>(0.35);

  return (
    <header className="nav">
      <div className="nav-mark">
        <button
          type="button"
          className="nav-home"
          aria-label="Howl at the Moon — back to the first poster"
          onClick={() => {
            setMenuOpen(false);
            goTo(0);
          }}
        >
          <HowlMark className="nav-mark-svg" />
        </button>
        <button
          type="button"
          className="nav-sham-hit"
          aria-label="Howl at the moon — re-print this poster in the next colours"
          onClick={howl}
        />
      </div>
      <button
        type="button"
        ref={burgerRef}
        className={`burger ${menuOpen ? 'is-open' : ''}`}
        aria-expanded={menuOpen}
        aria-haspopup="dialog"
        aria-controls="stage-menu"
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <span className="sr-only">{menuOpen ? 'Close menu' : 'Open menu'}</span>
        <span className="burger-bar" aria-hidden="true" />
        <span className="burger-bar" aria-hidden="true" />
      </button>
    </header>
  );
}
