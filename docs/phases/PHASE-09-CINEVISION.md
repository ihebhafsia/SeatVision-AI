# Phase 09 — Seat Recommendations

**Status:** COMPLETE — deterministic MVP recommender
**Product:** CineVision AI

## Implemented

- Added deterministic ranking from Phase 7 comfort and visibility estimates and simulated seat prices.
- Supports balanced (70% comfort / 30% price value), comfort-first, and lowest-demo-price priorities.
- Applies maximum simulated-price and minimum sampled-visibility constraints before ranking.
- Shows the top three eligible seats with seat ID, zone, score, comfort estimate, visibility sample, and simulated price.
- Selecting a recommendation selects that seat in the existing auditorium selector and camera flow.
- Provides an explicit no-results message when no seats meet the hard constraints.
- Discloses that recommendations are heuristics, prices are simulated, and inventory is unknown.

## Validation

- `pnpm --filter @cinevision/web test` — passed: 5 test files, 19 tests.
- `pnpm --filter @cinevision/web exec tsc --noEmit` — passed.
- `pnpm --filter @cinevision/web build` — passed. The first attempt exposed a missing local Next.js worker package; `pnpm install --force --frozen-lockfile` restored the existing locked dependencies without changing package manifests or the lockfile.
- Production-browser check — passed: choosing F-08 selected it in the seat selector, opened its simulated seated view, and returned to the auditorium.
- The movie/screening API returned HTTP 500 because the backend is not running. The web UI surfaced the failure; API build and tests could not be run because this environment has no .NET SDK. Phase 08 remains blocked.

## Limitations

- Recommendations run deterministically in the browser; no local AI model or remote AI service is configured.
- Input geometry and prices are synthetic; recommendations are not tied to real availability or a booking.
- Score weights express demo priorities, not validated user preference or accessibility standards.
- This phase completes the transparent deterministic MVP recommender, not a trained or generative AI integration.
