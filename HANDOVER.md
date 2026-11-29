# Handover

A new agent or maintainer should be able to continue from the repository alone. Read this file, then [AGENTS.md](AGENTS.md), then `docs/`.
Last updated: 2026-11-29.

## 1. Current state

A working, tested, browser-only generator (React 19 + TypeScript 6 strict + Vite 8 + Manifold-3D 3.5.5 + Three.js 0.187) with a vertical slice through the
specification: measurements → compatibility → layout/modules → 3D preview → validated STL/ZIP/BOM/instructions/calibration parts, EN + DE.
**Everything mechanical is experimental and physically unvalidated; no slicer has been run.**

Branch situation: local `main` holds only the scaffold commit; all feature work is on `feat/core-generator`. See §8 for what has/has not been pushed.

### Completed features

Config model + validation + migrations + persistence + share links · fan catalog (8 sizes) · compatibility with explained reasons · even population (max / count) ·
print-volume segmentation · side magnets with two-stage pockets, cover discs, dynamic limits · screw mounting (bosses + blind pilots) · Manifold module generation ·
independent STL validator · Web Worker with supersession · Three.js viewer (orbit, views, projection, layers, exploded view, selection, fallback) ·
calibration parts (4) · BOM, instructions, ZIP · measurement diagrams · EN/DE · CI + Pages workflows · tests (see §5) · docs.

## 2. Design decisions (details in `docs/adr/`)

Plate on the outlet side, all features rise from the plate top, print on the underside (ADR-0002) · even pitch with half-zone modules, cuts at zone centres (ADR-0003) ·
supersession instead of cancellation (ADR-0004) · independent STL validation (ADR-0005) · TypeScript 6 pin, no jsx-a11y (ADR-0001) · no license assigned (ADR-0006).

## 3. Known issues and honest gaps

- **Modules are not connected** to each other. Each module has its own magnets. No connector geometry, no thermal-expansion allowance.
- Magnet count is fixed by the placement rule (module ends + max 150 mm spacing). With a small printer (e.g. 220 mm) and 80 mm fans there is one fan per module and **4 magnets per module** — likely more than needed. No override yet.
- Magnet boss height is large (≈ 21 mm for a 10 mm magnet with teardrop roof) → limits fan thickness/available height; consider lower or different pocket geometry after printing tests.
- Fan `airflowOpeningDiameterMm` and `mountingHoleDiameterMm` are **assumptions** (docs/RESEARCH.md R-FAN-001). Plate-at-outlet airflow effect is unmeasured.
- Plate corner radius, edge chamfer, elephant-foot compensation are specified but **not implemented** (not in the schema).
- Print orientation: modules are exported long along X; if the printer's bed is longer in Y the user must rotate in the slicer (fit is checked against the longer usable side). No diagonal placement.
- `LIMITS.maxMagnetSites` is defined but not enforced separately.
- Bundle: main chunk 315 kB, lazily loaded viewer chunk 602 kB (Three.js), WASM 543 kB, worker 66 kB. No profiling on slow devices.
- WebGL context-loss handler exists but is not covered by a test. Cross-browser runs used headless software rendering only.
- Accessibility: axe passes; **no manual screen-reader or keyboard-only walkthrough** was done. The 3D canvas is not keyboard-operable (summary + controls provide the information).
- `README` claims a live URL that does not exist until a maintainer enables Pages.

## 4. Unvalidated assumptions (all in `src/config/defaults.ts` / catalog)

Plate/wall 2.4 mm, general clearance 0.3 mm per side, pocket +0.5 diametral / +0.2 axial, cover 0.6 mm, cover clearance +0.2, ledge 1.5 mm, backing 2.0 mm, pilot hole Ø3.4 mm with 5.2 mm engagement,
installClearance 0.5 mm per side, teardrop roofs, magnet site spacing 150 mm, fan opening diameters, fan hole diameters. See VALIDATION.md for the physical test plan.

## 5. Test status (at last run, 2026-11-29)

- `npm run typecheck`, `npm run lint`, `npm run format:check`: clean.
- Vitest: **101 passed, 1 skipped** (the benchmark, which runs only with `BENCH=1`). Includes property-based tests (fixed seed 20261129) and Manifold geometry tests.
- Playwright against the production build under `/radiator-fan-generator/`: **52 passed** = 17 tests × Chromium, Firefox, WebKit + 1 `@mobile` test on a Pixel 7 profile. Headless, software rendering, Linux only.
- **Not run:** the GitHub Actions workflows (never executed), any slicer, any physical test.

## 6. Outstanding questions for maintainers

1. Which license(s)? (ADR-0006) 2. Is `main` the production branch, and who enables Pages / branch protection? 3. Should modules stay separate (magnet-only) or must a connector be the next priority?
2. Real radiator data: what clear opening and heights do target radiators have (to set sensible defaults/ranges)? 5. Preferred default for magnet sites per module?

## 7. Recommended next steps

Follow `docs/ROADMAP.md` ("Next steps"). Short version: run the workflows on GitHub → physical calibration → connectors → upward magnets → press fit → obstructions → cable management.

## 8. Repository / Git state

- Remote: `git@github.com:ct-Open-Source/radiator-fan-generator.git` was **empty** at the start (verified with `git ls-remote`).
- Local commits are listed by `git log --oneline --all`. `task.md` (the original specification) is untracked on purpose (`.git/info/exclude`).
- The first run of `prettier --write .` accidentally reformatted `task.md` (whitespace/table padding only); it is now in `.prettierignore`.
- **Nothing has been pushed.** A push of `main` and `feat/core-generator` was attempted and blocked by the environment's permission system, so all work exists only in the local repository. SSH access itself was verified (`ssh -T git@github.com`, `git ls-remote` → remote empty).
  To publish for review: `git push -u origin main` (scaffold commit only), then `git push -u origin feat/core-generator`, then open a pull request from the feature branch into `main`. Note: pushing to an empty GitHub repository makes the first pushed branch the default branch, so push `main` first.
