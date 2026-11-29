# SeatVision AI — Master Implementation Plan

**Target:** Working MVP for Santiago Bernabéu. **Tagline:** See Before You Book.

## Instructions to Antigravity
You are the implementation agent. Read this entire file before coding. Work on exactly one phase at a time, starting at Phase 01. Do not start the next phase without explicit user approval. Inspect existing work before changing it. Use free/open-source tools and verify licenses, including commercial use of assets. No paid API, subscription, or credit-based dependency without explicit approval. Do not claim free hosting or AI quotas are guaranteed. Do not fabricate data, test results, commits, or deployment URLs.

### Mandatory phase completion protocol
1. Implement the phase scope and acceptance criteria; avoid unrelated changes.
2. Run relevant lint, type checks, builds, unit/integration tests and browser tests. Record actual commands and results. Never bypass failing tests.
3. Update README.md, docs/ARCHITECTURE.md, docs/PROGRESS.md, and docs/phases/PHASE-XX.md. Report completed tasks, changed files, architectural decisions, screenshots where useful, data provenance, test results, limitations, and remaining work.
4. Inspect git status and diff; ensure no secrets, private data, unlicensed assets, or generated build files are staged. Commit with `feat(phase-XX): descriptive summary` and push to the configured GitHub remote. Verify remote branch contains the commit. Record commit SHA and remote URL in the completion response. Do not force push. If authentication, remote creation, or permissions block publishing, request user action and mark phase BLOCKED.
5. Mark PASS only when acceptance criteria, tests, documentation and remote push all succeed. Otherwise mark BLOCKED or FAIL. Stop and wait for explicit approval even on PASS.

## Architecture and product boundaries
- Monorepo: apps/web (Next.js, TypeScript, Tailwind, shadcn/ui), apps/api (ASP.NET Core Web API, EF Core), services/ai (Python, optional local Ollama), assets/stadium, docs, tests, infra.
- PostgreSQL; Docker Compose for local development; OpenAPI contracts; GitHub Actions; xUnit, Vitest, Playwright. Use supported stable versions and lock dependencies. Prefer modular monolith over premature microservices.
- Three.js / React Three Fiber and Blender GLB assets. Lazy-load 3D; provide accessible 2D fallback. Store units in meters, consistent coordinate system, camera orientation and versioned geometry.
- Core entities: Stadium, GeometryVersion, Section, Row, Seat, Viewpoint, Match, TicketOffer, PriceObservation, VisibilityAssessment, DataSource. Add User/Preference/Favorite only if needed. Every externally sourced fact has provenance, timestamp and confidence/status (verified, estimated, demo, unknown).
- MVP is a decision-support experience, not an official Real Madrid product, ticket marketplace or payment processor. No claim of exact real seat view unless validated. No scraping behind authentication or bypassing restrictions. Use authorized data, licensed assets, or clearly labeled synthetic fixtures. Do not use club branding in a way that implies affiliation.
- A useful MVP must work without paid APIs, GPU inference or live ticket feeds. AI has a deterministic fallback. Live availability and future prices are not guaranteed.

## Phase 01 — Project Foundation & Architecture
Tasks: initialize repository, monorepo, frontend shell, API health endpoint, PostgreSQL, Docker Compose, environment templates, CI, README, ADRs and initial UI design system. Configure GitHub remote with user authorization. Establish API error format and test baseline.
Acceptance: clean checkout can start documented local stack; frontend reaches API; database migration runs; CI builds and tests; no secrets committed.

## Phase 02 — Stadium Database & Data Management
Tasks: implement stadium/section/row/seat/viewpoint models and geometry versions, provenance and confidence fields; migrations; seed a clearly labeled illustrative Bernabéu dataset; read APIs with pagination and validation. Document coordinate conventions and data acquisition/license checklist.
Acceptance: seed is repeatable; relational constraints prevent invalid references; APIs return stable identifiers and provenance; integration tests pass.

## Phase 03 — Interactive 2D Stadium Map
Tasks: build SVG or canvas map of pitch, tiers and sections; zoom, pan, hover, select, legend, accessible keyboard navigation and mobile layout. Link sections to API data and show unavailable/unknown states separately.
Acceptance: selecting a section displays matching data; map works on desktop/mobile; keyboard alternative and tests pass; illustrative layout is labeled.

## Phase 04 — 3D Stadium Modeling
Tasks: create or acquire a legally usable simplified stadium mesh; model pitch, tiers, stands and major obstructions; export optimized GLB; document scale, coordinate axes, source/license, geometry version and known differences from reality. Do not pretend an approximate mesh is a survey-grade replica.
Acceptance: GLB loads in viewer, scale and orientation checks pass, assets have license records, mesh and texture budget documented and measured.

## Phase 05 — Interactive 3D Stadium Explorer
Tasks: implement orbit camera, zoom, section picking, highlighting, reset, loading/error states, 2D/3D synchronization and low-performance fallback. Add mobile controls and lazy loading.
Acceptance: section selection matches database IDs; no broken interactions; browser tests pass; performance measured on available hardware with device details.

## Phase 06 — Seat View Simulation
Tasks: map selected seat or representative section viewpoint to camera position; use configurable seated eye height and field of view; aim toward pitch; allow limited look-around; show view preview and explicit simulation label. Support section-only previews where seat coordinates are unavailable.
Acceptance: known test viewpoints render correct orientation; switching seats updates camera; missing geometry is handled honestly; never invent real photographs or exact seat locations.

## Phase 07 — Visibility Analysis & Seat Scoring
Tasks: implement ray casting against modeled obstructions, pitch sample visibility, distance, viewing angle and elevation metrics. Define transparent normalized scoring with configurable weights; separate view score from comfort and price. Report uncertainty and geometry version.
Acceptance: synthetic obstruction fixtures produce expected visibility differences; scores bounded 0–100; missing metrics do not silently become zero; explanation and limitations shown. Score is a modeled estimate, not guaranteed visibility.

## Phase 08 — Matches & Ticket Pricing
Tasks: match schedule and ticket offer models; import authorized CSV/manual data; optional official or licensed feed adapter if available; store currency, fees, source, observed time and availability status. Show price ranges and history only when supported. Provide demo El Clásico fixture labeled synthetic; link to official ticket pages only when verified.
Acceptance: stale/unknown offers clearly marked; currency and price validation; duplicate imports handled; no fabricated live prices; tests for import and display.

## Phase 09 — Seat Comparison & Budget Optimizer
Tasks: compare up to four seats/sections with view previews, visibility, distance, angle, price and fees; filters for budget, tier and preferences; deterministic ranking and explanation; handle missing prices and no matches.
Acceptance: known fixtures produce expected ranking; budget includes known fees; unknown prices excluded from strict budget matches; responsive comparison and E2E tests.

## Phase 10 — AI Seat Recommendation
Tasks: implement natural-language preference extraction using optional local Ollama with schema validation; deterministic ranking remains authoritative; ground explanations in database results; fallback to structured filters without model. Add offline evaluation cases for budget, accessibility requests, view preferences and missing data. Add price forecasting only as an optional experiment if sufficient licensed historical data exists; otherwise show insufficient data and defer.
Acceptance: no invented seat IDs/prices; hard constraints respected; model failure falls back; evaluation report includes actual results and limitations; no paid inference required.

## Phase 11 — Complete User Experience
Tasks: build landing page, match selection, stadium explorer, seat details, comparison and recommendation flow; favorites stored locally if appropriate; responsive dark/light theme, English UI and localization-ready strings; accessible controls and error/empty states. Do not require an account for core exploration.
Acceptance: user can complete end-to-end journey from match to recommended seat; mobile and keyboard flows verified; demo and estimate labels visible throughout.

## Phase 12 — Administration & Data Validation
Tasks: protected admin interface for stadium geometry versions, section/seat data, match/price imports and provenance; validation preview, audit trail and rollback strategy; authentication/authorization for admin only; safe upload limits.
Acceptance: unauthorized writes rejected; invalid imports do not corrupt data; audit records and rollback tested; source and confidence editable only by authorized admin.

## Phase 13 — Security, Performance & Testing
Tasks: threat model, input validation, rate limits, CORS, secret management, dependency/license audit, safe asset loading, database indexes, accessibility audit, performance profiling, E2E regression suite. Document backup/restore and test it locally. Set realistic performance budgets based on measured baseline.
Acceptance: no unresolved critical security defects; all required tests pass; performance report includes actual hardware/browser and measurements; known limitations documented; CI green.

## Phase 14 — MVP Deployment & Final Validation
Tasks: package reproducible Docker deployment; deploy to a genuinely available free option only after checking limits and user authorization, or deliver local deployment if cloud costs cannot be avoided; configure production environment and health checks; run smoke tests; create demo walkthrough, screenshots, portfolio README, architecture diagram and release notes. Tag v0.1.0 after verification and push tag.
Acceptance: reproducible running MVP, full user journey verified, data provenance visible, no mandatory paid services, final GitHub commit/tag verified. If public hosting is unavailable, explicitly distinguish local MVP from publicly deployed MVP and request user approval for that limitation.

## MVP definition of done
A visitor can choose a demo or sourced match, explore a 2D/3D stadium, select a section or modeled seat, inspect a simulated viewpoint, understand modeled visibility, compare known or clearly synthetic prices, and receive a budget-aware recommendation. Admin can maintain validated data. Tests, documentation and GitHub history are complete. Exact Bernabéu geometry, official live ticket inventory, real seat photos, booking/payment, multi-stadium expansion and production-grade forecasting are not required for MVP and must not be falsely advertised.

## Post-MVP (not authorized by this plan)
Official data partnerships, verified seat-level geometry, licensed panoramic photos, more stadiums, alerts, validated forecasting, affiliate booking and optional Model Context Protocol server exposing read-only stadium and recommendation tools. Start only after separate user approval.

## First action
Read this plan, inspect the workspace, report prerequisites and blockers, then implement Phase 01 only. Follow the completion protocol and stop.
