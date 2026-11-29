import type { Manifold } from 'manifold-3d';
import type { GeneratorConfig } from '../config/types';
import { circularSegmentsForRadius, NUMERICAL } from '../domain/constants';
import type { FanDefinition } from '../domain/fans';
import { springDims } from '../solver/compliant';
import { screwDims, usesSprings, moduleDepthMm } from '../solver/derived';
import type { ModuleSpec } from '../solver/layout';
import { computeMagnetPocket, type MagnetPocketDims } from '../solver/magnet';
import { buildArm, placeCanonical } from './features/compliantArm';
import { dovetailSocket, dovetailTab } from './features/dovetail';
import { countersunkHole, rubberHole } from './features/fanMount';
import { magnetPocketCutter } from './features/magnetPocket';
import { box, vcyl } from './features/primitives';
import type { Kernel, Scope } from './kernel';
import { buildModule } from './module';

/**
 * Calibration parts: small, cheap prints built from the USER'S configuration with the very
 * same features as the real parts, so a good fit here transfers to the full print.
 * Variants are marked with 1..N small dots on the top face (dot count = variant number).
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
export const HOLE_STEPS_MM = [-0.2, -0.1, 0, 0.1, 0.2] as const;
export const SPRING_THICKNESS_STEPS_MM = [-0.2, 0, 0.2] as const;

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
    dots.push(
      vcyl(kernel, scope, r, x, cy, topZ - NUMERICAL.unionOverlapMm, topZ + LABEL_DOT_HEIGHT_MM),
    );
  }
  void circularSegmentsForRadius;
  return dots;
}

/** A row of magnet pockets cut into a solid block, one pocket per variant. */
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
  const block = box(kernel, scope, 0, cell * variantDims.length, 0, depthBoss, 0, height);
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
  const dims = RECESS_CLEARANCE_STEPS_MM.map((step) =>
    computeMagnetPocket(
      withConfig(config, (c) => {
        c.design.coverDiametralClearanceMm = Math.max(
          0,
          config.design.coverDiametralClearanceMm + step,
        );
      }),
    ),
  );
  return pocketRow(kernel, scope, config, dims);
}

/**
 * Plate strip with 5 fastener holes of varying diameter (countersunk screw holes, or rubber pin
 * seats), same plate thickness and countersink side as the real part. Dots mark the variants.
 */
export function fastenerHoleTest(kernel: Kernel, scope: Scope, config: GeneratorConfig): Manifold {
  const { Manifold } = kernel;
  const t = config.design.plateThicknessMm;
  const screw = screwDims(config);
  const rubber = config.fanMounting.method === 'rubber';
  const fromTop = config.fans.placement === 'under-plate';
  const seatR = rubber
    ? config.fanMounting.rubberHoleDiameterMm / 2 + 2.5
    : screw.countersinkDiameterMm / 2;
  const cell = Math.max(2 * seatR + CELL_GAP_MM + 2, MIN_LABEL_CELL_MM);
  const width = 2 * seatR + 4 + 6; // holes plus a label strip
  const plate = box(kernel, scope, 0, cell * HOLE_STEPS_MM.length, 0, width, 0, t);
  const additive: Manifold[] = [plate];
  const subtractive: Manifold[] = [];
  const holeY = seatR + 2;
  HOLE_STEPS_MM.forEach((step, i) => {
    const cx = cell * (i + 0.5);
    subtractive.push(
      rubber
        ? rubberHole(
            kernel,
            scope,
            Math.max(0.5, config.fanMounting.rubberHoleDiameterMm + step),
            config.fanMounting.rubberNeckLengthMm,
            cx,
            holeY,
            t,
            fromTop,
          )
        : countersunkHole(
            kernel,
            scope,
            { ...screw, holeDiameterMm: screw.holeDiameterMm + step },
            cx,
            holeY,
            t,
            fromTop,
          ),
    );
    additive.push(...labelDots(kernel, scope, i + 1, cx, width - 2, t));
  });
  const body = scope.track(Manifold.union(additive));
  return scope.track(body.subtract(scope.track(Manifold.union(subtractive))));
}

/** Plate coupon with three real spring arms (thickness -0.2 / nominal / +0.2 mm). */
export function springTest(kernel: Kernel, scope: Scope, config: GeneratorConfig): Manifold {
  const { Manifold } = kernel;
  const t = config.design.plateThicknessMm;
  const dims = springDims(config);
  const c = config.compliant;
  const cell = Math.max(dims.cellWidthMm + 4, MIN_LABEL_CELL_MM);
  const depth = dims.windowDepthMm + 12;
  const additive: Manifold[] = [
    box(kernel, scope, 0, cell * SPRING_THICKNESS_STEPS_MM.length, 0, depth, 0, t),
  ];
  const cuts: Manifold[] = [];
  const arms: Manifold[] = [];
  SPRING_THICKNESS_STEPS_MM.forEach((step, i) => {
    const th = Math.max(0.8, c.thicknessMm + step);
    const solids = buildArm(kernel, scope, {
      lengthMm: c.armLengthMm,
      thicknessMm: th,
      travelMm: c.travelMm,
      heightMm: c.heightMm,
      postWidthMm: dims.postWidthMm,
      rootFilletMm: dims.rootFilletMm,
      plateThicknessMm: t,
      pad: {
        lengthMm: c.padLengthMm,
        protrusionMm: dims.padProtrusionMm,
        recessDepthMm: c.padRecess ? c.padRecessDepthMm : null,
      },
    });
    const origin: [number, number] = [cell * i + 2, 0];
    cuts.push(placeCanonical(kernel, scope, solids.window, origin, [1, 0], [0, 1]));
    arms.push(placeCanonical(kernel, scope, solids.arm, origin, [1, 0], [0, 1]));
    additive.push(...labelDots(kernel, scope, i + 1, cell * i + cell / 2, depth - 2.5, t));
  });
  let body = scope.track(Manifold.union(additive));
  body = scope.track(body.subtract(scope.track(Manifold.union(cuts))));
  return scope.track(Manifold.union([body, ...arms]));
}

/** Two small blocks: one with the dovetail tab, one with the matching socket. */
export function connectorTest(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  withTab: boolean,
): Manifold {
  const t = config.design.plateThicknessMm;
  const D = Math.min(moduleDepthMm(config), 40);
  const length = Math.max(20, config.connectors.tabLengthMm + config.connectors.thermalGapMm + 12);
  const plate = box(kernel, scope, 0, length, 0, D, 0, t);
  if (withTab)
    return scope.track(
      kernel.Manifold.union(plate, dovetailTab(kernel, scope, config.connectors, length, D, t)),
    );
  return scope.track(plate.subtract(dovetailSocket(kernel, scope, config.connectors, D, t)));
}

/**
 * Cross-section slice of the REAL first module: its left end region (x = 0 .. first fan edge),
 * with the attachment mechanisms, connector socket and clip arm that live there. Checks module
 * depth and height inside the radiator and the fit of magnets / springs with the actual geometry.
 */
export function fitSlice(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  fan: FanDefinition,
  pocket: MagnetPocketDims,
  spec: ModuleSpec,
): Manifold {
  const module = buildModule(kernel, scope, config, fan, pocket, spec);
  const bb = module.boundingBox();
  const first = spec.slots[0];
  const sliceLength = first ? first.centerLocalXMm - fan.sizeMm / 2 : spec.lengthMm;
  const slab = box(
    kernel,
    scope,
    0,
    Math.max(5, sliceLength),
    bb.min[1] - 1,
    bb.max[1] + 1,
    -1,
    bb.max[2] + 1,
  );
  return scope.track(module.intersect(slab));
}

export { usesSprings };
