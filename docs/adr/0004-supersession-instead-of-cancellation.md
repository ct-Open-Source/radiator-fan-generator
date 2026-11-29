# ADR-0004: Supersession instead of kernel cancellation

Status: accepted · Date: 2026-11-29

## Decision

The geometry worker keeps one "latest request" slot. A running job is not interrupted; when it finishes, only the newest request runs. The client delivers only the newest id's outcome and resolves older ones as `superseded`. The UI keeps the previous valid result (dimmed) and disables downloads while the key differs.

## Why

Typical generation takes ~0.1–0.2 s (VALIDATION.md); wasted work is small. Manifold's `ExecutionContext` cancellation (R-SW-001) adds complexity and was not evaluated. A crashed worker is replaced.

## Consequences

For very large configurations a stale job still runs to completion. Revisit if benchmarks in browsers show multi-second jobs.
