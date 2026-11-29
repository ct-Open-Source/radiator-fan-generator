import type { Manifold } from 'manifold-3d';
import type { ConnectorConfig } from '../../config/types';
import { NUMERICAL } from '../../domain/constants';
import type { Kernel, Scope } from '../kernel';
import { prism } from './primitives';

/**
 * Dovetail connector between neighbouring modules, assembled by lowering the next module in Z.
 * The tab (right end) widens towards its tip; the socket (left end of the next module) is cut with
 * the same trapezoid plus the clearance per side and an extra depth `thermalGapMm` along X that
 * leaves room for thermal expansion and print tolerances. Both lie in the plate plane, so they
 * print flat and bend nothing.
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
  const ov = NUMERICAL.unionOverlapMm;
  const r = c.tabRootWidthMm / 2;
  const w = c.tabTipWidthMm / 2;
  return prism(
    kernel,
    scope,
    [
      [lengthMm - ov - 0.5, cy - r],
      [lengthMm, cy - r],
      [lengthMm + c.tabLengthMm, cy - w],
      [lengthMm + c.tabLengthMm, cy + w],
      [lengthMm, cy + r],
      [lengthMm - ov - 0.5, cy + r],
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
  return prism(
    kernel,
    scope,
    [
      [-ov, cy - r],
      [0, cy - r],
      [depth, cy - w],
      [depth, cy + w],
      [0, cy + r],
      [-ov, cy + r],
    ],
    -ov,
    plateThicknessMm + ov,
  );
}
