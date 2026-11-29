/**
 * Source-backed catalog of square PC fan formats.
 *
 * Provenance matters: every entry says how trustworthy each number is.
 * Nothing here is a manufacturer-guaranteed value for every fan of that size;
 * see docs/RESEARCH.md (R-FAN-*) for sources, dates and remaining uncertainty.
 * Geometry code must read fan dimensions ONLY from this catalog (or a
 * validated custom definition), never from literals.
 */

export type Confidence = 'documented' | 'assumption';

export interface FanDefinition {
  /** Nominal outer frame edge length (square frame). */
  sizeMm: number;
  /** Centre-to-centre distance of the mounting holes, in X and in Y (square pattern). */
  mountingHoleSpacingMm: number;
  /** Diameter of the clearance holes in the fan frame. */
  mountingHoleDiameterMm: number;
  /** Diameter of the circular airflow opening cut in the mounting plate.
   *  Engineering assumption: smaller than the frame's inner bore so the plate never
   *  intrudes into the blade circle. Must be verified against real fans. */
  airflowOpeningDiameterMm: number;
  /** Commonly sold frame thicknesses (not exhaustive). */
  typicalThicknessesMm: readonly number[];
  /** Typical outer corner radius of the frame (informational, used for the reference model). */
  cornerRadiusMm: number;
  spacingConfidence: Confidence;
  holeDiameterConfidence: Confidence;
  sources: readonly string[];
  /** Known variations between manufacturers. */
  knownVariations: string;
}

const WIKI = 'https://en.wikipedia.org/wiki/Computer_fan (hole spacing table)';
const ARCTIC_92 = 'https://support.arctic.de/products/p9-max/techdocs/ (92 mm drawing: 82.5 mm)';
const ARCTIC_140 =
  'https://support.arctic.de/products/p14-max/techdocs/140mm_fan-Mounting_hole_pattern.pdf (125 mm)';
const NOCTUA_120 = 'https://noctua.at/en/products/fan/nf-a12x25-pwm/specification (105 x 105 mm)';

export const FAN_CATALOG: readonly FanDefinition[] = [
  {
    sizeMm: 40,
    mountingHoleSpacingMm: 32,
    mountingHoleDiameterMm: 3.4,
    airflowOpeningDiameterMm: 32,
    typicalThicknessesMm: [10, 20],
    cornerRadiusMm: 3,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI],
    knownVariations: 'Hole diameter for 40 mm fans is not source-backed; verify with calipers.',
  },
  {
    sizeMm: 50,
    mountingHoleSpacingMm: 40,
    mountingHoleDiameterMm: 3.4,
    airflowOpeningDiameterMm: 40,
    typicalThicknessesMm: [10, 15, 20],
    cornerRadiusMm: 3,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI],
    knownVariations: 'Hole diameter for 50 mm fans is not source-backed; verify with calipers.',
  },
  {
    sizeMm: 60,
    mountingHoleSpacingMm: 50,
    mountingHoleDiameterMm: 4.3,
    airflowOpeningDiameterMm: 54,
    typicalThicknessesMm: [10, 15, 25],
    cornerRadiusMm: 4,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI],
    knownVariations: 'Some 60 mm fans use 4.0 mm holes.',
  },
  {
    sizeMm: 70,
    mountingHoleSpacingMm: 60,
    mountingHoleDiameterMm: 4.3,
    airflowOpeningDiameterMm: 64,
    typicalThicknessesMm: [15, 25],
    cornerRadiusMm: 4,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI],
    knownVariations: 'Rare format; verify spacing on the actual fan.',
  },
  {
    sizeMm: 80,
    mountingHoleSpacingMm: 71.5,
    mountingHoleDiameterMm: 4.3,
    airflowOpeningDiameterMm: 74,
    typicalThicknessesMm: [15, 25],
    cornerRadiusMm: 5,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI],
    knownVariations: 'Spacing is quoted as 71.5 mm or rounded to 72 mm depending on the source.',
  },
  {
    sizeMm: 92,
    mountingHoleSpacingMm: 82.5,
    mountingHoleDiameterMm: 4.3,
    airflowOpeningDiameterMm: 86,
    typicalThicknessesMm: [15, 25],
    cornerRadiusMm: 5,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI, ARCTIC_92],
    knownVariations: 'Spacing is quoted as 82.5 mm or rounded to 83 mm.',
  },
  {
    sizeMm: 120,
    mountingHoleSpacingMm: 105,
    mountingHoleDiameterMm: 4.3,
    airflowOpeningDiameterMm: 114,
    typicalThicknessesMm: [15, 25, 38],
    cornerRadiusMm: 6,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI, NOCTUA_120],
    knownVariations: 'Some "120 mm" designs (e.g. round-frame or non-square patterns) differ.',
  },
  {
    sizeMm: 140,
    mountingHoleSpacingMm: 124.5,
    mountingHoleDiameterMm: 4.3,
    airflowOpeningDiameterMm: 134,
    typicalThicknessesMm: [25],
    cornerRadiusMm: 6,
    spacingConfidence: 'documented',
    holeDiameterConfidence: 'assumption',
    sources: [WIKI, ARCTIC_140],
    knownVariations:
      'Spacing is 124.5 mm in some sources and 125 mm in Arctic drawings; some 140 mm fans (Noctua) use 120 mm spacing.',
  },
];

export const DEFAULT_FAN_THICKNESS_MM = 25;

export function getFanDefinition(sizeMm: number): FanDefinition | undefined {
  return FAN_CATALOG.find((f) => f.sizeMm === sizeMm);
}

export const SUPPORTED_FAN_SIZES_MM: readonly number[] = FAN_CATALOG.map((f) => f.sizeMm);
