import type { Manifold } from 'manifold-3d';
import type { GeneratorConfig } from '../config/types';
import { circularSegmentsForRadius, NUMERICAL } from '../domain/constants';
import type { FanDefinition } from '../domain/fans';
import { box, extrudeAlongX, polygon, q, vcyl } from './features/primitives';
import type { Kernel, Scope } from './kernel';

/**
 * Small separate printable parts that are not modules: the blanking plug for future fan positions
 * and the temperature-sensor holder. Both print flat on their widest face (z = 0).
 */

/** Diametral clearance of the plug in the airflow opening (assumption; calibrate by test fit). */
export const PLUG_DIAMETRAL_CLEARANCE_MM = 0.4;
const PLUG_FLANGE_OVERHANG_MM = 4;
const PLUG_FLANGE_THICKNESS_MM = 1.2;

/** Plug with a flange; prints flange-down. The plug body is as tall as the plate is thick. */
export function blankingPlug(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  fan: FanDefinition,
): Manifold {
  const R = fan.airflowOpeningDiameterMm / 2;
  const flange = vcyl(
    kernel,
    scope,
    R + PLUG_FLANGE_OVERHANG_MM,
    0,
    0,
    0,
    PLUG_FLANGE_THICKNESS_MM,
  );
  const plug = vcyl(
    kernel,
    scope,
    R - PLUG_DIAMETRAL_CLEARANCE_MM / 2,
    0,
    0,
    PLUG_FLANGE_THICKNESS_MM - NUMERICAL.unionOverlapMm,
    PLUG_FLANGE_THICKNESS_MM + config.design.plateThicknessMm,
  );
  return scope.track(kernel.Manifold.union(flange, plug));
}

export const SENSOR_HOLDER_LENGTH_MM = 14;

/**
 * Holder for a cylindrical temperature probe (e.g. a DS18B20 in a steel sleeve): a C-clip on a
 * base with two cable-tie slots. The probe lies along X; it snaps in from above.
 */
export function sensorHolder(kernel: Kernel, scope: Scope, config: GeneratorConfig): Manifold {
  const d = config.accessories.sensorDiameterMm;
  const wall = config.design.wallThicknessMm;
  const t = config.design.plateThicknessMm;
  const L = SENSOR_HOLDER_LENGTH_MM;
  const outerR = d / 2 + wall;
  const innerR = d / 2 + 0.2;
  const width = 2 * outerR + 14; // room for a tie slot on each side
  const ov = NUMERICAL.cutterOvershootMm;
  const cy = width / 2;
  const axisZ = t + innerR - 0.3; // the probe sits slightly sunk into the base

  const base = box(kernel, scope, 0, L, 0, width, 0, t);
  // ring in (y, z): annulus around the axis, extruded along X
  const seg = circularSegmentsForRadius(outerR);
  const ringOuter = scope.track(
    kernel.CrossSection.circle(q(outerR), seg).translate([q(cy), q(axisZ)]),
  );
  const ringInner = scope.track(
    kernel.CrossSection.circle(q(innerR), circularSegmentsForRadius(innerR)).translate([
      q(cy),
      q(axisZ),
    ]),
  );
  const ring = scope.track(ringOuter.subtract(ringInner));
  const ringSolid = extrudeAlongX(kernel, scope, ring, 0, L);
  // opening on top, narrower than the probe so it snaps in
  const slit = d * 0.78;
  const gap = box(
    kernel,
    scope,
    -ov,
    L + ov,
    cy - slit / 2,
    cy + slit / 2,
    axisZ,
    axisZ + outerR + 1,
  );
  // lower the ring into the base so the union shares volume
  const body = scope.track(kernel.Manifold.union(base, ringSolid));
  const cut = scope.track(body.subtract(gap));
  // tie slots beside the ring
  const slotY = outerR + 4;
  const slots = [-1, 1].map((s) =>
    box(
      kernel,
      scope,
      L / 2 - 2.1,
      L / 2 + 2.1,
      cy + s * slotY - 0.8,
      cy + s * slotY + 0.8,
      -ov,
      t + ov,
    ),
  );
  return scope.track(cut.subtract(scope.track(kernel.Manifold.union(slots))));
}

void polygon;
