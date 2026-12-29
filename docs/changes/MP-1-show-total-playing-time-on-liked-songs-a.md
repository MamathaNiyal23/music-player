# MP-1

## Summary
Show total playing time on Liked Songs and albums

## What changed
- New `utils/formatSummary.ts` with `formatListSummary(songs)`.
- Used in `LikedSongsScreen`, `AlbumDetailScreen`, `SystemAlbumScreen`.

## Decisions
- Total rounds to nearest minute, minimum 1 min when non-zero; whole hours read "1 hr".
- No time shown when the list is empty or all durations are 0.

## How each criterion is met
1-2. The three screens render `formatListSummary`. 3-4. Formatter cases (checked by script). 5. Lists are derived via useMemo from store state, so the text recomputes.

## How to verify
On a device: open Liked Songs and an album; like/unlike and add/remove songs; check the text.

## Tests
The project has no test runner. A throwaway script checked: 0 songs → "0 songs"; 1×3 min → "1 song · 3 min"; 48 min; 30+35 min → "2 songs · 1 hr 5 min"; 60 min → "1 song · 1 hr"; duration 0 → "1 song". `tsc --noEmit` and `expo lint` clean.

## Docs updated
None needed.

## Open questions
None.
