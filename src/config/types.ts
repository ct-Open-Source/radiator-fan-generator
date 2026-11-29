/**
 * The canonical, typed configuration (schema v2). Everything the user can set lives here,
 * and nothing else. Derived values (layout, magnet limits, ...) are computed by pure
 * functions in src/solver and are never stored in the config.
 *
 * Tolerance semantics are spelled out in each property name/doc:
 *  - "PerSide"   : applied once on each of the two opposite sides,
 *  - "Diametral" : added to a nominal diameter (total, not per side),
 *  - "Axial"     : added once along the axis of a cylinder.
 * See docs/GEOMETRY.md and docs/PARAMETERS.md.
 */

export const SCHEMA_VERSION = 2;

export type RadiatorAttachmentMethod =
  'magnet-side' | 'magnet-up' | 'magnet-side-up' | 'press-fit' | 'magnet-side-press-fit';
export type FanMountingMethod = 'screws' | 'rubber' | 'clips';
export type PopulationMode = 'max' | 'count' | 'spacing' | 'material-saving';
/** Where the fan sits relative to the mounting plate (module frame, z up). */
export type FanPlacement = 'under-plate' | 'inline';
/** What happens with fan positions that stay empty when `populationMode` is `count`. */
export type EmptySlots = 'none' | 'closed' | 'open' | 'future';
export type CableMode = 'none' | 'tie-points' | 'guide';
export type CableSide = 'plusY' | 'minusY';

/** Box in the ASSEMBLY frame (x along radiator, y from the first wall, z from the fan bottom). */
export interface Obstruction {
  xStartMm: number;
  widthMm: number;
  yStartMm: number;
  depthMm: number;
  zStartMm: number;
  heightMm: number;
}

export interface RadiatorConfig {
  /** Clear usable distance between the radiator walls (Y), at the narrowest relevant point. */
  openingDepthMm: number;
  /** Longitudinal section of the radiator to be covered (X). */
  coverageWidthMm: number;
  /**
   * Vertical space available inside the radiator (Z), or null if unknown. This is only a HINT:
   * it never blocks a configuration. If the assembly is taller, the app warns that it will
   * stick out above or below the radiator. Upward-facing magnets need it (ceiling contact).
   */
  availableHeightMm: number | null;
  /** Gap kept between each module side face and the radiator wall (per side, along Y). */
  installClearancePerSideMm: number;
  /** Total vertical reserve (axial, once) kept free of the available height for insertion. */
  heightClearanceMm: number;
  /** Exclusion volumes (pipes, brackets, folded edges, fins). */
  obstructions: Obstruction[];
}

export interface CustomFanConfig {
  enabled: boolean;
  sizeMm: number;
  /** Centre-to-centre distance of the (square) mounting hole pattern. */
  mountingHoleSpacingMm: number;
  /** Diameter of the holes in the fan frame (informational; used for warnings and the BOM). */
  mountingHoleDiameterMm: number;
  airflowOpeningDiameterMm: number;
}

export interface FansConfig {
  /** Nominal fan frame size; must exist in the fan catalog unless `custom.enabled`. */
  sizeMm: number;
  /** Fan frame thickness along the airflow axis (Z). */
  thicknessMm: number;
  populationMode: PopulationMode;
  /** Used by `count`, `spacing` and `material-saving`. */
  count: number;
  /** Edge-to-edge gap between neighbouring fans for `populationMode = spacing`. */
  spacingMm: number;
  placement: FanPlacement;
  emptySlots: EmptySlots;
  custom: CustomFanConfig;
}

export interface AttachmentConfig {
  method: RadiatorAttachmentMethod;
  /** Nominal magnet diameter (disc magnet). */
  magnetDiameterMm: number;
  /** Nominal magnet thickness (disc magnet). */
  magnetThicknessMm: number;
  /** Magnet sites per module (each site carries two magnets); null = automatic. */
  magnetSitesPerModuleOverride: number | null;
}

/** Compliant (press-fit) spring arms. All values provisional; see docs/RESEARCH.md R-SNAP-001. */
export interface CompliantConfig {
  /** Interference: the contact pad protrudes this far past the radiator wall plane, per side. */
  preloadMm: number;
  /** Maximum elastic deflection space behind each arm. Must be >= preloadMm. */
  travelMm: number;
  /** Arm thickness in the bending direction. */
  thicknessMm: number;
  /** Free arm length along X. */
  armLengthMm: number;
  /** Arm height (Z). Stiffness grows linearly with it. */
  heightMm: number;
  /** Length of the contact pad at the arm tip. */
  padLengthMm: number;
  /** Cut a shallow recess in the pad for a rubber / silicone contact pad. */
  padRecess: boolean;
  padRecessDepthMm: number;
}

export interface FanMountingConfig {
  method: FanMountingMethod;
  /** Plate hole for a rubber mounting pin (diameter of the neck seat). */
  rubberHoleDiameterMm: number;
  /** Axial length of the neck seat; the plate is counterbored to this thickness. */
  rubberNeckLengthMm: number;
  clipArmThicknessMm: number;
  clipArmLengthMm: number;
  clipLipDepthMm: number;
  clipTravelMm: number;
}

export interface ConnectorConfig {
  /** Dovetail tab and socket between neighbouring modules. */
  enabled: boolean;
  /** Clearance of the tab in the socket, per side. */
  clearancePerSideMm: number;
  /** Extra socket depth along X that leaves room for thermal expansion and tolerances. */
  thermalGapMm: number;
  tabLengthMm: number;
  tabRootWidthMm: number;
  tabTipWidthMm: number;
}

export interface CableConfig {
  mode: CableMode;
  side: CableSide;
  /** Space between the guide rails (cable width). */
  cableWidthMm: number;
  guideHeightMm: number;
}

export interface AccessoriesConfig {
  /** Printable holder for a temperature probe (e.g. DS18B20). */
  sensorHolder: boolean;
  sensorDiameterMm: number;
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
  /** Countersunk fan screw: head diameter (nominal). */
  screwHeadDiameterMm: number;
  /** Countersunk fan screw: thread (shank) diameter. */
  screwShankDiameterMm: number;
  /** Countersunk fan screw: overall length INCLUDING the head. */
  screwLengthMm: number;
  /** Diametral clearance of the screw hole and its countersink. */
  screwHoleClearanceMm: number;
  /** Outer plate corner radius at free module ends (XY). 0 = sharp. */
  cornerRadiusMm: number;
  /** 45 degree chamfer on the plate's bottom perimeter (elephant-foot relief). 0 = none. */
  edgeChamferMm: number;
  /** Teardrop (45 degree) roofs on horizontal pockets so they print without supports. */
  teardropPockets: boolean;
}

export interface GeneratorConfig {
  schemaVersion: typeof SCHEMA_VERSION;
  radiator: RadiatorConfig;
  fans: FansConfig;
  attachment: AttachmentConfig;
  compliant: CompliantConfig;
  fanMounting: FanMountingConfig;
  connectors: ConnectorConfig;
  cable: CableConfig;
  accessories: AccessoriesConfig;
  printer: PrinterConfig;
  design: DesignConfig;
}
