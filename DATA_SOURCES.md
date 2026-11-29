# SeatVision AI — Data Sources and Validation

Use alongside MASTER_PLAN.md. Before implementation, inventory sources, verify access, licenses, dates and coverage. Public visibility does not imply permission to scrape, redistribute or train on data. No paid services without approval.

## Sources
| Source | URL | Purpose / limitation |
|---|---|---|
| Real Madrid map | https://static.realmadrid.com/StaticFiles/RealMadrid/img/pdf/Accesos_SantiagoBernabeu.pdf | Historical official layout; validate after renovation |
| LaLiga map | https://files.laliga.es/pdfs_estadios/estadio-santiago-bernabeu.pdf | Historical cross-check |
| Tribun3D | https://tribun3d.com/en/realmadrid | Competitor and visual reference; do not copy proprietary assets |
| 3D Digital Venue | https://sites.3ddigitalvenue.com/3dmap/clients/laliga/santiago-bernabeu/ | Visual reference only unless licensed |
| Sketchfab | https://sketchfab.com/3d-models/estadio-santiago-bernabeu-real-madrid-cf-c8a0d8264e0944a8ba9560a78e8bcf62 | 2021 model; download/license unverified |
| Wikimedia Commons | https://commons.wikimedia.org/wiki/Category:Interior_of_Santiago_Bernab%C3%A9u_Stadium | Check individual photo licenses and capture dates |
| A View From My Seat | https://aviewfrommyseat.com/ | Visual reference; verify reuse permissions |
| OpenStreetMap | https://www.openstreetmap.org/ | Footprint/pitch; ODbL compliance |
| Overpass | https://overpass-turbo.eu/ | GeoJSON extraction; respect usage limits |
| FIFA sightlines | https://rusecure.fifa.com/en/innovation/stadium-guidelines/general-process-guidelines/design/stadium-bowl | Engineering reference, not actual stadium measurements |
| FIFA pitch | https://inside.fifa.com/innovation/stadium-guidelines/technical-guidelines/stadiums-guidelines/pitch-dimensions-and-surrounding-areas | Reference dimensions |
| UEFA | https://editorial.uefa.com/resources/01f9-0f842793b513-3ec14e88e0ef-1000/uefa_guide_to_quality_stadiums.pdf | Sightline formula |
| Official tickets | https://www.realmadrid.com/en-US/tickets | Official observed prices |
| VIP | https://www.realmadrid.com/en-US/vip-area/faqs | Hospitality categories |
| SeatPick | https://seatpick.com/real-madrid-tickets/data | Resale aggregates; not seat-level sale prices |
| SeatData | https://seatdata.io/venues/estadio-santiago-bernabeu-es/ | Resale event trends; detailed data may require account |
| Football data | https://www.football-data.org/ | Verify free plan and coverage |
| OpenFootball | https://github.com/openfootball | Fixtures/results; verify dataset license |

## Required data audit
Record source URL, retrieval timestamp, capture date, license, permissions, coverage, renovation version, data granularity, limitations, and verification status. Store source manifest and permitted data only. Never bypass access controls. Mark geometry as verified, estimated or unknown; never claim exact seat coordinates without evidence. Start with section-level simulated views. Use original procedural geometry and licensed images for calibration; calculate rays to pitch samples and C-values; validate against dated reference photographs.

## Pricing schema and evaluation
Store event ID, competition, opponent, kickoff, observation timestamp, section/tier if known, ticket type, official/resale channel, asking vs completed sale, currency, fees, price, availability, source. Keep missing fields null. Do not infer seat-level prices from event aggregates. Collect authorized repeated snapshots from now on. Start with historical median baseline, then compare CatBoost/LightGBM/XGBoost using chronological splits grouped by event, MAE and prediction interval coverage. Avoid future leakage. Report sample size and uncertainty; disable predictions when data is inadequate. LLM explains validated calculations, never invents prices.

## Deliverables and gate
Create docs/DATA_AUDIT.md, data/source-manifest.json, data/README.md, and a validation report. Keep restricted raw assets and secrets out of Git. Document gaps, run tests, commit and push approved phase changes, verify remote commit and wait for explicit approval before next phase. No claim of exact geometry, comprehensive free data or proven prediction accuracy until independently validated.
