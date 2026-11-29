# ADR-0002: Plate on the fan's outlet side; all features rise from the plate top

Status: accepted (mechanical concept unvalidated); the screw part is amended by ADR-0007 · Date: 2026-11-29

## Context

The specification asks for a thin plate with local reinforcement, support-free printing where practical and a magnet stack "radiator → cover → magnet → body".

## Decision

- The plate lies on the fan's **outlet** (top) face; screws are driven from the fan side into blind pilot holes in local bosses on the plate top.
- **Every** local feature (screw bosses, magnet bosses) rises in +z from the plate. The plate underside is the flat print-bed face; no feature hangs below the plate.
- Side magnets sit in bosses in the **spacer zones between fans**, because a fan frame occupies the space beside the plate under each fan.
- Horizontal magnet pockets get 45° teardrop roofs (option).

## Consequences

- First-layer adhesion on a flat face; support-free except bridging inside teardrop-roofed pockets (unvalidated).
- Fan frame never collides with magnet bosses.
  − Boss height grows with magnet diameter (≈ 2·wall + R(1+√2)); big magnets need height (reported by dynamic limits).
  − The plate sits at the airflow exit; its effect on airflow is not measured.
  Alternatives not chosen: plate on the inlet side; features below the plate (would need supports or flipping).
