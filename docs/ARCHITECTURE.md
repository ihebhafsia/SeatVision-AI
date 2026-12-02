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
- Seat selection works by clicking a generated seat or choosing an ID from the accessible selector.
- The Phase 6 camera uses a 1.2 m seated-eye offset and targets the simulated screen.
- A 75-degree horizontal FOV is converted to the perspective camera's vertical FOV using viewport aspect.
- Look-around controls clamp yaw to ±15 degrees and pitch to ±8 degrees; the simulated preview is not a real venue view.
- Phase 7 samples 35 sight lines over the screen and checks intersection with seat-back boxes in earlier rows.
- Selected-seat estimates include clear screen sample, distance, horizontal/vertical angle, and a 0–100 demo comfort heuristic.
- The comfort heuristic combines visibility (50%), viewing-angle estimate (30%), and distance estimate (20%); it is not an ergonomic standard or real-venue guarantee.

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
