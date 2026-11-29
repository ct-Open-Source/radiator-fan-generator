# ADR-0003: Even pitch with spacer zones split in halves

Status: accepted; generalized by ADR-0008 · Date: 2026-11-29

## Decision

`n` fans share the coverage width evenly: pitch `p = W/n`, zone `z = p − S`, split in two halves at the sides of each fan slot. Modules are cut at zone centres; each module end therefore owns a half-zone that must host a magnet boss (`z ≥ 2·bossWidth`).
Maximum fans: `floor(W / (S + zMin))`. Extra fans go to the lowest-X modules. Identical modules (equal fan count) share one STL.

## Why

Even distribution avoids narrow residual sections; cutting at zone centres never splits a fan opening, screw boss or magnet boss; every module carries its own magnets ("adequate local support").

## Consequences

Wide zones when magnets are large (fewer fans fit). Modules are not yet connected; connectors will need extra length beyond the half-zone (ROADMAP). Sites per module are decided by a proposed 150 mm spacing rule (not validated).
