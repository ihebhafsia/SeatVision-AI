# CineVision AI — Data Sources

CineVision currently uses original procedural geometry and synthetic demo records. No real cinema
inventory or pricing is claimed.

## Active Phase 5 sources

| Source | Status | Use |
|---|---|---|
| Procedural Three.js geometry | Active | Original 150-seat auditorium |
| Deterministic CinemaSeeder | Active | Demo auditorium, 150 seat IDs, zones, and ticket prices |
| OpenStreetMap/Nominatim | Future only | Authorized cinema location discovery |
| Official cinema APIs or feeds | Future only | Licensed movies, screenings, inventory, and prices |

## Source rules
- Public visibility does not imply reuse permission.
- Record source URL, retrieval time, coverage, license, confidence, and limitations.
- Keep demo screenings and prices explicitly labeled.
- Never scrape authentication-protected inventory or bypass access controls.

## Pricing rules
- No live or historical cinema prices are fabricated.
- Use labeled EUR demo prices until an authorized feed or manual import exists.
- Store currency, price, fees, availability, source, observation time, and confidence.
