# CineVision AI — Data Sources

CineVision currently uses original procedural geometry and synthetic demo records. No real cinema
inventory or pricing is claimed.

## Active Phase 8 sources

| Source | Status | Use |
|---|---|---|
| Procedural Three.js geometry | Active | Original simulated 150-seat auditorium |
| Deterministic CinemaSeeder | Active | Demo auditorium, seats, sample movies/screenings, and simulated ticket offers |
| OpenStreetMap/Nominatim | Future only | Authorized cinema location discovery |
| Official cinema APIs or feeds | Not connected | Requires an explicitly authorized provider, terms, and credentials |

## Source rules
- Public visibility does not imply reuse permission.
- Record source URL, retrieval time, coverage, license, confidence, and limitations.
- Keep demo screenings and prices explicitly labeled.
- Never scrape authentication-protected inventory or bypass access controls.
- Do not accept external price imports until an authorized source and protected import workflow are approved.

## Pricing rules
- No live or historical cinema prices are fabricated.
- Use labeled EUR demo prices until an authorized feed or manual import is approved.
- Store currency, price, fees, availability, source, observation time, and confidence.
- Mark real offers stale after six hours; simulated data must remain labeled as simulated regardless of age.
