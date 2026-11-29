import { describe, expect, it } from 'vitest';
import type { GeneratorConfig } from '../../src/config/types';
import { NUMERICAL } from '../../src/domain/constants';
import { validateBinaryStl } from '../../src/export/validateStl';
import { signedVolume } from '../../src/geometry/mesh';
import { Scope } from '../../src/geometry/kernel';
import { buildModule } from '../../src/geometry/module';
import { springDims } from '../../src/solver/compliant';
import { fanHoleOffsetsMm, screwDims } from '../../src/solver/derived';
import { upColumnTopZMm } from '../../src/solver/heights';
import { upColumnYOffsetMm } from '../../src/solver/plan';
import { generate, kernel, makeConfig, rayCross } from './helpers';

const TOL = NUMERICAL.testDimensionToleranceMm;
const depthOf = (c: GeneratorConfig): number =>
  c.radiator.openingDepthMm - 2 * c.radiator.installClearancePerSideMm;
const hits = (xs: number[], v: number, tol: number = TOL): boolean =>
  xs.some((x) => Math.abs(x - v) < tol);

describe('generated parts (REQ-GEO-001, REQ-EXP-002)', () => {
  it('produces valid, watertight, single-shell STL for every part of the default config', async () => {
    const { result } = await generate(makeConfig());
    expect(result.exportable).toBe(true);
    expect(result.diagnostics).toEqual([]);
    expect(result.parts.length).toBeGreaterThan(1);
    for (const p of result.parts) {
      expect(p.report.problems, p.fileName).toEqual([]);
      expect(p.report.componentCount).toBe(1);
      expect(p.report.volumeMm3).toBeGreaterThan(0);
      expect(p.report.openEdgeCount).toBe(0);
      expect(p.bbox.min[2]).toBeCloseTo(0, 4); // starts on the print bed
      expect(p.report.volumeMm3).toBeCloseTo(signedVolume(p.mesh), 0);
    }
  });

  it('module bounding box matches the design dimensions', async () => {
    const { result, solution } = await generate(makeConfig());
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const spec = solution.layout!.modules.find((m) => m.partKey === mod.id)!;
    expect(mod.bbox.max[0] - mod.bbox.min[0]).toBeCloseTo(spec.lengthMm, 1);
    expect(mod.bbox.max[1] - mod.bbox.min[1]).toBeCloseTo(depthOf(solution.config), 1);
    expect(mod.bbox.max[2]).toBeCloseTo(solution.moduleHeightMm, 1);
  });

  it('is deterministic: identical config gives byte-identical STL', async () => {
    const a = await generate(makeConfig());
    const b = await generate(makeConfig());
    expect(a.result.parts.map((p) => p.fileName)).toEqual(b.result.parts.map((p) => p.fileName));
    for (let i = 0; i < a.result.parts.length; i++) {
      expect(Buffer.from(a.result.parts[i]!.stl).equals(Buffer.from(b.result.parts[i]!.stl))).toBe(
        true,
      );
    }
  });

  it('identical modules are exported once with a quantity (REQ-EXP-004)', async () => {
    const { result, solution } = await generate(makeConfig());
    const modules = result.parts.filter((p) => p.kind === 'module');
    expect(modules.reduce((n, p) => n + p.quantity, 0)).toBe(solution.layout!.moduleCount);
    expect(new Set(modules.map((p) => p.id)).size).toBe(modules.length);
    expect(modules.length).toBeLessThanOrEqual(2);
  });
});

describe('fan mounting: countersunk screw holes driven from the mount into the fan', () => {
  const cases: Array<['under-plate' | 'inline', boolean]> = [
    ['under-plate', true], // countersink on the plate top
    ['inline', false], // countersink on the underside (the bed face)
  ];
  it.each(cases)(
    '%s: through-hole diameter and 90 degree countersink on the right face',
    async (placement, countersinkOnTop) => {
      const config = makeConfig((c) => {
        c.radiator.coverageWidthMm = 200;
        c.fans.placement = placement;
      });
      const { result, solution } = await generate(config);
      const mod = result.parts.find((p) => p.kind === 'module')!;
      const spec = solution.layout!.modules[0]!;
      const { positions, indices } = mod.mesh;
      const t = config.design.plateThicknessMm;
      const s = screwDims(config);
      const cy = depthOf(config) / 2;
      const cx = spec.fanCentersLocalXMm[0]!;
      const holeR = s.holeDiameterMm / 2;
      const csR = s.countersinkDiameterMm / 2;
      for (const [ox, oy] of fanHoleOffsetsMm(solution.fan)) {
        const y = cy + oy;
        const x0 = cx + ox;
        // mid-plate: the plain through-hole (countersink depth is 1.0 of 2.4)
        const mid = countersinkOnTop ? 0.5 : t - 0.5;
        const through = rayCross(positions, indices, 0, [0, y, mid]);
        expect(hits(through, x0 - holeR), `through lo ${ox},${oy}`).toBe(true);
        expect(hits(through, x0 + holeR), `through hi ${ox},${oy}`).toBe(true);
        // near the countersunk face: radius grows 1 mm per mm of depth (90 degrees)
        const depth = 0.3;
        const z = countersinkOnTop ? t - depth : depth;
        const cone = rayCross(positions, indices, 0, [0, y, z]);
        expect(hits(cone, x0 - (csR - depth), 0.06)).toBe(true);
        expect(hits(cone, x0 + (csR - depth), 0.06)).toBe(true);
        // no boss, no blind pilot: a vertical ray through the hole axis meets no material at all
        expect(rayCross(positions, indices, 2, [x0, y, 0])).toEqual([]);
      }
      // the countersink is on one face only: the opposite face shows the plain hole diameter
      const far = countersinkOnTop ? 0.1 : t - 0.1;
      const farHits = rayCross(positions, indices, 0, [
        0,
        cy + fanHoleOffsetsMm(solution.fan)[0]![1],
        far,
      ]);
      expect(hits(farHits, cx + fanHoleOffsetsMm(solution.fan)[0]![0] + holeR)).toBe(true);
    },
  );

  it('airflow opening has the catalog diameter and the holes the catalog spacing', async () => {
    const config = makeConfig((c) => (c.radiator.coverageWidthMm = 200));
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const cx = solution.layout!.modules[0]!.fanCentersLocalXMm[0]!;
    const cy = depthOf(config) / 2;
    const R = solution.fan.airflowOpeningDiameterMm / 2;
    const cross = rayCross(mod.mesh.positions, mod.mesh.indices, 1, [
      cx,
      0,
      config.design.plateThicknessMm / 2,
    ]);
    expect(hits(cross, cy - R)).toBe(true);
    expect(hits(cross, cy + R)).toBe(true);
    const h = solution.fan.mountingHoleSpacingMm / 2;
    const left = rayCross(mod.mesh.positions, mod.mesh.indices, 0, [0, cy - h, 0.5]);
    const r = screwDims(config).holeDiameterMm / 2;
    expect(hits(left, cx - h - r)).toBe(true);
    expect(hits(left, cx + h + r)).toBe(true); // centre-to-centre = 2h = catalog spacing
  });

  it('rubber mounts use the configured hole diameter instead of countersinks', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 200;
      c.fanMounting.method = 'rubber';
    });
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const cx = solution.layout!.modules[0]!.fanCentersLocalXMm[0]!;
    const [ox, oy] = fanHoleOffsetsMm(solution.fan)[0]!;
    const xs = rayCross(mod.mesh.positions, mod.mesh.indices, 0, [
      0,
      depthOf(config) / 2 + oy,
      0.2,
    ]);
    expect(hits(xs, cx + ox - config.fanMounting.rubberHoleDiameterMm / 2)).toBe(true);
    expect(hits(xs, cx + ox + config.fanMounting.rubberHoleDiameterMm / 2)).toBe(true);
  });
});

describe('magnet pocket geometry (REQ-MAG-002, REQ-MAG-003)', () => {
  it('pocket diameter = magnet diameter + diametral clearance; backing remains', async () => {
    const config = makeConfig((c) => (c.radiator.coverageWidthMm = 200));
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const site = solution.layout!.modules[0]!.sitesLocalXMm[0]!;
    const pocket = solution.pocket;
    const { positions, indices } = mod.mesh;
    const depthIn = pocket.recessDepthMm + pocket.pocketDepthMm / 2;
    const zs = rayCross(positions, indices, 2, [site, depthIn, 0]);
    expect(hits(zs, pocket.axisZMm - pocket.pocketDiameterMm / 2)).toBe(true);
    const xs = rayCross(positions, indices, 0, [0, depthIn, pocket.axisZMm]);
    expect(hits(xs, site - pocket.pocketDiameterMm / 2)).toBe(true);
    expect(hits(xs, site + pocket.pocketDiameterMm / 2)).toBe(true);
    const xr = rayCross(positions, indices, 0, [0, pocket.recessDepthMm / 2, pocket.axisZMm]);
    expect(hits(xr, site - pocket.recessDiameterMm / 2)).toBe(true);
    const ys = rayCross(positions, indices, 1, [site, 0, pocket.axisZMm]);
    const floor = pocket.recessDepthMm + pocket.pocketDepthMm;
    expect(hits(ys, floor)).toBe(true);
    expect(ys.find((y) => y > floor + 1e-6)! - floor).toBeGreaterThanOrEqual(
      config.design.minBackingThicknessMm - TOL,
    );
  });

  it('the cover disc fits its recess with the specified clearance and overlaps the cavity', async () => {
    const { result, solution } = await generate(makeConfig());
    const cover = result.parts.find((p) => p.kind === 'cover')!;
    const diameter = cover.bbox.max[0] - cover.bbox.min[0];
    expect(diameter).toBeCloseTo(solution.pocket.coverDiameterMm, 1);
    expect(solution.pocket.recessDiameterMm - diameter).toBeCloseTo(
      solution.config.design.coverDiametralClearanceMm,
      1,
    );
    expect(cover.bbox.max[2] - cover.bbox.min[2]).toBeCloseTo(
      solution.config.design.coverThicknessMm,
      2,
    );
    expect((diameter - solution.pocket.pocketDiameterMm) / 2).toBeGreaterThanOrEqual(
      solution.config.design.bondingSurfaceWidthMm - 0.05,
    );
  });

  it('cover quantity equals the magnet count (BOM consistency)', async () => {
    const { result, solution } = await generate(makeConfig());
    const sites = solution.layout!.modules.reduce((n, m) => n + m.sitesLocalXMm.length, 0);
    expect(result.parts.find((p) => p.kind === 'cover')!.quantity).toBe(sites * 2);
  });
});

describe('upward magnets (REQ-ATT-002)', () => {
  it('columns reach the ceiling plane and carry a pocket that opens at the top', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 300;
      c.radiator.availableHeightMm = 70;
      c.attachment.method = 'magnet-up';
    });
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const top = upColumnTopZMm(config)!;
    expect(mod.bbox.max[2]).toBeCloseTo(top, 1);
    const spec = solution.layout!.modules[0]!;
    const D = depthOf(config);
    const y = D / 2 + upColumnYOffsetMm(config);
    const x = spec.sitesLocalXMm[0]!;
    const zs = rayCross(mod.mesh.positions, mod.mesh.indices, 2, [x, y, 0]);
    const p = solution.pocket;
    expect(hits(zs, top - p.recessDepthMm - p.pocketDepthMm)).toBe(true); // pocket floor
    // the ring around the open pocket reaches the contact plane (the axis itself shows the pocket floor)
    const ring = rayCross(mod.mesh.positions, mod.mesh.indices, 2, [
      x + (p.recessDiameterMm / 2 + 1),
      y,
      0,
    ]);
    expect(ring[ring.length - 1]).toBeCloseTo(top, 1);
    // pocket diameter measured across the axis at mid pocket depth
    const xs = rayCross(mod.mesh.positions, mod.mesh.indices, 0, [
      0,
      y,
      top - p.recessDepthMm - p.pocketDepthMm / 2,
    ]);
    expect(hits(xs, x - p.pocketDiameterMm / 2)).toBe(true);
    expect(hits(xs, x + p.pocketDiameterMm / 2)).toBe(true);
  });
});

describe('press-fit spring arms (REQ-ATT-003)', () => {
  const press = (patch?: (c: GeneratorConfig) => void) =>
    makeConfig((c) => {
      c.radiator.coverageWidthMm = 300;
      c.attachment.method = 'press-fit';
      patch?.(c);
    });

  it('arm thickness, free window and pad protrusion match the parameters', async () => {
    const config = press();
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const spec = solution.layout!.modules[0]!;
    const dims = springDims(config);
    const c = config.compliant;
    const cellLeft = spec.sitesLocalXMm[0]! - solution.cell.widthMm / 2;
    const xMid = cellLeft + dims.postWidthMm + (c.armLengthMm - c.padLengthMm) / 2; // along the beam, away from post and pad
    // the beam: thickness t at distance `travel` from the module edge, standing on the bed
    for (const z of [0.5, c.heightMm / 2, c.heightMm - 0.5]) {
      const ys = rayCross(mod.mesh.positions, mod.mesh.indices, 1, [xMid, 0, z]);
      expect(hits(ys, c.travelMm), `beam face z=${z}`).toBe(true);
      expect(hits(ys, c.travelMm + c.thicknessMm)).toBe(true);
      // the window behind the beam is empty for a further `travel`, then the plate resumes
      expect(
        ys.some((y) => y > c.travelMm + c.thicknessMm + 0.05 && y < dims.windowDepthMm - 0.05),
      ).toBe(false);
    }
    // the pad protrudes beyond the module side face by install clearance + preload
    const D = depthOf(config);
    expect(mod.bbox.min[1]).toBeCloseTo(-dims.padProtrusionMm, 1);
    expect(mod.bbox.max[1]).toBeCloseTo(D + dims.padProtrusionMm, 1);
    // the arm is free of the plate: no material under the beam's travel space at bed level
    const bed = rayCross(mod.mesh.positions, mod.mesh.indices, 1, [xMid, 0, 0.2]);
    expect(
      bed.some((y) => y > c.travelMm + c.thicknessMm + 0.05 && y < dims.windowDepthMm - 0.05),
    ).toBe(false);
  });

  it('the pad recess for a rubber pad is cut into the contact face', async () => {
    const withRecess = await generate(press((c) => (c.compliant.padRecess = true)));
    const without = await generate(press());
    const a = withRecess.result.parts.find((p) => p.kind === 'module')!;
    const b = without.result.parts.find((p) => p.kind === 'module')!;
    expect(a.report.volumeMm3).toBeLessThan(b.report.volumeMm3);
  });

  it('the module stays one connected, printable body with arms attached only through the posts', async () => {
    const { result } = await generate(press());
    for (const p of result.parts) {
      expect(p.report.problems).toEqual([]);
      expect(p.report.componentCount).toBe(1);
    }
  });
});

describe('module connectors (REQ-MOD-002)', () => {
  it('left module carries the dovetail tab, the next one the matching socket with clearance and play', async () => {
    const config = makeConfig((c) => {
      c.connectors.enabled = true;
      c.radiator.coverageWidthMm = 600;
    });
    const { result, solution } = await generate(config);
    const mods = solution.layout!.modules;
    const left = result.parts.find((p) => p.fileName.startsWith('module-left'))!;
    const right = result.parts.find((p) => p.fileName.startsWith('module-right'))!;
    const c = config.connectors;
    expect(left.bbox.max[0]).toBeCloseTo(mods[0]!.lengthMm + c.tabLengthMm, 1);
    const D = depthOf(config);
    // tab tip width (ray along Y near the tip)
    const tipY = rayCross(left.mesh.positions, left.mesh.indices, 1, [
      mods[0]!.lengthMm + c.tabLengthMm - 0.2,
      0,
      config.design.plateThicknessMm / 2,
    ]);
    expect(hits(tipY, D / 2 - c.tabTipWidthMm / 2, 0.15)).toBe(true);
    expect(hits(tipY, D / 2 + c.tabTipWidthMm / 2, 0.15)).toBe(true);
    // socket: first material along X at the centre line is at tab length + thermal gap
    const xs = rayCross(right.mesh.positions, right.mesh.indices, 0, [
      0,
      D / 2,
      config.design.plateThicknessMm / 2,
    ]);
    expect(xs[0]).toBeCloseTo(c.tabLengthMm + c.thermalGapMm, 1);
    // the socket is wider than the tab by the clearance on each side at the tip depth
    const socketY = rayCross(right.mesh.positions, right.mesh.indices, 1, [
      c.tabLengthMm + c.thermalGapMm - 0.2,
      0,
      config.design.plateThicknessMm / 2,
    ]);
    expect(hits(socketY, D / 2 - (c.tabTipWidthMm / 2 + c.clearancePerSideMm), 0.15)).toBe(true);
    expect(right.bbox.min[0]).toBeCloseTo(0, 3); // flush face on the socket side
  });
});

describe('cable guide and tie points (REQ-CAB-001)', () => {
  it('guide rails are low, dashed, outside the airflow openings, and every part stays valid', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 300;
      c.cable.mode = 'guide';
    });
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const spec = solution.layout!.modules[0]!;
    expect(spec.plan.cableSegmentsX.length).toBeGreaterThan(1);
    const L = spec.lengthMm;
    const covered = spec.plan.cableSegmentsX.reduce((n, [a, b]) => n + (b - a), 0);
    expect(covered).toBeLessThan(L * 0.7); // filament saving: far from a continuous wall
    const [a, b] = spec.plan.cableSegmentsX[0]!;
    // one rail's top at plate + guide height
    const top = config.design.plateThicknessMm + config.cable.guideHeightMm;
    expect(mod.bbox.max[2]).toBeGreaterThanOrEqual(top - 0.01);
    expect(b - a).toBeGreaterThan(0);
    expect(result.exportable).toBe(true);
  });
  it('tie points cut slot pairs into the plate beside the sites, never under a fan', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 300;
      c.cable.mode = 'tie-points';
    });
    const { solution } = await generate(config);
    const spec = solution.layout!.modules[0]!;
    expect(spec.plan.tieSlotsX.length).toBeGreaterThan(0);
    for (const x of spec.plan.tieSlotsX) {
      for (const c of spec.openingCentersLocalXMm)
        expect(Math.abs(x - c)).toBeGreaterThan(solution.fan.sizeMm / 2);
    }
  });
});

describe('fan clips (REQ-FAN-005)', () => {
  it('print as one body with lips above the fan top; the fan footprint stays free of clip material', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 300;
      c.fans.placement = 'inline';
      c.fanMounting.method = 'clips';
    });
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const t = config.design.plateThicknessMm;
    const fanTop = t + config.fans.thicknessMm;
    expect(mod.bbox.max[2]).toBeGreaterThan(fanTop);
    expect(result.exportable).toBe(true);
    // no clip material inside the fan body: scan along X at fan mid-height across the fan centre
    const spec = solution.layout!.modules[0]!;
    const cx = spec.fanCentersLocalXMm[0]!;
    const xs = rayCross(mod.mesh.positions, mod.mesh.indices, 0, [
      0,
      depthOf(config) / 2,
      t + config.fans.thicknessMm / 2,
    ]);
    const inside = xs.filter(
      (x) => x > cx - solution.fan.sizeMm / 2 + 0.05 && x < cx + solution.fan.sizeMm / 2 - 0.05,
    );
    expect(inside).toEqual([]);
  });
});

describe('empty positions, accessories (REQ-FAN-007, REQ-CAB-002)', () => {
  it('future positions get a printable blanking plug that fits the airflow opening', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 300;
      c.fans.populationMode = 'count';
      c.fans.count = 1;
      c.fans.emptySlots = 'future';
    });
    const { result, solution } = await generate(config);
    const plug = result.parts.find((p) => p.kind === 'plug')!;
    expect(plug.quantity).toBe(1);
    const body = plug.bbox.max[0] - plug.bbox.min[0];
    expect(body).toBeGreaterThan(solution.fan.airflowOpeningDiameterMm); // flange
    expect(plug.report.valid).toBe(true);
  });
  it('closed blank positions have no opening; open ones are not covered', async () => {
    const closed = await generate(
      makeConfig((c) => {
        c.radiator.coverageWidthMm = 300;
        c.fans.populationMode = 'count';
        c.fans.count = 1;
        c.fans.emptySlots = 'closed';
      }),
    );
    const open = await generate(
      makeConfig((c) => {
        c.radiator.coverageWidthMm = 300;
        c.fans.populationMode = 'count';
        c.fans.count = 1;
        c.fans.emptySlots = 'open';
      }),
    );
    const sum = (r: typeof closed) =>
      r.result.parts
        .filter((p) => p.kind === 'module')
        .reduce((n, p) => n + p.volumeMm3 * p.quantity, 0);
    expect(sum(closed)).toBeGreaterThan(sum(open));
  });
  it('the sensor holder is a valid single part sized for the probe', async () => {
    const config = makeConfig((c) => (c.accessories.sensorHolder = true));
    const { result } = await generate(config);
    const h = result.parts.find((p) => p.kind === 'accessory')!;
    expect(h.report.valid).toBe(true);
    expect(h.bbox.max[2]).toBeGreaterThan(config.accessories.sensorDiameterMm); // ring above the base
  });
});

describe('obstructions as cutouts (REQ-OBS-001)', () => {
  it('a box in a spacer zone is cut out of the plate without disconnecting the module', async () => {
    const base = makeConfig((c) => {
      c.radiator.coverageWidthMm = 600;
      c.fans.populationMode = 'count';
      c.fans.count = 3;
    });
    const cut = makeConfig((c) => {
      Object.assign(c.radiator, base.radiator);
      c.fans.populationMode = 'count';
      c.fans.count = 3;
      c.radiator.obstructions = [
        { xStartMm: 168, widthMm: 8, yStartMm: 40, depthMm: 8, zStartMm: 0, heightMm: 40 },
      ];
    });
    const a = await generate(base);
    const b = await generate(cut);
    expect(b.solution.valid).toBe(true);
    expect(b.result.exportable).toBe(true);
    const total = (r: typeof a) =>
      r.result.parts
        .filter((p) => p.kind === 'module')
        .reduce((n, p) => n + p.volumeMm3 * p.quantity, 0);
    expect(total(b)).toBeLessThan(total(a));
  });
});

describe('calibration parts (REQ-CAL-001)', () => {
  it('generates valid single-shell test parts that match the configuration', async () => {
    const { result } = await generate(makeConfig());
    expect(result.calibration.map((p) => p.id).sort()).toEqual([
      'calibration-cover-recess',
      'calibration-fastener-hole',
      'calibration-fit-slice',
      'calibration-magnet-pocket',
    ]);
    expect(result.diagnostics.filter((d) => d.severity !== 'info')).toEqual([]);
    for (const p of result.calibration) {
      expect(p.report.problems, p.fileName).toEqual([]);
      expect(p.report.componentCount).toBe(1);
      expect(p.bbox.min[2]).toBeCloseTo(0, 4);
    }
  });

  it('only relevant tests are generated: press fit adds a spring coupon, no magnets removes pocket tests', async () => {
    const { result } = await generate(makeConfig((c) => (c.attachment.method = 'press-fit')));
    const ids = result.calibration.map((p) => p.id);
    expect(ids).toContain('calibration-spring');
    expect(ids).not.toContain('calibration-magnet-pocket');
    const conn = await generate(
      makeConfig((c) => {
        c.connectors.enabled = true;
        c.radiator.coverageWidthMm = 600;
      }),
    );
    expect(conn.result.calibration.map((p) => p.id)).toEqual(
      expect.arrayContaining(['calibration-connector-tab', 'calibration-connector-socket']),
    );
    const clips = await generate(
      makeConfig((c) => {
        c.fanMounting.method = 'clips';
        c.fans.placement = 'inline';
      }),
    );
    expect(clips.result.calibration.map((p) => p.id)).not.toContain('calibration-fastener-hole');
  });

  it('the pocket test contains the nominal pocket and the +-0.2 mm variants', async () => {
    const { result, solution } = await generate(makeConfig());
    const part = result.calibration.find((p) => p.id === 'calibration-magnet-pocket')!;
    const pocket = solution.pocket;
    const cell = pocket.bossWidthMm + 0.2 + 2; // widest variant plus a 2 mm gap
    const depthIn = pocket.recessDepthMm + pocket.pocketDepthMm / 2;
    const xs = rayCross(part.mesh.positions, part.mesh.indices, 0, [0, depthIn, pocket.axisZMm]);
    const center = cell * 2.5;
    expect(hits(xs, center - pocket.pocketDiameterMm / 2)).toBe(true);
    expect(hits(xs, center + pocket.pocketDiameterMm / 2)).toBe(true);
  });

  it('the fit slice is a slab of the real module spanning its full depth and height', async () => {
    const { result, solution } = await generate(makeConfig());
    const part = result.calibration.find((p) => p.id === 'calibration-fit-slice')!;
    expect(part.bbox.max[1] - part.bbox.min[1]).toBeCloseTo(depthOf(solution.config), 1);
    expect(part.bbox.max[2]).toBeCloseTo(solution.moduleHeightMm, 1);
    const first = solution.layout!.modules[0]!.slots[0]!;
    expect(part.bbox.max[0] - part.bbox.min[0]).toBeCloseTo(
      first.centerLocalXMm - solution.fan.sizeMm / 2,
      1,
    );
  });
});

describe('WASM memory ownership (REQ-GEO-006)', () => {
  it('releases every tracked object after repeated generation', async () => {
    const k = await kernel();
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 600;
      c.attachment.method = 'magnet-side-press-fit';
      c.cable.mode = 'guide';
    });
    const { solution } = await generate(config);
    const spec = solution.layout!.modules[0]!;
    const sizes: number[] = [];
    for (let i = 0; i < 20; i++) {
      const scope = new Scope();
      try {
        buildModule(k, scope, config, solution.fan, solution.pocket, spec);
        sizes.push(scope.size);
      } finally {
        scope.dispose();
      }
      expect(scope.size).toBe(0);
    }
    expect(new Set(sizes).size).toBe(1);
  });

  it('survives many generations without unbounded heap growth', async () => {
    const config = makeConfig((c) => (c.radiator.coverageWidthMm = 200));
    await generate(config);
    const before = process.memoryUsage().rss;
    for (let i = 0; i < 30; i++) await generate(config);
    expect((process.memoryUsage().rss - before) / 1024 / 1024).toBeLessThan(150);
  });
});

describe('validator catches real defects (independent check)', () => {
  it('flags a mesh with a deleted triangle as not watertight', async () => {
    const { result } = await generate(makeConfig());
    const stl = result.parts[0]!.stl;
    const view = new DataView(stl.buffer, stl.byteOffset, stl.byteLength);
    const count = view.getUint32(80, true);
    const broken = new Uint8Array(stl.slice(0, stl.length - 50));
    new DataView(broken.buffer).setUint32(80, count - 1, true);
    const report = validateBinaryStl(broken);
    expect(report.valid).toBe(false);
    expect(report.openEdgeCount).toBeGreaterThan(0);
  });

  it('flags inverted winding as negative volume', async () => {
    const { result } = await generate(makeConfig());
    const stl = new Uint8Array(result.parts[0]!.stl);
    const view = new DataView(stl.buffer);
    const count = view.getUint32(80, true);
    for (let t = 0; t < count; t++) {
      const o = 84 + t * 50 + 12;
      for (let k = 0; k < 3; k++) {
        const a = view.getFloat32(o + 12 + k * 4, true);
        view.setFloat32(o + 12 + k * 4, view.getFloat32(o + 24 + k * 4, true), true);
        view.setFloat32(o + 24 + k * 4, a, true);
      }
    }
    const report = validateBinaryStl(stl);
    expect(report.valid).toBe(false);
    expect(report.volumeMm3).toBeLessThan(0);
  });

  it('rejects truncated files', () => {
    expect(validateBinaryStl(new Uint8Array(10)).valid).toBe(false);
    expect(validateBinaryStl(new Uint8Array(84)).valid).toBe(false);
  });
});
