# ADR 001: Monorepo Architecture with Next.js and ASP.NET Core

## Status
Accepted

## Context
SeatVision AI requires a modern, responsive web application with 3D WebGL rendering capabilities, paired with a robust, enterprise-grade backend for relational stadium geometry storage, sightline calculations, and ticket offer management. The system must support local containerized development and continuous integration without paid dependencies.

## Decision
We adopt a unified monorepo structure:
- `apps/web`: Next.js 14 App Router, TypeScript, Tailwind CSS, React Three Fiber.
- `apps/api`: ASP.NET Core 8 Web API, Entity Framework Core with Npgsql (PostgreSQL).
- `services/ai`: Optional Python microservice for local LLM inference (Ollama) and dynamic pricing regression models.
- `assets/stadium`: Parametric Blender scripts and multi-LOD GLB 3D assets.
- `tests`: Cross-service integration and end-to-end test suites.

## Consequences
- **Positive:** Centralized versioning, unified GitHub Actions workflow, easy Docker Compose local orchestration, consistent TypeScript and C# contract synchronization.
- **Trade-off:** Requires multi-language toolchain in CI (Node 22 + .NET 8 SDK), managed via Docker containers for zero local host SDK lock-in.
