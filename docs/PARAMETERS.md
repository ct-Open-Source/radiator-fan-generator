# Parameters

Source of truth: `src/config/types.ts` (types), `src/config/defaults.ts` (defaults), `src/config/validate.ts` (ranges).
All lengths are millimetres. Defaults for **design** values are provisional and **not validated**. `schemaVersion` is **2** (a v1 file is migrated, see `src/config/migrate.ts`).

## radiator

| Parameter                   | Default  | Range          | Meaning                                                                                                                                                           |
| --------------------------- | -------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openingDepthMm`            | 90       | 20–300         | clear distance between the panel walls at the narrowest point (Y). _Example only._                                                                                |
| `coverageWidthMm`           | 600      | 60–3000        | length of the covered section (X)                                                                                                                                 |
| `availableHeightMm`         | **null** | null or 15–300 | free vertical space (Z). **Optional hint**: never blocks; an overshoot gives a "will likely stick out" warning. Required only for upward magnets (ceiling plane). |
| `installClearancePerSideMm` | 0.5      | 0–5            | gap module side ↔ wall, per side                                                                                                                                  |
| `heightClearanceMm`         | 0.5      | 0–10           | total insertion reserve, used only when the height is known                                                                                                       |
| `obstructions[]`            | []       | ≤ 8            | boxes in the assembly frame: `xStartMm`, `widthMm`, `yStartMm`, `depthMm`, `zStartMm`, `heightMm`                                                                 |

## fans

| Parameter                                                                                                  | Default                   | Range                                        | Meaning                                                                  |
| ---------------------------------------------------------------------------------------------------------- | ------------------------- | -------------------------------------------- | ------------------------------------------------------------------------ |
| `sizeMm`                                                                                                   | 80                        | catalog: 40, 50, 60, 70, 80, 92, 120, 140    | fan frame size                                                           |
| `thicknessMm`                                                                                              | 25                        | 6–60                                         | fan frame thickness (Z)                                                  |
| `placement`                                                                                                | `under-plate`             | `under-plate`, `inline`                      | fan below the plate, or standing on it between the magnet bosses (lower) |
| `populationMode`                                                                                           | `max`                     | `max`, `count`, `spacing`, `material-saving` | how fans are distributed                                                 |
| `count`                                                                                                    | 2                         | 1–24                                         | used by every mode except `max`                                          |
| `spacingMm`                                                                                                | 40                        | 0–300                                        | edge-to-edge gap for `spacing` (≥ 2 × site reserve)                      |
| `emptySlots`                                                                                               | `none`                    | `none`, `closed`, `open`, `future`           | unused positions in `count` mode                                         |
| `custom.enabled` + `sizeMm`, `mountingHoleSpacingMm`, `mountingHoleDiameterMm`, `airflowOpeningDiameterMm` | off; 80 / 71.5 / 4.3 / 74 | see validate.ts                              | your own fan (nothing verified)                                          |

## attachment (radiator)

| Parameter                      | Default       | Range                                                                              |
| ------------------------------ | ------------- | ---------------------------------------------------------------------------------- |
| `method`                       | `magnet-side` | `magnet-side`, `magnet-up`, `magnet-side-up`, `press-fit`, `magnet-side-press-fit` |
| `magnetDiameterMm`             | 10            | 3–40 (and ≤ dynamic limit)                                                         |
| `magnetThicknessMm`            | 3             | 1–20 (and ≤ dynamic limit)                                                         |
| `magnetSitesPerModuleOverride` | null (auto)   | null or 1–12                                                                       |

## compliant (spring arms; used by the two press-fit methods)

`preloadMm` 0.75 · `travelMm` 2 (≥ preload) · `thicknessMm` 1.6 · `armLengthMm` 24 · `heightMm` 12 · `padLengthMm` 8 · `padRecess` false · `padRecessDepthMm` 1. Estimates only; see GEOMETRY.md.

## fanMounting

`method` `screws` / `rubber` / `clips` (clips need `inline`). Rubber: `rubberHoleDiameterMm` 5, `rubberNeckLengthMm` 2. Clips: `clipArmThicknessMm` 1.6, `clipArmLengthMm` 18, `clipLipDepthMm` 1, `clipTravelMm` 1.5. Screws are configured in `design` (below).

## connectors, cable, accessories

- `connectors`: `enabled` false · `clearancePerSideMm` 0.2 · `thermalGapMm` 0.6 · `tabLengthMm` 6 · `tabRootWidthMm` 8 · `tabTipWidthMm` 12 (must exceed the root).
- `cable`: `mode` `none`/`tie-points`/`guide` · `side` `plusY`/`minusY` · `cableWidthMm` 4 · `guideHeightMm` 5.
- `accessories`: `sensorHolder` false · `sensorDiameterMm` 6.

## printer

| Parameter                                             | Default | Range                                         |
| ----------------------------------------------------- | ------- | --------------------------------------------- |
| `buildPlateXMm`, `buildPlateYMm`, `maxPrintHeightZMm` | 220     | 60–1000                                       |
| `marginPerSideMm`                                     | 5       | 0–30                                          |
| `nozzleDiameterMm`                                    | 0.4     | 0.2–1.2 (informational; used in instructions) |

## design (advanced; provisional)

| Parameter                          | Default | Meaning / kind                                                          |
| ---------------------------------- | ------- | ----------------------------------------------------------------------- |
| `plateThicknessMm`                 | 2.4     | plate thickness                                                         |
| `wallThicknessMm`                  | 2.4     | wall around pockets/bosses                                              |
| `fanClearancePerSideMm`            | 0.3     | fan frame ↔ module side, **per side**                                   |
| `magnetPocketDiametralClearanceMm` | 0.5     | **diametral**                                                           |
| `magnetPocketAxialClearanceMm`     | 0.2     | **axial**                                                               |
| `coverThicknessMm`                 | 0.6     | cover disc thickness                                                    |
| `coverDiametralClearanceMm`        | 0.2     | **diametral** (recess vs disc)                                          |
| `bondingSurfaceWidthMm`            | 1.5     | **radial** ledge width                                                  |
| `minBackingThicknessMm`            | 2.0     | solid plastic behind the magnet                                         |
| `screwHeadDiameterMm`              | 5       | countersunk screw head                                                  |
| `screwShankDiameterMm`             | 3       | countersunk screw thread (assumption: not stated for the user's screws) |
| `screwLengthMm`                    | 8       | overall length **including the head**                                   |
| `screwHoleClearanceMm`             | 0.4     | **diametral**, hole and countersink                                     |
| `cornerRadiusMm`                   | 2       | outer corners of free module ends                                       |
| `edgeChamferMm`                    | 0.8     | 45° bottom perimeter chamfer (elephant-foot relief)                     |
| `teardropPockets`                  | true    | 45° roofs on horizontal pockets                                         |

## Derived (never stored)

`moduleDepth = openingDepth − 2·installClearance` · `moduleHeight = max(plate, side boss, up column, spring height, clip top, cable guide)` · `assemblyHeight` (placement-dependent, see GEOMETRY.md) · screw dimensions · magnet pocket dimensions · spring estimates · site cell and reserve · fan options · layout · modules · part keys and file names.

## Dependencies between parameters

- A fan fits only if `S + 2·fanClearance ≤ moduleDepth`, its countersinks (or rubber seats) stay on the plate and clear of the airflow opening, the plate is thick enough for the countersink, at least `S + 2·reserve` fits the coverage and the printer, the mounting method is compatible with the placement, and no obstruction makes the layout infeasible.
- The site reserve grows with magnet diameter, wall thickness and spring arm length; it lowers the maximum fan count.
- Upward magnets need `availableHeightMm`; the column must be tall enough for cover + pocket + backing, and fit next to the centre-line features.
- Print checks: module depth (including spring pads) ≤ shorter usable bed side; module length ≤ longer usable side minus tab; module height ≤ `maxPrintHeightZMm`.
- Unknown keys in imported JSON are ignored and reported; missing keys fall back to defaults with an info diagnostic.

## Limits (`src/domain/constants.ts`)

Max fans 24, max modules 24, max obstructions 8, max configuration payload 64 KiB (enforced).
