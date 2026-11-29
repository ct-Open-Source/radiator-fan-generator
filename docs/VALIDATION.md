# Validation status

Labels used throughout the project:
**Analytically verified** · **Automatically tested** · **Slicer inspected** · **Physically tested** · **Not yet validated**.

> **No physical test has been performed.** Nothing in this repository has been printed, mounted, heated or load-tested.
> No slicer has been run on the output. Anything not listed under "Automatically tested" is **Not yet validated**.

## What has been verified, and how

| Area                                                                                                            | Status                                                                                                               | Evidence                                                                                                                          |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Config validation, migrations, persistence, share links                                                         | Automatically tested                                                                                                 | `tests/unit/config.test.ts`, `persistence.test.ts` (hostile input, quota/blocked storage)                                         |
| Fan compatibility, layout, magnet limits                                                                        | Automatically tested + property-based                                                                                | `tests/unit/solver.test.ts` (seed 20261129, 400 runs per property)                                                                |
| Magnet pocket formulas (clearances applied once)                                                                | Analytically verified + tested                                                                                       | `solver.test.ts` (10 + 0.5, 3 + 0.2, 13.5, 13.7, cover overlap)                                                                   |
| Pocket / opening / pilot-hole dimensions in the real mesh                                                       | Automatically tested                                                                                                 | `tests/geometry/module.test.ts` ray-casts the generated triangles; a deliberate mutation (+0.3 mm) was confirmed to fail the test |
| Watertight, consistently wound, positive-volume, single-shell STL                                               | Automatically tested                                                                                                 | independent parser/validator on the **serialized** bytes; defect-injection tests (deleted triangle, flipped winding, truncation)  |
| Determinism (byte-identical STL and ZIP)                                                                        | Automatically tested                                                                                                 | `module.test.ts`, `package.test.ts`                                                                                               |
| WASM memory release                                                                                             | Automatically tested                                                                                                 | scope accounting + bounded RSS over 40 generations (a heap-level leak check was **not** done)                                     |
| BOM ↔ geometry consistency                                                                                      | Automatically tested                                                                                                 | `package.test.ts`                                                                                                                 |
| EN/DE completeness, decimal comma                                                                               | Automatically tested                                                                                                 | `tests/unit/i18n.test.ts`                                                                                                         |
| Production build under `/radiator-fan-generator/`, no root-relative or third-party requests, worker + WASM load | Automatically tested                                                                                                 | `tests/e2e/app.spec.ts` (Chromium, Firefox, WebKit)                                                                               |
| STL / ZIP / JSON download, import, share link, rapid input, keyboard, mobile overflow                           | Automatically tested                                                                                                 | E2E                                                                                                                               |
| Accessibility                                                                                                   | Partly: automated axe WCAG 2.2 A/AA scan passes                                                                      | **no manual / screen-reader review** → Not yet validated                                                                          |
| 3D rendering                                                                                                    | Automatically tested (pixels differ with/without model in headless browsers) + screenshots reviewed by the developer | not tested on real GPUs, WebGL context loss not exercised                                                                         |
| Slicer behaviour                                                                                                | **Not yet validated**                                                                                                | no slicer run                                                                                                                     |
| Printability (overhangs, teardrop roofs, bridging, first layer)                                                 | **Not yet validated**                                                                                                | design intent only                                                                                                                |
| Fit of magnet, cover disc, screw, radiator opening                                                              | **Not yet validated**                                                                                                | calibration parts exist for exactly this                                                                                          |
| Magnetic holding force (shear / tension), air-gap loss                                                          | **Not yet validated**                                                                                                | research only (R-MAG-002)                                                                                                         |
| Adhesive bonding of cover discs                                                                                 | **Not yet validated**                                                                                                |                                                                                                                                   |
| Heat, thermal cycling, creep, magnet demagnetization                                                            | **Not yet validated**                                                                                                |                                                                                                                                   |
| Vibration, fan replacement, cable routing                                                                       | **Not yet validated** (cable features not implemented)                                                               |                                                                                                                                   |
| Module connectors, compliant press fit, upward magnets                                                          | **Not implemented**                                                                                                  |                                                                                                                                   |

## Measured generation performance (Node, single thread, this machine)

Command: `BENCH=1 npx vitest run tests/bench`. Includes solve, solid generation, STL serialization **and** independent validation of 4 calibration parts. Browser (worker) timings differ; the UI shows the real value as "Generated in N ms".

| Case                                        | Fans | STL files | Triangles (all) | Solve  | Generate + validate (median of 5) |
| ------------------------------------------- | ---- | --------- | --------------- | ------ | --------------------------------- |
| small: 1 fan, 120 mm wide                   | 1    | 6         | 9 894           | 1.1 ms | 108 ms                            |
| medium: default, 5 × 80 mm fans over 600 mm | 5    | 6         | 9 894           | 0.2 ms | 108 ms                            |
| large: 24 × 40 mm fans over 2400 mm         | 24   | 6         | 11 584          | 0.2 ms | 150 ms                            |

Identical modules are generated once, so cost grows with the number of _distinct_ parts, not with fan count.

## Physical validation plan

Perform with real hardware; record date, printer, nozzle, material and slicer for every result.

1. **Print calibration parts first** (from the ZIP `calibration/` folder) in the intended material.
   Record which variant (1–5 dots) fits for: magnet pocket, cover recess, screw pilot. Update the advanced clearances accordingly.
2. **Fit slice** in at least three real radiators (types 11, 21/22, 33 where available): depth, height, insertion path, narrowest point.
3. **Fans**: at least 40/60/80/120 mm; check hole spacing/diameter against the real fan, screw engagement (pull-out), cable exit, blade clearance.
4. **Magnets**: at least two magnet sizes; side-facing hold on bare and painted steel; measure holding force in shear (hang weights) and the margin to the fan + module weight; with and without cover disc.
5. **Adhesive**: peel/pry test of glued cover discs; check the magnet remains captive after 100 insert/remove cycles.
6. **Thermal**: operate at the real radiator surface temperature for ≥ 2 weeks; measure sag/creep; thermal cycles ≥ 50; check magnet strength afterwards. Compare PETG vs ASA.
7. **Vibration**: run fans for ≥ 100 h; inspect for loosening, rattle, wear.
8. **Replacement / install / removal**: ≥ 20 cycles per module.
9. **Slicer inspection**: open every STL in at least one slicer, check for repair warnings, thin walls, unsupported overhangs; compare slicer volume to `bill-of-materials.txt`.
10. **Independent mesh check**: run a second validator (e.g. a slicer's or MeshLab's) on all STL files.

Never mark a row as physically tested until the above has been done and written down here with the result.

## Test totals at last run

- Vitest: 101 passed, 1 skipped (benchmark, runs with `BENCH=1`).
- Playwright: 52 passed (17 tests × Chromium, Firefox, WebKit, plus the `@mobile` test on a Pixel 7 profile); headless, Linux, software rendering.
- GitHub Actions workflows: **never executed**.
