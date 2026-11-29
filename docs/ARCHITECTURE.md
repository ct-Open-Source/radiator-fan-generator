# Architecture

Static single-page app. **No server, database, account, API key, telemetry or runtime CDN.** All geometry is generated in the browser.

## Layers and data flow

```
UI inputs ──► draft config ──parseConfig──► validated config ──solve()──► Solution (compat, layout, modules)
                                   │                                          │ (pure, main thread: instant feedback)
                                   └──────── Web Worker ◄─────────────────────┘
                                             solve() again → generateParts(kernel) → validated STL + meshes
                                                       │
                      viewer (Three.js) ◄──── MeshData ┴──► STL bytes ──► downloads / ZIP (+ BOM, instructions)
```

| Dir                                            | Role                                                                           | Depends on           |
| ---------------------------------------------- | ------------------------------------------------------------------------------ | -------------------- |
| `src/domain/`                                  | constants & tolerances, diagnostics, fan catalog                               | –                    |
| `src/config/`                                  | types, defaults, validation, migrations, persistence/share links               | domain               |
| `src/solver/`                                  | **pure** compatibility, layout, magnet math, assembly description              | config, domain       |
| `src/geometry/`                                | Manifold kernel loader, features, module builder, calibration, part generation | solver, export (STL) |
| `src/export/`                                  | STL writer, independent STL validator, BOM, instructions, ZIP                  | geometry types, i18n |
| `src/workers/`                                 | worker, message protocol, client with supersession                             | geometry, solver     |
| `src/viewer/`                                  | Three.js scene controller (display only)                                       | geometry mesh types  |
| `src/state/`, `src/components/`, `src/App.tsx` | React UI and hooks                                                             | everything above     |
| `src/i18n/`                                    | typed EN/DE catalogs, number parsing/formatting                                | domain               |

Rules: solver and geometry import **no** React, DOM or WebGL and are unit-testable in Node (`tests/unit`, `tests/geometry`).
The same `GeneratedPart.mesh` feeds the viewer and the STL writer; there is no second geometry path.

## Pipeline (REQ-ARCH-002)

1. parse JSON/URL/storage → 2. normalize (decimal comma only in the UI layer; internals are mm) → 3. validate (`parseConfig`)
   → 4. compatibility (`evaluateFan` per catalog size) → 5. layout (`solveLayout`) → 6. module boundaries (same call)
   → 7. solids (`buildModule`, `coverDisc`, calibration) → 8. validate solids (kernel status, non-empty)
   → 9. meshes for the viewer → 10. binary STL → 11. **validate the serialized bytes** (`validateBinaryStl`)
   → 12. BOM, instructions, ZIP (`src/export/package.ts`).

Failures are `Diagnostic` objects (`code`, `severity`, `category`, `parameter`, `feature`, `params`); the UI translates `diag.<code>`.
Exceptions are reserved for programmer errors; the worker converts any thrown error into an `error` message.

## Concurrency and staleness

- `useGeneration` debounces (250 ms) and calls `GeneratorClient.generate`. Every request has a monotonically increasing id.
- The worker keeps only the **latest** pending request; a running WASM job cannot be interrupted, so cancellation = **supersession** ([ADR-0004](adr/0004-supersession-instead-of-cancellation.md)).
- The client resolves any result that is not the newest request as `superseded`; stale results can never overwrite newer ones.
- The previous result stays visible (dimmed) with a status message; downloads are enabled only when `resultKey === currentConfigKey`, the config is valid and `exportable`.
- A crashed worker is replaced automatically.
- Phase (`generating/ready/error`) is **derived** from keys, not stored (no effect-driven state sync).

## Memory

WASM objects are tracked in a `Scope` and released in `finally` (`withScope`). Only plain arrays leave a scope. Tests assert that scopes end empty and
that RSS stays bounded over 40 generations. Three.js geometries/materials are disposed on every content change and on unmount.
Rendering is on demand (no animation loop).

## Mesh robustness

Boolean results can be valid for the kernel but unrepresentable as a welded STL (pinches). Therefore: coordinates are snapped (layout 1 µm, kernel inputs 0.1 µm); design rules keep features from ending on each other (GEOMETRY.md §7); each solid is simplified and collinear zero-area triangles are removed by edge flips; and the independent validator re-checks the serialized bytes. `tests/geometry/property.test.ts` feeds arbitrary non-round configurations through the whole pipeline.

## Determinism

No randomness. Parts are generated in `partKey` order; layout tie-breaks are documented (extra fan to lowest-X modules); STL headers have no timestamp;
ZIP entries are sorted with a fixed mtime. Tests assert byte-identical STL and ZIP output for identical configs.

## Security

Imported JSON, URL fragments and localStorage are untrusted: size-limited before decoding, parsed with `JSON.parse`, whitelisted per field, range-checked; unknown keys are dropped.
No `eval`, no dynamic code, no `innerHTML`/`dangerouslySetInnerHTML`; instruction HTML is built from escaped text and is only ever offered as a download.
Share links live in the URL fragment (never sent to servers). CI has read-only permissions; deployment only from `main`.

## Decisions

See `docs/adr/`: 0001 stack, 0002 plate with upward features, 0003 module model (generalized by 0008), 0004 supersession, 0005 independent STL validation, 0006 license (Apache-2.0), 0007 screws from the mount and fan placement, 0008 slots/intervals/cells layout, 0009 mesh robustness rules.
