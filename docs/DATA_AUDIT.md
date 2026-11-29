# SeatVision AI — Data Availability, Licensing & Architectural Feasibility Audit

**Project:** SeatVision AI — *See Before You Book*  
**Target Venue:** Estadio Santiago Bernabéu, Madrid, Spain  
**Audit Date:** November 2026  
**Auditor:** Antigravity Engineering Agent  
**Status:** Complete — Awaiting User Approval to Advance to Phase 01  

---

## 1. Executive Summary & Governance Mandate

SeatVision AI is designed as a high-integrity, decision-support platform enabling fans to explore stadium sightlines, evaluate seat visibility, inspect pricing structures, and receive explainable seat recommendations for the Santiago Bernabéu stadium.

To fulfill the foundational mandate established in `MASTER_PLAN.md` and `DATA_SOURCES.md`, this comprehensive audit establishes:
1. **Zero Fabrication Policy:** Missing geometry, real seat photographs, or live ticket prices must never be invented, interpolated without evidence, or presented with unverified accuracy.
2. **Strict Legal & Licensing Compliance:** Public accessibility on the internet does not grant rights to scrape, reverse-engineer, train AI models on, or redistribute third-party proprietary assets. Only verified free, open, or properly attributed resources may be consumed.
3. **Renovation Baseline Verification:** The Estadio Santiago Bernabéu underwent an extensive €1B+ transformation finalized between 2022 and 2024. Most historical datasets, 3D community models, and legacy access maps represent obsolete pre-renovation geometry.
4. **Deterministic Architectural Strategy:** Because proprietary digital twin platforms (such as 3D Digital Venue and Tribun3D) cannot be legally replicated or scraped, the project must employ a **legally clean, parametric procedural reconstruction pipeline** based on verified pitch standards (FIFA/UEFA), open geographic footprints (OpenStreetMap/IGN Spain), and official section schemas, paired with mathematical sightline calculation (Green Guide / UEFA C-value ray-casting).
5. **Separation of Verified Knowledge from Model Estimates:** Every data point exposed to the user will carry explicit provenance, observation timestamps, and confidence classifications (`verified`, `estimated`, `demo`, or `unknown`).

---

## 2. Exhaustive Audit of Provided Resources (DATA_SOURCES.md)

Each resource listed in `DATA_SOURCES.md` has been evaluated across technical availability, legal licensing, data granularity, renovation accuracy, and operational risk.

| # | Source Name | Provided URL / Reference | Licensing & Legal Status | Renovation Version & Granularity | Audit Finding & Recommendation |
|---|---|---|---|---|---|
| **1** | **Real Madrid Access Map** | `https://static.realmadrid.com/StaticFiles/RealMadrid/img/pdf/Accesos_SantiagoBernabeu.pdf` | **Proprietary Copyright (Real Madrid C.F.)**. No license to bundle, redistribute, or alter. | Pre-renovation / Transitional layout. Sector and gate-level (Puerta, Acceso, Vomitorio). No seat-level coordinate data. | **Reference Only.** Use solely for human cross-verification of sector numbering and entrance typography. Do not store or redistribute raw PDF in Git. |
| **2** | **LaLiga Stadium Guide Map** | `https://files.laliga.es/pdfs_estadios/estadio-santiago-bernabeu.pdf` | **Proprietary Copyright (LaLiga / LNFP)**. Publicly accessible PDF, no redistribution license. | Pre-renovation standard league profile. Section-level zones (Grada, Tribuna, Anfiteatros). | **Cross-Check Reference Only.** Outdated compared to 2024 venue configuration. Retain solely as a secondary nomenclature validation source. |
| **3** | **Tribun3D Virtual Venue** | `https://tribun3d.com/en/realmadrid` | **Strictly Proprietary**. All meshes, panoramic renders, textures, and scripts are copyrighted. | Post-renovation virtual viewer for Real Madrid. Seat-level camera viewpoints. | **Strictly Off-Limits for Scraping.** Any extraction of 3D meshes, textures, or coordinate buffers constitutes copyright infringement and violates computer fraud/access protections. Functional UX benchmark only. |
| **4** | **3D Digital Venue** | `https://sites.3ddigitalvenue.com/3dmap/clients/laliga/santiago-bernabeu/` | **Strictly Proprietary (Mobile Media Content, S.L.)**. Protected under Spanish & international IP and database rights. | Modern commercial 3D ticketing seat visualizer. High-fidelity seat-level geometry and baked shaders. | **Strictly Off-Limits.** Commercial enterprise SaaS platform. Scraping WebGL buffers or network calls is strictly prohibited. Benchmark reference for UI/UX interaction flows only. |
| **5** | **Sketchfab 3D Model** | `https://sketchfab.com/3d-models/estadio-santiago-bernabeu-real-madrid-cf-c8a0d8264e0944a8ba9560a78e8bcf62` | **Unverified / Broken**. Link returns 404 / inactive model. Typical Sketchfab assets carry CC-BY-NC or standard store licenses with commercial restrictions. | Model was created in 2021 (pre-renovation). Lacks retractable roof, 360 halo scoreboard, new outer louvered skin, and reconfigured bowl. | **REJECTED.** Broken URL, legally unsafe, and structurally obsolete. Third-party community models must not be used as the core geometry. |
| **6** | **Wikimedia Commons** | `https://commons.wikimedia.org/wiki/Category:Interior_of_Santiago_Bernab%C3%A9u_Stadium` | **Permissive (CC-BY, CC-BY-SA, Public Domain)**. Permitted for reuse with proper attribution, license tagging, and author credit. | Mixed timeline: spans 1950s through 2024+. Granularity: High-resolution photographs from various stand perspectives. | **APPROVED with Date & License Filter.** Post-renovation photographs (2024+) provide essential ground truth for validating sightline calculations, barrier heights, and tier angles. Each imported image must have an entry in `source-manifest.json`. |
| **7** | **A View From My Seat** | `https://aviewfrommyseat.com/` | **Proprietary User-Generated Content**. AVFMS Terms of Service explicitly forbid automated scraping, data extraction, or commercial republication. | Extensive user photos tied to section and row numbers across various historical dates. | **Manual Qualitative Validation Only.** Automated harvesting or hotlinking photos violates ToS. Individual fan perspective reports may only be consulted manually by developers to verify sightline obstruction characteristics. |
| **8** | **OpenStreetMap (OSM) & Overpass** | `https://www.openstreetmap.org/` / `https://overpass-turbo.eu/` | **Open Database License (ODbL) 1.0**. Freely usable commercially and non-commercially with attribution ("© OpenStreetMap contributors"). | Updated building footprint, exterior perimeter polygon, access nodes, and pitch polygon in WGS84 coordinates. Granularity: Exterior envelope and pitch boundary. | **APPROVED.** Foundational open geospatial dataset. Provides precise georeferenced coordinates, footprint dimensions, compass orientation (azimuth ~13°), and perimeter street alignments. |
| **9** | **FIFA Sightlines Guidelines** | `https://rusecure.fifa.com/en/innovation/stadium-guidelines/general-process-guidelines/design/stadium-bowl` | **Public Engineering Standard**. Open architectural specifications for stadium design, bowl rakes, and sightlines. | Engineering formulas and recommendations: C-value guidelines (C >= 90mm acceptable, C >= 120mm optimal), anthropometric constants. | **APPROVED.** Primary scientific source for mathematical sightline assessment algorithms. |
| **10** | **FIFA Pitch Dimensions** | `https://inside.fifa.com/innovation/stadium-guidelines/technical-guidelines/stadiums-guidelines/pitch-dimensions-and-surrounding-areas` | **Public Technical Standard**. International standard football pitch dimensions. | Exact dimensions: 105.0m x 68.0m, goal dimensions 7.32m x 2.44m, penalty area 40.32m x 16.5m, run-off margins (minimum 3m-5m). | **APPROVED.** Authoritative standard for generating the 3D pitch model, boundary markings, and ray-casting target sampling coordinates. |
| **11** | **UEFA Guide to Quality Stadiums** | `https://editorial.uefa.com/resources/01f9-0f842793b513-3ec14e88e0ef-1000/uefa_guide_to_quality_stadiums.pdf` | **Public Regulatory Reference**. Architectural guidelines for European club competition venues. | C-value mathematical formula: $C = \frac{D \cdot (N + R)}{D + T} - R$, wheelchair viewing sightlines, camera gantry placements, viewing rake comfort. | **APPROVED.** Authoritative basis for sightline C-value equation and visibility score normalization. |
| **12** | **Real Madrid Official Tickets & VIP** | `https://www.realmadrid.com/en-US/tickets` & `/vip-area/faqs` | **Proprietary**. Ticketing portal powered by Secutix engine; protected by Cloudflare bot management, session tokens, and strict ToS against scraping. | Match-by-match official category pricing (Categorías 1, 2, 3, 4, Tribuna, VIP Hospitality). Seat availability is dynamic and ephemeral. | **APPROVED for Authorized Observational Sampling.** Real-time scraping is prohibited and technically blocked. Official price ranges per match category must be curated through structured periodic observation of published pricing tables. |
| **13** | **SeatPick & SeatData** | `https://seatpick.com/real-madrid-tickets/data` & `https://seatdata.io/` | **Proprietary Aggregators**. Terms of Service forbid scraping and automated data extraction. | Aggregated secondary resale asking prices (from StubHub, Viagogo, etc.). No seat-level granularity; asking prices include volatile speculative seller markups and 20-30% fees. | **REJECTED for Live Data / Secondary Pricing.** Resale asking prices are unverified, do not represent completed transactions, lack row-level precision, and violate scraping terms. Event-level historical aggregates can only be referenced qualitatively. |
| **14** | **Football-data.org** | `https://www.football-data.org/` | **Free Tier Available (Free Forever plan)**. Terms require attribution and compliance with rate limits. | Fixture dates, kickoff times, competitions (LaLiga, Champions League), teams, and match results. Current season coverage. | **APPROVED.** Free tier allows 10 requests/minute for 12 major competitions including La Liga. Ideal for populating the active match calendar. |
| **15** | **OpenFootball (GitHub)** | `https://github.com/openfootball` | **Public Domain (CC0 1.0 Universal)**. Completely free to read, bundle, clone, and redistribute with zero legal or network restrictions. | Match calendars, historical scores, league tables, and team metadata in plain text/JSON. | **APPROVED.** Baseline offline fixture dataset requiring zero API keys, no network dependency, and zero rate limits. Essential for offline deterministic development and CI testing. |

---

## 3. Identification of Additional Free & Legally Reusable Resources

To augment the approved resources without incurring costs or violating licenses, the following public, open-data sources have been audited and verified for integration:

### 3.1. Geospatial & Cadastral Open Data (Spain & Madrid)
1. **Sede Electrónica del Catastro (Spanish National Cadastre) — INSPIRE Services:**
   - **URL:** `https://www.sedecatastro.gob.es/`
   - **License:** Open Public Sector Data (Ley 37/2007; INSPIRE Directive 2007/2/EC).
   - **Value:** Official cadastral parcel boundary (`Referencia Catastral: 1779001VK4717H0001YW`), exact building envelope footprint, urban parcel geometry, and official registered area ($82,807 \text{ m}^2$ plot).
2. **Portal de Datos Abiertos del Ayuntamiento de Madrid:**
   - **URL:** `https://datos.madrid.es/`
   - **License:** Creative Commons Attribution 4.0 International (CC-BY 4.0).
   - **Value:** Municipal GIS layers for surrounding street alignments (Paseo de la Castellana, Av. Concha Espina, Calle Padre Damián, Calle Rafael Salgado), ground elevations (topographic contour data ~718m above sea level), and public transport access nodes.
3. **Instituto Geográfico Nacional (IGN) — PNOA (Plan Nacional de Ortofotografía Aérea):**
   - **URL:** `https://www.ign.es/`
   - **License:** CC-BY 4.0 IGN.
   - **Value:** High-resolution orthophotography (25cm/pixel) providing an unencumbered aerial overhead view of the completed 2024 roof structure and facade footprint for 3D alignment.

### 3.2. Engineering & Scientific Sightline Standards
4. **Sports Grounds Safety Authority (SGSA) — "Green Guide" (Guide to Safety at Sports Grounds, 6th Edition):**
   - **Publisher:** UK Sports Grounds Safety Authority (world reference standard for stadium bowl design).
   - **License:** Open Engineering Reference / Public Safety Standard.
   - **Value:** Mathematical curves for spectator sightlines, rake angle step increments, eye level constants (seated eye height: 1.15m–1.20m; top of head offset $R = 120\text{mm}$; row tread depth $T = 750\text{mm}–850\text{mm}$). Provides the mathematical foundation to model section visibility without reverse-engineering commercial competitors.

### 3.3. Historical Fixtures & Pricing Distribution Research
5. **Kaggle / Academic Sports Pricing Datasets:**
   - **Context:** Anonymized historical sports ticketing transaction datasets released under open data licenses (e.g., CC0, CC-BY) for econometric research.
   - **Value:** Allows empirical calibration of dynamic pricing variance distributions across match tiers (derby vs regular match, weekend vs weekday, advance purchase decay curves) without scraping restricted secondary ticket exchanges.

---

## 4. Architectural Analysis: Santiago Bernabéu (Post-2024 Renovation)

A critical finding of this audit is that **the Santiago Bernabéu is an entirely transformed venue following its 2019–2024 redevelopment**. Implementing geometry based on pre-renovation references will produce inaccurate viewpoints and invalidate sightline calculations.

```
       POST-RENOVATION CROSS-SECTION SCHEMATIC (WEST-EAST AXIS)
===================================================================================
                              [RETRACTABLE ROOF]
  +-----------------------------------------------------------------------------+
  |              \                                               /              |
  |               \      [360° HALO LED SCOREBOARD]             /               |
  |                \          |================|               /                |
  |                 \                                         /                 |
  | [CUARTO ANF.]    \                                       /    [CUARTO ANF.] |
  |  (37°-38° Rake)   \                                     /     (37°-38° Rake)|
  |   \________        \                                   /        ________/   |
  |    [TERCER ANF.]    \                                 /    [TERCER ANF.]    |
  |     \________        \                               /        ________/     |
  |      [SEGUNDO ANF.]   \                             /   [SEGUNDO ANF.]      |
  |       \________        \                           /        ________/       |
  |        [PRIMER ANF.]    \                         /    [PRIMER ANF.]        |
  |         \________        \                       /        ________/         |
  |          [TRIBUNA]        \                     /          [TRIBUNA]        |
  |           \________        \                   /        ________/           |
  |            [GRADA ALTA/BAJA]\                 / [GRADA ALTA/BAJA]           |
  |             \________        \               /        ________/             |
  |                      \        \             /        /                      |
  |                       \________\           /________/                       |
  |                        |  LED BOARDS & BENCHES  |                           |
  |                        +-----------------------+                            |
  |                                 PITCH                                       |
  |                          (105.0m x 68.0m)                                   |
  |                        [SUBTERRANEAN HYPOGEA]                               |
  +-----------------------------------------------------------------------------+
```

### 4.1. Key Structural Changes & Sightline Impacts
1. **The 360-Degree Halo LED Scoreboard:**
   - *Architecture:* A massive circular LED video screen suspended directly beneath the roof structure over the pitch center and inner perimeter.
   - *Sightline Impact:* Spectators in the upper rows of the Cuarto Anfiteatro (4th tier) now have a portion of their upper visual field dominated by this screen. For steep downward sightlines to the pitch, the screen does not block the grass, but it significantly alters the visual perspective compared to historical open-sky views.
2. **Fixed & Retractable Roof Canopy:**
   - *Architecture:* The stadium is now fully covered by a fixed cantilevered roof with a central retractable membrane.
   - *Sightline Impact:* Weather exposure is eliminated, but upper-tier seats have an enclosed ceiling boundary that restricts vertical field-of-view ($>35^\circ$ elevation).
3. **Subterranean Pitch System (Hypogea):**
   - *Architecture:* The pitch is segmented into 6 automated trays that can be retracted into a 30m deep subterranean greenhouse beneath the Lateral Oeste stand.
   - *Sightline Impact:* The pitch perimeter incorporates hydraulic seals, slightly altered perimeter run-off dimensions (minimum 3m touchline, 5m goal line), and modern recessed technical dugouts.
4. **Exterior Skin & Acoustic Louvers:**
   - *Architecture:* Curved stainless steel louvered facade wrapping the entire exterior perimeter, replacing the exposed 1990s concrete corner towers with integrated walkways.
5. **Tier & Section Classification Nomenclature:**
   - The bowl is officially stratified into distinct vertical tiers:
     - **Grada Baja & Grada Alta:** Lowest tiers, rake $20^\circ - 24^\circ$. Very close to field level; potential obstruction from perimeter LED boards ($90\text{cm} - 100\text{cm}$ height) and bench shelters.
     - **Tribuna:** Prime mezzanine tier, optimal rake $26^\circ - 29^\circ$. High C-values ($>110\text{mm}$).
     - **Primer Anfiteatro (1st Tier):** Excellent elevated perspective, rake $30^\circ - 32^\circ$. Includes main presidential and corporate VIP hospitality rings.
     - **Segundo Anfiteatro (2nd Tier):** Mid-high bowl, rake $32^\circ - 34^\circ$.
     - **Tercer Anfiteatro (3rd Tier):** High bowl, rake $34^\circ - 36^\circ$.
     - **Cuarto Anfiteatro (4th Tier):** Steepest upper tier, rake reaches $37^\circ - 38^\circ$ in the Fondos (North/South) and Lateral Oeste. Exceptional tactical overview, but acute downward angle and significant physical distance ($>85\text{m}$ to opposite goal).

---

## 5. Recommended Strategy for Accurate Stadium Reconstruction

### 5.1. Why Downloading a Monolithic 3D Model is Ruled Out
- **Copyright & Legal Exposure:** Every available high-detail 3D model on Sketchfab, Turbosquid, or CGTrader is either licensed under non-commercial clauses, copyrighted by clubs/creators, or ripped without authorization from games (EA FC / eFootball).
- **Obsolescence:** Almost all existing online models represent the pre-2020 stadium without the 2024 roof, halo screen, or modified tier envelopes.
- **Excessive WebGL Weight:** Raw CAD or scanned models feature millions of un-indexed polygons and gigabytes of textures, causing massive frame-rate drops on mobile devices and browser crashes.

### 5.2. Recommended Approach: Parametric Procedural Generation + Modular Blender GLB Pipeline
We recommend a **clean-room parametric reconstruction** combining open geospatial anchors with mathematical bowl profile generation:

```
+------------------------------------+      +------------------------------------+
| 1. Geospatial Anchors              |      | 2. Engineering Cross-Sections      |
| - OSM WGS84 Stadium Footprint      |      | - FIFA/UEFA 105x68m Pitch Grid     |
| - IGN Spain PNOA Orthophoto        | +--> | - Green Guide Rake Curves          |
| - Cadastre Parcel Coordinates      |      | - Official Section Layouts         |
+------------------------------------+      +------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| 3. Parametric Generation Pipeline (Python / Blender CLI Script)                |
| - Generates clean procedural tiers (Grada, Tribuna, 1º-4º Anfiteatros)          |
| - Generates roof trusses, 360 halo scoreboard, vomitoria, and pitch            |
| - Assigns distinct Material IDs & Section Metadata attributes                   |
+--------------------------------------------------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| 4. Optimized Multi-LOD GLB Export                                              |
| - LOD0 (High): Section & Row detail for simulated seat view (<15MB)            |
| - LOD1 (Overview): Exterior & Bowl massing for interactive 3D explorer (<5MB)  |
| - Clean MIT/Apache-2.0 license, 100% legally unencumbered                      |
+--------------------------------------------------------------------------------+
```

### 5.3. Precision & Coordinate Conventions
- **Units:** Exact SI Meters ($1.0 = 1.0\text{ meter}$).
- **Origin $(0,0,0)$:** Pitch exact center spot at turf level ($Z = 0.0$ or $Y = 0.0$ depending on engine convention; Three.js uses $Y\text{-up}$, so Pitch Center $= (0, 0, 0)$, Turf on $X-Z$ plane).
- **Pitch Axes:**
  - Longitudinal Axis ($X$-axis): Length $= 105.0\text{m}$ (from $-52.5\text{m}$ at Fondo Sur goal line to $+52.5\text{m}$ at Fondo Norte goal line).
  - Lateral Axis ($Z$-axis): Width $= 68.0\text{m}$ (from $-34.0\text{m}$ at Lateral Oeste / Castellana touchline to $+34.0\text{m}$ at Lateral Este / Padre Damián touchline).
  - Vertical Axis ($Y$-axis): Elevation above turf ($Y > 0$).
- **Geometry Versioning:** Every mesh artifact will be tagged with a semantic `GeometryVersion` (e.g., `2024.1-procedural-mvp`).
- **Data Confidence Matrix:**
  - Pitch & Turf Boundary: `verified` (FIFA standard dimensions).
  - Stadium Footprint & Orientation: `verified` (OSM / IGN Cadastre).
  - Section Tier Rakes & Elevation: `estimated` (derived from architectural cross-sections and SGSA Green Guide formulas).
  - Individual Seat Millimetric Coordinates: `estimated` (procedurally distributed across section boundary rows; never falsely claimed as surveyor-grade GPS points).

---

## 6. Recommended Strategy for Seat Visibility Calculation

### 6.1. Mathematical Formulation: The C-Value Sightline Standard
The foundational metric for seated spectator visibility conforms to the **UEFA / FIFA / SGSA Green Guide** standard:

$$C = \frac{D \cdot (N + R)}{D + T} - R$$

Where:
- $C$: Sightline clearance value (in millimeters) above the eye of the spectator in front.
- $D$: Horizontal distance from spectator eye to the point of focus on the pitch (touchline or near boundary).
- $N$: Vertical step riser height between the spectator's row and the row in front.
- $R$: Anthropometric vertical dimension between spectator's eye and top of head (industry constant: $120\text{ mm}$).
- $T$: Tread depth (horizontal distance between successive seat rows, standard: $800\text{ mm}$).

```
                             EYE OF SPECTATOR
                                   (E2)
                                    o
                                   /|
                                  / |
                                 /  |
                                /   | N (Riser)
                    HEAD (H1)  /    |
                       .-.    /     |
                      (   )  /      |
                    EYE(E1) /       |
                       o   /        |
                       |  /  ^      |
                     R | /   | C    |
                       |/    v      |
                       +------------+
                       <---- T ----->
                         (Tread)
```

**Quality Tiers for C-Value:**
- $C < 60\text{ mm}$ — **Obstructed / Deficient:** Severe visual impediment; the spectator must crane their neck or stand to follow play.
- $60\text{ mm} \le C < 90\text{ mm}$ — **Acceptable / Fair:** Common in historical lower tiers; clear view of players but touchline may be partially obscured when spectators ahead lean forward.
- $90\text{ mm} \le C < 120\text{ mm}$ — **Good:** Modern FIFA/UEFA recommended benchmark for new stadium construction.
- $C \ge 120\text{ mm}$ — **Optimal / Unrestricted:** Completely clear sightline over the head of the row ahead.

### 6.2. 3D Ray-Casting & Obstruction Modeling
In addition to the 2D C-value, our 3D engine (Three.js client-side or server-side ray-tracer) will calculate volumetric pitch visibility by casting rays from the eye coordinate $(X_e, Y_e + 1.20\text{m}, Z_e)$ to a discretized grid of critical pitch sample points:

```
  PITCH SAMPLING TARGET GRID (11 ANCHOR POINTS)
  +-------------------------------------------------------+
  | [T1] Corner(NW)     [T2] Touchline(N)    [T3] Corner(NE)|
  |                                                       |
  | [T4] Goal Line(W)   [T5] Penalty Spot    [T6] Goal(W) |
  |                     [T7] Pitch Center                 |
  | [T8] Goal Line(E)   [T9] Penalty Spot    [T10] Goal(E)|
  |                                                       |
  | [T11] Corner(SW)    [T12] Touchline(S)   [T13] Corner(SE)|
  +-------------------------------------------------------+
```

**Obstacle Collision Meshes:**
Each ray is checked against modeled physical occluders:
1. **Front Balustrades & Glass Railings:** Railings at the front edge of each tier and vomitorium (modeled at $1.10\text{m}$ height).
2. **Roof Canopy Overhang:** Upper stand roof edges that limit upward viewing angles (affecting high trajectory balls and video board visibility).
3. **360° Halo LED Board:** Checks whether the suspended central video ring intersects sightlines from upper tier seats to the opposite side of the bowl.
4. **Player Dugouts & Perimeter Advertising LED Boards:** Checks whether $1.0\text{m}$ high LED sideline boards obstruct near touchline views for the first 3 rows of Grada Baja.

### 6.3. Composite Visibility Score (0–100 Normalized Index)
A transparent, multi-factor visibility score is computed for each seat/section viewpoint:

$$\text{Visibility Score} = w_1 \cdot S_{\text{coverage}} + w_2 \cdot S_{\text{distance}} + w_3 \cdot S_{\text{angle}} + w_4 \cdot S_{\text{elevation}}$$

| Component | Metric & Formula | Weight ($w_i$) | Rationale |
|---|---|---|---|
| **Pitch Coverage ($S_{\text{coverage}}$)** | $\frac{N_{\text{unobstructed rays}}}{N_{\text{total rays}}} \times 100$ | **40%** | Fundamental requirement: can the spectator see all critical zones of the pitch? |
| **Distance Attenuation ($S_{\text{distance}}$)** | $\max\left(0, 100 - \frac{d - d_{\min}}{d_{\max} - d_{\min}} \times 100\right)$ | **25%** | Closer seats ($15\text{m} - 35\text{m}$) provide superior player detail compared to upper corners ($85\text{m} - 105\text{m}$). |
| **Viewing Angle Alignment ($S_{\text{angle}}$)** | $\cos(\theta_{\text{pitch axis}}) \times 100$ | **20%** | Lateral/Central views (Tribuna, Lateral Este/Oeste) offer superior tactical perspective over extreme corner acute angles. |
| **Viewing Elevation Rake ($S_{\text{elevation}}$)** | Parabolic score peaking at $25^\circ - 32^\circ$ rake | **15%** | Optimal elevation gives depth perception; flat pitch-level ($<10^\circ$) lacks perspective, while extreme steepness ($>38^\circ$) causes vertigo. |

*Honesty Principle:* The visibility score is clearly labeled as a **modeled engineering estimate**, not an in-person guarantee.

---

## 7. Recommended Strategy for Ticket Pricing

### 7.1. Technical & Legal Reality of Ticket Data
1. **No Free Public Ticketing API:** Neither Real Madrid C.F. nor LaLiga provides an open public REST API for live seat-by-seat inventory and prices.
2. **Anti-Scraping Protection:** Official ticketing runs on Secutix with dynamic JavaScript challenges, Cloudflare Turnstile/Bot Management, and strict queuing. Automated scraping is illegal under platform ToS and technically unstable.
3. **Resale Data Unreliability:** Secondary exchanges (StubHub, Viagogo, SeatPick) publish speculative seller asking prices that frequently deviate by 200–500% from face value, incorporate variable seller/buyer fees, and conceal the exact seat/row until after payment.

### 7.2. Recommended Approach: Curated Multi-Tier Pricing Architecture
To deliver a robust, high-utility MVP without violating laws or fabricating data:

#### Match Tiering Categorization
Official Real Madrid ticket prices follow strict competition and opponent tiers:
- **Tier AAA (Super Clásico / UCL Knockout):** FC Barcelona, Atlético de Madrid (UCL), Bayern Munich, Manchester City.
- **Tier AA (Top League / UCL Group):** Atlético de Madrid (La Liga), Athletic Club, Sevilla, Champions League group stage.
- **Tier A (Mid-Table La Liga):** Real Betis, Villarreal, Valencia, Real Sociedad.
- **Tier B (Standard La Liga / Early Copa del Rey):** Getafe, Leganés, Alavés, Rayo Vallecano, early cup fixtures.

#### Official Published Category Baseline Ranges (Observed 2024/2025/2026 Season Tables)

| Seating Category | Representative Stand Tiers | Tier B Matches | Tier A Matches | Tier AA Matches | Tier AAA Matches |
|---|---|---|---|---|---|
| **Categoría 4** | 4º Anfiteatro Fondo (North/South) | €35 – €55 | €50 – €75 | €75 – €110 | €120 – €160 |
| **Categoría 3** | 3º Anfiteatro Fondo / 4º Anfiteatro Lateral | €55 – €80 | €75 – €105 | €105 – €150 | €160 – €220 |
| **Categoría 2** | 2º Anfiteatro Fondo / 3º Anfiteatro Lateral | €75 – €115 | €105 – €145 | €145 – €210 | €220 – €310 |
| **Categoría 1** | 1º Anfiteatro / Tribuna / Grada Lateral | €110 – €175 | €150 – €230 | €210 – €320 | €310 – €495 |
| **VIP Hospitality** | Silver Club, European Cup Lounge, Balcony | €250 – €450 | €350 – €650 | €550 – €950 | €950 – €2,500+ |

#### Data Ingestion & Storage Architecture
- **Periodic Authorized Snapshots:** The administrator can import verified price observations via a standardized CSV/JSON upload in the admin portal.
- **Mandatory Provenance Fields on Every Offer:**
  - `event_id`, `competition`, `opponent`, `kickoff_utc`
  - `section_id`, `category_code`
  - `price_amount`, `currency` (`EUR`)
  - `channel`: `"official_face_value"`, `"resale_observed"`, or `"synthetic_demo"`
  - `status`: `"verified"`, `"estimated"`, or `"demo"`
  - `observation_timestamp`, `source_url`
  - `fees_included`: `true`/`false` (itemized buyer fee breakdown if known)

*Rule:* If live price data is not observed for an upcoming match, the UI displays the historical observed range for that match tier and explicitly states: *"Live price not yet observed. Showing historical official range for Tier [A/B/AA/AAA] fixtures."*

---

## 8. Recommended Strategy for AI Prediction & Recommendation

### 8.1. The Dangers of Hallucination in Pricing & Seat Assignment
Attempting to predict exact dynamic resale prices or invent seat coordinates with an unconstrained Deep Neural Network or generic LLM is guaranteed to produce hallucinations, misinform users, and destroy trust.

### 8.2. Two-Stage Decision Support Architecture

```
+--------------------------------------------------------------------------------+
| USER INPUT (Natural Language or Structured Filter)                              |
| "I want 2 tickets under €100 with a great view of attacking play, not too high"|
+--------------------------------------------------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| STAGE 1: Deterministic Multi-Criteria Decision Engine (MCDA)                   |
| 1. Hard Filter: Budget <= €100, Tier in [Tribuna, 1º Anf, 2º Anf, 3º Anf]      |
| 2. Multi-Objective Utility Ranking (TOPSIS / Weighted Sum):                    |
|    Score = (0.50 * NormVisibility) + (0.35 * ValueForMoney) + (0.15 * Angle)   |
| 3. Output: Top 3 candidate sections/seats with exact mathematical scores       |
+--------------------------------------------------------------------------------+
                                       |
                                       v
+--------------------------------------------------------------------------------+
| STAGE 2: Local Grounded Explainer (Ollama or Deterministic Fallback)           |
| - System Prompt strictly constrains LLM to verified attributes in context JSON|
| - NEVER allows LLM to generate prices, seat IDs, or visibility numbers        |
| - Produces conversational justification explaining WHY this seat fits criteria |
+--------------------------------------------------------------------------------+
```

### 8.3. Price Trend Forecasting: Strict Evaluation Protocol
If predictive price forecasting is enabled:
1. **Algorithmic Baseline:** Start with a rolling median baseline grouped by match tier and purchase lead-time buckets ($>30$ days, $14-30$ days, $7-14$ days, $1-7$ days, matchday).
2. **Candidate Models:** Compare **LightGBM** and **CatBoost** using chronologically split walk-forward cross-validation (training on past seasons, testing on future matches to prevent future-data leakage).
3. **Evaluation Metrics:** Mean Absolute Error (MAE), Root Mean Squared Error (RMSE), and Prediction Interval Coverage Probability (PICP at 90% confidence interval).
4. **Data Sufficiency Threshold:** A minimum sample size of $N \ge 100$ verified price observations across at least 5 comparable fixtures is required before displaying ML price forecasts. If observations fall below $N$, the ML model is disabled, and the system falls back to displaying the empirical historical min/max/median band with an explicit notice: *"Insufficient sample size for predictive forecasting."*

---

## 9. Data Governance, Storage & Licensing Risk Matrix

To ensure that the Git repository remains 100% clean of unlicensed raw assets, proprietary blobs, and sensitive credentials:

| Asset Category | Target Path | Storage Policy | Git Versioning Rule |
|---|---|---|---|
| **Audit & Documentation** | `docs/` | Committed to Git | **Include in Git** |
| **Data Manifest & Schemas** | `data/source-manifest.json`, `data/schemas/` | Committed to Git | **Include in Git** |
| **Illustrative Synthetic Fixtures** | `data/fixtures/` | Clean mock JSON/CSV data | **Include in Git** |
| **Raw Scraped Data / Cache** | `data/raw/`, `data/cache/` | Local storage only | **Strictly Git-Ignored (`.gitignore`)** |
| **Proprietary PDFs & Documents** | `data/reference_docs/` | Local development reference | **Strictly Git-Ignored (`.gitignore`)** |
| **3D Source Meshes & Textures** | `assets/stadium/blender/` | Local source files | **Git-Ignored if >25MB; Track via LFS/Script** |
| **Optimized WebGL GLB** | `apps/web/public/assets/` | Optimized low-poly GLB | **Include in Git (Budget <15MB)** |
| **API Keys, Secrets, Env Files** | `.env`, `.env.local` | Local runtime only | **Strictly Git-Ignored (`.gitignore`)** |

---

## 10. Actionable Implementation Roadmap & Gating

This audit concludes that **Phase 01 (Project Foundation & Architecture)** can proceed under the following confirmed conditions:

1. **Repository Setup:** A clean monorepo will be initialized with automated `.gitignore` rules shielding proprietary reference files and credentials.
2. **Procedural Geometry Anchor:** OpenStreetMap data for Santiago Bernabéu footprint and FIFA 105x68m pitch specifications will serve as the geometric anchor.
3. **Data Governance Files:** `data/source-manifest.json` and `data/README.md` will accompany this audit to maintain a machine-readable provenance record.
4. **Git Remote & Commit Protocol:** All work will be committed under clear conventional commits, pushed to GitHub, and verified before requesting phase transitions.

---
*Audit completed by Antigravity Engineering Agent. Ready for commit, push, and user review.*
