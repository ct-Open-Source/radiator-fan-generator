# Coordinates, conventions and mechanical design

Everything is in **millimetres**. STL files carry no unit; all exported coordinates are millimetres.
Status of every mechanical feature: **experimental, not physically validated** (see [VALIDATION.md](VALIDATION.md)).
Numbers in this document are the defaults of schema v2 and are provisional.

## 1. Coordinate systems

There are two frames. Never mix them.

### Assembly frame (right-handed)

| Axis  | Meaning                                                                     |
| ----- | --------------------------------------------------------------------------- |
| **X** | longitudinal, along the radiator (0 at the left end of the covered section) |
| **Y** | depth between the radiator panels (0 at one panel's inner wall)             |
| **Z** | vertical; **0 = lowest point of module + fans**; airflow points to **+Z**   |

Used by the viewer, `src/solver/assembly.ts` and the obstruction boxes. Viewer colors: X red, Y green, Z blue (same as the diagrams).

### Module-local = print frame

Each printed module is generated and exported in its own frame:

- x along the radiator (0 at the module's left end), y across it (0 at the −Y side face),
- **z = 0 is the plate underside, which lies on the print bed.** All features rise in +z.
- Translation module → assembly: `(xStart, installClearancePerSide, moduleOffsetZ)` where `moduleOffsetZ = fanThickness` for fans below the plate and `0` for fans between the magnets.

Cover discs, plugs, accessories and calibration parts are exported flat with z = 0 on the bed. The print orientation is the export orientation. Rotation of a long module to the longer bed axis is assumed by the fit check (longest side vs. longer usable side); there is no diagonal placement.

## 2. Tolerance semantics

Every clearance is applied **exactly once**, and its meaning is part of its name:

| Name                               | Meaning                                                                                                |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `installClearancePerSideMm`        | gap between a module side face and the radiator wall, **per side** (module depth = opening depth − 2×) |
| `heightClearanceMm`                | **total** vertical reserve, taken once off the available height (only when the height is given)        |
| `fanClearancePerSideMm`            | gap between a fan frame edge and a module side face, **per side**                                      |
| `magnetPocketDiametralClearanceMm` | **diametral**, added to the magnet diameter                                                            |
| `magnetPocketAxialClearanceMm`     | **axial**, added once to the magnet thickness                                                          |
| `coverDiametralClearanceMm`        | **diametral**, recess = cover disc + this                                                              |
| `bondingSurfaceWidthMm`            | **radial** width of the glue ledge                                                                     |
| `screwHoleClearanceMm`             | **diametral**, added to the screw shank (hole) and to the head (countersink)                           |
| `connectors.clearancePerSideMm`    | dovetail tab in socket, **per side**                                                                   |
| `connectors.thermalGapMm`          | **axial** extra socket depth along X                                                                   |
| `compliant.preloadMm`              | interference of the pad **per side**, past the wall plane                                              |

**Numerical tolerances are separate** (`src/domain/constants.ts`, `NUMERICAL`): cutters overshoot by 0.5 mm, unions overlap by 0.2 mm, circles are tessellated for ≤ 0.02 mm chord error (min 16, max 256 even segments); circles are inscribed polygons, so a hole is up to 0.02 mm smaller than nominal. Tests compare dimensions within 0.05 mm.

## 3. Assembly concept

A thin **plate** (default 2.4 mm) spans each module; one circular **airflow opening** per fan position. No enclosure is generated around the fan. Everything protrudes upward from the plate, so the underside is flat for first-layer adhesion; the only overhangs are the 45° roofs of horizontal magnet pockets, the cable-guide lips and the clip lips.

### Fan position (`fans.placement`)

|                                          | `under-plate` (default)          | `inline` ("between the magnets")       |
| ---------------------------------------- | -------------------------------- | -------------------------------------- |
| fan z (module frame)                     | [−T, 0] hangs below              | [t, t + T] stands on the plate         |
| screw heads                              | countersink on the plate **top** | countersink on the plate **underside** |
| assembly height                          | `T + max(t, tallest feature)`    | `max(t + T, tallest feature)`          |
| default 80 × 25 mm fan, 10 × 3 mm magnet | 46.7 mm                          | 27.4 mm                                |

Inline saves height because the fan stands beside the magnet bosses instead of under them. Clips need it (they grip the fan's top edge).

### Fan screws: from the mount into the fan

The screw is driven **from the mount into the fan** (the fan's own holes are not used as clearance holes for a screw coming from the fan side). The mount therefore has only **countersunk through-holes** — no screw bosses, no pilot holes.

| Quantity                     | Formula (defaults)                         |
| ---------------------------- | ------------------------------------------ |
| hole Ø                       | shank + clearance → 3.0 + 0.4 = **3.4**    |
| countersink Ø at the surface | head + clearance → 5.0 + 0.4 = **5.4**     |
| countersink depth (90°)      | (5.4 − 3.4) / 2 = **1.0**                  |
| reach into the fan           | overall length − plate = 8 − 2.4 = **5.6** |

The solver rejects a plate thinner than countersink depth + 0.8 mm, and a fan whose countersinks would leave the plate or touch the airflow opening. Warnings: low engagement (< 1.5 × thread Ø), screw longer than the fan, thread much thinner (> 1.5 mm) than the catalog hole. **Rubber** mounting replaces the countersink by a through hole plus a counterbore that leaves only the configured neck length; **clips** need no holes. No universal compatibility with commercial rubber pins is claimed.

### 1-D layout model (`src/solver/layout.ts`)

- **Slots**: `fan`, `future` (opening + holes, fan can be added later; a printable blanking **plug** is exported), `closed` (plain plate), `open` (no plate).
- **Even layout** (default): `n` fans, pitch `p = W/n`, centres at `(j + ½)·p`. Maximum `n = floor(W / (S + 2·reserve))`.
- **Custom spacing**: edge-to-edge gap `g` (≥ 2 × reserve), fans centred; the plate reaches `max(reserve, g/2)` beyond the outer fans.
- **Material-saving**: each fan gets its own short module (fan + a site cell on each side); the spans between modules stay open.
- **Empty positions** (`count` mode): the slot grid is the maximum count; installed fans are spread over it; the rest is `closed`, `open` or `future`.
- **Obstructions**: a box that touches the fan envelope forbids fan centres in an X interval. An exact dynamic program (0.5 mm grid, least squares to the even layout, minimum distance, end margins, forbidden intervals) finds the placement; infeasible ⇒ error (never a guess). Fans moved aside leave wide gaps: the plate does **not** bridge them (it splits into intervals), so the span beside the obstruction stays open. A box that misses the fan envelope becomes a **cutout** in the module; a cutout that reaches a mounting site is rejected.
- **Modules**: each interval is cut at gap midpoints into modules that fit the printer (minimise the module count, then the sum of squared lengths; deterministic). With connectors the module length limit is reduced by the tab length. Equal modules share one part key and one STL.
- **Sites** (mounting cells): both module ends plus interior gaps so consecutive sites are ≤ 150 mm apart (proposed default), or `magnetSitesPerModuleOverride` per module. A site cell holds side by side: a magnet boss/column (width = recess Ø + 2 × wall) and/or a spring arm (post + arm). **Reserve** = cell width + 2 × 0.8 mm end margin; every half gap that carries a site must be at least that wide.
- Layout coordinates are snapped to 1 µm.

## 4. Radiator attachment

### Side-facing magnets (two-stage pocket)

Axis along **Y**, opened from the side face. From the radiator metal inward: radiator metal → gap → **cover disc** → magnet → structural backing.

| Quantity        | Formula (defaults for a 10 × 3 mm magnet)                                   |
| --------------- | --------------------------------------------------------------------------- |
| pocket diameter | magnet Ø + diametral clearance → 10 + 0.5 = **10.5**                        |
| pocket depth    | thickness + axial clearance → 3 + 0.2 = **3.2**                             |
| cover disc Ø    | pocket Ø + 2 × bonding width → 10.5 + 3.0 = **13.5**                        |
| recess Ø        | cover Ø + cover clearance → 13.5 + 0.2 = **13.7**                           |
| recess depth    | cover thickness = **0.6** (cover flush with the face)                       |
| backing         | ≥ **2.0** behind the pocket                                                 |
| boss depth      | 0.6 + 3.2 + 2.0 = 5.8                                                       |
| boss width (X)  | recess Ø + 2 × wall = 18.5                                                  |
| pocket bottom z | `max(wall, plate + 0.4)` = 2.8 (see §7: never tangent to the plate top)     |
| boss height (z) | `pocketBottom + R·(1 + √2) + wall` with R = recess radius (teardrop) = 21.7 |

The magnet enters through the recess into the pocket; the **cover disc overlaps the cavity by the ledge width**, so the magnet is captive once the disc is glued. The adhesive joins **printed plastic to printed plastic**. Cover discs are separate parts (quantity = magnets). Dynamic limits: magnet diameter by the printer's maximum print height and by the half-zone width; thickness by the module depth. **The available radiator height does not limit magnets.**

### Upward-facing magnets

Same pocket, axis **Z**, opening at the **ceiling plane** = available height − reserve (needs the height: otherwise an error). A solid cylindrical column (radius = recess radius + wall) carries each pocket up from the plate. Pairs of columns flank the centre line (connector tab, clip arms) at ± `upColumnYOffset`. Needs a real, flat steel surface above the module; the app cannot check it. Tall columns are filament-heavy (hollow columns are a roadmap item).

### Compliant press fit (spring arms) — experimental

A thin vertical wall (default 1.6 × 24 mm, 12 mm high) that bends **in the XY plane, along the printed layers**, fixed to the plate only at a rigid root post, cut free by a **window** in the plate, with a tension-side **root fillet** and a **contact pad** at the tip that protrudes past the module side face by `install clearance + preload` (0.5 + 0.75 = 1.25 mm). Behind the arm the window leaves `travel` (2 mm) for the deflection. Optional recess in the pad for a rubber/silicone pad. The fillet is limited so that it clears the plate's bottom bevel.

Estimates (end-loaded cantilever; E assumed 1500 MPa): strain `3·t·δ/(2·L²)` (0.83 % at 2 mm travel with the defaults), tip force `3·E·I·δ/L³` (≈ 1.0 N per arm at 0.75 mm preload). **These are estimates from beam theory, not measurements.** The solver warns above 2 % strain (assumption).

Press-fit alone, and **combined** with side magnets (both mechanisms in one cell), are supported.

## 5. Fan mounting methods

- **screws** (default): see above.
- **rubber**: through holes + counterbore; generic, unverified against commercial pins.
- **clips** (inline only): two compliant arms per fan position, beside the fan's X-edges at mid-depth; each arm is a full-height wall bending in-plane, with a lip (flat underside, 45° top, default 1 mm deep) over the fan top; the beam rises 0.6 mm above the lip. The lip's flat underside needs a 1 mm overhang (bridging).

## 6. Connectors, cable management, extras

- **Dovetail connectors**: tab on the right end (widening to the tip: 8 → 12 mm over 6 mm), socket on the next module's left end with 0.2 mm clearance per side and 0.6 mm extra depth for thermal expansion. Modules are joined by lowering one onto the other. Roles `left`/`center`/`right` are part of the file name. **Joined ends have no bottom bevel.**
- **Cable guide**: short dashed rail pairs (14 mm rails, 10 mm gaps, 5 mm high, 1.2 mm thick) along one side, inboard of the mounting cells; one rail per pair has a 45° lip. They guide the cable but do not enclose it; segments are skipped where they would float over an airflow opening or hit a column/fan. Under-plate: a passage slot at each site lets the fan cable come up through the plate. **Tie points**: slot pairs on both sides of the cable.
- **Blanking plug**: flange + plug, 0.4 mm diametral clearance in the opening (assumption).
- **Sensor holder**: C-clip for a probe of the configured diameter on a base with two tie slots.
- **Corner radius** (2 mm) on free module ends, limited so it never reaches into a mounting cell; **bottom chamfer** (0.8 mm) on the whole perimeter except joined ends, built as one convex hull (no cutters).

## 7. Mesh robustness rules (why some numbers look odd)

A boolean result can be topologically valid but still contain **pinches** — surfaces that touch only along an edge or at a point — which a welded STL cannot represent (it shows up as degenerate triangles or non-manifold edges). The project learned this the hard way with a property-based test over arbitrary dimensions. Rules, all enforced in code and tests:

1. Layout coordinates are snapped to 1 µm; every coordinate entering the kernel is snapped to 0.1 µm.
2. The magnet pocket's lowest point is at least 0.4 mm above the plate top (never tangent to it).
3. The plate's corner radius never reaches a mounting cell (≥ 0.3 mm clear); every cell keeps an 0.8 mm end margin.
4. The bottom chamfer is part of the plate hull; joined ends carry none; the spring root fillet is limited to clear it.
5. Fillets are chord-approximated (11° to the faces), never exactly tangent.
6. Dovetail trapezoids cross the end plane transversally (no vertex on the plane).
7. Clip beams rise above their lips (no shared ridge).
8. Final clean-up: `simplify(0.005 mm)` and an edge-flip that removes collinear zero-area triangles.

Every exported STL is then re-parsed by an independent validator (see below).

## 8. Calibration parts (`src/geometry/calibration.ts`)

Built from the same features and the user's configuration; variants marked with 1–5 dots (spring: 1–3). Only relevant parts are generated:
`calibration-magnet-pocket`, `calibration-cover-recess` (magnets), `calibration-fastener-hole` (screws or rubber), `calibration-spring` (press fit; arm thickness −0.2/0/+0.2), `calibration-connector-tab` / `-socket` (connectors), `calibration-fit-slice` (the real first end region of the first module: depth, height, mounting cell, socket, clip). A fit-slice that slides in confirms **dimensions only**.

## 9. Mesh validity guarantees

Every exported STL is re-parsed by `src/export/validateStl.ts`: finite coordinates, no degenerate triangles, every edge shared by exactly two faces in opposite directions (watertight, consistent winding), positive volume, exactly **one** connected component. A failing part blocks export; a failing calibration part is omitted with a warning.
