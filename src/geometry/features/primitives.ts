import type { CrossSection, Manifold } from 'manifold-3d';
import { circularSegmentsForRadius } from '../../domain/constants';
import type { Kernel, Scope } from '../kernel';

/** Small construction helpers. Everything is registered in the caller's Scope. */

export function box(
  kernel: Kernel,
  scope: Scope,
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  z0: number,
  z1: number,
): Manifold {
  const cube = scope.track(kernel.Manifold.cube([x1 - x0, y1 - y0, z1 - z0]));
  return scope.track(cube.translate([x0, y0, z0]));
}

/** Vertical cylinder from z0 to z1 centred at (x, y). */
export function vcyl(
  kernel: Kernel,
  scope: Scope,
  radius: number,
  x: number,
  y: number,
  z0: number,
  z1: number,
): Manifold {
  const c = scope.track(
    kernel.Manifold.cylinder(z1 - z0, radius, radius, circularSegmentsForRadius(radius)),
  );
  return scope.track(c.translate([x, y, z0]));
}

/**
 * Extrude a 2-D profile given in (v, z) coordinates along +X from u0 to u1.
 * Map (px, py, pz) -> (pz, px, py): a cyclic permutation, determinant +1 (no mirroring).
 */
export function extrudeAlongX(
  kernel: Kernel,
  scope: Scope,
  profile: CrossSection,
  u0: number,
  u1: number,
): Manifold {
  const solid = scope.track(kernel.Manifold.extrude(profile, u1 - u0));
  const mapped = scope.track(solid.transform([0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1]));
  return scope.track(mapped.translate([u0, 0, 0]));
}

/**
 * Extrude a 2-D profile given in (x, z) coordinates along +Y from y0 to y1.
 * rotate([90,0,0]) maps (x, y, z) -> (x, -z, y): profile y -> world Z, extrusion -> -Y.
 */
export function extrudeAlongY(
  kernel: Kernel,
  scope: Scope,
  profile: CrossSection,
  y0: number,
  y1: number,
): Manifold {
  const solid = scope.track(kernel.Manifold.extrude(profile, y1 - y0));
  const rotated = scope.track(solid.rotate([90, 0, 0]));
  return scope.track(rotated.translate([0, y1, 0]));
}

/** Polygon (single contour, any orientation) as a CrossSection. */
export function polygon(
  kernel: Kernel,
  scope: Scope,
  points: Array<[number, number]>,
): CrossSection {
  const area = points.reduce((sum, p, i) => {
    const q = points[(i + 1) % points.length]!;
    return sum + (p[0] * q[1] - q[0] * p[1]);
  }, 0);
  const ccw = area >= 0 ? points : [...points].reverse();
  return scope.track(new kernel.CrossSection([ccw]));
}

/** Extrude an XY polygon from z0 to z1. */
export function prism(
  kernel: Kernel,
  scope: Scope,
  points: Array<[number, number]>,
  z0: number,
  z1: number,
): Manifold {
  const solid = scope.track(kernel.Manifold.extrude(polygon(kernel, scope, points), z1 - z0));
  return scope.track(solid.translate([0, 0, z0]));
}

/** Quarter-round fillet material: square r x r minus a circle, with its corner at the origin. */
export function filletCorner(kernel: Kernel, scope: Scope, r: number): CrossSection {
  const sq = scope.track(kernel.CrossSection.square([r, r]));
  const circle = scope.track(
    kernel.CrossSection.circle(r, circularSegmentsForRadius(r)).translate([r, r]),
  );
  return scope.track(sq.subtract(circle));
}
