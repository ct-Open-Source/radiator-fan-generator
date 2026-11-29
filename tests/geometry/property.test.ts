import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import type { GeneratorConfig } from '../../src/config/types';
import { generate, makeConfig } from './helpers';

/**
 * Regression for sliver triangles: layout values such as 133.33333333333334 mm created
 * sub-nanometre slivers that the STL validator (correctly) rejected. Round-number tests did not
 * see it. This test feeds ARBITRARY, non-round dimensions and mechanism combinations through the
 * whole pipeline: whenever the solver accepts a configuration, every exported part must be valid.
 */
describe('geometry validity over arbitrary configurations (REQ-QA-003)', () => {
  const arb = fc.record({
    width: fc.double({ min: 150, max: 900, noNaN: true }).map((v) => Math.round(v * 10) / 10),
    depth: fc.double({ min: 55, max: 140, noNaN: true }).map((v) => Math.round(v * 10) / 10),
    fan: fc.constantFrom(40, 50, 60, 70, 80, 92),
    thickness: fc.constantFrom(15, 20, 25),
    method: fc.constantFrom(
      'magnet-side',
      'press-fit',
      'magnet-side-press-fit',
      'magnet-up',
      'magnet-side-up',
    ),
    placement: fc.constantFrom('under-plate', 'inline'),
    mount: fc.constantFrom('screws', 'rubber', 'clips'),
    connectors: fc.boolean(),
    cable: fc.constantFrom('none', 'tie-points', 'guide'),
    mode: fc.constantFrom('max', 'count', 'spacing', 'material-saving'),
    count: fc.integer({ min: 1, max: 4 }),
    empty: fc.constantFrom('none', 'closed', 'open', 'future'),
    magnetD: fc.double({ min: 5, max: 14, noNaN: true }).map((v) => Math.round(v * 2) / 2),
    plate: fc.integer({ min: 180, max: 300 }),
  });
  type V = typeof arb extends fc.Arbitrary<infer U> ? U : never;
  const build = (v: V): GeneratorConfig =>
    makeConfig((c) => {
      c.radiator.coverageWidthMm = v.width;
      c.radiator.openingDepthMm = v.depth;
      c.radiator.availableHeightMm = 90;
      c.fans.sizeMm = v.fan;
      c.fans.thicknessMm = v.thickness;
      c.attachment.method = v.method;
      c.attachment.magnetDiameterMm = v.magnetD;
      c.fans.placement = v.placement;
      c.fanMounting.method = v.mount;
      c.connectors.enabled = v.connectors;
      c.cable.mode = v.cable;
      c.fans.populationMode = v.mode;
      c.fans.count = v.count;
      c.fans.spacingMm = 45;
      c.fans.emptySlots = v.empty;
      c.printer.buildPlateXMm = v.plate;
      c.printer.buildPlateYMm = v.plate;
    });

  it('every accepted configuration yields valid, watertight, single-shell, in-volume parts', async () => {
    let generated = 0;
    await fc.assert(
      fc.asyncProperty(arb, async (v) => {
        const config = build(v);
        const { solution, result } = await generate(config);
        if (!solution.valid) return; // the solver explained why; nothing may be exported
        generated++;
        expect(
          result.diagnostics.filter((d) => d.severity === 'error'),
          JSON.stringify({ v, d: result.diagnostics }),
        ).toEqual([]);
        for (const p of [...result.parts, ...result.calibration]) {
          expect(p.report.problems, `${p.fileName} ${JSON.stringify(v)}`).toEqual([]);
          expect(p.report.componentCount, `${p.fileName} ${JSON.stringify(v)}`).toBe(1);
        }
      }),
      {
        seed: Number(process.env['PROP_SEED'] ?? 20261129),
        numRuns: Number(process.env['PROP_RUNS'] ?? 70),
      },
    );
    expect(generated).toBeGreaterThan(10); // the generator must actually reach valid configurations
  });

  it('invalid configurations never produce downloadable geometry', async () => {
    const { solution, result } = await generate(
      makeConfig((c) => (c.attachment.method = 'magnet-up')),
    );
    expect(solution.valid).toBe(false);
    expect(result.parts).toEqual([]);
    expect(result.exportable).toBe(false);
  });
});
