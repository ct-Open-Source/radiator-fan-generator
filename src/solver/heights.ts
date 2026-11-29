import type { GeneratorConfig } from '../config/types';
import { clipDims } from './compliant';
import {
  fanZRangeMm,
  maxAssemblyHeightMm,
  moduleOffsetZMm,
  usesSideMagnets,
  usesSprings,
  usesUpMagnets,
} from './derived';
import { computeMagnetPocket } from './magnet';

/** Module-frame z of the top of an upward magnet column, or null when it cannot be determined. */
export function upColumnTopZMm(config: GeneratorConfig): number | null {
  const ceiling = maxAssemblyHeightMm(config);
  if (ceiling === null) return null;
  return ceiling - moduleOffsetZMm(config);
}

/** Tallest module feature above the plate underside (module frame). */
export function moduleHeightMm(config: GeneratorConfig): number {
  const t = config.design.plateThicknessMm;
  let h = t;
  if (usesSideMagnets(config)) h = Math.max(h, computeMagnetPocket(config).bossHeightMm);
  if (usesUpMagnets(config)) h = Math.max(h, upColumnTopZMm(config) ?? 0);
  if (usesSprings(config)) h = Math.max(h, config.compliant.heightMm);
  if (config.fanMounting.method === 'clips') {
    h = Math.max(h, fanZRangeMm(config)[1] + clipDims(config).topAboveFanMm);
  }
  if (config.cable.mode === 'guide') h = Math.max(h, t + config.cable.guideHeightMm);
  return h;
}

export interface AssemblyExtent {
  /** Lowest and highest z of module + fans in the MODULE frame. */
  bottomZMm: number;
  topZMm: number;
  /** Total height of the assembly (fan + module). */
  heightMm: number;
}

export function assemblyExtent(config: GeneratorConfig): AssemblyExtent {
  const [fz0, fz1] = fanZRangeMm(config);
  const bottomZMm = Math.min(0, fz0);
  const topZMm = Math.max(moduleHeightMm(config), fz1);
  return { bottomZMm, topZMm, heightMm: topZMm - bottomZMm };
}
