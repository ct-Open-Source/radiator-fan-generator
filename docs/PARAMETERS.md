# Parameters

Source of truth: `src/config/types.ts` (types), `src/config/defaults.ts` (defaults), `src/config/validate.ts` (ranges).
All lengths are millimetres. Defaults for **design** values are provisional and **not validated**.
`schemaVersion` is currently **1**.

## radiator

| Parameter                   | Default | Range   | Meaning                                                                                  |
| --------------------------- | ------- | ------- | ---------------------------------------------------------------------------------------- |
| `openingDepthMm`            | 90      | 20–300  | clear distance between the panel walls at the narrowest point (Y). _Example value only._ |
| `coverageWidthMm`           | 600     | 60–3000 | length of the covered section (X)                                                        |
| `availableHeightMm`         | 60      | 15–300  | free vertical space (Z)                                                                  |
| `installClearancePerSideMm` | 0.5     | 0–5     | gap module side ↔ wall, per side                                                         |
| `heightClearanceMm`         | 0.5     | 0–10    | total vertical insertion reserve                                                         |

## fans

| Parameter        | Default | Range                                     | Meaning                            |
| ---------------- | ------- | ----------------------------------------- | ---------------------------------- |
| `sizeMm`         | 80      | catalog: 40, 50, 60, 70, 80, 92, 120, 140 | fan frame size                     |
| `thicknessMm`    | 25      | 6–60                                      | fan frame thickness (Z)            |
| `populationMode` | `max`   | `max`, `count`                            | maximum or custom number           |
| `count`          | 2       | 1–24                                      | used when `populationMode = count` |

## attachment / fanMounting

| Parameter                      | Default       | Range                             |
| ------------------------------ | ------------- | --------------------------------- |
| `attachment.method`            | `magnet-side` | only `magnet-side` is implemented |
| `attachment.magnetDiameterMm`  | 10            | 3–40 (and ≤ dynamic limit)        |
| `attachment.magnetThicknessMm` | 3             | 1–20 (and ≤ dynamic limit)        |
| `fanMounting.method`           | `screws`      | only `screws` is implemented      |

## printer

| Parameter                                             | Default | Range                                         |
| ----------------------------------------------------- | ------- | --------------------------------------------- |
| `buildPlateXMm`, `buildPlateYMm`, `maxPrintHeightZMm` | 220     | 60–1000                                       |
| `marginPerSideMm`                                     | 5       | 0–30                                          |
| `nozzleDiameterMm`                                    | 0.4     | 0.2–1.2 (informational; used in instructions) |

## design (advanced; provisional)

| Parameter                          | Default | Meaning / kind                        |
| ---------------------------------- | ------- | ------------------------------------- |
| `plateThicknessMm`                 | 2.4     | plate thickness                       |
| `wallThicknessMm`                  | 2.4     | wall around pockets/bosses            |
| `fanClearancePerSideMm`            | 0.3     | fan frame ↔ module side, **per side** |
| `magnetPocketDiametralClearanceMm` | 0.5     | **diametral**                         |
| `magnetPocketAxialClearanceMm`     | 0.2     | **axial**                             |
| `coverThicknessMm`                 | 0.6     | cover disc thickness                  |
| `coverDiametralClearanceMm`        | 0.2     | **diametral** (recess vs disc)        |
| `bondingSurfaceWidthMm`            | 1.5     | **radial** ledge width                |
| `minBackingThicknessMm`            | 2.0     | solid plastic behind the magnet       |
| `screwPilotDiameterMm`             | 3.4     | blind pilot hole (assumption)         |
| `screwPadHeightMm`                 | 4.0     | screw boss height above the plate     |
| `screwTopSkinMm`                   | 1.2     | closed skin over the pilot hole       |
| `teardropPockets`                  | true    | 45° roofs on horizontal pockets       |

## Derived (never stored)

`moduleDepth = openingDepth − 2·installClearance`; `maxAssemblyHeight = availableHeight − heightClearance`;
`moduleHeight = max(plate + screwPadHeight, magnet boss height)`; `assemblyHeight = fanThickness + moduleHeight`;
magnet limits, fan options, layout and modules (see [GEOMETRY.md](GEOMETRY.md)).

## Dependencies between parameters

- A fan fits only if `S + 2·fanClearance ≤ moduleDepth` **and** `fanThickness + moduleHeight ≤ maxAssemblyHeight` **and** its screw bosses
  stay on the plate and clear of the opening **and** at least one `S + zoneMin` fits the coverage width and the printer.
- `moduleHeight` grows with magnet diameter (teardrop roof), so a larger magnet can make a thicker fan incompatible.
- `zoneMin = 2·bossWidth` grows with magnet diameter and wall thickness, which lowers the maximum fan count.
- Print checks: module depth ≤ shorter usable bed side; module length ≤ longer usable bed side; module height ≤ max print height.
- Unknown keys in imported JSON are ignored and reported; missing keys fall back to defaults with an info diagnostic.

## Limits (`src/domain/constants.ts`)

Max fans 24, max modules 24, max configuration payload 64 KiB (enforced). `LIMITS.maxMagnetSites` (96) is defined but not separately enforced: the fan limit already bounds the site count.
