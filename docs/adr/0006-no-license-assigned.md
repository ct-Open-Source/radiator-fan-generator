# ADR-0006: No license file added; recommendation only

Status: accepted (pending maintainer decision) · Date: 2026-11-29

## Context

The repository was empty. The only c't Open Source license found was CC BY-SA 4.0 for an info-graphics repository (R-LIC-001). The specification forbids assigning copyright or a license without maintainer approval.

## Decision

No `LICENSE` file and no `license` field in `package.json` (`"private": true`). Recommendation for the maintainers:

- **Software**: a permissive license compatible with all dependencies (Apache-2.0 matches Manifold-3D and Playwright; MIT matches the rest), or a copyleft license (e.g. AGPL-3.0/GPL-3.0) if the organization prefers reciprocity. All runtime dependencies are MIT or Apache-2.0.
- **Generated models/STL, diagrams, documentation**: treat separately. A content license such as **CC BY 4.0** or **CC BY-SA 4.0** (the organization's known choice for graphics) fits; because users generate their own parts, clarify that generated STL files are the user's output.
- Dev-only `@axe-core/playwright` is MPL-2.0 and is not shipped.

## Consequences

Until a maintainer chooses, the code is "all rights reserved" by default. This blocks outside reuse and must be resolved before publication.
