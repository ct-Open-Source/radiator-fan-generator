import type { GeneratorConfig } from '../config/types';
import { DESIGN_RULES } from '../domain/constants';
import { moduleDepthMm } from './derived';

/**
 * Two-stage magnet pocket (side-facing OR upward-facing).
 *
 * Stack, from the radiator metal inward:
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
  /** Boss / column extent perpendicular to the axis (recess diameter plus a wall on both sides). */
  bossWidthMm: number;
  /** Side-facing boss extent along Z in the module frame (from plate underside), incl. teardrop roof. */
  bossHeightMm: number;
  /** Z of the side pocket axis in the module frame. */
  axisZMm: number;
  /** Outer radius of an upward column around the pocket. */
  columnRadiusMm: number;
}

/**
 * Z of the lowest point of a side pocket (module frame): at least a wall above the print bed AND at
 * least POCKET_PLATE_MARGIN_MM above the plate top. Without the second rule the recess cylinder
 * would be exactly tangent to the plate's top face whenever wall thickness equals plate thickness
 * (the default), a pinch that a welded STL cannot represent.
 */
export const POCKET_PLATE_MARGIN_MM = 0.4;
export function pocketBottomZMm(config: GeneratorConfig): number {
  return Math.max(
    config.design.wallThicknessMm,
    config.design.plateThicknessMm + POCKET_PLATE_MARGIN_MM,
  );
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
  const axisZMm = pocketBottomZMm(config) + recessRadius;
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
    columnRadiusMm: recessRadius + d.wallThicknessMm,
  };
}

export type MagnetLimitFactor = 'printHeight' | 'zoneWidth' | 'none';

export interface MagnetLimits {
  /** Largest diameter that keeps a side boss inside the printer's maximum print height. */
  maxDiameterByPrintHeightMm: number;
  /** Largest diameter that fits into half a spacer zone. */
  maxDiameterByZoneMm: number;
  maxDiameterMm: number;
  /** Largest magnet thickness allowed by the module depth. */
  maxThicknessMm: number;
  limitingDiameterFactor: MagnetLimitFactor;
}

/**
 * Dynamic magnet limits. They depend on each other through the shared configuration, so they
 * are always computed from the current config instead of being stored. The available radiator
 * height does NOT limit magnets (it is only a hint); the printer's maximum print height does.
 *
 * @param zoneWidthMm full spacer-zone width the layout provides (a boss must fit in half of it,
 *                    because modules are joined at zone centres); Infinity if not yet known.
 * @param cellExtraMm width of other mechanisms sharing the half-zone (e.g. a spring arm).
 */
export function computeMagnetLimits(
  config: GeneratorConfig,
  zoneWidthMm: number,
  cellExtraMm = 0,
): MagnetLimits {
  const d = config.design;
  const overhead =
    d.magnetPocketDiametralClearanceMm + 2 * d.bondingSurfaceWidthMm + d.coverDiametralClearanceMm;
  const k = roofFactor(d.teardropPockets);
  // bossHeight = bottomZ + wall + R*(1 + k), R = recess radius
  const maxR =
    (config.printer.maxPrintHeightZMm - pocketBottomZMm(config) - d.wallThicknessMm) / (1 + k);
  const byPrintHeight = 2 * maxR - overhead;
  const byZone =
    zoneWidthMm / 2 -
    2 * DESIGN_RULES.siteEndMarginMm -
    cellExtraMm -
    2 * d.wallThicknessMm -
    overhead;
  const maxDiameterMm = Math.max(0, Math.min(byPrintHeight, byZone));
  const limiting: MagnetLimitFactor = !Number.isFinite(maxDiameterMm)
    ? 'none'
    : byPrintHeight <= byZone
      ? 'printHeight'
      : 'zoneWidth';

  const depthBudget = moduleDepthMm(config) / 2; // two opposite bosses must not overlap
  const maxThicknessMm = Math.max(
    0,
    depthBudget - d.coverThicknessMm - d.magnetPocketAxialClearanceMm - d.minBackingThicknessMm,
  );
  return {
    maxDiameterByPrintHeightMm: byPrintHeight,
    maxDiameterByZoneMm: byZone,
    maxDiameterMm,
    maxThicknessMm,
    limitingDiameterFactor: limiting,
  };
}
