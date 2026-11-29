import type { GeneratorConfig } from '../config/types';
import { moduleDepthMm } from './derived';

/**
 * Two-stage magnet pocket (side-facing).
 *
 * Stack, from the radiator wall inward:
 *   radiator metal -> [gap] -> cover disc -> magnet -> structural backing
 *
 *   recess (diameter recessDiameterMm, depth coverThicknessMm)   holds the cover disc, flush
 *   pocket (diameter pocketDiameterMm, depth pocketDepthMm)      holds the magnet
 *   ledge  (radial width (recess - pocket)/2)                    gluing surface, plastic to plastic
 *   backing (minBackingThicknessMm)                              solid plastic behind the magnet
 *
 * Tolerances (each applied exactly once):
 *   pocket diameter = magnet diameter + magnetPocketDiametralClearanceMm
 *   pocket depth    = magnet thickness + magnetPocketAxialClearanceMm
 *   cover diameter  = pocket diameter + 2 * bondingSurfaceWidthMm
 *   recess diameter = cover diameter + coverDiametralClearanceMm
 */
export interface MagnetPocketDims {
  magnetDiameterMm: number;
  magnetThicknessMm: number;
  pocketDiameterMm: number;
  pocketDepthMm: number;
  coverDiameterMm: number;
  coverThicknessMm: number;
  recessDiameterMm: number;
  recessDepthMm: number;
  /** Radial ledge width available for gluing = (recess - pocket) / 2. */
  ledgeWidthMm: number;
  /** Overlap of the cover disc over the magnet cavity = (cover - pocket) / 2. */
  coverOverlapMm: number;
  backingMm: number;
  /** Total depth of the boss along the pocket axis (recess + pocket + backing). */
  bossDepthMm: number;
  /** Boss extent along X (recess diameter plus a wall on both sides). */
  bossWidthMm: number;
  /** Boss extent along Z in the module frame (from plate underside), including teardrop roof. */
  bossHeightMm: number;
  /** Z of the pocket axis in the module frame. */
  axisZMm: number;
}

/** Roof apex above the axis, as a multiple of the radius (sqrt(2) for a 45 degree teardrop). */
export function roofFactor(teardrop: boolean): number {
  return teardrop ? Math.SQRT2 : 1;
}

export function computeMagnetPocket(config: GeneratorConfig): MagnetPocketDims {
  const d = config.design;
  const m = config.attachment;
  const pocketDiameterMm = m.magnetDiameterMm + d.magnetPocketDiametralClearanceMm;
  const pocketDepthMm = m.magnetThicknessMm + d.magnetPocketAxialClearanceMm;
  const coverDiameterMm = pocketDiameterMm + 2 * d.bondingSurfaceWidthMm;
  const recessDiameterMm = coverDiameterMm + d.coverDiametralClearanceMm;
  const recessRadius = recessDiameterMm / 2;
  const axisZMm = d.wallThicknessMm + recessRadius;
  const bossHeightMm = axisZMm + recessRadius * roofFactor(d.teardropPockets) + d.wallThicknessMm;
  return {
    magnetDiameterMm: m.magnetDiameterMm,
    magnetThicknessMm: m.magnetThicknessMm,
    pocketDiameterMm,
    pocketDepthMm,
    coverDiameterMm,
    coverThicknessMm: d.coverThicknessMm,
    recessDiameterMm,
    recessDepthMm: d.coverThicknessMm,
    ledgeWidthMm: (recessDiameterMm - pocketDiameterMm) / 2,
    coverOverlapMm: (coverDiameterMm - pocketDiameterMm) / 2,
    backingMm: d.minBackingThicknessMm,
    bossDepthMm: d.coverThicknessMm + pocketDepthMm + d.minBackingThicknessMm,
    bossWidthMm: recessDiameterMm + 2 * d.wallThicknessMm,
    bossHeightMm,
    axisZMm,
  };
}

export type MagnetLimitFactor = 'height' | 'zoneWidth' | 'moduleDepth' | 'none';

export interface MagnetLimits {
  /** Largest magnet diameter allowed by each constraint (Infinity if unconstrained). */
  maxDiameterByHeightMm: number;
  maxDiameterByZoneMm: number;
  maxDiameterMm: number;
  /** Largest magnet thickness allowed by the module depth. */
  maxThicknessMm: number;
  limitingDiameterFactor: MagnetLimitFactor;
}

/**
 * Dynamic magnet limits. They depend on each other through the shared
 * configuration, so they are always computed from the current config instead of
 * being stored.
 *
 * @param maxBossTopZMm  tallest allowed boss, in the module frame (plate underside = 0)
 * @param zoneWidthMm    full spacer-zone width the layout provides (a boss must fit in half of it,
 *                       because modules are joined at zone centres); Infinity if not yet known.
 */
export function computeMagnetLimits(
  config: GeneratorConfig,
  maxBossTopZMm: number,
  zoneWidthMm: number,
): MagnetLimits {
  const d = config.design;
  // diameter overhead: recess diameter = magnet diameter + overhead
  const overhead =
    d.magnetPocketDiametralClearanceMm + 2 * d.bondingSurfaceWidthMm + d.coverDiametralClearanceMm;
  const k = roofFactor(d.teardropPockets);
  // bossHeight = 2*wall + R*(1 + k), R = recess radius
  const maxRecessRadiusByHeight = (maxBossTopZMm - 2 * d.wallThicknessMm) / (1 + k);
  const byHeight = 2 * maxRecessRadiusByHeight - overhead;
  // bossWidth = recess diameter + 2*wall must fit into half a zone
  const byZone = zoneWidthMm / 2 - 2 * d.wallThicknessMm - overhead;
  const maxDiameterMm = Math.max(0, Math.min(byHeight, byZone));
  const limiting: MagnetLimitFactor =
    maxDiameterMm === byHeight && byHeight <= byZone ? 'height' : 'zoneWidth';

  const depthBudget = moduleDepthMm(config) / 2; // two opposite bosses must not overlap
  const maxThicknessMm = Math.max(
    0,
    depthBudget - d.coverThicknessMm - d.magnetPocketAxialClearanceMm - d.minBackingThicknessMm,
  );
  return {
    maxDiameterByHeightMm: byHeight,
    maxDiameterByZoneMm: byZone,
    maxDiameterMm,
    maxThicknessMm,
    limitingDiameterFactor: Number.isFinite(maxDiameterMm) ? limiting : 'none',
  };
}
