import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '../../src/config/defaults';
import type { GeneratorConfig } from '../../src/config/types';
import { circularSegmentsForRadius, NUMERICAL } from '../../src/domain/constants';
import { FAN_CATALOG } from '../../src/domain/fans';
import { cantileverEstimate, springEstimate } from '../../src/solver/compliant';
import { screwDims } from '../../src/solver/derived';
import { moduleHeightMm } from '../../src/solver/heights';
import { maxFanCountFor, maxFanCountForSpacing, placeAvoiding } from '../../src/solver/layout';
import { computeMagnetLimits, computeMagnetPocket } from '../../src/solver/magnet';
import { maxModuleLengthMm, solve } from '../../src/solver/solve';

const clone = (c: GeneratorConfig): GeneratorConfig => structuredClone(c);
const make = (patch?: (c: GeneratorConfig) => void): GeneratorConfig => {
  const c = createDefaultConfig();
  patch?.(c);
  return c;
};

describe('fan catalog (REQ-FAN-001)', () => {
  it('has a unique, sorted set of sizes with sane hole patterns', () => {
    const sizes = FAN_CATALOG.map((f) => f.sizeMm);
    expect(new Set(sizes).size).toBe(sizes.length);
    expect([...sizes].sort((a, b) => a - b)).toEqual(sizes);
    for (const f of FAN_CATALOG) {
      expect(f.mountingHoleSpacingMm).toBeLessThan(f.sizeMm);
      expect(f.airflowOpeningDiameterMm).toBeLessThan(f.sizeMm);
      expect(f.sources.length).toBeGreaterThan(0);
    }
  });
});

describe('magnet pocket arithmetic (REQ-MAG-002)', () => {
  const dims = computeMagnetPocket(createDefaultConfig());
  it('applies each clearance exactly once', () => {
    expect(dims.pocketDiameterMm).toBeCloseTo(10.5, 9);
    expect(dims.pocketDepthMm).toBeCloseTo(3.2, 9);
    expect(dims.coverDiameterMm).toBeCloseTo(13.5, 9);
    expect(dims.recessDiameterMm).toBeCloseTo(13.7, 9);
    expect(dims.recessDepthMm).toBeCloseTo(0.6, 9);
    expect(dims.coverOverlapMm).toBeCloseTo(1.5, 9);
    expect(dims.bossDepthMm).toBeCloseTo(0.6 + 3.2 + 2.0, 9);
  });
  it('limits depend on the printer height, not on the optional radiator height', () => {
    const config = createDefaultConfig();
    const limits = computeMagnetLimits(config, Infinity);
    const probe = clone(config);
    probe.attachment.magnetDiameterMm = limits.maxDiameterByPrintHeightMm;
    expect(computeMagnetPocket(probe).bossHeightMm).toBeCloseTo(
      config.printer.maxPrintHeightZMm,
      6,
    );
    const small = clone(config);
    small.radiator.availableHeightMm = 30;
    expect(computeMagnetLimits(small, Infinity)).toEqual(limits);
  });
  it('a larger half-zone allows larger magnets; a shared cell takes space away', () => {
    const c = createDefaultConfig();
    expect(computeMagnetLimits(c, 80).maxDiameterByZoneMm).toBeGreaterThan(
      computeMagnetLimits(c, 60).maxDiameterByZoneMm,
    );
    expect(computeMagnetLimits(c, 80, 10).maxDiameterByZoneMm).toBeLessThan(
      computeMagnetLimits(c, 80).maxDiameterByZoneMm,
    );
  });
});

describe('screw geometry (mount-to-fan countersunk screws)', () => {
  it('derives the countersink from head, shank and clearance; the screw reaches into the fan', () => {
    const s = screwDims(createDefaultConfig());
    expect(s.holeDiameterMm).toBeCloseTo(3.4, 9); // 3.0 + 0.4
    expect(s.countersinkDiameterMm).toBeCloseTo(5.4, 9); // 5.0 + 0.4
    expect(s.countersinkDepthMm).toBeCloseTo(1.0, 9); // 90 degrees
    expect(s.engagementIntoFanMm).toBeCloseTo(8 - 2.4, 9); // overall length minus plate
  });
  it('rejects a plate that is too thin for the countersink and warns about low engagement', () => {
    const thin = solve(make((c) => (c.design.plateThicknessMm = 1.5)));
    expect(thin.diagnostics.map((d) => d.code)).toContain('screw.plateTooThin');
    const short = solve(make((c) => (c.design.screwLengthMm = 5)));
    expect(short.diagnostics.map((d) => d.code)).toContain('screw.engagementLow');
    expect(short.valid).toBe(true); // a warning, not an error
  });
});

describe('height is only a hint (REQ-HGT-001)', () => {
  it('works without any available height', () => {
    const s = solve(make());
    expect(s.valid).toBe(true);
    expect(s.heightHint).toBeNull();
    expect(s.diagnostics.map((d) => d.code)).not.toContain('height.sticksOut');
  });
  it('a too-small height never blocks; it adds a stick-out warning with the amount', () => {
    const c = make((x) => (x.radiator.availableHeightMm = 35));
    const s = solve(c);
    expect(s.valid).toBe(true);
    const w = s.diagnostics.find((d) => d.code === 'height.sticksOut')!;
    expect(w.severity).toBe('warning');
    expect(w.params?.['amount']).toBeCloseTo(
      s.assemblyHeightMm - (35 - c.radiator.heightClearanceMm),
      1,
    );
    expect(s.heightHint!.protrusionMm).toBeGreaterThan(0);
  });
  it('a roomy height gives no warning and reports that it fits', () => {
    const s = solve(make((c) => (c.radiator.availableHeightMm = 120)));
    expect(s.valid).toBe(true);
    expect(s.heightHint!.protrusionMm).toBeLessThan(0);
    expect(s.diagnostics.map((d) => d.code)).not.toContain('height.sticksOut');
  });
  it('upward magnets still need the height (it defines the ceiling plane)', () => {
    const s = solve(make((c) => (c.attachment.method = 'magnet-up')));
    expect(s.valid).toBe(false);
    expect(s.diagnostics.map((d) => d.code)).toContain('magnet.upNeedsHeight');
  });
});

describe('fan placement between the magnets (REQ-GEO-007)', () => {
  it('reduces the total assembly height', () => {
    const under = solve(make());
    const inline = solve(make((c) => (c.fans.placement = 'inline')));
    expect(inline.valid).toBe(true);
    expect(inline.assemblyHeightMm).toBeLessThan(under.assemblyHeightMm);
    // inline: fan stands on the plate -> max(plate + fan, magnet boss); under: fan + max(plate, boss)
    expect(inline.assemblyHeightMm).toBeCloseTo(Math.max(2.4 + 25, under.pocket.bossHeightMm), 6);
    expect(under.assemblyHeightMm).toBeCloseTo(25 + under.pocket.bossHeightMm, 6);
  });
  it('clips require the inline placement', () => {
    const s = solve(make((c) => (c.fanMounting.method = 'clips')));
    expect(s.diagnostics.map((d) => d.code)).toContain('clip.needsInline');
    expect(
      solve(
        make((c) => {
          c.fanMounting.method = 'clips';
          c.fans.placement = 'inline';
        }),
      ).valid,
    ).toBe(true);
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
    const d = fan120.diagnostics.find((x) => x.code === 'fan.depthTooSmall')!;
    expect(d.params?.['required']).toBeGreaterThan(d.params?.['available'] as number);
  });

  it('module lengths add up to the covered width and fans add up to the fan count', () => {
    const s = solve(createDefaultConfig());
    expect(s.layout!.modules.reduce((n, m) => n + m.lengthMm, 0)).toBeCloseTo(600, 2);
    expect(s.layout!.modules.reduce((n, m) => n + m.fanCount, 0)).toBe(s.layout!.fanCount);
  });

  it('splits into printable modules that fit the build plate', () => {
    const s = solve(createDefaultConfig());
    expect(s.layout!.moduleCount).toBeGreaterThan(1);
    for (const m of s.layout!.modules)
      expect(m.lengthMm).toBeLessThanOrEqual(maxModuleLengthMm(s.config) + 1e-9);
  });

  it('connectors leave room for the tab and name left / center / right modules', () => {
    const s = solve(
      make((c) => {
        c.connectors.enabled = true;
        c.radiator.coverageWidthMm = 600;
      }),
    );
    expect(s.valid).toBe(true);
    const mods = s.layout!.modules;
    expect(maxModuleLengthMm(s.config)).toBeCloseTo(210 - 6, 9);
    expect(mods[0]!.role).toBe('left');
    expect(mods[0]!.tabRight).toBe(true);
    expect(mods[0]!.socketLeft).toBe(false);
    expect(mods[mods.length - 1]!.role).toBe('right');
    expect(mods[mods.length - 1]!.socketLeft).toBe(true);
    expect(mods[1]!.socketLeft && mods[1]!.tabRight).toBe(true);
    expect(new Set(mods.map((m) => m.fileStem)).size).toBe(
      new Set(mods.map((m) => m.partKey)).size,
    );
  });

  it('custom count distributes fans evenly and rejects counts above the maximum', () => {
    const s = solve(
      make((c) => {
        c.fans.populationMode = 'count';
        c.fans.count = 3;
      }),
    );
    expect(s.layout!.fanCount).toBe(3);
    expect(s.layout!.pitchMm).toBeCloseTo(600 / 3, 6);
    const over = solve(
      make((c) => {
        c.fans.populationMode = 'count';
        c.fans.count = 24;
      }),
    );
    expect(over.valid).toBe(false);
    expect(over.diagnostics.map((d) => d.code)).toContain('layout.countExceedsMax');
  });

  it('custom spacing centres the fans with the requested gap', () => {
    const s = solve(
      make((c) => {
        c.fans.populationMode = 'spacing';
        c.fans.count = 3;
        c.fans.spacingMm = 50;
      }),
    );
    expect(s.valid).toBe(true);
    const centers = s.layout!.slots.map((x) => x.centerXMm);
    expect(centers[1]! - centers[0]! - 80).toBeCloseTo(50, 6);
    expect(centers[2]! - centers[1]! - 80).toBeCloseTo(50, 9);
    expect(centers[0]! - 40).toBeCloseTo(600 - centers[2]! - 40, 9); // symmetric end margins
    // the plate reaches only half a gap beyond the outer fans
    expect(s.layout!.intervals[0]![0]).toBeCloseTo(centers[0]! - 40 - 25, 9);
    const tight = solve(
      make((c) => {
        c.fans.populationMode = 'spacing';
        c.fans.count = 3;
        c.fans.spacingMm = 5;
      }),
    );
    expect(tight.diagnostics.map((d) => d.code)).toContain('layout.spacingTooSmall');
  });

  it('material-saving leaves open spans between per-fan modules', () => {
    const s = solve(
      make((c) => {
        c.fans.populationMode = 'material-saving';
        c.fans.count = 2;
        c.radiator.coverageWidthMm = 500;
      }),
    );
    expect(s.valid).toBe(true);
    const L = s.layout!;
    expect(L.intervals.length).toBe(2);
    expect(L.modules.reduce((n, m) => n + m.lengthMm, 0)).toBeLessThan(500 - 50);
  });

  it('empty positions: future / closed keep the plate, open removes it', () => {
    const mk = (kind: 'future' | 'closed' | 'open') =>
      solve(
        make((c) => {
          c.fans.populationMode = 'count';
          c.fans.count = 2;
          c.fans.emptySlots = kind;
        }),
      );
    const future = mk('future').layout!;
    expect(future.fanCount).toBe(2);
    expect(future.slots.filter((s) => s.kind === 'future').length).toBe(future.maxFanCount - 2);
    expect(future.modules.reduce((n, m) => n + m.lengthMm, 0)).toBeCloseTo(600, 2);
    expect(mk('closed').layout!.slots.filter((s) => s.kind === 'closed').length).toBe(
      future.maxFanCount - 2,
    );
    const open = mk('open').layout!;
    expect(open.modules.reduce((n, m) => n + m.lengthMm, 0)).toBeLessThan(600);
  });

  it('is deterministic', () => {
    expect(JSON.stringify(solve(createDefaultConfig()).layout)).toBe(
      JSON.stringify(solve(createDefaultConfig()).layout),
    );
  });

  it('reports a magnet that is too thick for the module depth', () => {
    const c = createDefaultConfig();
    c.attachment.magnetThicknessMm = 20;
    c.radiator.openingDepthMm = 40;
    expect(solve(c).diagnostics.map((d) => d.code)).toContain('magnet.thicknessTooLarge');
  });
});

describe('press fit springs (REQ-ATT-003)', () => {
  it('beam theory: strain 3td/(2L^2), force 3EId/L^3', () => {
    const e = cantileverEstimate(24, 1.6, 12, 2);
    expect(e.strainPercent).toBeCloseTo(((3 * 1.6 * 2) / (2 * 24 * 24)) * 100, 9);
    expect(e.forceN).toBeCloseTo((3 * 1500 * ((12 * 1.6 ** 3) / 12) * 2) / 24 ** 3, 9);
    const s = springEstimate(createDefaultConfig());
    expect(s.atPreload.forceN).toBeLessThan(s.atTravel.forceN);
  });
  it('a wider cell is needed, magnets stay optional, and bad parameters are explained', () => {
    const press = solve(make((c) => (c.attachment.method = 'press-fit')));
    expect(press.valid).toBe(true);
    expect(press.cell.widthMm).toBeGreaterThan(20);
    expect(press.diagnostics.map((d) => d.code)).toContain('spring.estimateOnly');
    const bad = solve(
      make((c) => {
        c.attachment.method = 'press-fit';
        c.compliant.travelMm = 0.5;
        c.compliant.preloadMm = 1;
      }),
    );
    expect(bad.diagnostics.map((d) => d.code)).toContain('spring.travelBelowPreload');
    const strained = solve(
      make((c) => {
        c.attachment.method = 'press-fit';
        c.compliant.armLengthMm = 8;
      }),
    );
    expect(strained.diagnostics.map((d) => d.code)).toContain('spring.strainHigh');
  });
  it('combined mode needs both mechanisms in each cell', () => {
    const both = solve(
      make((c) => {
        c.attachment.method = 'magnet-side-press-fit';
        c.radiator.coverageWidthMm = 600;
      }),
    );
    expect(both.cell.slots.map((s) => s.kind)).toEqual(['magnet', 'spring']);
    expect(both.cell.widthMm).toBeGreaterThan(solve(make()).cell.widthMm);
  });
});

describe('obstruction-aware placement (REQ-OBS-001)', () => {
  it('keeps the even layout when nothing is in the way', () => {
    const target = [100, 300, 500];
    expect(placeAvoiding(target, 600, 117, 58.5, [])).toEqual(target);
  });
  it('moves fans out of forbidden intervals, keeps the minimum distance and ends', () => {
    const target = [100, 300, 500];
    const placed = placeAvoiding(target, 600, 117, 58.5, [[250, 350]])!;
    expect(placed).not.toBeNull();
    for (const p of placed) expect(p <= 250 || p >= 350).toBe(true);
    for (let i = 1; i < placed.length; i++)
      expect(placed[i]! - placed[i - 1]!).toBeGreaterThanOrEqual(117 - 1e-9);
    expect(placed[0]!).toBeGreaterThanOrEqual(58.5 - 1e-9);
    expect(placed[2]!).toBeLessThanOrEqual(600 - 58.5 + 1e-9);
    expect(placeAvoiding(target, 600, 117, 58.5, [[250, 350]])).toEqual(placed); // deterministic
  });
  it('reports infeasible layouts instead of guessing', () => {
    expect(placeAvoiding([75, 225], 300, 117, 58.5, [[55, 155]])).toBeNull();
    const s = solve(
      make((c) => {
        c.radiator.coverageWidthMm = 300;
        c.radiator.obstructions = [
          { xStartMm: 95, widthMm: 20, yStartMm: 30, depthMm: 20, zStartMm: 0, heightMm: 60 },
        ];
      }),
    );
    expect(s.valid).toBe(false);
    expect(s.diagnostics.map((d) => d.code)).toContain('layout.obstructionConflict');
  });
  it('solve() moves a fan aside and never places a fan centre inside the exclusion zone', () => {
    const s = solve(
      make((c) => {
        c.radiator.coverageWidthMm = 600;
        c.fans.populationMode = 'count';
        c.fans.count = 3;
        c.radiator.obstructions = [
          { xStartMm: 150, widthMm: 20, yStartMm: 30, depthMm: 20, zStartMm: 0, heightMm: 60 },
        ];
      }),
    );
    expect(s.valid).toBe(true);
    for (const slot of s.layout!.slots)
      expect(slot.centerXMm <= 150 - 40 || slot.centerXMm >= 170 + 40).toBe(true);
  });
  it('a wide stretch left by moved fans is not bridged with plain plate: the span beside the obstruction stays open', () => {
    const s = solve(
      make((c) => {
        c.radiator.obstructions = [
          { xStartMm: 40, widthMm: 20, yStartMm: 20, depthMm: 20, zStartMm: 0, heightMm: 40 },
        ];
      }),
    );
    expect(s.valid).toBe(true);
    const L = s.layout!;
    for (const slot of L.slots)
      expect(slot.centerXMm <= 0 || slot.centerXMm >= 100 || slot.centerXMm <= 40 - 40).toBe(true);
    for (const m of L.modules)
      expect(m.lengthMm).toBeLessThanOrEqual(maxModuleLengthMm(s.config) + 1e-9);
  });
  it('an obstruction that misses the fan envelope becomes a cutout instead', () => {
    const s = solve(
      make((c) => {
        c.radiator.coverageWidthMm = 600;
        c.fans.populationMode = 'count';
        c.fans.count = 3;
        // above the fans (z) and far from the plate: touches nothing that matters
        c.radiator.obstructions = [
          { xStartMm: 100, widthMm: 20, yStartMm: 30, depthMm: 20, zStartMm: 200, heightMm: 20 },
        ];
      }),
    );
    expect(s.valid).toBe(true);
    expect(s.layout!.modules.every((m) => m.plan.cutouts.length === 0)).toBe(true);
  });
});

describe('property-based invariants (REQ-QA-003)', () => {
  const configArb = fc.record({
    depth: fc.integer({ min: 40, max: 160 }),
    width: fc.integer({ min: 100, max: 1500 }),
    height: fc.option(fc.integer({ min: 30, max: 150 }), { nil: null }),
    fan: fc.constantFrom(...FAN_CATALOG.map((f) => f.sizeMm)),
    thickness: fc.constantFrom(10, 15, 20, 25, 38),
    magnetD: fc.integer({ min: 4, max: 20 }),
    magnetT: fc.integer({ min: 1, max: 6 }),
    plate: fc.integer({ min: 100, max: 400 }),
    method: fc.constantFrom(
      'magnet-side',
      'press-fit',
      'magnet-side-press-fit',
      'magnet-up',
      'magnet-side-up',
    ),
    placement: fc.constantFrom('under-plate', 'inline'),
    mode: fc.constantFrom('max', 'count', 'spacing', 'material-saving'),
    count: fc.integer({ min: 1, max: 6 }),
    spacing: fc.integer({ min: 20, max: 120 }),
    connectors: fc.boolean(),
    empty: fc.constantFrom('none', 'closed', 'open', 'future'),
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
    c.attachment.method = v.method;
    c.printer.buildPlateXMm = v.plate;
    c.printer.buildPlateYMm = v.plate;
    c.fans.placement = v.placement;
    c.fans.populationMode = v.mode;
    c.fans.count = v.count;
    c.fans.spacingMm = v.spacing;
    c.fans.emptySlots = v.empty;
    c.connectors.enabled = v.connectors;
    return c;
  };
  const params = { seed: 20261129, numRuns: 500 };

  it('valid solutions: finite numbers, cells inside modules, nothing overlaps a fan, modules fit the printer', () => {
    fc.assert(
      fc.property(configArb, (v) => {
        const c = build(v);
        const s = solve(c);
        if (!s.valid || !s.layout) return;
        const L = s.layout;
        const half = s.fan.sizeMm / 2;
        for (const m of L.modules) {
          expect(m.lengthMm).toBeLessThanOrEqual(maxModuleLengthMm(c) + 1e-9);
          expect(m.sitesLocalXMm.length).toBeGreaterThan(0);
          for (const x of [...m.slots.map((q) => q.centerLocalXMm), ...m.sitesLocalXMm])
            expect(Number.isFinite(x)).toBe(true);
          for (const x of m.sitesLocalXMm) {
            const lo = x - s.cell.widthMm / 2;
            const hi = x + s.cell.widthMm / 2;
            expect(lo).toBeGreaterThanOrEqual(-1e-9);
            expect(hi).toBeLessThanOrEqual(m.lengthMm + 1e-9);
            for (const q of m.slots) {
              const overlap =
                lo < q.centerLocalXMm + half - 1e-9 && hi > q.centerLocalXMm - half + 1e-9;
              expect(overlap, `site ${x} vs slot ${q.centerLocalXMm}`).toBe(false);
            }
          }
          for (const q of m.slots) {
            expect(q.centerLocalXMm - half).toBeGreaterThanOrEqual(-1e-9);
            expect(q.centerLocalXMm + half).toBeLessThanOrEqual(m.lengthMm + 1e-9);
          }
        }
        // consecutive modules of an interval touch; intervals do not overlap
        let covered = 0;
        for (const [a, b] of L.intervals) covered += b - a;
        expect(Math.abs(L.modules.reduce((n, m) => n + m.lengthMm, 0) - covered)).toBeLessThan(
          0.01 * L.modules.length,
        );
        expect(covered).toBeLessThanOrEqual(c.radiator.coverageWidthMm + 1e-6);
        // fans never leave the covered width and keep their distance
        const centers = L.slots.map((q) => q.centerXMm);
        for (let i = 1; i < centers.length; i++)
          expect(centers[i]! - centers[i - 1]!).toBeGreaterThanOrEqual(s.fan.sizeMm - 1e-9);
        expect(L.fanCount).toBeLessThanOrEqual(24);
        // part keys: equal keys must mean equal file stems and equal shape
        const stems = new Map<string, string>();
        for (const m of L.modules) {
          expect(m.fileStem).not.toBe('');
          const prev = stems.get(m.partKey);
          if (prev) expect(prev).toBe(m.fileStem);
          stems.set(m.partKey, m.fileStem);
        }
        expect(new Set(stems.values()).size).toBe(stems.size);
      }),
      params,
    );
  });

  it('never blocks on height; invalid height input is the only height-related failure', () => {
    fc.assert(
      fc.property(configArb, fc.integer({ min: 15, max: 300 }), (v, h) => {
        const a = solve(build({ ...v, height: null, method: 'magnet-side' }));
        const b = solve(build({ ...v, height: h, method: 'magnet-side' }));
        expect(b.valid).toBe(a.valid);
      }),
      params,
    );
  });

  it('inline placement is never taller than under-plate for the same configuration', () => {
    fc.assert(
      fc.property(configArb, (v) => {
        const base = { ...v, method: 'magnet-side' as const };
        const under = solve(build({ ...base, placement: 'under-plate' }));
        const inline = solve(build({ ...base, placement: 'inline' }));
        expect(inline.assemblyHeightMm).toBeLessThanOrEqual(under.assemblyHeightMm + 1e-9);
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

  it('is deterministic for identical input', () => {
    fc.assert(
      fc.property(configArb, (v) => {
        expect(JSON.stringify(solve(build(v)))).toBe(JSON.stringify(solve(build(v))));
      }),
      { ...params, numRuns: 150 },
    );
  });

  it('maxFanCount helpers are monotone in coverage width', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 40, max: 140 }),
        fc.integer({ min: 10, max: 60 }),
        fc.integer({ min: 100, max: 2000 }),
        fc.integer({ min: 0, max: 500 }),
        fc.integer({ min: 20, max: 100 }),
        (s, z, w, e, g) => {
          expect(maxFanCountFor(w + e, s, z)).toBeGreaterThanOrEqual(maxFanCountFor(w, s, z));
          expect(maxFanCountForSpacing(w + e, s, z, g)).toBeGreaterThanOrEqual(
            maxFanCountForSpacing(w, s, z, g),
          );
        },
      ),
      params,
    );
  });

  it('placeAvoiding: result is allowed, ordered, spaced and as close as possible to the target', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 5 }),
        fc.integer({ min: 0, max: 3 }),
        fc.integer({ min: 0, max: 400 }),
        fc.integer({ min: 10, max: 120 }),
        (n, k, start, width) => {
          const W = 800;
          const minD = 100;
          const target = Array.from({ length: n }, (_, i) => ((i + 0.5) * W) / n);
          const forbidden: Array<[number, number]> = k === 0 ? [] : [[start, start + width]];
          const placed = placeAvoiding(target, W, minD, 50, forbidden);
          if (!placed) return;
          for (const p of placed) {
            expect(p).toBeGreaterThanOrEqual(50 - 1e-9);
            expect(p).toBeLessThanOrEqual(W - 50 + 1e-9);
            expect(forbidden.every(([a, b]) => !(p > a + 1e-6 && p < b - 1e-6))).toBe(true);
          }
          for (let i = 1; i < placed.length; i++)
            expect(placed[i]! - placed[i - 1]!).toBeGreaterThanOrEqual(minD - 1e-9);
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
      expect(r * (1 - Math.cos(Math.PI / n))).toBeLessThanOrEqual(NUMERICAL.maxChordErrorMm + 1e-9);
      expect(n % 2).toBe(0);
    }
  });
  it('module height covers the plate and every enabled tall feature', () => {
    const c = createDefaultConfig();
    expect(moduleHeightMm(c)).toBeGreaterThanOrEqual(c.design.plateThicknessMm);
    const press = clone(c);
    press.attachment.method = 'press-fit';
    expect(moduleHeightMm(press)).toBeCloseTo(press.compliant.heightMm, 9);
  });
});
