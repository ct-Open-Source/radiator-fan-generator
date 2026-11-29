import type { GeneratorConfig } from '../config/types';
import type { FanDefinition } from '../domain/fans';
import { getFanDefinition } from '../domain/fans';

/**
 * Dimensions derived from the configuration. Pure functions only.
 *
 * Module-local frame (also the PRINT frame; see docs/GEOMETRY.md):
 *   x: along the radiator, 0 at the module's left end
 *   y: across the radiator, 0 at the module's -Y side face
 *   z: 0 at the plate UNDERSIDE (printed on the bed), +z toward the radiator ceiling
 * Fan placement:
 *   under-plate: the fan hangs below the plate, z in [-T, 0]; screws enter from the plate top.
 *   inline:      the fan stands on the plate between the magnet bosses, z in [t, t + T];
 *                screws enter from the plate underside.
 */

/** The fan definition in use: a validated custom definition or the catalog entry. */
export function resolveFan(config: GeneratorConfig): FanDefinition {
  const c = config.fans.custom;
  if (c.enabled) {
    return {
      sizeMm: c.sizeMm,
      mountingHoleSpacingMm: c.mountingHoleSpacingMm,
      mountingHoleDiameterMm: c.mountingHoleDiameterMm,
      airflowOpeningDiameterMm: c.airflowOpeningDiameterMm,
      typicalThicknessesMm: [config.fans.thicknessMm],
      cornerRadiusMm: 4,
      spacingConfidence: 'assumption',
      holeDiameterConfidence: 'assumption',
      sources: ['user-defined'],
      knownVariations: 'Custom fan definition entered by the user.',
    };
  }
  const fan = getFanDefinition(config.fans.sizeMm);
  if (!fan)
    throw new Error(
      `Fan size ${config.fans.sizeMm} is not in the catalog (config was not validated)`,
    );
  return fan;
}

/** Y extent of a module: opening depth minus the clearance kept on both sides. */
export function moduleDepthMm(config: GeneratorConfig): number {
  return config.radiator.openingDepthMm - 2 * config.radiator.installClearancePerSideMm;
}

/** Maximum total height of the assembly (Z) after the insertion reserve, or null if unknown. */
export function maxAssemblyHeightMm(config: GeneratorConfig): number | null {
  const h = config.radiator.availableHeightMm;
  return h === null ? null : h - config.radiator.heightClearanceMm;
}

export interface ScrewDims {
  /** Through-hole diameter in the plate (shank + clearance). */
  holeDiameterMm: number;
  /** Countersink diameter at the plate surface (head + clearance). */
  countersinkDiameterMm: number;
  /** Depth of the 90 degree countersink. */
  countersinkDepthMm: number;
  lengthMm: number;
  /** How far the screw reaches into the fan: overall length minus plate thickness (head flush). */
  engagementIntoFanMm: number;
}

/**
 * Countersunk fan screw, driven from the mount INTO the fan. The head sits flush in a 90 degree
 * countersink, so the shank beyond the plate is (overall length - plate thickness).
 */
export function screwDims(config: GeneratorConfig): ScrewDims {
  const d = config.design;
  const holeDiameterMm = d.screwShankDiameterMm + d.screwHoleClearanceMm;
  const countersinkDiameterMm = d.screwHeadDiameterMm + d.screwHoleClearanceMm;
  return {
    holeDiameterMm,
    countersinkDiameterMm,
    countersinkDepthMm: Math.max(0, (countersinkDiameterMm - holeDiameterMm) / 2),
    lengthMm: d.screwLengthMm,
    engagementIntoFanMm: d.screwLengthMm - d.plateThicknessMm,
  };
}

/** Z range of the fan in the module frame. */
export function fanZRangeMm(config: GeneratorConfig): [number, number] {
  const t = config.design.plateThicknessMm;
  const T = config.fans.thicknessMm;
  return config.fans.placement === 'under-plate' ? [-T, 0] : [t, t + T];
}

/** Assembly-frame z of the module's z = 0 (the plate underside). Assembly z = 0 is the lowest point. */
export function moduleOffsetZMm(config: GeneratorConfig): number {
  return config.fans.placement === 'under-plate' ? config.fans.thicknessMm : 0;
}

/** Positions of the four fan screw holes relative to the fan centre. */
export function fanHoleOffsetsMm(fan: FanDefinition): ReadonlyArray<readonly [number, number]> {
  const h = fan.mountingHoleSpacingMm / 2;
  return [
    [-h, -h],
    [h, -h],
    [-h, h],
    [h, h],
  ];
}

/** True if the plate face that shows the screw heads is the top (under-plate) or bottom (inline). */
export function screwsEnterFromTop(config: GeneratorConfig): boolean {
  return config.fans.placement === 'under-plate';
}

export function usesSideMagnets(config: GeneratorConfig): boolean {
  const m = config.attachment.method;
  return m === 'magnet-side' || m === 'magnet-side-up' || m === 'magnet-side-press-fit';
}
export function usesUpMagnets(config: GeneratorConfig): boolean {
  const m = config.attachment.method;
  return m === 'magnet-up' || m === 'magnet-side-up';
}
export function usesMagnets(config: GeneratorConfig): boolean {
  return usesSideMagnets(config) || usesUpMagnets(config);
}
export function usesSprings(config: GeneratorConfig): boolean {
  const m = config.attachment.method;
  return m === 'press-fit' || m === 'magnet-side-press-fit';
}

/** Bottom chamfer that always leaves at least 1 mm of vertical plate edge. */
export function effectiveChamferMm(requestedMm: number, plateThicknessMm: number): number {
  return Math.max(0, Math.min(requestedMm, plateThicknessMm - 1));
}
