# Phase 06 — Interactive Seat Selection and Camera Simulation

**Status:** COMPLETE
**Product:** CineVision AI

## Implemented

- Added direct click selection to generated auditorium seats.
- Added an accessible selector covering all stable seat IDs A-01 through J-15.
- Selected seats are highlighted and their simulated zone/price is displayed.
- Added an explicit action to enter a selected seat's simulated view and return to the auditorium.
- Camera uses generated seat position plus 1.2 m seated eye height and targets the simulated screen.
- Horizontal FOV is fixed to 75 degrees and converted to the camera's vertical FOV for viewport aspect.
- Added limited directional look-around controls clamped to ±15 degrees yaw and ±8 degrees pitch.
- Retained clear simulation disclosures; seat geometry and prices are not verified real cinema data.
- When WebGL is not available, the seat selector and text summary remain usable without a 3D preview.

## Validation

- `pnpm --filter @cinevision/web test` — PASS (12 tests).
- `pnpm --filter @cinevision/web exec tsc --noEmit` — PASS.
- `pnpm --filter @cinevision/web build` — PASS; `/cinema` was statically generated.
- Production browser smoke test — PASS; page loaded with WebGL canvas and all 150 seat choices. Selecting F-08 exposed the correct zone and simulated price, entered seated preview, displayed the look controls, and returned to the auditorium.
- Browser console — PASS (0 errors, 0 warnings).
- The first production build attempt failed because an installed Next.js worker file was missing. Repaired the locked install with `pnpm install --force --frozen-lockfile`; the subsequent production build passed. No dependency manifest or lockfile changes were made.
- Backend API/database validation was not part of Phase 06; the Phase 05 report retains its Docker/.NET validation blocker.

## Limitations

- Camera pose is based on generated demonstration coordinates, not a real cinema survey.
- Direct 3D seat picking is implemented; the browser smoke test exercised seat selection through the accessible selector.
- Screen image/content is a plain simulated surface; no film or venue assets are used.
- No visibility, obstruction, comfort score, screening, booking, or live pricing is implemented here.
