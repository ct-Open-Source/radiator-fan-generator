# ADR-0001: Technology stack and deviations

Status: accepted · Date: 2026-11-29

## Context

The specification prefers TypeScript, React, Vite, Manifold-3D, Three.js, Web Workers, Vitest, fast-check, Playwright, Prettier, ESLint, npm, GitHub Pages and Actions.

## Decision

Use the preferred stack with these exact pins (see `package.json`, `package-lock.json`; Node ≥ 22.12, developed on Node 24):

- **TypeScript 6.0.3, not 7.x.** `typescript-eslint@8.74.0` declares `typescript <6.1.0` (R-SW-003). Strict mode plus `noUncheckedIndexedAccess`, `verbatimModuleSyntax`.
- **No `eslint-plugin-jsx-a11y`.** It supports ESLint ≤ 9; the project uses ESLint 10. Accessibility is checked with axe-core in Playwright (dev-only, MPL-2.0) plus semantic-HTML conventions ([CONTRIBUTING.md](../../CONTRIBUTING.md)).
- **`fflate`** (MIT, ~8 kB) for ZIP instead of a larger library; STL writing and validation are in-repo (no dependency).
- **No UI framework or state library** beyond React; plain CSS.

## Consequences

Re-evaluate TypeScript 7 when typescript-eslint supports it. WASM needs no cross-origin isolation (single-threaded Manifold build), so plain GitHub Pages hosting works.
