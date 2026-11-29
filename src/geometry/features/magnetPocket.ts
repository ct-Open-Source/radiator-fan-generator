import type { Manifold } from 'manifold-3d';
import { circularSegmentsForRadius, NUMERICAL } from '../../domain/constants';
import type { MagnetPocketDims } from '../../solver/magnet';
import type { Kernel, Scope } from '../kernel';
import { box, q, vcyl } from './primitives';

/**
 * Side-facing two-stage magnet pocket (axis along Y).
 * See src/solver/magnet.ts for the dimensional model and docs/GEOMETRY.md for drawings.
 */

/**
 * 2-D profile in the XZ plane: a circle, optionally with a 45 degree "teardrop" roof so a
 * horizontal hole prints without support. The roof ADDS void above the circle; the cavity
 * for the magnet is unchanged. Returned as a Manifold extruded along +Y from 0 to `length`.
 */
function holeAlongY(
  kernel: Kernel,
  scope: Scope,
  radius: number,
  teardrop: boolean,
  centerX: number,
  centerZ: number,
  yFrom: number,
  yTo: number,
): Manifold {
  const { CrossSection, Manifold } = kernel;
  const segments = circularSegmentsForRadius(radius);
  let section = scope.track(CrossSection.circle(q(radius), segments));
  if (teardrop) {
    const a = radius / Math.SQRT2;
    const roof = scope.track(
      new CrossSection([
        [
          [-a, a],
          [0, radius * Math.SQRT2],
          [a, a],
          [0, 0],
        ],
      ]),
    );
    section = scope.track(section.add(roof));
  }
  // extrude() builds along +Z. rotate([90,0,0]) maps (x, y, z) -> (x, -z, y):
  // profile v -> world Z, extrusion -> -Y. So extrude by (yTo - yFrom) and shift to yTo.
  const solid = scope.track(Manifold.extrude(section, q(yTo) - q(yFrom)));
  const rotated = scope.track(solid.rotate([90, 0, 0]));
  return scope.track(rotated.translate([q(centerX), q(yTo), q(centerZ)]));
}

export interface PocketPlacement {
  /** Module-local X of the pocket axis. */
  centerXMm: number;
  /** Module-local Z of the pocket axis. */
  axisZMm: number;
  /** Module depth (Y extent); the pocket is cut from the face at y = 0 or y = depth. */
  moduleDepthMm: number;
  side: 'minusY' | 'plusY';
}

/**
 * Cutter for one pocket: recess (cover disc) plus pocket (magnet). It extends
 * NUMERICAL.cutterOvershootMm outside the radiator-facing face to avoid coplanar faces.
 * Stages overlap by NUMERICAL.unionOverlapMm so the union is one connected solid.
 */
export function magnetPocketCutter(
  kernel: Kernel,
  scope: Scope,
  dims: MagnetPocketDims,
  teardrop: boolean,
  placement: PocketPlacement,
): Manifold {
  const { Manifold } = kernel;
  const ov = NUMERICAL.cutterOvershootMm;
  const lap = NUMERICAL.unionOverlapMm;
  const { centerXMm: cx, axisZMm: cz, moduleDepthMm: depth, side } = placement;

  // Distances measured inward from the radiator-facing face.
  const dRecess = dims.recessDepthMm;
  const dPocket = dims.recessDepthMm + dims.pocketDepthMm;
  const toY = (inward: number): number => (side === 'minusY' ? inward : depth - inward);

  const recess =
    side === 'minusY'
      ? holeAlongY(
          kernel,
          scope,
          dims.recessDiameterMm / 2,
          teardrop,
          cx,
          cz,
          toY(-ov),
          toY(dRecess),
        )
      : holeAlongY(
          kernel,
          scope,
          dims.recessDiameterMm / 2,
          teardrop,
          cx,
          cz,
          toY(dRecess),
          toY(-ov),
        );
  const pocket =
    side === 'minusY'
      ? holeAlongY(
          kernel,
          scope,
          dims.pocketDiameterMm / 2,
          teardrop,
          cx,
          cz,
          toY(dRecess - lap),
          toY(dPocket),
        )
      : holeAlongY(
          kernel,
          scope,
          dims.pocketDiameterMm / 2,
          teardrop,
          cx,
          cz,
          toY(dPocket),
          toY(dRecess - lap),
        );
  return scope.track(Manifold.union(recess, pocket));
}

/** Solid boss that carries a pocket: spans the full pocket depth plus backing. */
export function magnetBoss(
  kernel: Kernel,
  scope: Scope,
  dims: MagnetPocketDims,
  placement: PocketPlacement,
  plateThicknessMm: number,
): Manifold {
  const x0 = placement.centerXMm - dims.bossWidthMm / 2;
  // Starts inside the plate (not at z = 0) so the boss shares volume, not just a face, with it.
  const z0 = plateThicknessMm / 2;
  const y0 = placement.side === 'minusY' ? 0 : placement.moduleDepthMm - dims.bossDepthMm;
  return box(
    kernel,
    scope,
    x0,
    x0 + dims.bossWidthMm,
    y0,
    y0 + dims.bossDepthMm,
    z0,
    dims.bossHeightMm,
  );
}

/** The separate, flat cover disc ("Oblate"). Printed on its large face; thickness along Z. */
export function coverDisc(kernel: Kernel, scope: Scope, dims: MagnetPocketDims): Manifold {
  const r = dims.coverDiameterMm / 2;
  const cyl = kernel.Manifold.cylinder(
    q(dims.coverThicknessMm),
    q(r),
    q(r),
    circularSegmentsForRadius(r),
  );
  return scope.track(cyl);
}

/** Solid cylindrical column that carries an upward-facing pocket up to the ceiling plane. */
export function upColumn(
  kernel: Kernel,
  scope: Scope,
  dims: MagnetPocketDims,
  x: number,
  y: number,
  plateThicknessMm: number,
  topZMm: number,
): Manifold {
  // starts inside the plate so the column shares volume, not just a face, with it
  return vcyl(kernel, scope, dims.columnRadiusMm, x, y, plateThicknessMm / 2, topZMm);
}

/** Two-stage pocket cutter for an upward-facing magnet; opens at z = topZMm (the contact plane). */
export function upPocketCutter(
  kernel: Kernel,
  scope: Scope,
  dims: MagnetPocketDims,
  x: number,
  y: number,
  topZMm: number,
): Manifold {
  const ov = NUMERICAL.cutterOvershootMm;
  const lap = NUMERICAL.unionOverlapMm;
  const recess = vcyl(
    kernel,
    scope,
    dims.recessDiameterMm / 2,
    x,
    y,
    topZMm - dims.recessDepthMm,
    topZMm + ov,
  );
  const pocket = vcyl(
    kernel,
    scope,
    dims.pocketDiameterMm / 2,
    x,
    y,
    topZMm - dims.recessDepthMm - dims.pocketDepthMm,
    topZMm - dims.recessDepthMm + lap,
  );
  return scope.track(kernel.Manifold.union(recess, pocket));
}
