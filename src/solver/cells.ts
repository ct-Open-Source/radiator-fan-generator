import type { GeneratorConfig } from '../config/types';
import { usesMagnets, usesSprings } from './derived';
import { computeMagnetPocket } from './magnet';
import { springDims } from './compliant';

/**
 * A "site cell" is the strip of a half spacer zone that carries the radiator-attachment
 * mechanisms (magnet boss/column and/or spring arm). Mechanisms sit side by side along X.
 * Each module end region and each interior gap that hosts a site must be at least one cell wide.
 */
export interface MechanismSlot {
  kind: 'magnet' | 'spring';
  /** Offset of the slot's CENTRE from the cell's left edge. */
  centerOffsetMm: number;
  widthMm: number;
}

export interface CellSpec {
  widthMm: number;
  slots: MechanismSlot[];
}

/** Gap between side-by-side mechanisms in a cell. */
export const CELL_GAP_MM = 2;

export function cellSpec(config: GeneratorConfig): CellSpec {
  const slots: MechanismSlot[] = [];
  let cursor = 0;
  if (usesMagnets(config)) {
    const w = computeMagnetPocket(config).bossWidthMm;
    slots.push({ kind: 'magnet', centerOffsetMm: cursor + w / 2, widthMm: w });
    cursor += w + CELL_GAP_MM;
  }
  if (usesSprings(config)) {
    const w = springDims(config).cellWidthMm;
    slots.push({ kind: 'spring', centerOffsetMm: cursor + w / 2, widthMm: w });
    cursor += w + CELL_GAP_MM;
  }
  return { widthMm: Math.max(0, cursor - CELL_GAP_MM), slots };
}
