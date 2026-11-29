# ADR-0008: Slots, intervals and site cells (generalizes ADR-0003)

Status: accepted · Date: 2026-11-29

## Context

ADR-0003 assumed an even pitch with half-zones. New requirements — custom spacing, material-saving, empty positions, obstructions, connectors, two mechanisms per site — need irregular layouts.

## Decision

Layout is expressed as **slots** (`fan`, `future`, `closed`, `open`), **intervals** (uninterrupted plate), **modules** (cuts at gap midpoints chosen by dynamic programming: fewest modules, then least squared length) and **site cells** (mechanism strips). The default stays the even layout. Obstructions forbid fan-centre intervals; an exact least-squares DP on a 0.5 mm grid places fans; wide gaps left behind are not bridged. Each cell reserves `mechanisms + 2 × 0.8 mm`. Layout coordinates are snapped to 1 µm. Module identity is a hash of the geometry-defining data (`partKey`); file names are `module-[role-]Nfan(s)[-Kfuture][-Mblank]-Smm`.

## Consequences

Deterministic and testable, with property tests for ordering, spacing and overlap. Cost: the reserve slightly reduces the maximum fan count compared with the first release (default 600 mm: 4 instead of 5 fans). A stretch that cannot be cut into printable modules is reported precisely (`layout.noModuleCut`).
