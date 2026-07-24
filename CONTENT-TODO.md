# CONTENT-TODO — what the client should supply

Nothing on the page looks placeholder; unknowns are handled in voice. To replace
the in-voice copy with specifics, we need:

1. **Tebi reservations URL** — the booking scene's "Finish on Tebi ↗" CTA
   currently points at hoxtonpub.com and is marked `TODO(client)` in
   `lib/content.ts`. Swap in the real Tebi reservations link.
2. **Thrift Taco menu detail** — dishes + prices (or a link to a hosted menu).
   Today the tacos scene says, in voice: "Menu? Ask at the bar. Or stalk
   @thrift_taco ↗."
3. **Quiz night day + time** — scene 04 currently prints "Quiz — yes. Day?
   Ask at the bar."
4. *(Nice to have)* Higher-resolution originals of the photography (taco shot,
   session table, dog with the Guinness, sports crowd, branded pint) — current
   images are pulled from hoxtonpub.com at up to ~1000px.
