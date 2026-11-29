import type { Manifold } from 'manifold-3d';
import { NUMERICAL } from '../../domain/constants';
import type { Kernel, Scope } from '../kernel';
import { box, extrudeAlongX, filletCorner, polygon, prism, q } from './primitives';

/**
 * Compliant arm in a canonical frame (u along the beam, v across it, z up from the print bed):
 *
 *   v = -protrusion .. 0   contact pad / lip (towards the radiator wall or the fan)
 *   v = travel .. travel+t the beam (thin vertical wall; bends in the XY plane, along the layers)
 *   v = travel+t .. 2*travel+t  window: empty space that allows the deflection
 *   u = 0 .. postWidth     rigid root post, fused with the plate
 *
 * The beam is cut free of the plate by `window` (a cutter you subtract from the plate) and is
 * added back afterwards as `arm`, so it touches the plate only through the post. Concave root
 * corners carry a quarter-round fillet to spread stress.
 */
export interface ArmSpec {
  lengthMm: number;
  thicknessMm: number;
  travelMm: number;
  /** Beam top (z). The beam starts on the bed at z = 0. */
  heightMm: number;
  postWidthMm: number;
  rootFilletMm: number;
  plateThicknessMm: number;
  /** Full-height contact pad at the tip. */
  pad?: { lengthMm: number; protrusionMm: number; recessDepthMm: number | null };
  /** Hook lip at the tip: a wedge with a flat underside (retaining) and a 45 degree top (lead-in). */
  lip?: { lengthMm: number; depthMm: number; z0: number; z1: number };
  /** Window outer limit (v). Default: well outside the module edge. */
  windowVMinMm?: number;
  /** Where the root post starts on the contact side (v). Default 0. Clips use the beam face. */
  postVMinMm?: number;
  /** Fillet on the contact-side root corner. Off for clips (it would reach into the fan). */
  outerFillet?: boolean;
}

/** Slit between the beam's free end and the plate. */
const END_SLIT_MM = 0.8;
/** The plate window begins this far beyond the post face (the beam overlaps it, so it stays attached). */
const WINDOW_START_OFFSET_MM = 0.4;

export interface ArmSolids {
  /** Material to ADD after all plate cuts are done. */
  arm: Manifold;
  /** Cutter to subtract from the plate. */
  window: Manifold;
  /** Optional rubber-pad recess to subtract from `arm` (already applied inside `arm`). */
  totalLengthMm: number;
}

export function buildArm(kernel: Kernel, scope: Scope, s: ArmSpec): ArmSolids {
  const { Manifold } = kernel;
  const ov = NUMERICAL.unionOverlapMm;
  const cut = NUMERICAL.cutterOvershootMm;
  const pw = s.postWidthMm;
  const L = s.lengthMm;
  const tr = s.travelMm;
  const t = s.thicknessMm;
  const windowDepth = 2 * tr + t;

  const parts: Manifold[] = [];
  // rigid post: from the contact side edge to the inner window edge, rising above the plate
  parts.push(
    box(kernel, scope, 0, pw, s.postVMinMm ?? 0, windowDepth, s.plateThicknessMm / 2, s.heightMm),
  );
  // beam, starting on the bed; overlaps the post so the union shares volume
  parts.push(box(kernel, scope, pw - ov, pw + L, tr, tr + t, 0, s.heightMm));

  // root fillets (concave corners between the post face and the beam faces)
  const rf = s.rootFilletMm;
  if (rf > 0.2) {
    const f = filletCorner(kernel, scope, rf);
    // inner side: corner at (u = pw, v = tr + t), material towards +u, +v
    const inner = scope.track(Manifold.extrude(f, q(s.heightMm)));
    parts.push(scope.track(inner.translate([q(pw), q(tr + t), 0])));
    // outer side: corner at (u = pw, v = tr), material towards +u, -v
    if (s.outerFillet !== false) {
      const fo = scope.track(f.scale([1, -1]));
      const outer = scope.track(Manifold.extrude(fo, q(s.heightMm)));
      parts.push(scope.track(outer.translate([q(pw), q(tr), 0])));
    }
  }

  if (s.pad) {
    const { lengthMm: pl, protrusionMm: pp } = s.pad;
    let pad = box(kernel, scope, pw + L - pl, pw + L, -pp, tr + t, 0, s.heightMm);
    if (s.pad.recessDepthMm !== null && pp > 0.5) {
      // shallow rectangular recess in the contact face for a rubber / silicone pad
      const d = s.pad.recessDepthMm;
      const rec = box(
        kernel,
        scope,
        pw + L - pl + 1.5,
        pw + L - 1.5,
        -pp - cut,
        -pp + d,
        2,
        s.heightMm - 2,
      );
      pad = scope.track(pad.subtract(rec));
    }
    parts.push(pad);
  }
  if (s.lip) {
    const { lengthMm: ll, depthMm: dd, z0, z1 } = s.lip;
    // profile in (v, z): beam face at v = tr, lip reaches to v = tr - dd; flat underside, 45 deg top
    const lipProfile = polygon(kernel, scope, [
      [tr + ov, z0],
      [tr - dd, z0],
      [tr - dd, z1 - dd],
      [tr, z1],
      [tr + ov, z1],
    ]);
    parts.push(extrudeAlongX(kernel, scope, lipProfile, pw + L - ll, pw + L));
  }

  const arm = scope.track(Manifold.union(parts));
  const vMin = s.windowVMinMm ?? -(s.pad?.protrusionMm ?? 0) - 2;
  const window = box(
    kernel,
    scope,
    pw,
    pw + L + END_SLIT_MM,
    vMin,
    windowDepth,
    -cut,
    s.plateThicknessMm + cut,
  );
  return { arm, window, totalLengthMm: pw + L };
}

/**
 * Place a canonical solid: world = origin + u * U + v * V, z unchanged. (U, V) must be orthonormal;
 * a mirrored basis (determinant -1) is allowed, the kernel flips the triangles accordingly.
 */
export function placeCanonical(
  kernel: Kernel,
  scope: Scope,
  solid: Manifold,
  origin: [number, number],
  U: [number, number],
  V: [number, number],
): Manifold {
  void kernel;
  // Column-major 4x4: columns are the images of e_u, e_v, e_z and the translation.
  const m = [
    U[0],
    U[1],
    0,
    0,
    V[0],
    V[1],
    0,
    0,
    0,
    0,
    1,
    0,
    origin[0],
    origin[1],
    0,
    1,
  ] as Parameters<Manifold['transform']>[0];
  return scope.track(solid.transform(m));
}

// `prism` is re-exported for features that need simple extruded polygons next to arms.
export { prism };
