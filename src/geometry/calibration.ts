import type { Manifold } from 'manifold-3d';
import type { GeneratorConfig } from '../config/types';
import { NUMERICAL, circularSegmentsForRadius } from '../domain/constants';
import { screwPadRadiusMm, screwPadTopZMm, screwPilotDepthMm } from '../solver/derived';
import type { ModuleSpec } from '../solver/layout';
import { computeMagnetPocket, type MagnetPocketDims } from '../solver/magnet';
import { magnetBoss, magnetPocketCutter } from './features/magnetPocket';
import { screwPilotCutter } from './features/fanMount';
import type { Kernel, Scope } from './kernel';
import { buildModule } from './module';
import type { FanDefinition } from '../domain/fans';

/**
 * Calibration parts: small, cheap prints built from the USER'S configuration with the very
 * same features as the real parts, so a good fit here transfers to the full print.
 * Variants are labelled with 1..N small dots on the top face (dot count = variant number).
 * A fitting calibration print confirms DIMENSIONS only (docs/VALIDATION.md).
 */

export const CALIBRATION_VARIANTS = 5;
const LABEL_DOT_DIAMETER_MM = 1.6;
const LABEL_DOT_PITCH_MM = 3;
const LABEL_DOT_HEIGHT_MM = 0.6;
const CELL_GAP_MM = 2;
/** A cell must be wide enough for the widest label (all dots must stay on the block). */
const MIN_LABEL_CELL_MM =
  (CALIBRATION_VARIANTS - 1) * LABEL_DOT_PITCH_MM + LABEL_DOT_DIAMETER_MM + 2;

/** Offsets applied to the nominal clearance for variants 1..5. */
export const POCKET_CLEARANCE_STEPS_MM = [-0.2, -0.1, 0, 0.1, 0.2] as const;
export const RECESS_CLEARANCE_STEPS_MM = [-0.1, -0.05, 0, 0.05, 0.1] as const;
export const PILOT_STEPS_MM = [-0.2, -0.1, 0, 0.1, 0.2] as const;

function withConfig(config: GeneratorConfig, patch: (c: GeneratorConfig) => void): GeneratorConfig {
  const copy = structuredClone(config);
  patch(copy);
  return copy;
}

function labelDots(
  kernel: Kernel,
  scope: Scope,
  count: number,
  cx: number,
  cy: number,
  topZ: number,
): Manifold[] {
  const r = LABEL_DOT_DIAMETER_MM / 2;
  const dots: Manifold[] = [];
  for (let i = 0; i < count; i++) {
    const x = cx + (i - (count - 1) / 2) * LABEL_DOT_PITCH_MM;
    const dot = scope.track(
      kernel.Manifold.cylinder(
        LABEL_DOT_HEIGHT_MM + NUMERICAL.unionOverlapMm,
        r,
        r,
        circularSegmentsForRadius(r),
      ),
    );
    dots.push(scope.track(dot.translate([x, cy, topZ - NUMERICAL.unionOverlapMm])));
  }
  return dots;
}

/**
 * A row of magnet pockets cut into a solid block, one pocket per variant. `variantDims`
 * supplies the dimensions of each pocket.
 */
function pocketRow(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  variantDims: MagnetPocketDims[],
): Manifold {
  const { Manifold } = kernel;
  const widest = Math.max(...variantDims.map((d) => d.bossWidthMm));
  const depthBoss = Math.max(...variantDims.map((d) => d.bossDepthMm));
  const height = Math.max(...variantDims.map((d) => d.bossHeightMm));
  const cell = Math.max(widest + CELL_GAP_MM, MIN_LABEL_CELL_MM);
  const length = cell * variantDims.length;
  // The block is exactly one boss deep: pockets open at y = 0 like in the real module.
  const block = scope.track(Manifold.cube([length, depthBoss, height]));
  const additive: Manifold[] = [block];
  const subtractive: Manifold[] = [];
  variantDims.forEach((dims, i) => {
    const cx = cell * (i + 0.5);
    const placement = {
      centerXMm: cx,
      axisZMm: dims.axisZMm,
      moduleDepthMm: 2 * depthBoss + 100,
      side: 'minusY' as const,
    };
    subtractive.push(
      magnetPocketCutter(kernel, scope, dims, config.design.teardropPockets, placement),
    );
    additive.push(...labelDots(kernel, scope, i + 1, cx, depthBoss / 2, height));
  });
  const body = scope.track(Manifold.union(additive));
  return scope.track(body.subtract(scope.track(Manifold.union(subtractive))));
}

/** Block with 5 magnet pockets of varying diametral clearance (cover recess stays nominal). */
export function magnetPocketTest(kernel: Kernel, scope: Scope, config: GeneratorConfig): Manifold {
  const dims = POCKET_CLEARANCE_STEPS_MM.map((step) =>
    computeMagnetPocket(
      withConfig(config, (c) => {
        c.design.magnetPocketDiametralClearanceMm = Math.max(
          0,
          config.design.magnetPocketDiametralClearanceMm + step,
        );
      }),
    ),
  );
  return pocketRow(kernel, scope, config, dims);
}

/** Block with 5 cover recesses of varying clearance; test with the real cover disc. */
export function coverRecessTest(kernel: Kernel, scope: Scope, config: GeneratorConfig): Manifold {
  const dims = RECESS_CLEARANCE_STEPS_MM.map((step) => {
    const variant = computeMagnetPocket(
      withConfig(config, (c) => {
        c.design.coverDiametralClearanceMm = Math.max(
          0,
          config.design.coverDiametralClearanceMm + step,
        );
      }),
    );
    return variant;
  });
  return pocketRow(kernel, scope, config, dims);
}

/** Bar with 5 blind screw pilot holes of varying diameter, same depth as the real part. */
export function screwPilotTest(kernel: Kernel, scope: Scope, config: GeneratorConfig): Manifold {
  const { Manifold } = kernel;
  const padR = screwPadRadiusMm(config);
  const cell = Math.max(2 * padR + CELL_GAP_MM, MIN_LABEL_CELL_MM);
  const height = screwPadTopZMm(config);
  const width = 2 * padR + 2;
  const block = scope.track(Manifold.cube([cell * PILOT_STEPS_MM.length, width, height]));
  const additive: Manifold[] = [block];
  const subtractive: Manifold[] = [];
  PILOT_STEPS_MM.forEach((step, i) => {
    const cx = cell * (i + 0.5);
    subtractive.push(
      screwPilotCutter(
        kernel,
        scope,
        config.design.screwPilotDiameterMm + step,
        cx,
        width / 2,
        screwPilotDepthMm(config),
      ),
    );
    additive.push(...labelDots(kernel, scope, i + 1, cx, width / 2, height));
  });
  const body = scope.track(Manifold.union(additive));
  return scope.track(body.subtract(scope.track(Manifold.union(subtractive))));
}

/**
 * Cross-section slice of the REAL module: the first half spacer zone (x = 0 .. zone/2) with
 * its magnet boss pair. Checks module depth and height inside the radiator and magnet fit
 * with the actual geometry.
 */
export function fitSlice(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  fan: FanDefinition,
  pocket: MagnetPocketDims,
  spec: ModuleSpec,
  zoneWidthMm: number,
): Manifold {
  const module = buildModule(kernel, scope, config, fan, pocket, spec);
  const bb = module.boundingBox();
  const sliceLength = zoneWidthMm / 2;
  const slab = scope.track(
    kernel.Manifold.cube([sliceLength, bb.max[1] - bb.min[1] + 2, bb.max[2] + 2]),
  );
  return scope.track(module.intersect(scope.track(slab.translate([0, bb.min[1] - 1, -1]))));
}

// `magnetBoss` is re-exported for tests that want to build a bare boss.
export { magnetBoss };
