import type { CrossSection, Manifold } from 'manifold-3d';
import { circularSegmentsForRadius, NUMERICAL } from '../../domain/constants';
import type { Kernel, Scope } from '../kernel';
import { extrudeAlongX, extrudeAlongY, polygon } from './primitives';

/** One quarter-round corner cutter with its corner at the origin (material outside the arc). */
function cornerCutter(kernel: Kernel, scope: Scope, r: number): CrossSection {
  const sq = scope.track(kernel.CrossSection.square([r, r]));
  const circle = scope.track(
    kernel.CrossSection.circle(r, circularSegmentsForRadius(r)).translate([r, r]),
  );
  return scope.track(sq.subtract(circle));
}

export interface PlateOptions {
  lengthMm: number;
  depthMm: number;
  thicknessMm: number;
  cornerRadiusMm: number;
  freeLeft: boolean;
  freeRight: boolean;
}

/** Plate outline with rounded outer corners at free module ends. */
export function plateSolid(kernel: Kernel, scope: Scope, o: PlateOptions): Manifold {
  const { lengthMm: L, depthMm: D, thicknessMm: t, cornerRadiusMm: r } = o;
  let outline: CrossSection = scope.track(kernel.CrossSection.square([L, D]));
  if (r > 0.1) {
    const cutter = cornerCutter(kernel, scope, r);
    const place = (sx: number, sy: number, x: number, y: number): CrossSection => {
      const flipped = scope.track(cutter.scale([sx, sy]));
      return scope.track(flipped.translate([x, y]));
    };
    const cutters: CrossSection[] = [];
    if (o.freeLeft) cutters.push(place(1, 1, 0, 0), place(1, -1, 0, D));
    if (o.freeRight) cutters.push(place(-1, 1, L, 0), place(-1, -1, L, D));
    for (const c of cutters) outline = scope.track(outline.subtract(c));
  }
  return scope.track(kernel.Manifold.extrude(outline, t));
}

/**
 * 45 degree chamfers on the plate's bottom perimeter (elephant-foot relief). Returned as cutters;
 * the X-end chamfers are only produced at free ends because joined ends must stay flush.
 */
export function chamferCutters(
  kernel: Kernel,
  scope: Scope,
  lengthMm: number,
  depthMm: number,
  chamferMm: number,
  freeLeft: boolean,
  freeRight: boolean,
): Manifold[] {
  const c = chamferMm;
  if (c <= 0.05) return [];
  const ov = NUMERICAL.cutterOvershootMm;
  const out: Manifold[] = [];
  // right triangle covering the corner, hypotenuse through (c, 0) and (0, c), extended by ov
  const tri = (): Array<[number, number]> => [
    [-ov, -ov],
    [c + ov, -ov],
    [-ov, c + ov],
  ];
  // along X at y = 0 and y = D (profile in (y, z))
  const yLow = polygon(kernel, scope, tri());
  out.push(extrudeAlongX(kernel, scope, yLow, -ov, lengthMm + ov));
  const yHigh = polygon(
    kernel,
    scope,
    tri().map(([a, b]) => [depthMm - a, b] as [number, number]),
  );
  out.push(extrudeAlongX(kernel, scope, yHigh, -ov, lengthMm + ov));
  // along Y at free x ends (profile in (x, z))
  if (freeLeft)
    out.push(extrudeAlongY(kernel, scope, polygon(kernel, scope, tri()), -ov, depthMm + ov));
  if (freeRight) {
    const p = polygon(
      kernel,
      scope,
      tri().map(([a, b]) => [lengthMm - a, b] as [number, number]),
    );
    out.push(extrudeAlongY(kernel, scope, p, -ov, depthMm + ov));
  }
  return out;
}
