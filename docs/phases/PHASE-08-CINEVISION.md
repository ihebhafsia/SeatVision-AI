# Phase 08 — Movies, Screenings and Smart Pricing

**Status:** BLOCKED — core browsing and demo price comparison are implemented; authorized imports require a provider/source approval and protected workflow.
**Product:** CineVision AI

## Implemented

- Split the TMDB movie/trailer/showtime catalogue (`/cinema`) from the seat-selection and fixed-view auditorium (`/cinema/auditorium`); selection details and TMDB artwork pass to the auditorium route.
- Display the selected movie's TMDB backdrop on the procedural cinema screen, with its poster as a fallback and a non-fatal texture-loading fallback.
- Changed seat selection to open that seat's fixed viewpoint immediately; removed camera movement controls.
- Reduced the fixed 3D preview height and removed the redundant VIP/Premium/Standard zone summary cards; seat-specific zone, demo price, comfort details, and selection summary remain available.
- Added `GET /api/v1/cinema/movies` for the seeded movie catalog.
- Extended paginated `GET /api/v1/cinema/screenings` with optional `movieId` filtering and per-zone ticket offer summaries.
- Price summaries include currency, min/max current price, simulation/stale flags, source, confidence, latest observation time, and available/unavailable counts.
- Added two explicitly synthetic sample films, screenings, and seat-price sets using an additive, repeatable seeder. Existing cinema records are retained.
- Added a movie and screening browser to `/cinema` with zone price comparison.
- The UI explicitly distinguishes simulated, stale (over six hours), unavailable, and unreported inventory; API failures are surfaced instead of replaced by fabricated catalog values.

## Validation

- `pnpm --dir apps/web test` — PASS (29 tests), including route handoff, selected-movie artwork fallback, fixed seat view, and compact layout.
- `pnpm --dir apps/web exec tsc --noEmit` — PASS.
- `pnpm --dir apps/web build` — PASS; `/cinema` is statically generated and `/cinema/auditorium` is server-rendered on demand.
- Real-browser verification and screenshots — BLOCKED: the local Next.js development server cannot start because the installed Next.js package is missing `dist/pages/_app`; package restoration did not persist reliably in the shared local pnpm store. No screenshot or recording is claimed.
- Web tests cover catalog rendering, simulated/stale/unavailable offer states, and API error presentation.
- Added API tests for demo seeding, idempotency, movie listing, screening filtering, and price-offer provenance. They could not be run: no .NET SDK is installed in this environment.
- The local pnpm store contained mutated/incomplete packages. Restored the frozen dependencies into an isolated temporary store; no dependency manifest or lockfile changes were made.

## Remaining blocker

- No authorized cinema pricing provider, license/terms, credentials, or user-supplied import format was specified.
- The API has no authentication/authorization layer suitable for a price-write endpoint. No unauthenticated import endpoint or scraping integration was added.
- Before enabling imports, approve a provider and import method (for example a licensed provider API or an authorized user-supplied file) and define who may import it.

## Limitations

- Current catalog and prices are synthetic demo records, not real films, showtimes, offers, or inventory.
- Staleness uses a six-hour threshold for non-simulated offers; this is a product heuristic, not a provider guarantee.
- No booking or reservation is possible.
