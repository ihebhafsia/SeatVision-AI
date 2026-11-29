# ADR 003: UEFA Sightline C-Value and Volumetric Ray-Casting

## Status
Accepted

## Context
Spectators require an objective, transparent assessment of how well they will be able to follow match action from a chosen section or seat. Commercial platforms provide subjective ratings without exposing calculation formulas.

## Decision
We implement a dual evaluation engine:
1. **UEFA/FIFA C-Value Calculation:**
   $$C = \frac{D \cdot (N + R)}{D + T} - R$$
   Evaluating sightline clearance above the spectator's head in front ($R = 120\text{mm}$, $T = 800\text{mm}$).
2. **Volumetric 3D Ray-Casting:**
   Casting rays from eye height ($1.20\text{m}$) to 11 key pitch anchor targets (corners, penalty spots, goals, center, touchlines) testing against modeled obstacles (railings, roof overhang, 360 halo board).
3. **Normalized Visibility Score (0–100):**
   Composite metric combining pitch coverage (40%), distance decay (25%), viewing angle (20%), and elevation rake (15%).

## Consequences
- **Positive:** Scientifically rigorous, reproducible, and verifiable.
- **Trade-off:** Score is explicitly labeled as a modeled estimate, not an in-person guarantee.
