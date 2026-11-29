import type { Manifold } from 'manifold-3d';
import type { GeneratorConfig } from '../../config/types';
import { NUMERICAL } from '../../domain/constants';
import {
  GUIDE_RAIL_MM,
  PASSAGE_SLOT_LENGTH_MM,
  TIE_SLOT_GAP_MM,
  TIE_SLOT_X_MM,
  TIE_SLOT_Y_MM,
  cableBandY,
} from '../../solver/plan';
import type { ModulePlan } from '../../solver/layout';
import type { Kernel, Scope } from '../kernel';
import { box, extrudeAlongX, polygon } from './primitives';

/**
 * Filament-efficient cable guide: short, low rail pairs (dashes) along one side. They guide the
 * cable but do not enclose it. One rail of each pair carries a small 45 degree lip that holds the
 * cable down while leaving an opening it can be pressed through.
 */
export function guideRails(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  plan: ModulePlan,
  plateThicknessMm: number,
): Manifold[] {
  const [y0, y1] = cableBandY(config);
  const top = plateThicknessMm + config.cable.guideHeightMm;
  const z0 = plateThicknessMm / 2;
  const lip = Math.min(1.2, config.cable.cableWidthMm / 4);
  // Lip on the rail that is farther from the radiator wall (the module's inner rail).
  const lipOnLow = config.cable.side === 'plusY'; // plusY: inner rail is the low-y one
  const out: Manifold[] = [];
  for (const [a, b] of plan.cableSegmentsX) {
    out.push(box(kernel, scope, a, b, y0, y0 + GUIDE_RAIL_MM, z0, top));
    out.push(box(kernel, scope, a, b, y1 - GUIDE_RAIL_MM, y1, z0, top));
    // lip profile in (y, z): triangle with a 45 degree underside, flat top
    const faceY = lipOnLow ? y0 + GUIDE_RAIL_MM : y1 - GUIDE_RAIL_MM;
    const dir = lipOnLow ? 1 : -1;
    const ov = NUMERICAL.unionOverlapMm;
    const profile = polygon(kernel, scope, [
      [faceY - dir * ov, top - lip],
      [faceY + dir * lip, top],
      [faceY - dir * ov, top],
    ]);
    out.push(extrudeAlongX(kernel, scope, profile, a, b));
  }
  return out;
}

/** Plate slots for cable ties (pairs on both sides of the cable) and for fan cable passages. */
export function cableSlotCutters(
  kernel: Kernel,
  scope: Scope,
  config: GeneratorConfig,
  plan: ModulePlan,
  plateThicknessMm: number,
): Manifold[] {
  const ov = NUMERICAL.cutterOvershootMm;
  const [by0, by1] = cableBandY(config);
  const mid = (by0 + by1) / 2;
  const out: Manifold[] = [];
  const offset = config.cable.cableWidthMm / 2 + TIE_SLOT_GAP_MM + TIE_SLOT_Y_MM / 2;
  for (const x of plan.tieSlotsX) {
    for (const sgn of [-1, 1]) {
      out.push(
        box(
          kernel,
          scope,
          x - TIE_SLOT_X_MM / 2,
          x + TIE_SLOT_X_MM / 2,
          mid + sgn * offset - TIE_SLOT_Y_MM / 2,
          mid + sgn * offset + TIE_SLOT_Y_MM / 2,
          -ov,
          plateThicknessMm + ov,
        ),
      );
    }
  }
  const half = config.cable.cableWidthMm / 2;
  for (const x of plan.passageSlotsX) {
    out.push(
      box(
        kernel,
        scope,
        x - PASSAGE_SLOT_LENGTH_MM / 2,
        x + PASSAGE_SLOT_LENGTH_MM / 2,
        mid - half,
        mid + half,
        -ov,
        plateThicknessMm + ov,
      ),
    );
  }
  return out;
}
