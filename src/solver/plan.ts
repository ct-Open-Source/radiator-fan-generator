import type { GeneratorConfig } from '../config/types';
import type { FanDefinition } from '../domain/fans';
import { clipDims } from './compliant';
import {
  moduleDepthMm,
  moduleOffsetZMm,
  usesSideMagnets,
  usesSprings,
  usesUpMagnets,
} from './derived';
import { assemblyExtent } from './heights';
import type { Box3, ModulePlan, ModuleSpec } from './layout';
import { computeMagnetPocket } from './magnet';
import { springDims } from './compliant';
import { cellSpec } from './cells';

/** Thickness of the cable guide rails. */
export const GUIDE_RAIL_MM = 1.2;
const GUIDE_SEGMENT_MM = 14;
const GUIDE_GAP_MM = 10;
const GUIDE_MARGIN_MM = 1.5;
/** Passage slot length along X. */
export const PASSAGE_SLOT_LENGTH_MM = 8;
/** Cable-tie slot (X by Y). The two slots of a pair lie on both sides of the cable (separated in Y). */
export const TIE_SLOT_X_MM = 4.2;
export const TIE_SLOT_Y_MM = 1.6;
/** Gap between the cable edge and a tie slot. */
export const TIE_SLOT_GAP_MM = 1;

/** Half the Y extent of a tie slot pair (centre line to outer slot edge). */
export function tieHalfWidthMm(config: GeneratorConfig): number {
  return config.cable.cableWidthMm / 2 + TIE_SLOT_GAP_MM + TIE_SLOT_Y_MM;
}

/** Depth (Y) of the edge band that side magnets / spring windows occupy, plus a margin. */
export function edgeBandDepthMm(config: GeneratorConfig): number {
  let d = 0;
  if (usesSideMagnets(config)) d = Math.max(d, computeMagnetPocket(config).bossDepthMm);
  if (usesSprings(config)) d = Math.max(d, springDims(config).windowDepthMm);
  return d + GUIDE_MARGIN_MM;
}

/** Y range (module frame) of the cable guide trough for the configured side. */
export function cableBandY(config: GeneratorConfig): [number, number] {
  const D = moduleDepthMm(config);
  const w = config.cable.cableWidthMm + 2 * GUIDE_RAIL_MM;
  const e = edgeBandDepthMm(config);
  return config.cable.side === 'plusY' ? [D - e - w, D - e] : [e, e + w];
}

/** Distance of the upward columns from the module centre line (they flank centre-line features). */
export function upColumnYOffsetMm(config: GeneratorConfig): number {
  const R = computeMagnetPocket(config).columnRadiusMm;
  let half = 0;
  if (config.connectors.enabled) {
    half = Math.max(
      half,
      config.connectors.tabTipWidthMm / 2 + config.connectors.clearancePerSideMm,
    );
  }
  if (config.fanMounting.method === 'clips')
    half = Math.max(half, config.fanMounting.clipArmLengthMm / 2);
  return half + R + (half > 0 ? 1.5 : 1);
}

/** True if the up columns fit into the module depth next to the centre-line features. */
export function upColumnsFit(config: GeneratorConfig): boolean {
  const R = computeMagnetPocket(config).columnRadiusMm;
  return upColumnYOffsetMm(config) + R <= moduleDepthMm(config) / 2 - config.design.wallThicknessMm;
}

const overlap1 = (a0: number, a1: number, b0: number, b1: number): boolean =>
  a0 < b1 - 1e-9 && b0 < a1 - 1e-9;

/** Margin kept between guide features and the airflow opening circle. */
const OPENING_MARGIN_MM = 1.5;

/** Does the rectangle come closer than R + margin to the circle centre? */
function rectHitsCircle(
  x0: number,
  x1: number,
  y0: number,
  y1: number,
  cx: number,
  cy: number,
  r: number,
): boolean {
  const nx = Math.max(x0, Math.min(cx, x1));
  const ny = Math.max(y0, Math.min(cy, y1));
  return Math.hypot(nx - cx, ny - cy) < r + OPENING_MARGIN_MM;
}

/** Plan cable features and obstruction cutouts for a module. Pure and deterministic. */
export function planModule(
  config: GeneratorConfig,
  fan: FanDefinition,
  spec: ModuleSpec,
): ModulePlan {
  const plan: ModulePlan = { cableSegmentsX: [], tieSlotsX: [], passageSlotsX: [], cutouts: [] };
  const L = spec.lengthMm;
  const D = moduleDepthMm(config);
  const cell = cellSpec(config);
  const [by0, by1] = cableBandY(config);

  // Rectangles (x0, x1, y0, y1) that the guide must keep clear of.
  const blockers: Array<[number, number, number, number]> = [];
  if (config.fans.placement === 'inline') {
    for (const c of spec.openingCentersLocalXMm)
      blockers.push([c - fan.sizeMm / 2, c + fan.sizeMm / 2, 0, D]);
  }
  if (usesUpMagnets(config)) {
    const R = computeMagnetPocket(config).columnRadiusMm;
    const yo = upColumnYOffsetMm(config);
    for (const x of spec.sitesLocalXMm) {
      for (const sgn of [-1, 1])
        blockers.push([
          x - cell.widthMm / 2,
          x + cell.widthMm / 2,
          D / 2 + sgn * yo - R,
          D / 2 + sgn * yo + R,
        ]);
    }
  }
  const underPlate = config.fans.placement === 'under-plate';
  const passages = config.cable.mode === 'guide' && underPlate ? spec.sitesLocalXMm : [];
  if (config.cable.mode === 'guide') {
    plan.passageSlotsX = [...passages];
    const slotRects = passages.map((x): [number, number, number, number] => [
      x - PASSAGE_SLOT_LENGTH_MM / 2 - 1,
      x + PASSAGE_SLOT_LENGTH_MM / 2 + 1,
      by0,
      by1,
    ]);
    for (let a = 3; a + GUIDE_SEGMENT_MM <= L - 3 + 1e-9; a += GUIDE_SEGMENT_MM + GUIDE_GAP_MM) {
      const b = a + GUIDE_SEGMENT_MM;
      // Rails must not float over the cut-away airflow opening (and would block the air).
      const overOpening = spec.openingCentersLocalXMm.some((c) =>
        rectHitsCircle(a, b, by0, by1, c, D / 2, fan.airflowOpeningDiameterMm / 2),
      );
      const blocked =
        overOpening ||
        [...blockers, ...slotRects].some(
          ([x0, x1, y0, y1]) => overlap1(a, b, x0, x1) && overlap1(by0, by1, y0, y1),
        );
      if (!blocked) plan.cableSegmentsX.push([a, b]);
    }
  } else if (config.cable.mode === 'tie-points') {
    // Tie slots sit beside the sites (in the gaps), never under a fan.
    for (const x of spec.sitesLocalXMm) {
      const mid = (by0 + by1) / 2;
      const half = tieHalfWidthMm(config);
      const rect: [number, number, number, number] = [
        x - TIE_SLOT_X_MM / 2,
        x + TIE_SLOT_X_MM / 2,
        mid - half,
        mid + half,
      ];
      const underFan = spec.openingCentersLocalXMm.some((c) =>
        overlap1(rect[0], rect[1], c - fan.sizeMm / 2, c + fan.sizeMm / 2),
      );
      const hitsColumn = blockers.some(
        ([x0, x1, y0, y1]) =>
          overlap1(rect[0], rect[1], x0, x1) && overlap1(rect[2], rect[3], y0, y1),
      );
      const overOpening = spec.openingCentersLocalXMm.some((c) =>
        rectHitsCircle(
          rect[0],
          rect[1],
          rect[2],
          rect[3],
          c,
          D / 2,
          fan.airflowOpeningDiameterMm / 2,
        ),
      );
      if (!underFan && !hitsColumn && !overOpening) plan.tieSlotsX.push(x);
    }
  }

  // Obstructions -> module-frame cutouts (clipped to the module's own solid extent).
  const offsetZ = moduleOffsetZMm(config);
  const topZ = assemblyExtent(config).topZMm;
  const y0 = config.radiator.installClearancePerSideMm;
  for (const o of config.radiator.obstructions) {
    const box: Box3 = {
      x0: Math.max(0, o.xStartMm - spec.xStartMm),
      x1: Math.min(L, o.xStartMm + o.widthMm - spec.xStartMm),
      y0: Math.max(0, o.yStartMm - y0),
      y1: Math.min(D, o.yStartMm + o.depthMm - y0),
      z0: Math.max(0, o.zStartMm - offsetZ),
      z1: Math.min(topZ, o.zStartMm + o.heightMm - offsetZ),
    };
    if (box.x1 - box.x0 > 1e-6 && box.y1 - box.y0 > 1e-6 && box.z1 - box.z0 > 1e-6)
      plan.cutouts.push(box);
  }
  void clipDims;
  return plan;
}

/** Does a cutout box hit a mounting site (boss, column or spring)? Used to reject destructive cutouts. */
export function cutoutHitsSite(config: GeneratorConfig, spec: ModuleSpec, box: Box3): boolean {
  const cell = cellSpec(config);
  const D = moduleDepthMm(config);
  const band = edgeBandDepthMm(config);
  const col = usesUpMagnets(config);
  for (const x of spec.sitesLocalXMm) {
    const cx0 = x - cell.widthMm / 2;
    const cx1 = x + cell.widthMm / 2;
    if (!overlap1(box.x0, box.x1, cx0, cx1)) continue;
    const inEdge = overlap1(box.y0, box.y1, 0, band) || overlap1(box.y0, box.y1, D - band, D);
    if (inEdge || col) return true;
  }
  return false;
}
