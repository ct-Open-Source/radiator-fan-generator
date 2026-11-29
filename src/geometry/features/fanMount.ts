import type { Manifold } from 'manifold-3d';
import { circularSegmentsForRadius, NUMERICAL } from '../../domain/constants';
import type { ScrewDims } from '../../solver/derived';
import type { Kernel, Scope } from '../kernel';
import { q, vcyl } from './primitives';

/** Circular airflow opening through the plate, centred at (x, y). */
export function fanOpeningCutter(
  kernel: Kernel,
  scope: Scope,
  diameterMm: number,
  centerXMm: number,
  centerYMm: number,
  plateThicknessMm: number,
): Manifold {
  const ov = NUMERICAL.cutterOvershootMm;
  return vcyl(kernel, scope, diameterMm / 2, centerXMm, centerYMm, -ov, plateThicknessMm + ov);
}

/**
 * Countersunk through-hole for a fan screw driven FROM the mount INTO the fan.
 * `fromTop` puts the countersink on the plate's top face (fan below the plate); otherwise on the
 * underside (fan on top of the plate). 90 degree countersink: radius grows 1 mm per 1 mm of depth.
 */
export function countersunkHole(
  kernel: Kernel,
  scope: Scope,
  dims: ScrewDims,
  x: number,
  y: number,
  plateThicknessMm: number,
  fromTop: boolean,
): Manifold {
  const ov = NUMERICAL.cutterOvershootMm;
  const t = plateThicknessMm;
  const through = vcyl(kernel, scope, dims.holeDiameterMm / 2, x, y, -ov, t + ov);
  if (dims.countersinkDepthMm <= 0) return through;
  const csR = dims.countersinkDiameterMm / 2;
  const holeR = dims.holeDiameterMm / 2;
  const depth = dims.countersinkDepthMm;
  const seg = circularSegmentsForRadius(csR);
  let cone: Manifold;
  if (fromTop) {
    // narrow end at z = t - depth, wide end at the surface (+ overshoot, radius grows with it)
    const c = scope.track(kernel.Manifold.cylinder(q(depth + ov), q(holeR), q(csR + ov), seg));
    cone = scope.track(c.translate([q(x), q(y), q(t - depth)]));
  } else {
    const c = scope.track(kernel.Manifold.cylinder(q(depth + ov), q(csR + ov), q(holeR), seg));
    cone = scope.track(c.translate([q(x), q(y), q(-ov)]));
  }
  return scope.track(kernel.Manifold.union(through, cone));
}

/**
 * Seat for a rubber mounting pin: a through hole plus a counterbore that leaves only the neck
 * length of plate material. The counterbore is on the same face as the screw heads would be.
 */
export function rubberHole(
  kernel: Kernel,
  scope: Scope,
  holeDiameterMm: number,
  neckLengthMm: number,
  x: number,
  y: number,
  plateThicknessMm: number,
  fromTop: boolean,
): Manifold {
  const ov = NUMERICAL.cutterOvershootMm;
  const t = plateThicknessMm;
  const through = vcyl(kernel, scope, holeDiameterMm / 2, x, y, -ov, t + ov);
  const bore = t - neckLengthMm;
  if (bore <= 0.2) return through;
  const boreR = holeDiameterMm / 2 + 2.5;
  const counter = fromTop
    ? vcyl(kernel, scope, boreR, x, y, t - bore, t + ov)
    : vcyl(kernel, scope, boreR, x, y, -ov, bore);
  return scope.track(kernel.Manifold.union(through, counter));
}
