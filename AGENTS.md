# Instructions for AI coding agents

Primary shared instructions. `CLAUDE.md` only adds Claude-specific notes. Read [HANDOVER.md](HANDOVER.md) first for the current state.

## What this is

Browser-only generator of 3D-printable radiator fan mounts (React + TypeScript + Vite + Manifold-3D WASM + Three.js). No backend. See [README.md](README.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/GEOMETRY.md](docs/GEOMETRY.md).

## Priorities (in order)

1. Mechanical and geometric correctness 2. Reliability/printability 3. Ease of use 4. Maintainability 5. Performance 6. Appearance 7. Extra features. **Never sacrifice correctness to look complete.**

## Commands

```
npm ci                    # reproducible install (Node >= 22.12, see .nvmrc)
npm run typecheck | lint | format:check
npm run test:unit | test:geometry      # or: npm test
BENCH=1 npx vitest run tests/bench     # generation benchmark
npm run build                          # tsc + vite build
npm run test:e2e                       # Playwright; builds and serves under /radiator-fan-generator/
npx playwright install                 # once, for browsers
```

Do **not** run `prettier --write .` without the `.prettierignore` (it excludes `task.md`, which is the user's file).

## Hard rules

- Millimetres everywhere; one right-handed frame (X along radiator, Y depth, Z up). Assembly frame vs module/print frame: see GEOMETRY.md.
- Name tolerances by meaning (`…PerSideMm`, `…DiametralClearanceMm`, `…AxialClearanceMm`); apply each once. Keep numerical tolerances in `src/domain/constants.ts`.
- Dimensions come from the fan catalog / config, never literals in geometry code.
- `src/solver` and `src/geometry` stay free of React/DOM/WebGL. Preview and STL use the **same** mesh. No second geometry path.
- All WASM objects go through `Scope.track`/`withScope`. Never leak.
- Expected problems are `Diagnostic`s (code, severity, category, parameter, feature) with EN **and** DE `diag.<code>` messages; `tests/unit/i18n.test.ts` fails if one is missing. Do not throw for user-correctable conditions.
- All user-facing text goes through `src/i18n` (EN + DE together). Code, comments, commits and developer docs are English.
- Treat imports, URL fragments and localStorage as untrusted: validate in `src/config/validate.ts`. No `eval`, no `innerHTML`.
- Never export unvalidated geometry; never export stale geometry; never silently replace a user's selection.
- **Never claim physical validation that has not happened.** Update [docs/VALIDATION.md](docs/VALIDATION.md) honestly. Unvalidated mechanics are "experimental".
- Do not add features that are placeholders. Unimplemented options must not appear in the UI or schema.
- Determinism: no unseeded randomness, stable ordering, no timestamps in outputs.
- Do not add runtime dependencies, CDNs or telemetry without maintainer approval. The repository is Apache-2.0 (ADR-0006); keep new files compatible. Document deviations in an ADR.
- **Geometry changes**: never let a feature edge end exactly on another feature's face or vertex (ADR-0009, GEOMETRY.md §7). After any change to `src/geometry`, run `PROP_SEED=7 PROP_RUNS=120 npx vitest run tests/geometry/property.test.ts` (try 2–3 seeds) in addition to the normal suite. Never weaken `validateStl.ts` to make a part pass.
- The screws go from the mount into the fan (ADR-0007); the available height is only a hint; `inline` placement is the "fans between the magnets" option.

## Workflow

- Small commits, Conventional Commits, English. Work on a branch; never force-push or rewrite published history; never merge to `main` yourself.
- Add a test with every bug fix. Prefer geometric invariants (ray-cast the mesh, check STL validity) over mesh hashes. Mutation-check new geometry tests when practical.
- Before changing the schema: bump `SCHEMA_VERSION`, add a migration + frozen-fixture test.
- Update HANDOVER.md, REQUIREMENTS.md statuses, CHANGELOG.md and relevant docs with every milestone.
- Ask the maintainer before: changing a confirmed requirement or the mechanical concept, adding a significant dependency, changing repo/org security settings, or anything needing real measurements you cannot infer.
