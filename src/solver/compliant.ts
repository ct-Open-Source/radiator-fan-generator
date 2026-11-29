import type { GeneratorConfig } from '../config/types';
import { effectiveChamferMm } from './derived';

/**
 * Compliant (press-fit) spring arms and fan clips: dimensions and beam-theory ESTIMATES.
 *
 * Each arm is a thin vertical wall (full height from the print bed) that bends in the XY plane,
 * i.e. ALONG the printed layers, which is the strong direction for FDM. It is cut free of the
 * plate by a window and attached only at a rigid post (root), with a rounded root transition.
 *
 *   contact side (-v)  <- pad protrudes towards the radiator wall / fan
 *   beam v in [travel, travel + thickness]
 *   travel side  (+v)  <- empty window of depth `travel`: room for the elastic deflection
 *
 * The estimates use end-loaded cantilever theory. They are NOT validated by tests with real
 * prints; see docs/VALIDATION.md. Never present them as measured values.
 */

/** Assumed elastic modulus of printed PETG along the layers (documented as an assumption). */
export const ASSUMED_MODULUS_MPA = 1500;
/** Strain above which the UI warns (assumption: a fraction of elongation at break, R-SNAP-001). */
export const WARN_STRAIN_PERCENT = 2;
/** Minimum root post width along the beam axis. */
export const MIN_POST_WIDTH_MM = 3;

export interface SpringDims {
  postWidthMm: number;
  /** X extent of one spring cell: root post + free arm. */
  cellWidthMm: number;
  /** Pad protrusion beyond the module side face: install clearance + preload. */
  padProtrusionMm: number;
  /** Depth (Y) of the window cut into the plate: travel + arm + travel. */
  windowDepthMm: number;
  rootFilletMm: number;
}

export function springDims(config: GeneratorConfig): SpringDims {
  const c = config.compliant;
  const postWidthMm = Math.max(MIN_POST_WIDTH_MM, 2 * c.thicknessMm);
  return {
    postWidthMm,
    cellWidthMm: postWidthMm + c.armLengthMm,
    padProtrusionMm: config.radiator.installClearancePerSideMm + c.preloadMm,
    windowDepthMm: 2 * c.travelMm + c.thicknessMm,
    // The tension-side root fillet reaches (travel - fillet) from the module edge. It must stay clear
    // of the plate's bottom bevel, otherwise its foot pokes below the bevel (a sliver / pinch).
    rootFilletMm: Math.max(
      0,
      Math.min(
        c.thicknessMm,
        2,
        c.travelMm -
          effectiveChamferMm(config.design.edgeChamferMm, config.design.plateThicknessMm) -
          0.3,
      ),
    ),
  };
}

export interface BeamEstimate {
  /** Peak root strain at the given deflection, in percent. */
  strainPercent: number;
  /** Force at the tip for that deflection, in newtons. */
  forceN: number;
}

/**
 * End-loaded cantilever of length L, thickness t (bending direction), height h, deflection d:
 *   strain = 3 t d / (2 L^2),  F = 3 E I d / L^3,  I = h t^3 / 12.
 */
export function cantileverEstimate(
  lengthMm: number,
  thicknessMm: number,
  heightMm: number,
  deflectionMm: number,
): BeamEstimate {
  const strain = (3 * thicknessMm * deflectionMm) / (2 * lengthMm * lengthMm);
  const inertia = (heightMm * thicknessMm ** 3) / 12; // mm^4
  const forceN = (3 * ASSUMED_MODULUS_MPA * inertia * deflectionMm) / lengthMm ** 3; // MPa*mm^4/mm^3 = N
  return { strainPercent: strain * 100, forceN };
}

export interface SpringEstimate {
  /** At the maximum travel (worst case, e.g. a narrower point on the insertion path). */
  atTravel: BeamEstimate;
  /** At the installed preload deflection. */
  atPreload: BeamEstimate;
}

export function springEstimate(config: GeneratorConfig): SpringEstimate {
  const c = config.compliant;
  return {
    atTravel: cantileverEstimate(c.armLengthMm, c.thicknessMm, c.heightMm, c.travelMm),
    atPreload: cantileverEstimate(c.armLengthMm, c.thicknessMm, c.heightMm, c.preloadMm),
  };
}

/** The clip beam rises this far above its lip, so the lip meets the beam face cleanly (no shared edge). */
export const CLIP_CAP_MM = 0.6;

export interface ClipDims {
  /** Height of the lip (Z). */
  lipHeightMm: number;
  /** Beam height above the fan top: lip + cap. */
  topAboveFanMm: number;
  /** Clearance between the fan frame and the arm's contact face. */
  gapMm: number;
  /** Width (X) taken by one clip beside a fan, including its travel window. */
  footprintXMm: number;
}

export function clipDims(config: GeneratorConfig): ClipDims {
  const f = config.fanMounting;
  const lipHeightMm = Math.max(1.2, f.clipLipDepthMm * 1.5);
  const gapMm = 0.3;
  return {
    lipHeightMm,
    topAboveFanMm: lipHeightMm + CLIP_CAP_MM,
    gapMm,
    footprintXMm: gapMm + f.clipArmThicknessMm + f.clipTravelMm + f.clipLipDepthMm,
  };
}

export function clipEstimate(config: GeneratorConfig): BeamEstimate {
  const f = config.fanMounting;
  // Deflection while snapping on: the lip depth plus the gap tolerance.
  return cantileverEstimate(
    f.clipArmLengthMm,
    f.clipArmThicknessMm,
    config.fans.thicknessMm,
    f.clipLipDepthMm + 0.3,
  );
}
