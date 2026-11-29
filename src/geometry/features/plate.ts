import type { CrossSection, Manifold } from 'manifold-3d';
import { circularSegmentsForRadius } from '../../domain/constants';
import { effectiveChamferMm } from '../../solver/derived';
import { q } from './primitives';
import type { Kernel, Scope } from '../kernel';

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
  /** Corner radius at the free left / right end (0 where the end is joined to a neighbour). */
  cornerRadiusLeftMm: number;
  cornerRadiusRightMm: number;
  /** 45 degree bottom chamfer along the perimeter (elephant-foot relief). 0 = none. */
  chamferMm: number;
  /**
   * Whether the left / right END carries the bevel. Joined ends (dovetail tab or socket) do not:
   * the tab's bottom face would start exactly on the bevel line, and a V-groove would weaken it.
   */
  bevelLeft: boolean;
  bevelRight: boolean;
}

/** Minimum distance kept between a rounded corner and the nearest mounting cell. */
export const CORNER_CELL_CLEARANCE_MM = 0.3;

/**
 * Corner radius for one free end, limited so it never reaches into a mounting cell. A radius that
 * ends exactly at a boss face would create a tangential contact (a pinch) that cannot be
 * represented in a welded STL, so the rule keeps a fixed clearance instead of relying on luck.
 */
export function effectiveCornerRadiusMm(requestedMm: number, freeSpaceToCellMm: number): number {
  return Math.max(0, Math.min(requestedMm, freeSpaceToCellMm - CORNER_CELL_CLEARANCE_MM));
}

/**
 * Plate with rounded free corners and a bottom chamfer, built as ONE convex hull of the inset
 * outline (at the bed) and the full outline (at chamfer height and at the top). A rounded rectangle
 * is convex, so the hull is exact, and no separate chamfer cutters exist that could end exactly on
 * another feature (which produced pinches in welded STL).
 */
export function plateSolid(kernel: Kernel, scope: Scope, o: PlateOptions): Manifold {
  const { lengthMm: L, depthMm: D, thicknessMm: t } = o;
  let outline: CrossSection = scope.track(kernel.CrossSection.square([q(L), q(D)]));
  const round = (r: number, x: number, sx: number): void => {
    if (r <= 0.1) return;
    const cutter = cornerCutter(kernel, scope, r);
    for (const [sy, y] of [
      [1, 0],
      [-1, D],
    ] as const) {
      const placed = scope.track(scope.track(cutter.scale([sx, sy])).translate([q(x), q(y)]));
      outline = scope.track(outline.subtract(placed));
    }
  };
  round(o.cornerRadiusLeftMm, 0, 1);
  round(o.cornerRadiusRightMm, L, -1);

  const c = effectiveChamferMm(o.chamferMm, t);
  if (c <= 0.05) return scope.track(kernel.Manifold.extrude(outline, q(t)));

  let inset = scope.track(outline.offset(-c, 'Miter', 2));
  // Ends without a bevel keep the full outline there: add a band that reaches the end face.
  const band = (x0: number, x1: number): void => {
    const rect = scope.track(
      kernel.CrossSection.square([q(x1) - q(x0), q(D) - 2 * q(c)]).translate([q(x0), q(c)]),
    );
    inset = scope.track(inset.add(rect));
  };
  if (!o.bevelLeft) band(0, c + 0.5);
  if (!o.bevelRight) band(L - c - 0.5, L);
  const points: Array<[number, number, number]> = [];
  for (const contour of inset.toPolygons())
    for (const [x, y] of contour) points.push([q(x), q(y), 0]);
  for (const contour of outline.toPolygons()) {
    for (const [x, y] of contour) {
      points.push([q(x), q(y), q(c)]);
      points.push([q(x), q(y), q(t)]);
    }
  }
  return scope.track(kernel.Manifold.hull(points));
}
