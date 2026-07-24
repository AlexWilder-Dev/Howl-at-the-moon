# Howl at the Moon — "The Print Run"

Site concept: a screen-print studio printing tonight's posters live as you
arrive at each one. Six scenes, six ink pairs, one moon that waxes across the
run and docks — full — at the end.

An independent neighbourhood pub in Hoxton. 178 Hoxton Street, London N1 5LH.
All content verified against https://www.hoxtonpub.com — see `SHOWBILL.md` for
the full scene-by-scene print order and `CONTENT-TODO.md` for the three things
the client still owes us (Tebi URL, menu detail, quiz day).

## Stack

Next.js (App Router) + TypeScript + Tailwind v4, GSAP (ScrollTrigger, Flip) +
Lenis. Front-end only, mock booking data, statically exported — no server.

## Run it

```bash
npm install
npm run dev              # http://localhost:3000
npm run build            # static export → out/
npx serve out            # preview the export
```

`next start` does not apply here: `output: 'export'` means the build emits
plain files, so serve `out/` with anything.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds and
publishes `out/` to GitHub Pages:

**https://alexwilder-dev.github.io/Howl-at-the-moon/**

Because that is a project page, the site lives under a path prefix rather than
a domain root. The workflow sets `NEXT_PUBLIC_BASE_PATH=/Howl-at-the-moon`;
Next rewrites its own `_next/*` URLs from it, and `lib/asset.ts` applies it to
the hand-written `/img/...` and `/grain.png` paths. Anything referencing
`public/` should go through `asset()` — a bare `/foo.png` will 404 on Pages
while still working in dev. To move the site to a domain root, drop that env
var and the paths collapse back to `/`.

## Where things live

- `lib/springs.ts` — the ONE physics language: three damped harmonic
  oscillators expressed as GSAP eases (durations derived from analytic settle
  time), a retargetable `SpringValue` integrator, scrub constants, `drift(n)`
  ambient subharmonics, the reduced-motion guard and the shared idle-aware
  ticker.
- `lib/print.ts` — the print vocabulary: squeegee wipe, stamp (with
  misregistration kiss), wheatpaste, self-typing mono, drawn annotations.
- `components/stage/StageContext.tsx` — the scene state machine (ARRIVE /
  HOLD / FLOW, directed navigation, beat handling, instant reversals).
- `components/scenes/` — the six posters.
- `lib/content.ts` — every printed fact, single source of truth.
- `lib/mark.json` — their wordmark traced to SVG paths (H · shamrock · W · L
  as independent glyphs).
- `lib/map.json` + `components/scenes/StreetMap.tsx` — the neighbourhood plate.
  Geometry is real OpenStreetMap data (© OSM contributors, ODbL) flattened to
  SVG paths once, offline: no tiles, no key, no runtime request. Coordinates
  are metres from the pub's own OSM building centroid, so 1 unit = 1 metre and
  the marker lands on the door rather than near it.

## Accessibility & fallbacks

`prefers-reduced-motion` collapses the stage to a plain scrolling document
with every poster in its final state; the same document is what no-JS visitors
and crawlers get. Keyboard drives the whole show (arrows / PgUp / PgDn / Home /
End, Escape closes the menu). All six palette pairs clear WCAG 4.5:1.
