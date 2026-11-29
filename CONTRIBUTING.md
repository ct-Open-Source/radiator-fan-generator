# Contributing

Thanks for helping. Read [AGENTS.md](AGENTS.md) (rules apply to humans too), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/GEOMETRY.md](docs/GEOMETRY.md).

## Setup

Node ≥ 22.12 (see `.nvmrc`), then `npm ci`, `npx playwright install`.

## Workflow

1. Branch from the latest development branch; **never push to `main` directly** and never force-push.
2. Small commits, [Conventional Commits](https://www.conventionalcommits.org/) in English (`feat:`, `fix:`, `docs:`, `test:`, `chore:`, `ci:`).
3. Before opening a PR: `npm run format:check && npm run lint && npm run typecheck && npm test && npm run test:e2e`.
4. Every bug fix gets a regression test. Prefer geometric invariants (dimensions measured from the mesh, STL validity) over mesh hashes. **Geometry changes** also need the property test with fresh seeds (`PROP_SEED=7 PROP_RUNS=120 npx vitest run tests/geometry/property.test.ts`) — see ADR-0009.
5. Update the docs you touched, `CHANGELOG.md` (user-visible changes), `docs/REQUIREMENTS.md` (status/tests) and `HANDOVER.md` (after milestones).

## License

Contributions are accepted under the repository license, **Apache-2.0** (section 5 of the license; see `LICENSE`).

## Code conventions

- TypeScript strict; no `any`; pure functions for domain logic; geometry and solver independent of React/DOM/WebGL.
- Millimetres; tolerance names state their meaning (per side / diametral / axial); never apply a clearance twice.
- Diagnostics instead of exceptions for user-correctable problems; add `diag.<code>` in **both** `src/i18n/en.ts` and `de.ts`.
- All user text via `src/i18n`; decimal comma must keep working.
- Accessibility: semantic elements, visible labels, errors linked via `aria-describedby`, state never by color alone, ≥ 44 px touch targets, no motion without a reduced-motion alternative. The axe E2E test must stay green.
- Security: validate all external input; no `eval`/`innerHTML`; no new network requests; no telemetry.
- New dependencies need a reason, a license check (permissive for runtime) and an ADR if significant.

## Mechanical changes

Mechanical features are **experimental** until physically tested. Label changes as such, update `docs/GEOMETRY.md`, add calibration support if a new fit-critical dimension appears, and never claim a physical result in docs that was not measured.

## Reporting problems

Include your exported configuration JSON, browser, and the messages shown in the app. For print problems add printer, material, nozzle and slicer.
