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
- Keep the selected-seat camera fixed with no orbit or look controls, and show an honest seat-level simulation label.
- Provide both direct 3D seat picking and an accessible seat selector.
- Handle missing seat geometry without implying venue-verified positions.

### Phase 7 — Screen visibility and comfort scoring
- Estimate visible screen coverage by sampling screen sight lines and checking seat-back obstruction.
- Report screen distance and horizontal/vertical viewing angles for the selected seat.
- Compute an explainable demo comfort score from sampled visibility, viewing angles, and distance.
- Clearly disclose that results use generated geometry and are not venue-verified or ergonomic guarantees.

### Phase 8 — Movies, screenings and smart pricing
- Browse films from TMDB (now playing, popular, upcoming, search, genres, and movie details) through a server-side cached proxy.
- Retrieve official trailers from TMDB and play them with YouTube's official IFrame Player API; provide a no-trailer/error fallback and required attribution.
- Keep catalogue, embedded trailer, and simulated showtime selection on `/cinema`; continue to a separate `/cinema/auditorium` seat-selection and fixed-view page.
- Carry the selected movie and screening into the auditorium and display the movie backdrop on the cinema screen, falling back to its poster.
- Continue to clearly labeled demo cinemas, showtimes, and zone prices until an authorized screening/pricing source is available.
- Browse screenings from the cinema API, including screening details and provenance.
- Compare zone-level offers with currency, source, observation time, and availability counts.
- Label simulated, stale (older than six hours), and unavailable inventory clearly.
- Enable imports only through an explicitly authorized source and protected workflow; do not scrape or expose an unauthenticated write endpoint.

### Phase 9 — AI seat recommendation
- Rank seats deterministically from the generated seat metrics and labeled price data.
- Let users prioritize balanced value, comfort estimate, or lowest demo price, with hard price and visibility constraints.
- Explain every recommendation using its comfort, sampled visibility, and simulated price inputs.
- Keep any future local AI optional; it must not override hard constraints or claim real availability.

### Phase 10 — Booking system and admin dashboard
- Build real reservations only after a cinema, showtime, seat-inventory, and payment provider is authorized; the current UI demo does not reserve seats or take payment.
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
