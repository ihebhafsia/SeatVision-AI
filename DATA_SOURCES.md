# CineVision AI — Data Sources

CineVision currently uses original procedural geometry and synthetic demo records. No real cinema
inventory or pricing is claimed.

## Active Phase 8 sources

| Source | Status | Use |
|---|---|---|
| TMDB API | Active, server-side credentials required | Movie lists, search, genres, details, and trailer metadata; cached through the Next.js proxy |
| YouTube IFrame Player API | Active | Plays TMDB-listed YouTube trailers; CineVision does not host video |
| Procedural Three.js geometry | Active | Original simulated 150-seat auditorium |
| Deterministic CinemaSeeder | Active | Demo auditorium, seats, sample movies/screenings, and simulated ticket offers |
| OpenStreetMap/Nominatim | Future only | Authorized cinema location discovery |
| Official cinema APIs or feeds | Not connected | Requires an explicitly authorized provider, terms, and credentials |

## Source rules
- Public visibility does not imply reuse permission.
- Record source URL, retrieval time, coverage, license, confidence, and limitations.
- Keep demo screenings and prices explicitly labeled.
- TMDB supplies movie metadata only; it does not supply or verify cinema showtimes, prices, or seat availability.
- Keep TMDB access tokens/API keys in server-side environment variables. Never add a `NEXT_PUBLIC_` prefix or commit credentials.
- Retain TMDB attribution and the disclaimer that CineVision is not endorsed or certified by TMDB.
- Never scrape authentication-protected inventory or bypass access controls.
- Do not accept external price imports until an authorized source and protected import workflow are approved.

## Pricing rules
- No live or historical cinema prices are fabricated.
- Use labeled EUR demo prices until an authorized feed or manual import is approved.
- Store currency, price, fees, availability, source, observation time, and confidence.
- Mark real offers stale after six hours; simulated data must remain labeled as simulated regardless of age.
