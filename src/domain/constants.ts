/**
 * Centralized numeric constants.
 *
 * Two kinds of constants live here and must never be mixed up:
 *  - NUMERICAL tolerances (kernel/mesh robustness; not a physical property), and
 *  - LIMITS (input sanity bounds that keep the browser responsive).
 * Physical manufacturing clearances are NOT constants; they are user-visible
 * design parameters (see src/config/defaults.ts).
 *
 * All lengths are millimetres. See docs/GEOMETRY.md.
 */

export const NUMERICAL = {
  /** Subtractive tools are extended by this amount beyond the target surface so that
   *  boolean operands never share coplanar faces. Purely numerical, never physical. */
  cutterOvershootMm: 0.5,
  /** Overlap given to unioned features so they never touch only along a face/edge. */
  unionOverlapMm: 0.2,
  /** Maximum permitted chord (sagitta) error when approximating circles. */
  maxChordErrorMm: 0.02,
  minCircularSegments: 16,
  maxCircularSegments: 256,
  /**
   * Final clean-up of every solid before meshing: collapses collinear vertices and sub-tolerance
   * slivers (cusps of fillets, coplanar merged faces) that would otherwise appear as zero-area
   * triangles or edge-only contacts after STL welding. Geometric change is below this value.
   */
  simplifyToleranceMm: 0.005,
  /** Two lengths closer than this are treated as equal in comparisons. */
  lengthEpsilonMm: 1e-6,
  /** Tolerance used by tests when comparing a measured mesh dimension with its design value. */
  testDimensionToleranceMm: 0.05,
  /** STL stores float32; vertices are quantized to this grid before validation. */
  stlVertexQuantumMm: 1e-4,
} as const;

/**
 * Design rules (mechanical constraints that are not user parameters).
 */
export const DESIGN_RULES = {
  /**
   * Every mounting cell keeps at least this much plate between itself and the module end (and the
   * neighbouring fan). A boss face closer than this to an end face is a sliver-thin wall that is
   * neither printable nor representable as a clean mesh.
   */
  siteEndMarginMm: 0.8,
} as const;

/** Input bounds. Documented in docs/PARAMETERS.md. */
export const LIMITS = {
  openingDepthMm: { min: 20, max: 300 },
  coverageWidthMm: { min: 60, max: 3000 },
  availableHeightMm: { min: 15, max: 300 },
  fanThicknessMm: { min: 6, max: 60 },
  magnetDiameterMm: { min: 3, max: 40 },
  magnetThicknessMm: { min: 1, max: 20 },
  buildVolumeMm: { min: 60, max: 1000 },
  printMarginMm: { min: 0, max: 30 },
  nozzleMm: { min: 0.2, max: 1.2 },
  maxFans: 24,
  maxModules: 24,
  maxMagnetSites: 96,
  maxObstructions: 8,
  /** Maximum accepted size of an imported configuration file / URL payload, in bytes. */
  maxConfigBytes: 64 * 1024,
} as const;

/**
 * Number of segments used to approximate a circle of the given radius so that the
 * sagitta error stays below NUMERICAL.maxChordErrorMm.
 * sagitta = r * (1 - cos(pi / n))  =>  n = pi / acos(1 - e / r)
 */
export function circularSegmentsForRadius(radiusMm: number): number {
  if (!(radiusMm > 0)) return NUMERICAL.minCircularSegments;
  const ratio = Math.min(1, NUMERICAL.maxChordErrorMm / radiusMm);
  const n = Math.ceil(Math.PI / Math.acos(1 - ratio));
  const even = n % 2 === 0 ? n : n + 1; // even counts keep vertices on the axes
  return Math.min(NUMERICAL.maxCircularSegments, Math.max(NUMERICAL.minCircularSegments, even));
}
