import type { Manifold } from 'manifold-3d';
import { circularSegmentsForRadius, NUMERICAL } from '../../domain/constants';
import type { Kernel, Scope } from '../kernel';

/** Circular airflow opening through the plate, centred at (x, y). */
export function fanOpeningCutter(
  kernel: Kernel,
  scope: Scope,
  diameterMm: number,
  centerXMm: number,
  centerYMm: number,
  plateThicknessMm: number,
): Manifold {
  const r = diameterMm / 2;
  const ov = NUMERICAL.cutterOvershootMm;
  const cyl = scope.track(
    kernel.Manifold.cylinder(plateThicknessMm + 2 * ov, r, r, circularSegmentsForRadius(r)),
  );
  return scope.track(cyl.translate([centerXMm, centerYMm, -ov]));
}

/**
 * Local boss around a screw hole. Rises from inside the plate to `topZMm`.
 * (Module frame: z = 0 is the plate underside.)
 */
export function screwBoss(
  kernel: Kernel,
  scope: Scope,
  radiusMm: number,
  centerXMm: number,
  centerYMm: number,
  plateThicknessMm: number,
  topZMm: number,
): Manifold {
  const z0 = plateThicknessMm / 2; // share volume with the plate, not just a face
  const cyl = scope.track(
    kernel.Manifold.cylinder(topZMm - z0, radiusMm, radiusMm, circularSegmentsForRadius(radiusMm)),
  );
  return scope.track(cyl.translate([centerXMm, centerYMm, z0]));
}

/** Blind pilot hole for a self-tapping fan screw, opening at the plate underside. */
export function screwPilotCutter(
  kernel: Kernel,
  scope: Scope,
  diameterMm: number,
  centerXMm: number,
  centerYMm: number,
  depthMm: number,
): Manifold {
  const r = diameterMm / 2;
  const ov = NUMERICAL.cutterOvershootMm;
  const cyl = scope.track(
    kernel.Manifold.cylinder(depthMm + ov, r, r, circularSegmentsForRadius(r)),
  );
  return scope.track(cyl.translate([centerXMm, centerYMm, -ov]));
}
