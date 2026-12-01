# Phase 05 Pivot Report — SeatVision to CineVision

**Status:** BLOCKED — frontend/procedural conversion complete; backend Docker and remote publishing require verification
**Timestamp:** December 2026

## Migration strategy

The project was preserved in place on branch `feat/cinevision-phase-05-pivot`, with a backup branch
at `backup/pre-cinevision-pivot-20261130`. Stadium implementation history remains in Git commits
and historical reports. Active stadium source and routes were removed rather than repurposed silently.

## Reused

- Next.js 14 monorepo shell
- React Three Fiber and Drei infrastructure
- ASP.NET Core 8 API foundation
- EF Core/PostgreSQL foundation
- Vitest, Testing Library, Docker, and CI structure
- Provenance/confidence conventions

## Modified

- Landing page and navigation now use CineVision branding.
- API health response is named CineVision.
- Docker Compose names were updated to CineVision services.
- Master plan and data source documentation now describe the cinema roadmap.

## Removed from active source

- `/stadium` route
- Stadium React Three Fiber/map components
- Stadium GLB and procedural stadium generator
- Stadium API controllers, models, and seed tests
- Stadium-specific active unit tests

## Added

- `/cinema` procedural Three.js auditorium
- 150 deterministic seat IDs across 10 rows and 15 seats
- Standard, Premium, and VIP zone colors and demo prices
- Cinema EF domain models and additive PostgreSQL migration SQL
- Cinema seeder and API controller
- Cinema layout and component tests

## Validation

- Frontend Vitest: 8 tests passed across 4 test files.
- Frontend TypeScript: `pnpm --filter @cinevision/web exec tsc --noEmit` passed.
- Production Next.js build: passed and generated `/` and `/cinema`.
- Browser smoke test: `/cinema` loaded with a 926×618 canvas and rendered 150-seat zone summaries.
- Only a browser 404 for `favicon.ico` was observed; a replacement app icon was added.
- Docker Desktop was unavailable, so API image validation could not run.

## Limitations

- No real cinema or movie inventory
- No live pricing or booking
- No exact verified auditorium dimensions
- No seat-camera view until Phase 6
- No paid assets or external data feeds
