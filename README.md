# SeatVision AI — See Before You Book

[![CI Pipeline](https://github.com/ihebhafsia/SeatVision-AI/actions/workflows/ci.yml/badge.svg)](https://github.com/ihebhafsia/SeatVision-AI/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Venue: Santiago Bernabéu](https://img.shields.io/badge/Venue-Estadio_Santiago_Bernab%C3%A9u-purple.svg)](docs/DATA_AUDIT.md)

**SeatVision AI** is an open-source, decision-support platform designed to help football fans evaluate stadium sightlines, calculate UEFA/FIFA C-values, inspect 3D simulated seat viewpoints, and assess ticket pricing fairness for the **Estadio Santiago Bernabéu** in Madrid, Spain.

> [!IMPORTANT]
> **Data Integrity Guarantee:** SeatVision AI strictly rejects data fabrication. All stadium geometry, viewpoints, and pricing tiers carry explicit confidence ratings (`verified`, `estimated`, `demo`, or `unknown`) and complete audit provenance. It is an independent decision-support tool, not an official Real Madrid C.F. product or ticket broker.

---

## Architecture Overview

SeatVision AI is organized as a modular monorepo:
- **`apps/web`**: Next.js 14 App Router, TypeScript, Tailwind CSS, shadcn/ui, Three.js / React Three Fiber.
- **`apps/api`**: ASP.NET Core 8 Web API, Entity Framework Core, PostgreSQL with Npgsql.
- **`services/ai`**: Local Python service for local Ollama LLM seat recommendation and deterministic MCDA.
- **`assets/stadium`**: Parametric procedural Blender scripts and optimized WebGL GLB assets (<15MB budget).
- **`docs/`**: Comprehensive data audit, architecture records (ADRs), progress reports, and phase documentation.

```
                    +------------------------------------+
                    |        SeatVision Web App          |
                    |     (Next.js 14 / Three.js)        |
                    +-----------------+------------------+
                                      |
                      HTTP / REST API | (JSON / RFC 7807)
                                      v
                    +------------------------------------+
                    |        SeatVision API Service      |
                    |        (ASP.NET Core 8.0)          |
                    +--------+------------------+--------+
                             |                  |
                    SQL      |                  | Internal IPC
                             v                  v
                    +----------------+  +----------------+
                    |   PostgreSQL   |  |   Ollama / AI  |
                    |    (v16.x)     |  | (Local / MCDA) |
                    +----------------+  +----------------+
```

---

## Quickstart (Local Development)

### Prerequisites
- Node.js 22+ & pnpm 10+
- Docker & Docker Compose
- .NET 8.0 SDK (optional if using Docker)

### 1. Clone & Configure
```bash
git clone https://github.com/ihebhafsia/SeatVision-AI.git
cd SeatVision-AI
cp .env.example .env
```

### 2. Run Entire Stack with Docker Compose
```bash
docker compose up -d
```
- **Web Application:** `http://localhost:3001`
- **Backend API Swagger:** `http://localhost:5001/swagger`
- **API Health Check:** `http://localhost:5001/api/v1/health`
- **PostgreSQL:** `localhost:5433` (`user: seatvision`, `db: seatvision`)

### 3. Run Web App Locally
```bash
pnpm install
pnpm --filter @seatvision/web dev
```

The Phase 03 stadium map is available at `http://localhost:3001/stadium`. It loads section
records through the `/api/v1/stadiums/{stadiumId}/sections` API and clearly labels unavailable
data when the API or database is offline.

Phase 04 provides an original simplified stadium GLB at
`/assets/stadium/bernabeu-2024-v1.glb`. Regenerate it with `pnpm asset:stadium`.

The stadium page provides a lazy-loaded 3D explorer with orbit, zoom, reset, and database-backed
section selection alongside the accessible 2D map. WebGL-unavailable environments can switch to
the 2D view; the model is illustrative, not survey-grade.

---

## Testing & Quality Assurance
```bash
# Frontend Unit & Component Tests (Vitest)
pnpm --filter @seatvision/web test

# Frontend Build
pnpm --filter @seatvision/web build

# Backend API Tests (.NET)
dotnet test tests/SeatVision.Api.Tests/SeatVision.Api.Tests.csproj
```

---

## Documentation Links
- [Data Availability & Licensing Audit](docs/DATA_AUDIT.md)
- [System Architecture](docs/ARCHITECTURE.md)
- [Implementation Progress Tracker](docs/PROGRESS.md)
- [Phase 01 Completion Report](docs/phases/PHASE-01.md)
- [Architecture Decision Records (ADRs)](docs/adr/)
- [Data Source Manifest](data/source-manifest.json)
