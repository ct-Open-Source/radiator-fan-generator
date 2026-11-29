/**
 * The canonical, typed configuration. Everything the user can set lives here,
 * and nothing else. Derived values (layout, magnet limits, ...) are computed by
 * pure functions in src/solver and are never stored in the config.
 *
 * Tolerance semantics are spelled out in each property name/doc:
 *  - "PerSide"   : applied once on each of the two opposite sides,
 *  - "Diametral" : added to a nominal diameter (total, not per side),
 *  - "Axial"     : added once along the axis of a cylinder.
 * See docs/GEOMETRY.md and docs/PARAMETERS.md.
 */

export const SCHEMA_VERSION = 1;

/** Methods that are actually implemented. New methods are added here together with geometry. */
export type RadiatorAttachmentMethod = 'magnet-side';
export type FanMountingMethod = 'screws';
export type PopulationMode = 'max' | 'count';

export interface RadiatorConfig {
  /** Clear usable distance between the radiator walls (Y), at the narrowest relevant point. */
  openingDepthMm: number;
  /** Longitudinal section of the radiator to be covered (X). */
  coverageWidthMm: number;
  /** Vertical space available inside the radiator (Z), from the lowest to the highest usable plane. */
  availableHeightMm: number;
  /** Gap kept between each module side face and the radiator wall (per side, along Y). */
  installClearancePerSideMm: number;
  /** Total vertical reserve (axial, once) kept free of the available height for insertion. */
  heightClearanceMm: number;
}

export interface FansConfig {
  /** Nominal fan frame size; must exist in the fan catalog. */
  sizeMm: number;
  /** Fan frame thickness along the airflow axis (Z). */
  thicknessMm: number;
  populationMode: PopulationMode;
  /** Used when populationMode is 'count'. */
  count: number;
}

export interface AttachmentConfig {
  method: RadiatorAttachmentMethod;
  /** Nominal magnet diameter (disc magnet). */
  magnetDiameterMm: number;
  /** Nominal magnet thickness (disc magnet). */
  magnetThicknessMm: number;
}

export interface FanMountingConfig {
  method: FanMountingMethod;
}

export interface PrinterConfig {
  buildPlateXMm: number;
  buildPlateYMm: number;
  maxPrintHeightZMm: number;
  /** Unusable margin kept free around the build plate, per side. */
  marginPerSideMm: number;
  nozzleDiameterMm: number;
}

/** Advanced design parameters. All values are provisional, NOT experimentally validated. */
export interface DesignConfig {
  plateThicknessMm: number;
  wallThicknessMm: number;
  /** Gap between a fan frame edge and the module's side face, per side (Y). */
  fanClearancePerSideMm: number;
  magnetPocketDiametralClearanceMm: number;
  magnetPocketAxialClearanceMm: number;
  coverThicknessMm: number;
  coverDiametralClearanceMm: number;
  /** Radial width of the ledge (printed-plastic to printed-plastic) the cover disc is glued to. */
  bondingSurfaceWidthMm: number;
  minBackingThicknessMm: number;
  /** Pilot hole diameter for self-tapping fan screws in the plate. */
  screwPilotDiameterMm: number;
  /** Height of the local screw bosses above the plate top face. */
  screwPadHeightMm: number;
  /** Closed skin left above the blind pilot hole. */
  screwTopSkinMm: number;
  /** Teardrop (45 degree) roofs on horizontal pockets so they print without supports. */
  teardropPockets: boolean;
}

export interface GeneratorConfig {
  schemaVersion: typeof SCHEMA_VERSION;
  radiator: RadiatorConfig;
  fans: FansConfig;
  attachment: AttachmentConfig;
  fanMounting: FanMountingConfig;
  printer: PrinterConfig;
  design: DesignConfig;
}
