# Changelog

User-relevant changes. Format loosely follows [Keep a Changelog](https://keepachangelog.com/); versions are not released yet.

## [Unreleased] – 0.1.0 (first working version)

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
