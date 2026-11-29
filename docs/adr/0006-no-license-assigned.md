# ADR-0006: License decision (Apache-2.0)

Status: accepted (supersedes the earlier "no license assigned" placeholder) · Date: 2026-11-29

## Context

The repository was published without a license pending a decision. The maintainer asked the developer to decide.
All runtime dependencies are MIT or Apache-2.0 (docs/RESEARCH.md R-SW-002); the dev-only `@axe-core/playwright` is MPL-2.0 and is not shipped.
The only license found elsewhere in the c't Open Source organization is CC BY-SA 4.0 for an info-graphics repository (R-LIC-001).

## Decision

- The **whole repository** (software, documentation, drawings) is licensed under the **Apache License 2.0** (`LICENSE`). Copyright line: "The Radiator Fan Generator contributors" (no individual or organization is named as owner).
- **Generated models**: the STL files, bills of materials and instructions that the application produces for a user are that user's output. The project makes **no claim** over them; users may print, modify, share or sell them. The generator's output embeds no project code.
- Third-party components keep their own licenses (listed in `docs/RESEARCH.md` R-SW-002).

## Why Apache-2.0

Permissive, with an explicit patent grant; matches Manifold-3D (Apache-2.0) and Playwright; compatible with every runtime dependency; easy for organizations and individuals to reuse. A copyleft license was not chosen because the project aims at maximal reuse and the generated models are not code.

## Consequences

Contributions are accepted under the same license (Apache-2.0 section 5). The maintainers can still re-license future versions; already published versions stay Apache-2.0.
