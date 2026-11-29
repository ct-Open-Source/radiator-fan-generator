import type { Manifold } from 'manifold-3d';
import type { ConnectorConfig } from '../../config/types';
import { NUMERICAL } from '../../domain/constants';
import type { Kernel, Scope } from '../kernel';
import { prism } from './primitives';

/** How far the tab trapezoid reaches back into the plate (it overlaps the plate, so the union shares volume). */
const TAB_INSET_MM = 0.7;

/**
 * Dovetail connector between neighbouring modules, assembled by lowering the next module in Z.
 * The tab (right end) widens towards its tip; the socket (left end of the next module) is cut with
 * the same trapezoid plus the clearance per side and an extra depth `thermalGapMm` along X that
 * leaves room for thermal expansion and print tolerances. Both lie in the plate plane, so they
 * print flat and bend nothing.
 */
/**
 * Both outlines are plain trapezoids whose slanted sides run STRAIGHT through the module's end
 * plane. The width at that plane is exactly the design width, but no vertex lies on the plane:
 * a vertex exactly on another solid's face is a pinch in a welded STL.
 */
export function dovetailTab(
  kernel: Kernel,
  scope: Scope,
  c: ConnectorConfig,
  lengthMm: number,
  depthMm: number,
  plateThicknessMm: number,
): Manifold {
  const cy = depthMm / 2;
  const r = c.tabRootWidthMm / 2;
  const w = c.tabTipWidthMm / 2;
  const slope = (w - r) / c.tabLengthMm;
  const back = TAB_INSET_MM; // how far the trapezoid reaches into the plate
  const rBack = r - back * slope;
  return prism(
    kernel,
    scope,
    [
      [lengthMm - back, cy - rBack],
      [lengthMm + c.tabLengthMm, cy - w],
      [lengthMm + c.tabLengthMm, cy + w],
      [lengthMm - back, cy + rBack],
    ],
    0,
    plateThicknessMm,
  );
}

export function dovetailSocket(
  kernel: Kernel,
  scope: Scope,
  c: ConnectorConfig,
  depthMm: number,
  plateThicknessMm: number,
): Manifold {
  const cy = depthMm / 2;
  const ov = NUMERICAL.cutterOvershootMm;
  const clr = c.clearancePerSideMm;
  const r = c.tabRootWidthMm / 2 + clr;
  const w = c.tabTipWidthMm / 2 + clr;
  const depth = c.tabLengthMm + c.thermalGapMm;
  const slope = (w - r) / depth;
  const rOut = r - ov * slope; // the same slanted side, extended out of the module
  return prism(
    kernel,
    scope,
    [
      [-ov, cy - rOut],
      [depth, cy - w],
      [depth, cy + w],
      [-ov, cy + rOut],
    ],
    -ov,
    plateThicknessMm + ov,
  );
}
