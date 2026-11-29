# SeatVision AI — Data Governance & Management Protocol

This directory contains the data architecture, source manifests, schemas, and permitted fixtures for SeatVision AI.

## Core Rules & Principles
1. **Zero Fabrication:** Never invent, extrapolate, or fake seat numbers, viewpoints, or live ticket prices.
2. **Explicit Confidence & Provenance:** Every entity in the system must record its data source, capture timestamp, and confidence status (`verified`, `estimated`, `demo`, or `unknown`).
3. **No Unlicensed Raw Assets in Git:** Proprietary PDFs, scraped HTML, or third-party proprietary 3D meshes must NEVER be committed to Git.
4. **Offline Resilience:** The application must run cleanly in local development and CI using public domain fixtures (`data/fixtures/`) without requiring paid APIs or live network connections.

## Directory Structure
- `data/source-manifest.json`: Machine-readable registry of all audited data sources, licenses, and permissions.
- `data/fixtures/`: Synthetic and verified public-domain JSON/CSV fixtures for demo matches, section catalogs, and benchmark viewpoints.
- `data/schemas/`: JSON schemas defining contracts for stadium geometry, ticket offers, and visibility assessments.
- `data/raw/`: (*Git-ignored*) Local-only storage for raw authorized observations and working drafts.
- `data/cache/`: (*Git-ignored*) Temporary cached API responses.

## Provenance Schema Reference
Every imported record in the database includes:
```json
{
  "source_id": "string (matches id in data/source-manifest.json)",
  "observed_at": "ISO 8601 UTC timestamp",
  "confidence": "verified | estimated | demo | unknown",
  "license_tag": "string (e.g. ODbL-1.0, CC0-1.0, CC-BY-4.0)",
  "notes": "Optional validation context"
}
```
