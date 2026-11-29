import { createDefaultConfig } from '../../src/config/defaults';
import type { GeneratorConfig } from '../../src/config/types';
import { loadKernel, type Kernel } from '../../src/geometry/kernel';
import { generateParts } from '../../src/geometry/generate';
import { solve } from '../../src/solver/solve';

export async function kernel(): Promise<Kernel> {
  return loadKernel();
}

export function makeConfig(patch?: (c: GeneratorConfig) => void): GeneratorConfig {
  const c = createDefaultConfig();
  patch?.(c);
  return c;
}

export async function generate(config: GeneratorConfig) {
  const k = await kernel();
  const solution = solve(config);
  return { solution, result: generateParts(k, solution), kernel: k };
}

/** Parse a Float32 position buffer into points. */
export function points(positions: Float32Array): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = [];
  for (let i = 0; i < positions.length; i += 3)
    out.push([positions[i]!, positions[i + 1]!, positions[i + 2]!]);
  return out;
}

/**
 * Independent cross-section probe: ray-casts along an axis through the mesh and returns the
 * sorted entry/exit coordinates (in mm). Uses only the triangle data.
 */
export function rayCross(
  positions: Float32Array,
  indices: Uint32Array,
  axis: 0 | 1 | 2,
  origin: [number, number, number],
): number[] {
  const a1 = (axis + 1) % 3;
  const a2 = (axis + 2) % 3;
  const px = origin[a1]!;
  const py = origin[a2]!;
  const hits: number[] = [];
  const vertex = (index: number): number[] => {
    const i = index * 3;
    return [positions[i]!, positions[i + 1]!, positions[i + 2]!];
  };
  for (let t = 0; t < indices.length; t += 3) {
    const p0 = vertex(indices[t]!);
    const p1 = vertex(indices[t + 1]!);
    const p2 = vertex(indices[t + 2]!);
    // 2D point-in-triangle test in the (a1, a2) plane, then interpolate along `axis`
    const d = (p1[a1]! - p0[a1]!) * (p2[a2]! - p0[a2]!) - (p2[a1]! - p0[a1]!) * (p1[a2]! - p0[a2]!);
    if (Math.abs(d) < 1e-12) continue;
    const u = ((px - p0[a1]!) * (p2[a2]! - p0[a2]!) - (p2[a1]! - p0[a1]!) * (py - p0[a2]!)) / d;
    const w = ((p1[a1]! - p0[a1]!) * (py - p0[a2]!) - (px - p0[a1]!) * (p1[a2]! - p0[a2]!)) / d;
    if (u < 0 || w < 0 || u + w > 1) continue;
    hits.push(p0[axis]! + u * (p1[axis]! - p0[axis]!) + w * (p2[axis]! - p0[axis]!));
  }
  return hits.sort((a, b) => a - b);
}
