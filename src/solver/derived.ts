import type { GeneratorConfig } from '../config/types';
import type { FanDefinition } from '../domain/fans';

/**
 * Dimensions derived from the configuration. Pure functions only.
 *
 * Module-local frame (also the PRINT frame; see docs/GEOMETRY.md):
 *   x: along the radiator, 0 at the module's left end
 *   y: across the radiator, 0 at the module's -Y side face
 *   z: 0 at the plate UNDERSIDE (printed on the bed), +z toward the radiator ceiling
 * In the assembly the fan sits below the plate (z < 0 in module frame).
 */

/** Y extent of a module: opening depth minus the clearance kept on both sides. */
export function moduleDepthMm(config: GeneratorConfig): number {
  return config.radiator.openingDepthMm - 2 * config.radiator.installClearancePerSideMm;
}

/** Maximum total height of fan + module (Z), after the insertion reserve. */
export function maxAssemblyHeightMm(config: GeneratorConfig): number {
  return config.radiator.availableHeightMm - config.radiator.heightClearanceMm;
}

/** Screw boss radius around a fan mounting pilot hole. */
export function screwPadRadiusMm(config: GeneratorConfig): number {
  return config.design.screwPilotDiameterMm / 2 + config.design.wallThicknessMm;
}

/** Height above the plate underside that the screw bosses need (module frame). */
export function screwPadTopZMm(config: GeneratorConfig): number {
  return config.design.plateThicknessMm + config.design.screwPadHeightMm;
}

/** Depth of the blind pilot hole measured from the plate underside. */
export function screwPilotDepthMm(config: GeneratorConfig): number {
  return screwPadTopZMm(config) - config.design.screwTopSkinMm;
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
