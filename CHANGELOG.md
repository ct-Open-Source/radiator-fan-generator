# Changelog

User-relevant changes. Format loosely follows [Keep a Changelog](https://keepachangelog.com/); versions are not released yet.

## [Unreleased] – 0.2.0

### Added

- **Fan position between the magnets** (`inline`): the fan stands on the plate beside the magnet bosses; much lower assembly height.
- **Press fit without magnets** (compliant spring arms, optional rubber pad recess) and **magnets plus spring arms**; spring strain/force estimates (beam theory, not measured).
- **Upward-facing magnets** and combined side + up.
- **Cable management**: tie points and a filament-saving open cable guide with retaining lips on one side; fan cable passages.
- **Rubber mounting pins** and **printed clips** as fan mounting methods; **custom fan definitions**.
- **Dovetail module connectors** with thermal-expansion allowance; left / center / right module parts.
- **Obstructions** as exclusion boxes (fans placed around them, cutouts, precise conflict messages).
- **Custom spacing, material-saving sections, empty positions** (closed / open / prepared with blanking plugs); magnet-site override.
- Temperature-probe holder, outer corner radius, bottom chamfer.
- Cross-section and obstruction layers in the 3D preview; ghost fans for prepared positions; new technical drawings (fan position, spring arm, dovetail).
- BOM and instructions adapt to the chosen mechanisms. Calibration parts for fastener holes, springs and connectors.
- **License: Apache-2.0.**

### Changed

- **Fan screws are driven from the mount into the fan** through countersunk holes (default: 8 mm overall, 5 mm head, 3 mm thread assumed). Screw bosses and blind pilot holes are gone.
- **The available installation height is optional** and only a hint ("will likely stick out"); it no longer limits fans or magnets.
- Configuration schema **v2** (v1 files are migrated). The default cell reserve is larger, so the default 600 mm layout holds 4 instead of 5 fans.
- Magnet pocket sits at least 0.4 mm above the plate top (boss height 21.7 instead of 21.3 mm).

### Fixed

- Several mesh pinch classes that could make STL files invalid for particular dimensions (found by a new property-based test): see `docs/adr/0009-mesh-robustness-rules.md`.

### Removed

- The protective-grille and eyelet ideas are **not** implemented (reasons in `docs/ROADMAP.md`).

## 0.1.0 (first working version)

### Added

- Browser-based generator: radiator measurements → fan compatibility → modules → 3D preview → validated STL/ZIP.
- Fan catalog 40–140 mm with explained compatibility and fan population (maximum or custom count).
- Side-facing disc magnets with two-stage pockets, separate cover discs and dynamic magnet limits; screw mounting with blind pilot holes.
- Automatic module splitting for the printer's build volume; identical modules exported once.
- Calibration prints: magnet pocket, cover recess, screw pilot, radiator fit slice.
- Bill of materials, configuration-specific assembly instructions, ZIP package.
- English and German interface; JSON import/export; share links; local persistence.
- Measurement illustrations; accessible, responsive UI.
- CI and GitHub Pages deployment workflows (not yet run on GitHub).

### Known limitations

- Mechanical design is experimental and not physically validated.
- Not implemented: upward magnets, press fit, rubber/clip fan mounting, module connectors, obstructions, cable management. See `docs/ROADMAP.md`.
