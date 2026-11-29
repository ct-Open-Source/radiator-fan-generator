import type { CrossSection, Manifold } from 'manifold-3d';
import { circularSegmentsForRadius } from '../../domain/constants';
import type { Kernel, Scope } from '../kernel';

/** Small construction helpers. Everything is registered in the caller's Scope. */

/**
 * Every coordinate that enters the kernel is snapped to a 0.1 micrometre grid. Logically equal
 * values (17.1 and 13.9 + 3.2 = 17.099999999999998) then become bit-identical, so faces that are
 * meant to be coplanar really are, instead of differing by 1e-15 and leaving sliver triangles.
 */
export const KERNEL_GRID_MM = 1e-4;
export const q = (v: number): number => Math.round(v / KERNEL_GRID_MM) * KERNEL_GRID_MM;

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
  const cube = scope.track(kernel.Manifold.cube([q(x1) - q(x0), q(y1) - q(y0), q(z1) - q(z0)]));
  return scope.track(cube.translate([q(x0), q(y0), q(z0)]));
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
  const solid = scope.track(kernel.Manifold.extrude(profile, q(u1) - q(u0)));
  const mapped = scope.track(solid.transform([0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1]));
  return scope.track(mapped.translate([q(u0), 0, 0]));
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
  const solid = scope.track(kernel.Manifold.extrude(profile, q(y1) - q(y0)));
  const rotated = scope.track(solid.rotate([90, 0, 0]));
  return scope.track(rotated.translate([0, q(y1), 0]));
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
  const snapped = points.map(([x, y]) => [q(x), q(y)] as [number, number]);
  const ccw = area >= 0 ? snapped : [...snapped].reverse();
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
  const solid = scope.track(kernel.Manifold.extrude(polygon(kernel, scope, points), q(z1) - q(z0)));
  return scope.track(solid.translate([0, 0, q(z0)]));
}

/** Number of chords that approximate the quarter-round root fillet. */
const FILLET_CHORDS = 4;

/**
 * Root fillet material with its corner at the origin, bounded by the two faces (u = 0 and v = 0) and
 * a quarter-circle approximated by FILLET_CHORDS chords. A true arc would be exactly TANGENT to
 * both faces where it ends; a tangential contact is a pinch that a welded STL cannot represent.
 * The chord approximation meets each face at 90 / (2 * chords) degrees (11.25 degrees) instead,
 * which is still a rounded, stress-spreading transition.
 */
export function filletCorner(kernel: Kernel, scope: Scope, r: number): CrossSection {
  const points: Array<[number, number]> = [[0, 0]];
  for (let k = 0; k <= FILLET_CHORDS; k++) {
    const phi = ((Math.PI / 2) * k) / FILLET_CHORDS;
    points.push([r - r * Math.sin(phi), r - r * Math.cos(phi)]);
  }
  return polygon(kernel, scope, points);
}
