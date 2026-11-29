# Stadium Coordinate Conventions & Sightline Calculations

## 1. 3D World Coordinate Space
SeatVision AI operates on a standard SI metric coordinate space ($1.0 = 1.0\text{ meter}$) matching Three.js, React Three Fiber, and Blender default orientations:

- **Reference Standard:** Right-handed, $Y$-up coordinate system.
- **Origin $(0.0, 0.0, 0.0)$:** Located at the exact center spot of the football pitch at turf level.
- **Pitch Axes:**
  - **Longitudinal Axis ($X$-axis):** Pitch length $= 105.0\text{m}$.
    - $+X$ extends toward **Fondo Norte** (North goal line at $+52.5\text{m}$, back of stand reaches $+92.0\text{m}$).
    - $-X$ extends toward **Fondo Sur** (South goal line at $-52.5\text{m}$, back of stand reaches $-92.0\text{m}$).
  - **Lateral Axis ($Z$-axis):** Pitch width $= 68.0\text{m}$.
    - $+Z$ extends toward **Lateral Este** (Calle Padre Damián touchline at $+34.0\text{m}$, back of stand reaches $+72.0\text{m}$).
    - $-Z$ extends toward **Lateral Oeste** (Paseo de la Castellana touchline at $-34.0\text{m}$, back of stand reaches $-72.0\text{m}$).
  - **Vertical Axis ($Y$-axis):** Elevation above turf level.
    - $Y = 0.0\text{m}$: Turf surface.
    - $Y = +1.10\text{m}$: Front vomitorium safety barrier / perimeter LED boards.
    - $Y = +2.5\text{m}$ to $+38.0\text{m}$: Spectator bowl seating tiers.
    - $Y = +45.0\text{m}$: Retractable roof structure and 360-degree halo scoreboard ring.

```
                                +X (North / Fondo Norte)
                                         |
                                         |  +52.5m (Goal line)
                                         |
               -Z (West / Castellana) ---+--- +Z (East / Padre Damián)
                                       (0,0,0)
                                         |
                                         |  -52.5m (Goal line)
                                         |
                                -X (South / Fondo Sur)
```

---

## 2. Spectator Anthropometrics & Camera Eye Height
When calculating camera viewpoint coordinates and sightlines:
- **Seated Eye Height:** Added vertically as $+1.20\text{m}$ above the concrete row floor level ($Y_{\text{eye}} = Y_{\text{row}} + 1.20$).
- **Standing Eye Height:** Added vertically as $+1.65\text{m}$ above row floor level.
- **Field of View (FOV):**
  - Interactive Explorer View: $60^\circ$ vertical FOV.
  - Seated Match Simulation View: $75^\circ$ horizontal FOV (closely approximating human binocular foveal attention).

---

## 3. Mathematical Sightline Evaluation (UEFA C-Value)
Every viewpoint entity calculates the standard UEFA / SGSA Green Guide sightline C-value:

$$C = \frac{D \cdot (N + R)}{D + T} - R$$

Where:
- $C$: Clearance value in millimeters.
- $D$: Distance to pitch touchline or near focus target (in meters).
- $N$: Vertical riser height of row (in meters, standard: $0.35\text{m}$).
- $R$: Eye-to-top-of-head constant ($0.12\text{m} = 120\text{mm}$).
- $T$: Tread depth between rows ($0.80\text{m} = 800\text{mm}$).

**Quality Rating Classification:**
| C-Value ($C$) | Rating Category | Visual Description |
|---|---|---|
| $C \ge 120\text{mm}$ | **Optimal** | Completely unobstructed sightline over spectator ahead. |
| $90\text{mm} \le C < 120\text{mm}$ | **Good** | Standard modern FIFA/UEFA recommended clearance. |
| $60\text{mm} \le C < 90\text{mm}$ | **Acceptable** | Play is clearly visible; minor occlusion if spectator ahead leans. |
| $C < 60\text{mm}$ | **Obstructed** | Severe sightline impediment; spectator must crane neck. |

---

## 4. Data Acquisition & License Checklist
Before importing or generating any stadium data:
- [x] Check source URL against `data/source-manifest.json`.
- [x] Verify data license permits local processing and non-commercial redistribution (e.g. ODbL 1.0, CC0, CC-BY 4.0).
- [x] Ensure no third-party proprietary meshes or scraped protected data are stored.
- [x] Tag every entity with explicit `Confidence`: `Verified` (ground truth), `Estimated` (calculated/modeled), `Demo` (synthetic), or `Unknown`.
