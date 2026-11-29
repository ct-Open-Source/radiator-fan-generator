# Coordinates, conventions and mechanical design

Everything is in **millimetres**. STL files carry no unit; all exported coordinates are millimetres.
Status of every mechanical feature: **experimental, not physically validated** (see [VALIDATION.md](VALIDATION.md)).

## 1. Coordinate systems

There are two frames. Never mix them.

### Assembly frame (right-handed)

| Axis  | Meaning                                                                     |
| ----- | --------------------------------------------------------------------------- |
| **X** | longitudinal, along the radiator (0 at the left end of the covered section) |
| **Y** | depth between the radiator panels (0 at one panel's inner wall)             |
| **Z** | vertical; **0 = bottom face of the fan**; airflow points to **+Z**          |

Used by the viewer and `src/solver/assembly.ts`. Viewer colors: X red, Y green, Z blue (same as the diagrams).

### Module-local = print frame

Each printed module is generated and exported in its own frame:

- x along the radiator (0 at the module's left end), y across it (0 at the −Y side face),
- **z = 0 is the plate underside, which lies on the print bed.** All features rise in +z.
- Translation module → assembly: `(xStart, installClearancePerSide, fanThickness)`. The fan sits _below_ the plate
  (module z < 0), airflow passes up through the plate opening.

Cover discs and calibration parts are exported flat on their large face with z = 0 on the bed.
The print orientation is the export orientation; there is no further rotation (rotation of a long module to the longer
bed axis is assumed by the fit check, which compares the longest side to the longer usable bed side).

## 2. Tolerance semantics

Every clearance is applied **exactly once**, and its meaning is part of its name:

| Name                               | Meaning                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `installClearancePerSideMm`        | gap between a module side face and the radiator wall, **per side** (module depth = opening depth − 2×) |
| `heightClearanceMm`                | **total** vertical reserve, taken once off the available height                                        |
| `fanClearancePerSideMm`            | gap between a fan frame edge and a module side face, **per side**                                      |
| `magnetPocketDiametralClearanceMm` | **diametral**, added to the magnet diameter                                                            |
| `magnetPocketAxialClearanceMm`     | **axial**, added once to the magnet thickness                                                          |
| `coverDiametralClearanceMm`        | **diametral**, recess = cover disc + this                                                              |
| `bondingSurfaceWidthMm`            | **radial** width of the glue ledge; cover disc overhangs the magnet cavity by this on each side        |

**Numerical tolerances are separate** (`src/domain/constants.ts`, `NUMERICAL`): cutters overshoot by 0.5 mm, unions overlap by 0.2 mm,
circles are tessellated for ≤ 0.02 mm chord error (min 16, max 256 even segments). They are never physical clearances.
Circles are inscribed polygons; a hole is therefore up to 0.02 mm smaller than nominal. Tests compare dimensions within 0.05 mm.

## 3. Assembly concept

```
 +Z (airflow)         plate (2.4 mm) with airflow openings, screw bosses, magnet bosses
   ↑                  ───────────────────────────────  ← module (printed, plate underside z = 0)
   │                  ┌───────────────────────────┐
   │                  │            fan            │      fan hangs BELOW the plate
   │                  └───────────────────────────┘      (reference only, never exported)
```

- A thin **plate** (default 2.4 mm) spans the module; one circular **airflow opening** per fan. The fan is screwed to the
  underside of the plate with four self-tapping screws into **blind pilot holes** in local **screw bosses** on the plate's top face.
- No enclosure is generated around the fan.
- Everything protrudes upward from the plate, so the underside is flat for first-layer adhesion and no support is needed except for
  horizontal pockets, which get 45° teardrop roofs (default on, **assumption** R-FDM-002).

### Why the plate is on the outlet side

Screws are driven from the fan side, the plate stays continuous, and all magnet bosses can rise away from the fan frame.
The cost is that the plate (2.4 mm) sits in the airflow path's exit; this has not been measured.

### 1-D layout model (`src/solver/layout.ts`)

`n` fans, `p = W / n` (W = coverage width). Each pitch holds one fan (size `S`) and one spacer zone `z = p − S`
split into two halves at the two sides of the fan's slot. Fan centres are at `(j + ½)·p`, zone centres at `j·p`.
Modules are cut at zone centres, so every module end owns a half-zone `z/2` that carries a magnet boss pair.
Minimum zone: `z ≥ 2 × bossWidth` (so a boss fits in each half). Maximum fan count: `n ≤ W / (S + z_min)`.

Modules: `moduleCount = ceil(n / maxFansPerModule)` where `maxFansPerModule = floor(usableLongSide / p)`.
Fans are distributed evenly; the first (lowest-X) modules receive the extra fan. Identical modules share one STL (`partKey = module-<k>fan`).
**Modules are not mechanically connected** in this version (see ROADMAP); each carries its own magnets.

Magnet sites per module: both ends (half-zone centres at `z/4` from each end) plus interior zone centres so that
consecutive sites are at most `MAGNET_SITE_MAX_SPACING_MM = 150` apart (proposed default). Each site has one magnet per side wall (±Y).

## 4. Two-stage side magnet pocket

Axis along **Y**, opened from the radiator-facing side face. From the radiator metal inward:

```
 radiator metal │ gap │ cover disc │ magnet │ backing
                       └ recess ┘└ pocket ┘
```

| Quantity        | Formula (defaults for a 10 × 3 mm magnet)                      |
| --------------- | -------------------------------------------------------------- |
| pocket diameter | magnet Ø + diametral clearance → 10 + 0.5 = **10.5**           |
| pocket depth    | thickness + axial clearance → 3 + 0.2 = **3.2**                |
| cover disc Ø    | pocket Ø + 2 × bonding width → 10.5 + 3.0 = **13.5**           |
| recess Ø        | cover Ø + cover clearance → 13.5 + 0.2 = **13.7**              |
| recess depth    | cover thickness = **0.6** (cover flush with the face)          |
| backing         | ≥ **2.0** behind the pocket                                    |
| boss depth      | 0.6 + 3.2 + 2.0 = 5.8                                          |
| boss width (X)  | recess Ø + 2 × wall = 13.7 + 4.8 = 18.5                        |
| boss height (z) | `2·wall + R·(1 + √2)` with R = recess radius (teardrop) = 21.3 |

- The magnet enters through the recess into the pocket. The **cover disc overlaps the magnet cavity by the ledge width**,
  so the magnet is mechanically captive once the disc is glued.
- The adhesive joins **printed plastic to printed plastic** (ledge ↔ disc); it never needs to bond to the magnet.
- Cover discs are separate parts, exported once, quantity = number of magnets. Disc thickness is not automatically reduced below the configured value.
- Distance between magnet face and radiator metal = installClearancePerSide + cover thickness.

### Dynamic magnet limits (`computeMagnetLimits`)

- by height: `R ≤ (maxBossTopZ − 2·wall)/(1 + roofFactor)`, `D_max = 2R − overhead`, `overhead = pocketClr + 2·bond + coverClr`,
  `maxBossTopZ = availableHeight − heightClearance − fanThickness`;
- by zone: `D_max = zoneWidth/2 − 2·wall − overhead`;
- thickness: `T_max = moduleDepth/2 − cover − axialClr − backing` (opposite bosses must not overlap).
  The diameter and thickness limits therefore depend on fan thickness, radiator height, fan count (via the zone width), module depth and all clearances.

## 5. Fan mounting (screws)

- Holes at `(cx ± s/2, cy ± s/2)` with `s` = catalog spacing. Pilot hole Ø default 3.4 mm, **blind**, depth `plate + padHeight − topSkin`
  (default 2.4 + 4.0 − 1.2 = 5.2 mm engagement through plate and boss). A closed 1.2 mm skin remains on top.
- Screw boss radius = pilot/2 + wall. The solver rejects a fan if a boss would leave the plate or touch the airflow opening.
- Screw length in the BOM: `fan thickness + pilot depth − 0.5`, rounded to 0.5 mm. Engagement in printed plastic is an **assumption**.
- Not implemented: rubber isolation mounts, printed clips, grilles.

## 6. Calibration parts (`src/geometry/calibration.ts`)

Built from the same features and the user's configuration; variants are marked with 1–5 dots on the top face.
`calibration-magnet-pocket` (pocket clearance −0.2…+0.2 mm), `calibration-cover-recess` (recess clearance −0.1…+0.1 mm),
`calibration-screw-pilot` (Ø −0.2…+0.2 mm), `calibration-fit-slice` (the first half-zone of the real module: depth, height and magnet fit).
A fit-slice that slides in confirms **dimensions only**.

## 7. Mesh validity guarantees

Every exported STL is re-parsed and checked by an independent validator (`src/export/validateStl.ts`): finite coordinates,
no degenerate triangles, every edge shared by exactly two faces in opposite directions (watertight, consistent winding),
positive enclosed volume, exactly **one** connected component. A failing part blocks export; calibration failures are
reported and the part is omitted.
