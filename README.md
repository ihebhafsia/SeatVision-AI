# CineVision AI

**Choose your seat. Preview your experience.**

CineVision AI is an intelligent cinema seat visualization platform. Phase 5 provides a
procedural 150-seat Three.js auditorium with 10 rows, 15 seats per row, aisle spacing,
elevated seating, a cinema screen, walls, ceiling, floor, and Standard/Premium/VIP zones.

> Geometry and EUR prices are simulated demo data. No real cinema, live inventory, or exact
> venue seat view is represented or claimed.

## Run locally

```bash
pnpm install
pnpm dev:web
pnpm build:web
pnpm test:web
```

The cinema preview is available at `http://localhost:3001/cinema`. Choose a seat by clicking it
in the model or using the selector, then choose **Preview from this seat** for the simulated
screen-facing view. Look-around is intentionally limited.

Docker stack:

```bash
docker compose up -d
```

- Web: `http://localhost:3001`
- API: `http://localhost:5001`
- Swagger: `http://localhost:5001/swagger`
- PostgreSQL: `localhost:5433`

## Active pages

- `/` — CineVision landing page
- `/cinema` — procedural auditorium, seat selection, and simulated camera preview

Planned pages include movies, screenings, seat preview, comparison, recommendations,
booking, and administration.

## Validation

```bash
pnpm --filter @cinevision/web test
pnpm --filter @cinevision/web exec tsc --noEmit
pnpm --filter @cinevision/web build
```

Historical SeatVision stadium reports remain available under `docs/phases/`.
