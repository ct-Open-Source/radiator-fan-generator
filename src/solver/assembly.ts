import type { Solution } from './solve';
import { moduleDepthMm } from './derived';

/**
 * Pure description of where everything sits in the ASSEMBLY frame (X along the radiator,
 * Y across, Z up; fan bottom face at z = 0). Used by the viewer for reference objects
 * (fans, magnets, cover discs) and by tests. Reference objects are NEVER exported.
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
}

export interface MagnetReference {
  diameterMm: number;
  thicknessMm: number;
  /** Centre of the magnet disc. */
  centerMm: [number, number, number];
  /** Disc axis direction (unit vector). */
  axis: [number, number, number];
}

export interface CoverReference {
  diameterMm: number;
  thicknessMm: number;
  centerMm: [number, number, number];
  axis: [number, number, number];
}

export interface AssemblyDescription {
  placements: ModulePlacement[];
  fans: FanReference[];
  magnets: MagnetReference[];
  covers: CoverReference[];
  /** Radiator interior reference box (clear opening), for the transparent reference. */
  radiatorOpeningMm: { x: number; y: number; z: number };
  /** Inside edge of the radiator walls in Y. */
  moduleDepthMm: number;
}

export function describeAssembly(solution: Solution): AssemblyDescription | null {
  const { layout, config, pocket } = solution;
  if (!layout) return null;
  const depth = moduleDepthMm(config);
  const y0 = config.radiator.installClearancePerSideMm;
  const fanT = config.fans.thicknessMm;
  const placements: ModulePlacement[] = [];
  const fans: FanReference[] = [];
  const magnets: MagnetReference[] = [];
  const covers: CoverReference[] = [];

  for (const m of layout.modules) {
    // Module plate underside sits on top of the fan (z = fan thickness).
    placements.push({ moduleIndex: m.index, partKey: m.partKey, offsetMm: [m.xStartMm, y0, fanT] });
    for (const cx of m.fanCentersLocalXMm) {
      fans.push({
        sizeMm: solution.fan.sizeMm,
        thicknessMm: fanT,
        centerMm: [m.xStartMm + cx, y0 + depth / 2, fanT / 2],
      });
    }
    for (const site of m.magnetSitesLocalXMm) {
      const x = m.xStartMm + site;
      const z = fanT + pocket.axisZMm;
      for (const side of [-1, 1] as const) {
        // Distance from the module side face inward, measured to the disc centre.
        const coverCentre = pocket.coverThicknessMm / 2;
        const magnetCentre = pocket.recessDepthMm + pocket.pocketDepthMm / 2;
        const face = side === -1 ? y0 : y0 + depth;
        const inward = -side; // +1 moves toward +Y from the minus face
        covers.push({
          diameterMm: pocket.coverDiameterMm,
          thicknessMm: pocket.coverThicknessMm,
          centerMm: [x, face + inward * coverCentre, z],
          axis: [0, 1, 0],
        });
        magnets.push({
          diameterMm: pocket.magnetDiameterMm,
          thicknessMm: pocket.magnetThicknessMm,
          centerMm: [x, face + inward * magnetCentre, z],
          axis: [0, 1, 0],
        });
      }
    }
  }
  return {
    placements,
    fans,
    magnets,
    covers,
    radiatorOpeningMm: {
      x: config.radiator.coverageWidthMm,
      y: config.radiator.openingDepthMm,
      z: config.radiator.availableHeightMm,
    },
    moduleDepthMm: depth,
  };
}
