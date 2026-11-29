# ADR-0009: Design rules that keep meshes free of pinches

Status: accepted · Date: 2026-11-29

## Context

A property-based test over arbitrary, non-round dimensions found that valid-looking Manifold results sometimes contain surfaces touching only along an edge or at a point (a "pinch"). A welded STL then has degenerate triangles or non-manifold edges and the independent validator rejects it. Nine classes were found one after another (see GEOMETRY.md §7).

## Decision

Treat pinches as **design errors**, not as something to repair downstream. Rules: snap coordinates; never place a feature edge on another feature's face or vertex (margins, transversal crossings, tangent-free fillets, pocket above the plate top, corner radius clear of cells, bevel as part of one hull, no bevel at joined ends); keep the cleanup limited to `simplify(0.005 mm)` plus collinear edge flips. Keep the validator strict and the property test in CI. Do not weaken the validator to make a configuration pass.

## Consequences

Some geometry has "odd" margins (0.8 mm end margin, 0.4 mm pocket offset, 0.3 mm corner clearance). Adding a feature requires running the property test with several seeds (`PROP_SEED=… PROP_RUNS=120 npx vitest run tests/geometry/property.test.ts`).
