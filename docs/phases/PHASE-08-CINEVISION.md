# Phase 08 — Movies, Screenings and Smart Pricing

**Status:** BLOCKED — core browsing and demo price comparison are implemented; authorized imports require a provider/source approval and protected workflow.
**Product:** CineVision AI

## Implemented

- Added `GET /api/v1/cinema/movies` for the seeded movie catalog.
- Extended paginated `GET /api/v1/cinema/screenings` with optional `movieId` filtering and per-zone ticket offer summaries.
- Price summaries include currency, min/max current price, simulation/stale flags, source, confidence, latest observation time, and available/unavailable counts.
- Added two explicitly synthetic sample films, screenings, and seat-price sets using an additive, repeatable seeder. Existing cinema records are retained.
- Added a movie and screening browser to `/cinema` with zone price comparison.
- The UI explicitly distinguishes simulated, stale (over six hours), unavailable, and unreported inventory; API failures are surfaced instead of replaced by fabricated catalog values.

## Validation

- `pnpm --filter @cinevision/web test` — PASS (16 tests).
- `pnpm --filter @cinevision/web exec tsc --noEmit` — PASS.
- `pnpm --filter @cinevision/web build` — PASS; `/cinema` was statically generated.
- Web tests cover catalog rendering, simulated/stale/unavailable offer states, and API error presentation.
- Added API tests for demo seeding, idempotency, movie listing, screening filtering, and price-offer provenance. They could not be run: no .NET SDK is installed in this environment.
- The initial web build was blocked by a missing local Next.js worker package file. `pnpm install --force --frozen-lockfile` repaired the installed packages; the subsequent build passed. No dependency manifest or lockfile changes were made.

## Remaining blocker

- No authorized cinema pricing provider, license/terms, credentials, or user-supplied import format was specified.
- The API has no authentication/authorization layer suitable for a price-write endpoint. No unauthenticated import endpoint or scraping integration was added.
- Before enabling imports, approve a provider and import method (for example a licensed provider API or an authorized user-supplied file) and define who may import it.

## Limitations

- Current catalog and prices are synthetic demo records, not real films, showtimes, offers, or inventory.
- Staleness uses a six-hour threshold for non-simulated offers; this is a product heuristic, not a provider guarantee.
- No booking or reservation is possible.
