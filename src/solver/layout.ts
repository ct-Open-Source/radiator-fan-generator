import type { GeneratorConfig } from '../config/types';
import { LIMITS } from '../domain/constants';
import type { FanDefinition } from '../domain/fans';
import { computeMagnetPocket } from './magnet';
import { moduleDepthMm } from './derived';

/**
 * 1-D layout along X. Pure and deterministic.
 *
 * Model: n fans, n identical "pitches" p = W / n. Each pitch = one fan (S) plus one
 * spacer zone (z = p - S) that is split in two halves: one half at each end of the
 * fan's slot. Fan centres are therefore at (j + 1/2) * p and zone CENTRES at j * p.
 * Modules are cut at zone centres, so each module end owns a half-zone (z/2) that must be
 * able to host a complete magnet boss. That yields z >= 2 * bossWidth when magnets are used.
 *
 * Tie-breaking: when n fans do not divide evenly into m modules, the first modules
 * (lowest X) get the extra fan. Documented in docs/GEOMETRY.md.
 */

/** Proposed default: maximum spacing between magnet sites along a module (not validated). */
export const MAGNET_SITE_MAX_SPACING_MM = 150;

export interface ModuleSpec {
  index: number;
  role: 'single' | 'left' | 'center' | 'right';
  fanCount: number;
  /** Assembly X of the module's left end. */
  xStartMm: number;
  lengthMm: number;
  /** Fan centres, module-local X. */
  fanCentersLocalXMm: number[];
  /** Magnet boss centres, module-local X. Each site carries one magnet per side wall. */
  magnetSitesLocalXMm: number[];
  /** Modules with equal keys are geometrically identical and share one STL. */
  partKey: string;
}

export interface Layout {
  fanCount: number;
  maxFanCount: number;
  pitchMm: number;
  zoneWidthMm: number;
  minZoneWidthMm: number;
  moduleCount: number;
  maxFansPerModule: number;
  modules: ModuleSpec[];
}

export interface LayoutInputs {
  coverageWidthMm: number;
  fanSizeMm: number;
  minZoneWidthMm: number;
  /** Largest module length that still fits the printer (before connectors). */
  maxModuleLengthMm: number;
}

/** Maximum number of fans: p = W/n >= S + zMin  =>  n <= W / (S + zMin). */
export function maxFanCountFor(
  coverageWidthMm: number,
  fanSizeMm: number,
  minZoneWidthMm: number,
): number {
  const n = Math.floor((coverageWidthMm + 1e-9) / (fanSizeMm + minZoneWidthMm));
  return Math.max(0, Math.min(LIMITS.maxFans, n));
}

/** Minimum spacer-zone width needed to carry a magnet boss in each half-zone. */
export function minZoneWidthMm(config: GeneratorConfig): number {
  const boss = computeMagnetPocket(config).bossWidthMm;
  // Without magnets two walls would suffice, but only magnet attachments exist today.
  return Math.max(2 * boss, 2 * config.design.wallThicknessMm);
}

function selectMagnetSites(fanCount: number, pitchMm: number, zoneWidthMm: number): number[] {
  const length = fanCount * pitchMm;
  const sites: number[] = [zoneWidthMm / 4];
  let last = zoneWidthMm / 4;
  for (let j = 1; j < fanCount; j++) {
    const candidate = j * pitchMm;
    // Add an interior site only when the gap to the previous site would exceed the target spacing.
    if (candidate - last > MAGNET_SITE_MAX_SPACING_MM / 2 + 1e-9) {
      // look ahead: keep this zone if the next one would be too far from `last`
      const next = (j + 1) * pitchMm;
      if (j === fanCount - 1 || next - last > MAGNET_SITE_MAX_SPACING_MM) {
        sites.push(candidate);
        last = candidate;
      }
    }
  }
  sites.push(length - zoneWidthMm / 4);
  return sites;
}

export function solveLayout(
  inputs: LayoutInputs,
  requestedFanCount: number | 'max',
): Layout | null {
  const maxFanCount = maxFanCountFor(
    inputs.coverageWidthMm,
    inputs.fanSizeMm,
    inputs.minZoneWidthMm,
  );
  if (maxFanCount < 1) return null;
  const fanCount = requestedFanCount === 'max' ? maxFanCount : requestedFanCount;
  if (fanCount < 1 || fanCount > maxFanCount) return null;

  const pitchMm = inputs.coverageWidthMm / fanCount;
  const zoneWidthMm = pitchMm - inputs.fanSizeMm;
  const maxFansPerModule = Math.floor((inputs.maxModuleLengthMm + 1e-9) / pitchMm);
  if (maxFansPerModule < 1) return null;

  const moduleCount = Math.min(LIMITS.maxModules, Math.ceil(fanCount / maxFansPerModule));
  const base = Math.floor(fanCount / moduleCount);
  const extra = fanCount % moduleCount;

  const modules: ModuleSpec[] = [];
  let fanCursor = 0;
  for (let i = 0; i < moduleCount; i++) {
    const k = base + (i < extra ? 1 : 0);
    const role: ModuleSpec['role'] =
      moduleCount === 1 ? 'single' : i === 0 ? 'left' : i === moduleCount - 1 ? 'right' : 'center';
    const centers = Array.from({ length: k }, (_, j) => (j + 0.5) * pitchMm);
    modules.push({
      index: i,
      role,
      fanCount: k,
      xStartMm: fanCursor * pitchMm,
      lengthMm: k * pitchMm,
      fanCentersLocalXMm: centers,
      magnetSitesLocalXMm: selectMagnetSites(k, pitchMm, zoneWidthMm),
      partKey: `module-${k}fan`,
    });
    fanCursor += k;
  }
  return {
    fanCount,
    maxFanCount,
    pitchMm,
    zoneWidthMm,
    minZoneWidthMm: inputs.minZoneWidthMm,
    moduleCount,
    maxFansPerModule,
    modules,
  };
}

/** Convenience used by tests and the solver: module depth plus layout inputs from a config. */
export function printableLengthMm(config: GeneratorConfig): { lengthMm: number; widthMm: number } {
  const p = config.printer;
  const x = p.buildPlateXMm - 2 * p.marginPerSideMm;
  const y = p.buildPlateYMm - 2 * p.marginPerSideMm;
  return { lengthMm: Math.max(x, y), widthMm: Math.min(x, y) };
}

export function layoutDepthFits(config: GeneratorConfig): boolean {
  return moduleDepthMm(config) <= printableLengthMm(config).widthMm;
}

export type { FanDefinition };
