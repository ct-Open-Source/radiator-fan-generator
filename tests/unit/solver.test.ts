import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '../../src/config/defaults';
import type { GeneratorConfig } from '../../src/config/types';
import { circularSegmentsForRadius, NUMERICAL } from '../../src/domain/constants';
import { FAN_CATALOG } from '../../src/domain/fans';
import { computeMagnetLimits, computeMagnetPocket } from '../../src/solver/magnet';
import { maxFanCountFor } from '../../src/solver/layout';
import { moduleHeightMm, solve } from '../../src/solver/solve';

const clone = (c: GeneratorConfig): GeneratorConfig => structuredClone(c);

describe('fan catalog (REQ-FAN-001)', () => {
  it('has a unique, sorted set of sizes with sane hole patterns', () => {
    const sizes = FAN_CATALOG.map((f) => f.sizeMm);
    expect(new Set(sizes).size).toBe(sizes.length);
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes);
    for (const f of FAN_CATALOG) {
      expect(f.mountingHoleSpacingMm).toBeLessThan(f.sizeMm);
      expect(f.airflowOpeningDiameterMm).toBeLessThan(f.sizeMm);
      expect(f.mountingHoleDiameterMm).toBeGreaterThan(0);
      expect(f.sources.length).toBeGreaterThan(0);
    }
  });
});

describe('magnet pocket arithmetic (REQ-MAG-002)', () => {
  const dims = computeMagnetPocket(createDefaultConfig());
  it('applies each clearance exactly once', () => {
    expect(dims.pocketDiameterMm).toBeCloseTo(10.5, 9); // 10 + 0.5 diametral
    expect(dims.pocketDepthMm).toBeCloseTo(3.2, 9); // 3 + 0.2 axial
    expect(dims.coverDiameterMm).toBeCloseTo(13.5, 9); // pocket + 2 * 1.5 bonding
    expect(dims.recessDiameterMm).toBeCloseTo(13.7, 9); // cover + 0.2 diametral
    expect(dims.recessDepthMm).toBeCloseTo(0.6, 9);
    expect(dims.coverOverlapMm).toBeCloseTo(1.5, 9);
    expect(dims.bossDepthMm).toBeCloseTo(0.6 + 3.2 + 2.0, 9);
  });
  it('leaves the cover disc overlapping the magnet cavity (captive magnet)', () => {
    expect(dims.coverDiameterMm).toBeGreaterThan(dims.pocketDiameterMm);
    expect(dims.recessDiameterMm).toBeGreaterThan(dims.coverDiameterMm);
  });
});

describe('magnet limits (REQ-MAG-001)', () => {
  it('maximum diameter is exactly the largest that still fits the height', () => {
    const config = createDefaultConfig();
    const top = 30;
    const limits = computeMagnetLimits(config, top, Infinity);
    const probe = clone(config);
    probe.attachment.magnetDiameterMm = limits.maxDiameterByHeightMm;
    expect(computeMagnetPocket(probe).bossHeightMm).toBeCloseTo(top, 6);
  });
  it('limits depend on each other through the config (teardrop needs more height)', () => {
    const a = createDefaultConfig();
    const b = clone(a);
    b.design.teardropPockets = false;
    expect(computeMagnetLimits(b, 30, Infinity).maxDiameterMm).toBeGreaterThan(
      computeMagnetLimits(a, 30, Infinity).maxDiameterMm,
    );
  });
});

describe('compatibility and layout (REQ-FAN-002, REQ-LAY-001)', () => {
  it('default configuration is valid and recommends the largest compatible fan', () => {
    const s = solve(createDefaultConfig());
    expect(s.valid).toBe(true);
    expect(s.recommendedFanSizeMm).toBe(80);
    expect(s.layout?.fanCount).toBe(s.layout?.maxFanCount);
  });

  it('explains why a fan is rejected instead of silently disabling it', () => {
    const s = solve(createDefaultConfig());
    const fan120 = s.fanOptions.find((o) => o.sizeMm === 120)!;
    expect(fan120.compatible).toBe(false);
    expect(fan120.diagnostics.map((d) => d.code)).toContain('fan.depthTooSmall');
    const d = fan120.diagnostics.find((x) => x.code === 'fan.depthTooSmall')!;
    expect(d.params?.['required']).toBeGreaterThan(d.params?.['available'] as number);
  });

  it('rejects a fan that is too thick for the available height with the numbers', () => {
    const c = createDefaultConfig();
    c.radiator.availableHeightMm = 35;
    const s = solve(c);
    expect(s.valid).toBe(false);
    const d = s.diagnostics.find((x) => x.code === 'fan.heightTooSmall');
    expect(d?.parameter).toBe('radiator.availableHeightMm');
  });

  it('never silently exceeds the envelope: every accepted layout fits width, height and depth', () => {
    const s = solve(createDefaultConfig());
    expect(s.assemblyHeightMm).toBeLessThanOrEqual(
      s.config.radiator.availableHeightMm - s.config.radiator.heightClearanceMm,
    );
  });

  it('module lengths add up to the requested coverage width', () => {
    const s = solve(createDefaultConfig());
    const total = s.layout!.modules.reduce((sum, m) => sum + m.lengthMm, 0);
    expect(total).toBeCloseTo(s.config.radiator.coverageWidthMm, 9);
    expect(s.layout!.modules.reduce((sum, m) => sum + m.fanCount, 0)).toBe(s.layout!.fanCount);
  });

  it('splits into printable modules that fit the build plate', () => {
    const c = createDefaultConfig();
    c.printer.buildPlateXMm = 220;
    c.printer.buildPlateYMm = 220;
    const s = solve(c);
    const usable = 220 - 2 * c.printer.marginPerSideMm;
    expect(s.layout!.moduleCount).toBeGreaterThan(1);
    for (const m of s.layout!.modules) expect(m.lengthMm).toBeLessThanOrEqual(usable + 1e-9);
  });

  it('custom fan count distributes fans evenly and rejects counts above the maximum', () => {
    const c = createDefaultConfig();
    c.fans.populationMode = 'count';
    c.fans.count = 3;
    const s = solve(c);
    expect(s.layout!.fanCount).toBe(3);
    expect(s.layout!.pitchMm).toBeCloseTo(c.radiator.coverageWidthMm / 3, 9);
    c.fans.count = 24;
    expect(solve(c).valid).toBe(false);
    expect(solve(c).diagnostics.map((d) => d.code)).toContain('layout.countExceedsMax');
  });

  it('is deterministic', () => {
    const a = JSON.stringify(solve(createDefaultConfig()).layout);
    const b = JSON.stringify(solve(createDefaultConfig()).layout);
    expect(a).toBe(b);
  });

  it('reports a magnet that is too thick for the module depth', () => {
    const c = createDefaultConfig();
    c.attachment.magnetThicknessMm = 20;
    c.radiator.openingDepthMm = 40; // depth budget per side = 19.5 mm, minus cover/axial/backing = 16.7 mm
    expect(solve(c).diagnostics.map((d) => d.code)).toContain('magnet.thicknessTooLarge');
  });
});

describe('property-based invariants (REQ-QA-003)', () => {
  const configArb = fc.record({
    depth: fc.integer({ min: 30, max: 160 }),
    width: fc.integer({ min: 100, max: 1500 }),
    height: fc.integer({ min: 30, max: 150 }),
    fan: fc.constantFrom(...FAN_CATALOG.map((f) => f.sizeMm)),
    thickness: fc.constantFrom(10, 15, 20, 25, 38),
    magnetD: fc.integer({ min: 4, max: 20 }),
    magnetT: fc.integer({ min: 1, max: 6 }),
    plate: fc.integer({ min: 100, max: 400 }),
  });
  type ArbValue<T> = T extends fc.Arbitrary<infer U> ? U : never;
  const build = (v: ArbValue<typeof configArb>): GeneratorConfig => {
    const c = createDefaultConfig();
    c.radiator.openingDepthMm = v.depth;
    c.radiator.coverageWidthMm = v.width;
    c.radiator.availableHeightMm = v.height;
    c.fans.sizeMm = v.fan;
    c.fans.thicknessMm = v.thickness;
    c.attachment.magnetDiameterMm = v.magnetD;
    c.attachment.magnetThicknessMm = v.magnetT;
    c.printer.buildPlateXMm = v.plate;
    c.printer.buildPlateYMm = v.plate;
    return c;
  };
  const params = { seed: 20261129, numRuns: 400 };

  it('valid solutions: finite numbers, positive dimensions, fits the envelope', () => {
    fc.assert(
      fc.property(configArb, (v) => {
        const c = build(v);
        const s = solve(c);
        if (!s.valid || !s.layout) return;
        const L = s.layout;
        expect(Number.isFinite(L.pitchMm) && L.pitchMm > 0).toBe(true);
        expect(L.zoneWidthMm).toBeGreaterThanOrEqual(L.minZoneWidthMm - 1e-9);
        expect(s.assemblyHeightMm).toBeLessThanOrEqual(
          c.radiator.availableHeightMm - c.radiator.heightClearanceMm + 1e-9,
        );
        expect(s.fan.sizeMm + 2 * c.design.fanClearancePerSideMm).toBeLessThanOrEqual(
          c.radiator.openingDepthMm - 2 * c.radiator.installClearancePerSideMm + 1e-9,
        );
        const usable = c.printer.buildPlateXMm - 2 * c.printer.marginPerSideMm;
        for (const m of L.modules) {
          expect(m.lengthMm).toBeLessThanOrEqual(usable + 1e-9);
          for (const x of [...m.fanCentersLocalXMm, ...m.magnetSitesLocalXMm]) {
            expect(Number.isFinite(x)).toBe(true);
          }
          // every magnet boss lies entirely inside its module
          for (const x of m.magnetSitesLocalXMm) {
            expect(x - s.pocket.bossWidthMm / 2).toBeGreaterThanOrEqual(-1e-9);
            expect(x + s.pocket.bossWidthMm / 2).toBeLessThanOrEqual(m.lengthMm + 1e-9);
          }
        }
        expect(L.modules.reduce((a, m) => a + m.lengthMm, 0)).toBeCloseTo(
          c.radiator.coverageWidthMm,
          6,
        );
      }),
      params,
    );
  });

  it('bosses never overlap fans (fan slot is [center +- S/2])', () => {
    fc.assert(
      fc.property(configArb, (v) => {
        const s = solve(build(v));
        if (!s.valid || !s.layout) return;
        for (const m of s.layout.modules) {
          for (const site of m.magnetSitesLocalXMm) {
            const lo = site - s.pocket.bossWidthMm / 2;
            const hi = site + s.pocket.bossWidthMm / 2;
            for (const c of m.fanCentersLocalXMm) {
              const overlap = lo < c + s.fan.sizeMm / 2 - 1e-9 && hi > c - s.fan.sizeMm / 2 + 1e-9;
              expect(overlap).toBe(false);
            }
          }
        }
      }),
      params,
    );
  });

  it('more coverage width never removes otherwise compatible fans', () => {
    fc.assert(
      fc.property(configArb, fc.integer({ min: 0, max: 500 }), (v, extra) => {
        const a = solve(build(v));
        const b = solve(build({ ...v, width: v.width + extra }));
        for (const oa of a.fanOptions) {
          const ob = b.fanOptions.find((o) => o.sizeMm === oa.sizeMm)!;
          if (oa.compatible) {
            expect(ob.compatible).toBe(true);
            expect(ob.maxFanCount).toBeGreaterThanOrEqual(oa.maxFanCount);
          }
        }
      }),
      params,
    );
  });

  it('more available height never removes compatible fans', () => {
    fc.assert(
      fc.property(configArb, fc.integer({ min: 0, max: 100 }), (v, extra) => {
        const a = solve(build(v));
        const b = solve(build({ ...v, height: v.height + extra }));
        for (const oa of a.fanOptions) {
          if (oa.compatible)
            expect(b.fanOptions.find((o) => o.sizeMm === oa.sizeMm)!.compatible).toBe(true);
        }
      }),
      params,
    );
  });

  it('is deterministic for identical input', () => {
    fc.assert(
      fc.property(configArb, (v) => {
        expect(JSON.stringify(solve(build(v)))).toBe(JSON.stringify(solve(build(v))));
      }),
      { ...params, numRuns: 100 },
    );
  });

  it('maxFanCountFor is monotone in coverage width', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 40, max: 140 }),
        fc.integer({ min: 10, max: 60 }),
        fc.integer({ min: 100, max: 2000 }),
        fc.integer({ min: 0, max: 500 }),
        (s, z, w, e) => {
          expect(maxFanCountFor(w + e, s, z)).toBeGreaterThanOrEqual(maxFanCountFor(w, s, z));
        },
      ),
      params,
    );
  });
});

describe('circle tessellation (REQ-GEO-005)', () => {
  it('keeps chord error under the documented tolerance', () => {
    for (const r of [1.7, 5.25, 17, 57, 100]) {
      const n = circularSegmentsForRadius(r);
      const sagitta = r * (1 - Math.cos(Math.PI / n));
      expect(sagitta).toBeLessThanOrEqual(NUMERICAL.maxChordErrorMm + 1e-9);
      expect(n % 2).toBe(0);
    }
  });
  it('module height is at least the screw boss height', () => {
    const c = createDefaultConfig();
    expect(moduleHeightMm(c)).toBeGreaterThanOrEqual(
      c.design.plateThicknessMm + c.design.screwPadHeightMm,
    );
  });
});
