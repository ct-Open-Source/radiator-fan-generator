import { DEFAULT_FAN_THICKNESS_MM } from '../domain/fans';
import { SCHEMA_VERSION, type GeneratorConfig } from './types';

/**
 * Default configuration.
 *
 * Provisional design values (plate/wall thickness, clearances, pocket, cover, spring and clip
 * dimensions) are initial assumptions. They are NOT experimentally validated; see
 * docs/VALIDATION.md. The radiator example values are only a starting point for the form.
 */
export function createDefaultConfig(): GeneratorConfig {
  return {
    schemaVersion: SCHEMA_VERSION,
    radiator: {
      openingDepthMm: 90,
      coverageWidthMm: 600,
      availableHeightMm: null,
      installClearancePerSideMm: 0.5,
      heightClearanceMm: 0.5,
      obstructions: [],
    },
    fans: {
      sizeMm: 80,
      thicknessMm: DEFAULT_FAN_THICKNESS_MM,
      populationMode: 'max',
      count: 2,
      spacingMm: 40,
      placement: 'under-plate',
      emptySlots: 'none',
      custom: {
        enabled: false,
        sizeMm: 80,
        mountingHoleSpacingMm: 71.5,
        mountingHoleDiameterMm: 4.3,
        airflowOpeningDiameterMm: 74,
      },
    },
    attachment: {
      method: 'magnet-side',
      magnetDiameterMm: 10,
      magnetThicknessMm: 3,
      magnetSitesPerModuleOverride: null,
    },
    compliant: {
      preloadMm: 0.75,
      travelMm: 2,
      thicknessMm: 1.6,
      armLengthMm: 24,
      heightMm: 12,
      padLengthMm: 8,
      padRecess: false,
      padRecessDepthMm: 1,
    },
    fanMounting: {
      method: 'screws',
      rubberHoleDiameterMm: 5,
      rubberNeckLengthMm: 2,
      clipArmThicknessMm: 1.6,
      clipArmLengthMm: 18,
      clipLipDepthMm: 1,
      clipTravelMm: 1.5,
    },
    connectors: {
      enabled: false,
      clearancePerSideMm: 0.2,
      thermalGapMm: 0.6,
      tabLengthMm: 6,
      tabRootWidthMm: 8,
      tabTipWidthMm: 12,
    },
    cable: { mode: 'none', side: 'plusY', cableWidthMm: 4, guideHeightMm: 5 },
    accessories: { sensorHolder: false, sensorDiameterMm: 6 },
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
      screwHeadDiameterMm: 5,
      screwShankDiameterMm: 3,
      screwLengthMm: 8,
      screwHoleClearanceMm: 0.4,
      cornerRadiusMm: 2,
      edgeChamferMm: 0.8,
      teardropPockets: true,
    },
  };
}
