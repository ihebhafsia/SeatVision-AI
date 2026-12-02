# CineVision AI

**Choose your seat. Preview your experience.**

CineVision AI is an intelligent cinema seat visualization platform. The current `/cinema`
experience includes a movie/screening catalog, simulated zone-price comparison, estimated seat
visibility and comfort, and a procedural 150-seat Three.js auditorium with 10 rows, 15 seats per
row, aisle spacing, elevated seating, a screen, walls, ceiling, floor, and Standard/Premium/VIP zones.

> Geometry and EUR prices are simulated demo data. No real cinema, live inventory, or exact
> venue seat view is represented or claimed.

## Run locally

```bash
pnpm install
pnpm dev:web
pnpm build:web
pnpm test:web
```

The cinema experience is available at `http://localhost:3001/cinema`. Run the Docker stack to
load the demo movie/screening catalog and simulated zone prices. If the API or database is
unavailable, the page reports that rather than inventing catalog data. The auditorium includes
transparent seat recommendations with price/visibility constraints. Choose a seat by clicking it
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
- `/cinema` — movie/screening catalog, price comparison, procedural auditorium, seat selection,
  and simulated camera preview

Planned pages include recommendations, booking, and administration. Live price imports are not
connected; an authorized source and protected import workflow are required first.

## Validation

```bash
pnpm --filter @cinevision/web test
pnpm --filter @cinevision/web exec tsc --noEmit
pnpm --filter @cinevision/web build
```

Historical SeatVision stadium reports remain available under `docs/phases/`.
