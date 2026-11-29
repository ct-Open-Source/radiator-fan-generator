# Roadmap

Milestones follow the project specification. **Status reflects the repository, not intentions.**

| Milestone                         | Status                                                                                                                                                                          |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0 Research and specification      | **Done, with gaps**: see "Open questions" in [RESEARCH.md](RESEARCH.md)                                                                                                         |
| 1 Technical feasibility           | **Done**                                                                                                                                                                        |
| 2 Core generator                  | **Done**                                                                                                                                                                        |
| 3 Mounting features               | **Done** (side/up/combined magnets, cover discs, dynamic limits, press-fit springs, countersunk screws, rubber seats, clips). All of it unvalidated; rubber geometry generic    |
| 4 Modular assembly                | **Done** (print-volume segmentation, dovetail connectors, identical-module reuse, obstructions, cable guide / tie points). No diagonal bed placement; no covered cable channels |
| 5 Complete user workflow          | **Done** (responsive UI, EN/DE, diagrams, calibration, share links, BOM, ZIP, instructions) with the gaps listed below                                                          |
| 6 Quality and release preparation | **Mostly done**: tests, CI, deployment, docs. **Missing: slicer inspection, manual accessibility review, browser performance profiling, all physical validation**               |

## Not implemented (and why)

- **Protective grilles** — the fan's holes are occupied by the mount-to-fan screws; a grille would need its own fasteners (a hardware decision).
- **Covered cable channels** (guide + printed cover), **secondary-retention eyelets**, **dedicated electronics end modules**.
- **In-viewer dimension labels**; obstruction / upward-magnet / cable-guide **drawings**.
- **Diagonal placement** on the print bed.
- **Hollow upward magnet columns** (they are solid and filament-heavy).
- **Airflow or heating efficiency** — intentionally not modelled (no validated model).

## Next steps, in suggested order

1. **Physical calibration round** (VALIDATION.md steps 1–4) → update defaults, mark verified values, decide whether the 3 mm screw thread default is right.
2. **Press-fit and clip prototypes** (steps 5–6) — these are the least certain mechanics.
3. **Slicer inspection** of every part type; add a second mesh validator to CI.
4. Cable: covered channel; passage for inline placement; hollow upward columns.
5. Viewer: dimension labels, WebGL context-loss test, keyboard-operable camera; browser performance profiling.
6. Manual screen-reader and keyboard-only review.
7. Grilles / eyelets once the fastener question is decided.
