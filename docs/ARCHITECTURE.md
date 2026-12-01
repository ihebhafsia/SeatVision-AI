# CineVision AI — System Architecture

## Core principles

- Modular monolith: Next.js web app, ASP.NET Core API, PostgreSQL, optional local AI service.
- Original procedural Three.js auditorium with no external GLB or paid asset dependency.
- Additive database conversion that preserves existing repository and database data.
- Every demo price and geometry value is explicitly identified as simulated or demo.
- Deterministic cinema logic remains authoritative; AI remains an optional future explainer.

## Active web experience

- `/` — CineVision product overview.
- `/cinema` — responsive procedural 3D auditorium with orbit, zoom, reset, and WebGL fallback.
- Seat layout helper generates 150 stable IDs: A-01–A-15 through J-01–J-15.
- VIP: rows A–B, Premium: rows C–F, Standard: rows G–J.
- Simulated prices: VIP EUR 21, Premium EUR 15, Standard EUR 11.

## API domain

- `CinemaAuditorium`
- `SeatingZone`
- `CinemaSeat`
- `Movie`
- `MovieScreening`
- `CinemaTicket`

The API exposes:

- `GET /api/v1/cinema/auditoriums/{slug}`
- `GET /api/v1/cinema/screenings`

The cinema migration is additive and uses `CREATE TABLE IF NOT EXISTS` SQL. It does not drop
historical stadium tables or data.

## Future phases

Phase 6 adds seat-camera simulation. Phase 7 adds visibility and comfort scoring. Phase 8 adds
movie and screening data. Phase 9 adds deterministic plus optional local-AI recommendations.
