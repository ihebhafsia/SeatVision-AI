# ADR 002: Procedural Stadium Geometry Pipeline for Post-2024 Bernabéu

## Status
Accepted

## Context
Following the 2019–2024 €1B+ redevelopment of the Estadio Santiago Bernabéu, the venue incorporates a retractable roof, a central 360-degree halo LED screen, a 30m subterranean greenhouse (hypogea), and updated seating rakes. Downloading third-party meshes (e.g. Sketchfab) introduces severe copyright risks, lacks commercial rights, and represents outdated pre-renovation architecture.

## Decision
We implement a clean-room, parametric procedural reconstruction pipeline:
1. Geospatial anchors derived from OpenStreetMap (ODbL 1.0) and Spanish National Cadastre (INSPIRE open data).
2. FIFA/UEFA standard pitch geometry (105m x 68m) centered at origin `(0, 0, 0)`.
3. Procedural stand generation conforming to architectural cross-section rakes (Grada Baja/Alta, Tribuna, 1º–4º Anfiteatros).
4. Procedural inclusion of modern occluders: 360-degree halo video board and tier railings.
5. Multi-LOD GLB export under strict size budgets (<15MB).

## Consequences
- **Positive:** 100% legally unencumbered, accurate representation of post-2024 renovations, optimized for WebGL frame-rates across mobile and desktop.
- **Trade-off:** Geometry is labeled as `estimated` and `procedural`; it does not claim millimeter-level surveyor GPS points.
