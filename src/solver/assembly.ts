import type { Obstruction } from '../config/types';
import {
  fanZRangeMm,
  maxAssemblyHeightMm,
  moduleDepthMm,
  moduleOffsetZMm,
  usesSideMagnets,
  usesUpMagnets,
} from './derived';
import { upColumnYOffsetMm } from './plan';
import type { Solution } from './solve';

/**
 * Pure description of where everything sits in the ASSEMBLY frame (X along the radiator,
 * Y across, Z up; the lowest point of fan + module at z = 0). Used by the viewer for reference
 * objects (fans, magnets, cover discs, obstructions) and by tests. Reference objects are NEVER exported.
 */
export interface ModulePlacement {
  moduleIndex: number;
  partKey: string;
  /** Translation of the module-local frame into the assembly frame. */
  offsetMm: [number, number, number];
}

export interface FanReference {
  sizeMm: number;
  thicknessMm: number;
  centerMm: [number, number, number]; // centre of the fan body
  /** `future` positions are drawn as a ghost (no fan installed yet). */
  installed: boolean;
}

export interface DiscReference {
  diameterMm: number;
  thicknessMm: number;
  /** Centre of the disc. */
  centerMm: [number, number, number];
  /** Disc axis direction (unit vector). */
  axis: [number, number, number];
}

export interface AssemblyDescription {
  placements: ModulePlacement[];
  fans: FanReference[];
  magnets: DiscReference[];
  covers: DiscReference[];
  obstructions: Obstruction[];
  /** Radiator interior reference box (clear opening). Height = available height, or the assembly if unknown. */
  radiatorOpeningMm: { x: number; y: number; z: number };
  heightKnown: boolean;
  moduleDepthMm: number;
}

export function describeAssembly(solution: Solution): AssemblyDescription | null {
  const { layout, config, pocket, cell } = solution;
  if (!layout) return null;
  const depth = moduleDepthMm(config);
  const y0 = config.radiator.installClearancePerSideMm;
  const offZ = moduleOffsetZMm(config);
  const [fz0, fz1] = fanZRangeMm(config);
  const fanT = config.fans.thicknessMm;
  const placements: ModulePlacement[] = [];
  const fans: FanReference[] = [];
  const magnets: DiscReference[] = [];
  const covers: DiscReference[] = [];
  const ceiling = maxAssemblyHeightMm(config);

  for (const m of layout.modules) {
    placements.push({ moduleIndex: m.index, partKey: m.partKey, offsetMm: [m.xStartMm, y0, offZ] });
    for (const s of m.slots) {
      if (s.kind === 'closed') continue;
      fans.push({
        sizeMm: solution.fan.sizeMm,
        thicknessMm: fanT,
        centerMm: [m.xStartMm + s.centerLocalXMm, y0 + depth / 2, offZ + (fz0 + fz1) / 2],
        installed: s.kind === 'fan',
      });
    }
    for (const site of m.sitesLocalXMm) {
      const cellLeft = site - cell.widthMm / 2;
      for (const slot of cell.slots) {
        if (slot.kind !== 'magnet') continue;
        const x = m.xStartMm + cellLeft + slot.centerOffsetMm;
        if (usesSideMagnets(config)) {
          for (const side of [-1, 1] as const) {
            const face = side === -1 ? y0 : y0 + depth;
            const inward = -side;
            const z = offZ + pocket.axisZMm;
            covers.push({
              diameterMm: pocket.coverDiameterMm,
              thicknessMm: pocket.coverThicknessMm,
              centerMm: [x, face + inward * (pocket.coverThicknessMm / 2), z],
              axis: [0, 1, 0],
            });
            magnets.push({
              diameterMm: pocket.magnetDiameterMm,
              thicknessMm: pocket.magnetThicknessMm,
              centerMm: [x, face + inward * (pocket.recessDepthMm + pocket.pocketDepthMm / 2), z],
              axis: [0, 1, 0],
            });
          }
        }
        if (usesUpMagnets(config) && ceiling !== null) {
          for (const sgn of [-1, 1] as const) {
            const y = y0 + depth / 2 + sgn * upColumnYOffsetMm(config);
            covers.push({
              diameterMm: pocket.coverDiameterMm,
              thicknessMm: pocket.coverThicknessMm,
              centerMm: [x, y, ceiling - pocket.coverThicknessMm / 2],
              axis: [0, 0, 1],
            });
            magnets.push({
              diameterMm: pocket.magnetDiameterMm,
              thicknessMm: pocket.magnetThicknessMm,
              centerMm: [x, y, ceiling - pocket.recessDepthMm - pocket.pocketDepthMm / 2],
              axis: [0, 0, 1],
            });
          }
        }
      }
    }
  }
  const known = config.radiator.availableHeightMm !== null;
  return {
    placements,
    fans,
    magnets,
    covers,
    obstructions: config.radiator.obstructions,
    radiatorOpeningMm: {
      x: config.radiator.coverageWidthMm,
      y: config.radiator.openingDepthMm,
      z: known ? (config.radiator.availableHeightMm as number) : solution.assemblyHeightMm,
    },
    heightKnown: known,
    moduleDepthMm: depth,
  };
}
