# Roadmap

Milestones follow the project specification. **Status reflects the repository, not intentions.**

| Milestone                                                                                        | Status                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 Research and specification                                                                     | **Done, with gaps**: see "Open questions" in [RESEARCH.md](RESEARCH.md)                                                                                                |
| 1 Technical feasibility (plate → opening → holes → Three.js → binary STL → validation → subpath) | **Done**                                                                                                                                                               |
| 2 Core generator (dimensions, catalog, compatibility, placement, plate, preview, STL)            | **Done**                                                                                                                                                               |
| 3 Mounting features                                                                              | **Partial**: side magnets + cover discs + dynamic limits + screws done; **upward magnets, press fit, rubber mounts, clips not done**                                   |
| 4 Modular assembly                                                                               | **Partial**: print-volume segmentation and identical-module reuse done; **connectors, obstructions, cable management not done**                                        |
| 5 Complete user workflow                                                                         | **Mostly done**: responsive UI, EN/DE, diagrams (partial), calibration, share links, BOM, ZIP, instructions                                                            |
| 6 Quality and release preparation                                                                | **Partial**: tests, CI workflows (not yet run on GitHub), docs done; **no slicer inspection, no manual accessibility review, no browser perf profiling, not deployed** |

## Next steps, in suggested order

1. **Run the workflows on GitHub** (push a branch, open a PR), fix whatever the first real run reveals; maintainer enables Pages (Source: GitHub Actions).
2. **Physical calibration round** (see VALIDATION.md steps 1–4) → update defaults and mark verified values.
3. **Module connectors** (dovetail/puzzle with documented thermal-expansion allowance) so modules form a continuous assembly; add a connector calibration part.
4. **Upward magnets** (boss at the ceiling plane; needs a user-stated ferromagnetic contact surface) and combined mode.
5. **Compliant press fit** (cantilever arms; prototype first; see R-SNAP-001).
6. **Obstructions** as exclusion volumes in the layout and viewer (new config group → schema v2 + migration).
7. **Cable management** (tie points → channels → covers), **custom fan definitions**, **custom spacing / material-saving population**, blanking plates.
8. **Magnet count override**, corner radius / edge chamfer / elephant-foot compensation.
9. Viewer: cross-section, in-view dimensions; WebGL context-loss test; keyboard-operable camera.
10. Rubber-mount and clip fan mounting; grilles; 200 mm fans (needs a primary source).
11. Manual screen-reader review; slicer inspection of all parts; second mesh validator in CI.
