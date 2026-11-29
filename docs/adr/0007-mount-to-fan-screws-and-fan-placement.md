# ADR-0007: Screws go from the mount into the fan; fans may sit between the magnets

Status: accepted (mechanics unvalidated) · Date: 2026-11-29 · Amends ADR-0002

## Context

The first release screwed the fan to the plate with self-tapping screws driven from the fan side into blind pilot holes in local bosses (+4 mm above the plate). The maintainer corrected this: the screws are driven **from the mount into the fan** (countersunk, about 8 mm overall length, 5 mm head). They also asked for an option that places the fans **between the magnets** to reduce the installation height, and made the radiator's available height **optional**.

## Decision

- The plate carries only **countersunk through-holes** (hole = thread + clearance, 90° countersink for head + clearance). No screw bosses, no pilot holes, no engagement bosses. The countersink is on the plate top for fans below the plate and on the **underside** for fans on the plate (`fans.placement = inline`).
- `inline` places the fan on the plate between the magnet bosses: assembly height `max(t + T, boss)` instead of `T + max(t, boss)`.
- `availableHeightMm` is nullable and only a **hint**: a taller assembly produces the warning `height.sticksOut`; it never invalidates a configuration. It is required only by upward magnets, where it defines the ceiling plane.
- Printed clips grip the fan's top edge and therefore require `inline`.

## Consequences

- Lower plate height needs (no 4 mm pads), simpler holes, a lower total height inline.
- The height no longer blocks designs; the user is told what to expect.
  − The screw thread diameter is **not given** by the maintainer: the default (3 mm) is an assumption. The catalog hole diameters (4.3 mm) are larger than a 3 mm thread, so grip depends on the user's fan; the solver warns only for a mismatch above 1.5 mm.
  − A protective grille cannot reuse the fan's holes; it is not implemented (REQ-FAN-008).
