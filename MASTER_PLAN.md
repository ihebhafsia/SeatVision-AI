# CineVision AI — Master Implementation Plan

**Target:** A free, open-source intelligent cinema seat preview and decision platform.
**Tagline:** Choose your seat. Preview your experience.

## Product direction
CineVision helps users choose a movie, screening, and seat, preview a simulated cinema auditorium,
compare clearly labeled demo prices, and receive grounded recommendations. Exact cinema data and
live inventory require licensed sources and are not claimed in this MVP.

## Historical work
Stadium phases 01–05 remain in Git history and on the
`backup/pre-cinevision-pivot-20261130` branch. Historical reports under `docs/phases/` are preserved
as audit records and must not be rewritten to erase prior implementation history.

## Active roadmap

### Phase 5 — Project conversion and procedural 3D cinema
- Preserve the monorepo, PostgreSQL, ASP.NET Core, Next.js, Three.js, tests, and CI foundations.
- Convert active domain concepts to cinema auditoriums, seating zones, seats, movies, screenings, and tickets.
- Generate 150 demo seats: 10 rows of 15 seats, elevated rows, aisles, screen, walls, ceiling,
  floor, lighting, and VIP/Premium/Standard zones.
- Use unique IDs A-01 through J-15 and explicitly label geometry and prices as simulated.

### Phase 6 — Interactive seat selection and camera simulation
- Map a selected seat to a camera position and aim toward the screen.
- Use 1.2 m seated eye height and 75-degree horizontal field of view.
- Add limited look-around and an honest seat-level simulation label.
- Provide both direct 3D seat picking and an accessible seat selector.
- Handle missing seat geometry without implying venue-verified positions.

### Phase 7 — Screen visibility and comfort scoring
- Estimate visible screen coverage by sampling screen sight lines and checking seat-back obstruction.
- Report screen distance and horizontal/vertical viewing angles for the selected seat.
- Compute an explainable demo comfort score from sampled visibility, viewing angles, and distance.
- Clearly disclose that results use generated geometry and are not venue-verified or ergonomic guarantees.

### Phase 8 — Movies, screenings and smart pricing
- Add movie/screening browsing and authorized price imports.
- Mark stale, unavailable, or simulated offers clearly.

### Phase 9 — AI seat recommendation
- Add optional local AI with deterministic fallback ranking.
- Ground every explanation in database values and hard constraints.

### Phase 10 — Booking system and admin dashboard
- Add protected admin workflows and any authorized local booking flow.
- Implement audit records, validation, and safe imports.

### Phase 11 — Testing, optimization and MVP deployment
- Run complete browser, API, migration, accessibility, and responsive validation.
- Package reproducible Docker deployment and verify the MVP.

## Data integrity
- No real cinema affiliation or exact-seat claim.
- No fabricated availability or live prices.
- Store source, confidence, timestamp, and limitations.
- Database conversion must be additive and must not destroy existing stadium data.
