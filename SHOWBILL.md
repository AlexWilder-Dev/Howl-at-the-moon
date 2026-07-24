# SHOW BILL — "THE PRINT RUN"
### Howl at the Moon, 178 Hoxton Street — six posters, printed live, in order.

The viewport is the press bed. Every scene is a poster MADE in front of the visitor:
squeegee wipe lays the colour field → display type stamps down (with a 3px
misregistration kiss in the second colour) → photos wheatpaste on with torn edges →
mono captions type themselves → annotations draw on. The moon threads all six prints
and docks, full, at the end.

**Palette finals (contrast-verified, lightness-only adjustments):**

| # | Pair | bg | fg | ratio |
|---|------|----|----|-------|
| 1 | MOONRISE | `#191A2E` | `#E9B658` | 9.20:1 |
| 2 | SPICE BAG | `#C6441D` (was #D6491F) | `#FFF4E6` (was #FFF1DE) | 4.55:1 |
| 3 | THE SESSION | `#1D6B3C` | `#F6CFE0` | 4.63:1 |
| 4 | THE POUR | `#0E0D0B` | `#F2E9DC` | 16.15:1 |
| 5 | GOLDEN HOUR | `#E9B658` | `#0E0D0B` | 10.45:1 |
| 6 | LAST ORDERS | `#C9C3E6` | `#392046` | 8.46:1 |

All pairs ≥4.5:1, so mono/body and display both clear their floors everywhere.

**Type:** Bricolage Grotesque 800 (display — fatter and happier than Archivo at 20vw)
· Space Mono 400/700 (every small thing: captions, stubs, hours, UI).

---

## Scene-by-scene print order

### 01 · HOWL — ARRIVE · MOONRISE
Cold open on load.
1. Squeegee bar sweeps down; ink-navy field lays behind it.
2. The traced H☘WL wordmark STAMPS (scale 1.07→1, gold, with navy-offset misreg
   duplicate kissing 3px off), shamrock lands a beat late with a little spin.
3. Voice line types itself in mono: "An independent neighbourhood pub in Hoxton…"
4. Hours print small at the foot in one mono line; an underline draws beneath "Hoxton".
5. The moon rises from below the foot line — thin crescent, gold.
Ambient: moon breathes (drift 6), grain shimmers, shamrock rocks ±2° (drift 5).
Out: the finished print is pulled off the top of the bed (lift + −3.5° rotation).

### 02 · TACOS — ARRIVE · SPICE BAG
1. Wipe lays chilli field.
2. TACOS stamps at ~26vw, cropped by both frame edges, baseline tilted −2°.
3. Taco photo (real Thrift Taco shot) wheatpastes on the right, torn edges, +2.5° —
   full colour (the food sells itself).
4. Mono types: "Thrift Taco, our resident kitchen. Seven days."
5. "SEVEN DAYS A WEEK" rubber-stamp chip slaps on at an angle.
6. Hand-drawn arrow draws toward the link: "Menu? Ask at the bar. Or stalk @thrift_taco ↗"
Ambient: photo floats on drift(4); arrow re-draws every drift(8).
Moon: small quarter, upper left.

### 03 · SEISIÚN — ARRIVE (auto-choreographed) · THE SESSION
Client note applied: landing on the poster starts the whole print — no
per-scroll-tick beats. Sequence, all automatic: wipe → SEISIÚN stamps across
the top (pink misreg) → "SAT 2–4PM" stub → "SUN 6–8PM" stub at an opposing
angle → session photo pastes up DUOTONED green/pink → mono types "Fiddle,
bodhrán, tin whistle…" → "Want a seat? Ring us — 020 7688 1970." with the
beer-mat circle drawing around the number.
Ambient: stubs micro-drift on subharmonics; grain.

### 04 · ALSO TRUE — ARRIVE (auto-choreographed) · THE POUR
Client note applied: one scroll lands the poster, then everything prints in
one at a time on its own: wipe → "ALSO TRUE:" types → RUGBY / QUIZ / BEER /
DOGS stamp in sequence with their mono tails (sport photo pastes with RUGBY,
duotoned stout/cream) → the dog-with-a-Guinness photo SLAPS on big last (their
best image, full colour), rotated −3°, torn edges, overlapping the stack.
Moon: waxing gibbous, high right — cream on stout, the poster's second moon.

### 05 · BOOK — ARRIVE · GOLDEN HOUR
1. Wipe lays gold.
2. BOOK stamps at ~30vw behind/left; the moon slides BEHIND it — stout-coloured,
   nearly full: the eclipse poster.
3. Booking card prints on like a gig ticket (paste-up + stamp): a compact
   Tebi-style flow, four steps — guests → date → time → confirm — FLIP-animated
   between steps, perforated tear-off edge, punch-hole step dots.
4. Mono line on the card: "Books via Tebi." CTA links out (client URL is a
   code TODO; nothing placeholder-looking renders).
5. Pint photo (their branded glass) pastes small at the foot, duotone gold/stout.
Booking a table here should feel like getting gig tickets.

### 06 · FIND US — FLOW · LAST ORDERS
Entry: wipe lays dawn lilac; "178 HOXTON STREET" prints huge, three cropped lines
(178 / HOXTON / STREET), plum with lilac misreg.
Then the only conventionally scrolling read on the site (Lenis-smoothed inner
flow, scrubbed reveals as items enter):
- N1 5LH · Map ↗ (Google Maps) · +44 20 7688 1970 (tel)
- Instagram ↗ · TikTok ↗ (both @howlhoxton) · kitchen @thrift_taco ↗
- Full hours table: Mon–Thu 12pm–11pm · Fri 12pm–1am · Sat 12pm–1am · Sun 12pm–11pm
- Party photo pastes small on the way down (last-orders energy).
- The moon DOCKS: scroll scrubs it to the centre above the credit line, phase
  completes to full. "© HOWL AT THE MOON" prints. The run is complete.
Scrolling up from the top of the flow returns to scene 05 (with edge resistance
so you never fall out by accident).

---

## Stage mechanics (all scenes)
- **Directed navigation:** wheel / swipe / arrows / PgDn / menu links all drive one
  scene state machine. One gesture = one scene, hard: after a wheel-driven step,
  same-direction momentum is ignored until the stream goes quiet (a real gesture
  break), so nothing ever shoots past. Springs are `snappy`/`soft` — every
  transition well under a second of feel. Direction reversals mid-transition
  reverse the timeline instantly. Only deliberate key presses may queue one
  ahead. URL hash tracks the scene.
- **Transition out (down):** current print lifts off the top of the bed while the
  next one is squeegeed in beneath it. **Up:** the previous finished print slides
  back down over the stage.
- **THE HOWL:** clicking any shamrock (nav mark or hero mark) — moon pulses, a mono
  "awoooo" ripples out of it, and the current scene RE-PRINTS in the next palette
  in the cycle, fast. Instant palette swap under reduced motion.
- **Menu:** full-stage print in the current palette (inverted pair), listing
  Food · Sessions · Sport · Book · Find us · Instagram ↗ in display type.
  Two taps from anywhere to anywhere.
- **Mobile:** same machine driven by swipes; one paste-up per scene, cheaper
  effects (wipe + stamp + paste only), type still fills the width; moon is a small
  fixed badge that still completes; HOLD beats advance per swipe.
- **Reduced motion:** no stage — the six posters render as plain stacked sections,
  final state, native scroll, instant palette per section.

## Mode audit (no dead moments)
- ARRIVE ×3 (01, 02, 05), HOLD ×2 (03 ×3 beats, 04 ×5 beats), FLOW ×1 (06) — all
  three modes genuinely used.
- Every scene holds ambient life while idle: grain shimmer + at least one drifting
  element + the moon breathing.

## §11.3 Critique (pre-build)
- **(a) Wix test:** each scene's tell — 01 traced mark stamping with live misreg;
  02 frame-cropped 26vw type over torn-edge paste-up; 03 beat-driven ticket stubs;
  04 stamping list + photo slap choreography; 05 FLIP ticket flow with eclipse
  moon; 06 scroll-scrubbed moon dock. None reproducible in a template editor.
- **(b) Speed:** transitions ≤ ~0.82s (soft settle), beats ≤ ~0.45s (snappy);
  reversals honoured instantly; fast flick skips HOLD beats.
- **(c) Accuracy:** every printed fact traces to §2; unknowns are in-voice lines
  ("Ask at the bar", "Books via Tebi"); mock booking clearly links out; no
  "coming soon" anywhere.
- **(d) Mobile:** designed as its own show (fewer layers, full-width type,
  badge moon), not a shrink.
