# Handover

A new agent or maintainer should be able to continue from the repository alone. Read this file, then [AGENTS.md](AGENTS.md), then `docs/`.
Last updated: 2026-11-29 (version 0.2.0 work).

## 1. Current state

A working, tested, browser-only generator (React 19 + TypeScript 6 strict + Vite 8 + Manifold-3D 3.5.5 + Three.js 0.187), EN + DE, schema v2.
**Everything mechanical is experimental and physically unvalidated; no slicer has been run.** The new mechanisms of 0.2.0 (press-fit springs, clips, dovetail connectors, rubber seats, cable guide, blanking plugs) are valid geometry, not proven mechanics.

### Implemented (see `docs/REQUIREMENTS.md` for traceability)

Optional height hint · fan position below the plate / between the magnets · countersunk screws from the mount into the fan (+ rubber pins, printed clips) · side / upward / combined magnets with cover discs and dynamic limits · press fit (spring arms) and magnets + springs · custom fans · max / count / spacing / material-saving population, empty positions (closed / open / prepared with plugs) · print-volume module splitting · dovetail connectors · obstructions (exact placement DP, cutouts, conflict messages) · cable tie points and open guide · sensor holder · corner radius and bottom chamfer · calibration parts (conditional) · BOM, adaptive instructions, ZIP · measurement and mechanism drawings · 3D preview with cross-section · config import/export/share/persistence · Apache-2.0 license.

### Repository / Git state

- `main` (remote, deployed) contains **version 0.1.0**. This work is on the local branch **`feat/full-feature-set`** (≈ 20 commits on top of `main`). **It has not been pushed or merged** — pushing and merging need the maintainer's go-ahead: `git push -u origin feat/full-feature-set`, open a pull request into `main`; merging to `main` deploys to GitHub Pages (<https://ct-open-source.github.io/radiator-fan-generator/>).
- `task.md` (the original specification) is untracked on purpose (`.git/info/exclude`). A first `prettier --write .` accidentally reformatted it (whitespace only); it is now in `.prettierignore`.

## 2. Design decisions (details in `docs/adr/`)

Plate with upward features printed flat (ADR-0002) · screws from the mount into the fan, `inline` placement, height is a hint (ADR-0007) · slots/intervals/cells layout with DP placement (ADR-0003, ADR-0008) · supersession instead of cancellation (ADR-0004) · independent STL validation (ADR-0005) · Apache-2.0 (ADR-0006) · **mesh-robustness rules** (ADR-0009) · TypeScript 6 pin, no jsx-a11y (ADR-0001).

## 3. Known issues and honest gaps

- **Nothing is physically validated** (VALIDATION.md has the plan). Least certain: press-fit force/creep, clip snap-on, the 1 mm clip-lip overhang, rubber seat geometry, cable-guide lips with real cables.
- **Screw thread diameter is an assumption** (3 mm; the maintainer gave only "8 mm long including the head, 5 mm head"). Catalog fan holes are 4.3 mm (assumption), so grip depends on the user's fan. The solver warns only when the mismatch exceeds 1.5 mm.
- **Mesh robustness is empirical.** Nine pinch classes were found and fixed; the property test passed ≈ 430 random configurations but cannot prove there are no more. If a user reports "mesh failed validation" for some dimensions, reproduce with `tests/geometry/property.test.ts` (set `PROP_SEED`), find the coincident features, and fix the design rule — do not loosen the validator (ADR-0009).
- The cell reserve (mechanisms + 2 × 0.8 mm) reduces the default maximum to 4 fans on 600 mm (0.1.0: 5).
- Upward magnets use solid columns (filament-heavy at large heights). They need the user to state the available height; the app cannot verify a steel ceiling.
- Inline placement: the cable guide cannot pass under fans (no gap); passage slots exist only for fans below the plate.
- No diagonal print-bed placement; long modules are exported along X (rotate in the slicer if the bed is longer in Y).
- No protective grilles, covered cable channels, secondary-retention eyelets, electronics end modules, in-viewer dimensions (see ROADMAP).
- Accessibility: axe passes; no manual screen-reader or keyboard-only walkthrough. The 3D canvas is not keyboard-operable.
- WebGL context loss is handled but not covered by a test.
- Bundle: main chunk ≈ 0.3 MB, lazily loaded viewer chunk ≈ 0.6 MB (Three.js), WASM 543 kB, worker 66 kB. No profiling on slow devices.

## 4. Unvalidated assumptions (all in `src/config/defaults.ts` / catalog)

Plate/wall 2.4 mm, fan clearance 0.3 mm per side, install clearance 0.5 mm per side, pocket +0.5 diametral / +0.2 axial, cover 0.6 mm (+0.2 clearance, 1.5 mm ledge, 2.0 mm backing), countersunk screw Ø5 head / Ø3 thread / 8 mm / +0.4 clearance, spring 1.6 × 24 × 12 mm with 0.75 mm preload and 2 mm travel (modulus 1500 MPa, 2 % strain guideline), clips 1.6 × 18 mm with 1 mm lip, rubber hole Ø5 / neck 2 mm, dovetail 8 → 12 × 6 mm with 0.2 clearance and 0.6 mm gap, cable guide 4 mm wide × 5 mm high, plug clearance 0.4 mm, corner radius 2 mm, chamfer 0.8 mm, site spacing 150 mm, fan opening and hole diameters.

## 5. Test status (at last run, 2026-11-29)

- `npm run typecheck`, `npm run lint`, `npm run format:check`: clean.
- Vitest: **179 passed, 1 skipped** (benchmark, `BENCH=1`). Includes property-based solver tests (seed 20261129, 500 runs), the geometry matrix (22 combinations), the property-based **geometry validity** test (70 runs per CI run; ≈ 360 more with seeds 1–3 during development) and Manifold ray-cast dimension tests.
- Playwright against the production build under `/radiator-fan-generator/`: **76 passed** = 25 tests × Chromium, Firefox, WebKit + 1 `@mobile` test on a Pixel 7 profile. Headless, software rendering, Linux.
- GitHub Actions for **this** branch have **not** run (not pushed). The 0.1.0 workflows ran successfully on GitHub (CI on the feature branch and the Pages deploy).
- **Not run:** any slicer, any physical test.

## 6. Outstanding questions for maintainers

1. Push and merge `feat/full-feature-set`? 2. Screw thread diameter and the real fan hole diameters of the intended fans? 3. Typical clear openings of the target radiators (to set sensible defaults)? 4. Should grilles / eyelets be pursued (needs a fastener decision)? 5. Is the radiator surface temperature known (material recommendation)?

## 7. Recommended next steps

Follow `docs/ROADMAP.md`. Short version: physical calibration → press-fit / clip prototypes → slicer inspection → covered cable channel and hollow columns → viewer dimensions and accessibility review.
