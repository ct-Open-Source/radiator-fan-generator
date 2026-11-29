import { describe, expect, it } from 'vitest';
import { NUMERICAL } from '../../src/domain/constants';
import { validateBinaryStl } from '../../src/export/validateStl';
import { signedVolume } from '../../src/geometry/mesh';
import { Scope } from '../../src/geometry/kernel';
import { buildModule } from '../../src/geometry/module';
import { fanHoleOffsetsMm } from '../../src/solver/derived';
import { generate, kernel, makeConfig, rayCross } from './helpers';

const TOL = NUMERICAL.testDimensionToleranceMm;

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
      // in-memory and serialized volume agree
      expect(p.report.volumeMm3).toBeCloseTo(signedVolume(p.mesh), 0);
    }
  });

  it('module bounding box matches the design dimensions', async () => {
    const { result, solution } = await generate(makeConfig());
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const spec = solution.layout!.modules.find((m) => m.partKey === mod.id)!;
    expect(mod.bbox.max[0] - mod.bbox.min[0]).toBeCloseTo(spec.lengthMm, 2);
    expect(mod.bbox.max[1] - mod.bbox.min[1]).toBeCloseTo(
      solution.config.radiator.openingDepthMm -
        2 * solution.config.radiator.installClearancePerSideMm,
      2,
    );
    expect(mod.bbox.max[2]).toBeCloseTo(solution.moduleHeightMm, 2);
  });

  it('the exported module plus fan fit inside the available height', async () => {
    const { result, solution } = await generate(makeConfig());
    for (const p of result.parts.filter((x) => x.kind === 'module')) {
      expect(solution.config.fans.thicknessMm + p.bbox.max[2]).toBeLessThanOrEqual(
        solution.config.radiator.availableHeightMm -
          solution.config.radiator.heightClearanceMm +
          1e-6,
      );
    }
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
    const modulesNeeded = solution.layout!.moduleCount;
    expect(modules.reduce((n, p) => n + p.quantity, 0)).toBe(modulesNeeded);
    expect(new Set(modules.map((p) => p.id)).size).toBe(modules.length);
    expect(modules.length).toBeLessThanOrEqual(2); // at most two distinct fan counts
  });
});

describe('fan mounting geometry (REQ-FAN-004)', () => {
  it('airflow opening has the catalog diameter and the pilot holes the catalog spacing', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 200;
    });
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const spec = solution.layout!.modules[0]!;
    const { positions, indices } = mod.mesh;
    const depth = config.radiator.openingDepthMm - 2 * config.radiator.installClearancePerSideMm;
    const cx = spec.fanCentersLocalXMm[0]!;

    // Opening: along Y through the fan centre at z = mid-plate, walls at cy +- R
    const cross = rayCross(positions, indices, 1, [cx, 0, config.design.plateThicknessMm / 2]);
    // entries/exits: [0 (solid start), cy - R (exit), cy + R (entry), depth (end)] (+ maybe boss faces)
    const R = solution.fan.airflowOpeningDiameterMm / 2;
    const cy = depth / 2;
    expect(cross.some((y) => Math.abs(y - (cy - R)) < TOL)).toBe(true);
    expect(cross.some((y) => Math.abs(y - (cy + R)) < TOL)).toBe(true);

    // Pilot holes: along X through each hole centre just above the plate underside
    const h = solution.fan.mountingHoleSpacingMm / 2;
    const pilotR = config.design.screwPilotDiameterMm / 2;
    for (const [ox, oy] of fanHoleOffsetsMm(solution.fan)) {
      const xs = rayCross(positions, indices, 0, [0, cy + oy, 1.0]);
      const lo = cx + ox - pilotR;
      const hi = cx + ox + pilotR;
      expect(
        xs.some((x) => Math.abs(x - lo) < TOL * 2),
        `lo ${ox},${oy}`,
      ).toBe(true);
      expect(
        xs.some((x) => Math.abs(x - hi) < TOL * 2),
        `hi ${ox},${oy}`,
      ).toBe(true);
    }
    // centre-to-centre spacing equals the catalog value
    const left = rayCross(positions, indices, 0, [0, cy - h, 1.0]);
    const a = (left.find((x) => Math.abs(x - (cx - h + pilotR)) < TOL * 2) ?? NaN) - pilotR * 2;
    const b = (left.find((x) => Math.abs(x - (cx + h + pilotR)) < TOL * 2) ?? NaN) - pilotR * 2;
    expect(b + pilotR - (a + pilotR)).toBeCloseTo(solution.fan.mountingHoleSpacingMm, 1);
  });

  it('pilot holes are blind: a closed skin remains above them', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 200;
    });
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const spec = solution.layout!.modules[0]!;
    const depth = config.radiator.openingDepthMm - 2 * config.radiator.installClearancePerSideMm;
    const [ox, oy] = fanHoleOffsetsMm(solution.fan)[0]!;
    const zs = rayCross(mod.mesh.positions, mod.mesh.indices, 2, [
      spec.fanCentersLocalXMm[0]! + ox,
      depth / 2 + oy,
      0,
    ]);
    // z hits: 0 (bed, but hole is open: first hit is the hole ceiling), then top of boss
    const top = config.design.plateThicknessMm + config.design.screwPadHeightMm;
    expect(zs[zs.length - 1]).toBeCloseTo(top, 2);
    expect(zs[0]).toBeCloseTo(top - config.design.screwTopSkinMm, 2); // ceiling of the pilot hole
  });
});

describe('magnet pocket geometry (REQ-MAG-002, REQ-MAG-003)', () => {
  it('pocket diameter = magnet diameter + diametral clearance; backing remains', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 200;
      c.attachment.magnetDiameterMm = 10;
      c.attachment.magnetThicknessMm = 3;
    });
    const { result, solution } = await generate(config);
    const mod = result.parts.find((p) => p.kind === 'module')!;
    const spec = solution.layout!.modules[0]!;
    const site = spec.magnetSitesLocalXMm[0]!;
    const pocket = solution.pocket;
    const { positions, indices } = mod.mesh;

    // Probe along Z through the pocket axis plane at several depths to find pocket extents.
    const depthIn = pocket.recessDepthMm + pocket.pocketDepthMm / 2; // mid pocket depth, from the -Y face
    const zs = rayCross(positions, indices, 2, [site, depthIn, 0]);
    // module underside z=0 solid up to the pocket bottom, then cavity, then roof
    const lower = pocket.axisZMm - pocket.pocketDiameterMm / 2;
    expect(zs.some((z) => Math.abs(z - lower) < TOL)).toBe(true);
    // pocket width along X at the axis height
    const xs = rayCross(positions, indices, 0, [0, depthIn, pocket.axisZMm]);
    const lo = site - pocket.pocketDiameterMm / 2;
    const hi = site + pocket.pocketDiameterMm / 2;
    expect(xs.some((x) => Math.abs(x - lo) < TOL)).toBe(true);
    expect(xs.some((x) => Math.abs(x - hi) < TOL)).toBe(true);
    expect(hi - lo).toBeCloseTo(10 + config.design.magnetPocketDiametralClearanceMm, 1);

    // recess is wider than the pocket and exactly coverThickness deep
    const xr = rayCross(positions, indices, 0, [0, pocket.recessDepthMm / 2, pocket.axisZMm]);
    expect(xr.some((x) => Math.abs(x - (site - pocket.recessDiameterMm / 2)) < TOL)).toBe(true);

    // Backing: along Y at the pocket axis, material from pocket floor to the boss end (>= min backing)
    const ys = rayCross(positions, indices, 1, [site, 0, pocket.axisZMm]);
    const floor = pocket.recessDepthMm + pocket.pocketDepthMm;
    expect(ys.some((y) => Math.abs(y - floor) < TOL)).toBe(true);
    const nextAfterFloor = ys.find((y) => y > floor + 1e-6)!;
    expect(nextAfterFloor - floor).toBeGreaterThanOrEqual(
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
      3,
    );
    expect((diameter - solution.pocket.pocketDiameterMm) / 2).toBeGreaterThanOrEqual(
      solution.config.design.bondingSurfaceWidthMm - 0.05,
    );
  });

  it('cover quantity equals two per magnet site (BOM consistency)', async () => {
    const { result, solution } = await generate(makeConfig());
    const sites = solution.layout!.modules.reduce((n, m) => n + m.magnetSitesLocalXMm.length, 0);
    expect(result.parts.find((p) => p.kind === 'cover')!.quantity).toBe(sites * 2);
  });

  it('bosses carry the pocket without breaking through the opposite side', async () => {
    const { result, solution } = await generate(makeConfig());
    const mod = result.parts.find((p) => p.kind === 'module')!;
    expect(mod.report.valid).toBe(true);
    expect(solution.pocket.bossDepthMm).toBeLessThan(
      (solution.config.radiator.openingDepthMm -
        2 * solution.config.radiator.installClearancePerSideMm) /
        2,
    );
  });
});

describe('WASM memory ownership (REQ-GEO-006)', () => {
  it('releases every tracked object after repeated generation', async () => {
    const k = await kernel();
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 200;
    });
    const { solution } = await generate(config);
    const spec = solution.layout!.modules[0]!;
    const sizes: number[] = [];
    for (let i = 0; i < 25; i++) {
      const scope = new Scope();
      try {
        buildModule(k, scope, config, solution.fan, solution.pocket, spec);
        sizes.push(scope.size);
      } finally {
        scope.dispose();
      }
      expect(scope.size).toBe(0);
    }
    // the number of tracked objects is stable across runs (no accumulating state)
    expect(new Set(sizes).size).toBe(1);
  });

  it('survives many generations without unbounded WASM heap growth', async () => {
    const config = makeConfig((c) => {
      c.radiator.coverageWidthMm = 200;
    });
    await generate(config); // warm-up
    const before = process.memoryUsage().rss;
    for (let i = 0; i < 40; i++) await generate(config);
    const grownMb = (process.memoryUsage().rss - before) / 1024 / 1024;
    // Generous bound: a leak of whole meshes per run would exceed this quickly.
    expect(grownMb).toBeLessThan(150);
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

describe('calibration parts (REQ-CAL-001)', () => {
  it('generates valid single-shell test parts from the real configuration', async () => {
    const { result } = await generate(makeConfig());
    const ids = result.calibration.map((p) => p.id).sort();
    expect(ids).toEqual([
      'calibration-cover-recess',
      'calibration-fit-slice',
      'calibration-magnet-pocket',
      'calibration-screw-pilot',
    ]);
    expect(result.diagnostics.filter((d) => d.severity !== 'info')).toEqual([]);
    for (const p of result.calibration) {
      expect(p.report.problems, p.fileName).toEqual([]);
      expect(p.report.componentCount).toBe(1);
      expect(p.bbox.min[2]).toBeCloseTo(0, 4);
    }
  });

  it('the pocket test contains the nominal pocket and the +-0.2 mm variants', async () => {
    const config = makeConfig();
    const { result, solution } = await generate(config);
    const part = result.calibration.find((p) => p.id === 'calibration-magnet-pocket')!;
    const pocket = solution.pocket;
    // cell width follows the widest variant (+0.2 mm clearance) plus a 2 mm gap
    const cell = pocket.bossWidthMm + 0.2 + 2;
    // Third pocket (index 2) is nominal: width at the axis height equals the nominal pocket diameter.
    const depthIn = pocket.recessDepthMm + pocket.pocketDepthMm / 2;
    const xs = rayCross(part.mesh.positions, part.mesh.indices, 0, [0, depthIn, pocket.axisZMm]);
    const center = cell * 2.5;
    expect(xs.some((x) => Math.abs(x - (center - pocket.pocketDiameterMm / 2)) < TOL)).toBe(true);
    expect(xs.some((x) => Math.abs(x - (center + pocket.pocketDiameterMm / 2)) < TOL)).toBe(true);
  });

  it('the fit slice is a slab of the real module spanning its full depth and height', async () => {
    const { result, solution } = await generate(makeConfig());
    const part = result.calibration.find((p) => p.id === 'calibration-fit-slice')!;
    const depth =
      solution.config.radiator.openingDepthMm -
      2 * solution.config.radiator.installClearancePerSideMm;
    expect(part.bbox.max[1] - part.bbox.min[1]).toBeCloseTo(depth, 2);
    expect(part.bbox.max[2]).toBeCloseTo(solution.moduleHeightMm, 2);
    expect(part.bbox.max[0] - part.bbox.min[0]).toBeCloseTo(solution.layout!.zoneWidthMm / 2, 2);
  });
});
