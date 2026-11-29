import { DEFAULT_FAN_THICKNESS_MM } from '../domain/fans';
import { SCHEMA_VERSION, type GeneratorConfig } from './types';

/**
 * Default configuration.
 *
 * Provisional design values (plate/wall thickness, clearances, pocket and cover
 * dimensions) are the initial assumptions from the project specification. They are
 * NOT experimentally validated; see docs/VALIDATION.md.
 *
 * The radiator example values describe a hypothetical opening (depth 90 mm) and are
 * only a starting point for the form. Users must enter their own measurements.
 */
export function createDefaultConfig(): GeneratorConfig {
  return {
    schemaVersion: SCHEMA_VERSION,
    radiator: {
      openingDepthMm: 90,
      coverageWidthMm: 600,
      availableHeightMm: 60,
      installClearancePerSideMm: 0.5,
      heightClearanceMm: 0.5,
    },
    fans: {
      sizeMm: 80,
      thicknessMm: DEFAULT_FAN_THICKNESS_MM,
      populationMode: 'max',
      count: 2,
    },
    attachment: {
      method: 'magnet-side',
      magnetDiameterMm: 10,
      magnetThicknessMm: 3,
    },
    fanMounting: { method: 'screws' },
    printer: {
      buildPlateXMm: 220,
      buildPlateYMm: 220,
      maxPrintHeightZMm: 220,
      marginPerSideMm: 5,
      nozzleDiameterMm: 0.4,
    },
    design: {
      plateThicknessMm: 2.4,
      wallThicknessMm: 2.4,
      fanClearancePerSideMm: 0.3,
      magnetPocketDiametralClearanceMm: 0.5,
      magnetPocketAxialClearanceMm: 0.2,
      coverThicknessMm: 0.6,
      coverDiametralClearanceMm: 0.2,
      bondingSurfaceWidthMm: 1.5,
      minBackingThicknessMm: 2.0,
      screwPilotDiameterMm: 3.4,
      screwPadHeightMm: 4.0,
      screwTopSkinMm: 1.2,
      teardropPockets: true,
    },
  };
}
