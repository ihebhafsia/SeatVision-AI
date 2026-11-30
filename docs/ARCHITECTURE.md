# System Architecture — SeatVision AI

## 1. Architectural Philosophy & Product Boundaries
SeatVision AI is architected as a modular monolith emphasizing data integrity, zero vendor lock-in, and full offline reproducibility. The system operates strictly as a decision-support platform; it does not claim to be a live ticket reseller or an official club digital twin.

### Core Tenets
1. **Zero Hallucination Policy:** Machine learning models and LLMs are never permitted to invent seats, coordinates, or prices.
2. **Deterministic Baseline:** All ranking and recommendation queries execute through deterministic multi-criteria algorithms (MCDA); AI models serve solely as grounded natural language explainers.
3. **Free & Open Standards:** Built entirely on open-source frameworks (Next.js, ASP.NET Core, PostgreSQL, Three.js, OpenStreetMap, OpenFootball).

---

## 2. Monorepo Organization
```
SeatVision-AI/
├── apps/
│   ├── web/                    # Next.js 14, Tailwind, shadcn/ui, Three.js WebGL
│   │   ├── src/app/            # App Router pages and layouts
│   │   ├── src/components/     # UI primitives and shared components
│   │   ├── src/lib/            # Client utilities and helpers
│   │   └── src/tests/          # Vitest test suite
│   └── api/                    # ASP.NET Core 8 Web API
│       ├── src/SeatVision.Api/ # Controllers, Data, Models, Services
│       └── Dockerfile          # Multi-stage container build
├── services/
│   └── ai/                     # Local Ollama & Python ML pricing evaluation
├── assets/
│   └── stadium/                # Parametric Blender scripts & multi-LOD GLB meshes
├── data/
│   ├── source-manifest.json    # Machine-readable registry of audited data sources
│   ├── README.md               # Data governance and provenance protocol
│   └── fixtures/               # Public domain test matches and section schemas
├── docs/
│   ├── DATA_AUDIT.md           # Comprehensive licensing and availability audit
│   ├── ARCHITECTURE.md         # System design and component interactions
│   ├── PROGRESS.md             # Master phase completion checklist
│   ├── adr/                    # Architecture Decision Records
│   └── phases/                 # Per-phase verification reports
├── infra/
│   └── docker/                 # Container scripts and compose configurations
├── tests/
│   └── SeatVision.Api.Tests/   # Backend xUnit integration and unit tests
├── .github/
│   └── workflows/ci.yml        # GitHub Actions continuous integration
├── docker-compose.yml          # Multi-container orchestration
└── package.json                # Monorepo workspace configuration
```

---

## 3. Component Architecture & Data Flow

### 3.1. Web Client (`apps/web`)
- **Rendering Layer:** Hybrid 2D/3D visualization. Renders interactive SVG maps with fallback for low-power devices, and WebGL Three.js scenes for volumetric 3D exploration.
- **Phase 03 2D Map:** `/stadium` provides an accessible SVG stadium map backed by `/api/v1/stadiums/{stadiumId}/sections`. Selection state, zoom, keyboard pan, loading, and unavailable-data states are implemented on the client.
- **Phase 04 Stadium Asset:** `apps/web/public/assets/stadium/bernabeu-2024-v1.glb` is an original, CC0-1.0 procedural GLB generated from SI Y-up coordinates. Source, license, limits, and geometry metadata are maintained under `assets/stadium/`.
- **Phase 05 3D Explorer:** The stadium page lazy-loads a React Three Fiber scene and GLB, shares selected database section IDs with the 2D map, and retains an explicit WebGL fallback. Orbit controls and device-pixel-ratio limits reduce rendering cost.
- **State Management:** Reactive client state with zero external SaaS dependencies.
- **API Client:** Proxies requests through `/api/v1/*` to backend services.

### 3.2. Backend API (`apps/api`)
- **Runtime:** .NET 8.0 on Kestrel HTTP server.
- **Persistence:** Entity Framework Core with Npgsql targeting PostgreSQL 16.
- **API Conventions:**
  - Standardized RFC 7807 `ProblemDetails` error responses on all error conditions.
  - OpenAPI 3.0 (Swagger) specifications at `/swagger`.
  - Comprehensive health probes at `/api/v1/health`, `/health/live`, and `/health/ready`.

### 3.3. Database Design
The relational schema encapsulates:
- `Stadium`: Primary venue metadata (WGS84 centroid, capacity, orientation).
- `GeometryVersion`: Semantic versioning of 3D meshes and section definitions.
- `Section`, `Row`, `Seat`: Hierarchical physical layout with tier classification.
- `Viewpoint`: Camera coordinates, focus targets, and pre-computed C-values.
- `Match`, `TicketOffer`: Fixtures and price observations with strict provenance.
- `VisibilityAssessment`: Detailed ray-cast breakdown and composite score.

---

## 4. Security & Compliance
- **Sandbox Compliance:** Clean separation of local development and containerized execution.
- **Secret Shielding:** Automated `.gitignore` patterns strictly prevent credential leaks.
- **CORS & Rate Limiting:** Configurable origin whitelists for cross-origin security.
