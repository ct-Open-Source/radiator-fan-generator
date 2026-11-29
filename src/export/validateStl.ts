import { NUMERICAL } from '../domain/constants';
import { STL_HEADER_BYTES, STL_TRIANGLE_BYTES } from './stl';

/**
 * Independent STL validator. It parses the SERIALIZED bytes and shares no code with
 * the geometry kernel or the STL writer, so it can catch defects either of them
 * introduces (float32 quantization, welding problems, wrong winding...).
 */

export interface StlReport {
  valid: boolean;
  problems: string[];
  triangleCount: number;
  vertexCount: number;
  bbox: { min: [number, number, number]; max: [number, number, number] };
  /** Volume from the divergence theorem; positive means outward-facing winding. */
  volumeMm3: number;
  surfaceAreaMm2: number;
  /** Number of edge-connected components (shells). */
  componentCount: number;
  degenerateTriangleCount: number;
  nonManifoldEdgeCount: number;
  openEdgeCount: number;
  inconsistentWindingEdgeCount: number;
}

const MIN_TRIANGLE_AREA_MM2 = 1e-9;

export function validateBinaryStl(bytes: Uint8Array): StlReport {
  const problems: string[] = [];
  const empty: StlReport = {
    valid: false,
    problems,
    triangleCount: 0,
    vertexCount: 0,
    bbox: { min: [0, 0, 0], max: [0, 0, 0] },
    volumeMm3: 0,
    surfaceAreaMm2: 0,
    componentCount: 0,
    degenerateTriangleCount: 0,
    nonManifoldEdgeCount: 0,
    openEdgeCount: 0,
    inconsistentWindingEdgeCount: 0,
  };
  if (bytes.length < STL_HEADER_BYTES + 4) {
    problems.push('file shorter than the STL header');
    return empty;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const count = view.getUint32(STL_HEADER_BYTES, true);
  if (bytes.length !== STL_HEADER_BYTES + 4 + count * STL_TRIANGLE_BYTES) {
    problems.push(`file size does not match triangle count ${count}`);
    return empty;
  }
  if (count === 0) {
    problems.push('no triangles');
    return empty;
  }

  // Weld by quantized coordinates.
  const q = 1 / NUMERICAL.stlVertexQuantumMm;
  const vertexIds = new Map<string, number>();
  const coords: number[] = [];
  const tris = new Uint32Array(count * 3);
  let offset = STL_HEADER_BYTES + 4;
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (let t = 0; t < count; t++) {
    offset += 12; // stored normal is ignored; winding is checked from the vertices
    for (let k = 0; k < 3; k++) {
      const x = view.getFloat32(offset, true);
      const y = view.getFloat32(offset + 4, true);
      const z = view.getFloat32(offset + 8, true);
      offset += 12;
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) {
        problems.push(`non-finite coordinate in triangle ${t}`);
        return { ...empty, triangleCount: count };
      }
      const key = `${Math.round(x * q)},${Math.round(y * q)},${Math.round(z * q)}`;
      let id = vertexIds.get(key);
      if (id === undefined) {
        id = vertexIds.size;
        vertexIds.set(key, id);
        coords.push(x, y, z);
      }
      tris[t * 3 + k] = id;
      if (x < min[0]) min[0] = x;
      if (y < min[1]) min[1] = y;
      if (z < min[2]) min[2] = z;
      if (x > max[0]) max[0] = x;
      if (y > max[1]) max[1] = y;
      if (z > max[2]) max[2] = z;
    }
    offset += 2;
  }

  // Edges: each directed edge (a->b) must appear exactly once and be matched by exactly one (b->a).
  const directed = new Map<number, number>();
  const vertexCount = vertexIds.size;
  const edgeKey = (a: number, b: number): number => a * vertexCount + b; // < 2^53 for our sizes
  let degenerate = 0;
  let volume = 0;
  let area = 0;
  const parent = new Int32Array(count).fill(-1);
  const find = (i: number): number => {
    let r = i;
    while (parent[r]! >= 0) r = parent[r]!;
    while (parent[i]! >= 0) {
      const next = parent[i]!;
      parent[i] = r;
      i = next;
    }
    return r;
  };
  const union = (a: number, b: number): void => {
    const ra = find(a);
    const rb = find(b);
    if (ra === rb) return;
    if (parent[ra]! > parent[rb]!) {
      parent[rb] = parent[rb]! + parent[ra]!;
      parent[ra] = rb;
    } else {
      parent[ra] = parent[ra]! + parent[rb]!;
      parent[rb] = ra;
    }
  };
  const edgeOwner = new Map<number, number>();
  for (let t = 0; t < count; t++) {
    const ia = tris[t * 3]!;
    const ib = tris[t * 3 + 1]!;
    const ic = tris[t * 3 + 2]!;
    const ax = coords[ia * 3]!,
      ay = coords[ia * 3 + 1]!,
      az = coords[ia * 3 + 2]!;
    const bx = coords[ib * 3]!,
      by = coords[ib * 3 + 1]!,
      bz = coords[ib * 3 + 2]!;
    const cx = coords[ic * 3]!,
      cy = coords[ic * 3 + 1]!,
      cz = coords[ic * 3 + 2]!;
    const nx = (by - ay) * (cz - az) - (bz - az) * (cy - ay);
    const ny = (bz - az) * (cx - ax) - (bx - ax) * (cz - az);
    const nz = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    const triArea = 0.5 * Math.hypot(nx, ny, nz);
    if (ia === ib || ib === ic || ia === ic || triArea < MIN_TRIANGLE_AREA_MM2) {
      degenerate++;
      continue;
    }
    area += triArea;
    volume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    for (const [a, b] of [
      [ia, ib],
      [ib, ic],
      [ic, ia],
    ] as const) {
      const k = edgeKey(a, b);
      directed.set(k, (directed.get(k) ?? 0) + 1);
      edgeOwner.set(k, t);
    }
  }

  // Classify every UNDIRECTED edge once, using c = uses a->b and r = uses b->a:
  //   c + r == 1           open edge (hole)
  //   c == 1 and r == 1    correct: two faces, opposite directions
  //   c == 2 or r == 2     two faces traversing the edge the same way: inconsistent winding
  //   c + r > 2            more than two faces on one edge: non-manifold
  let open = 0;
  let inconsistent = 0;
  let nonManifold = 0;
  for (const [k, c] of directed) {
    const a = Math.floor(k / vertexCount);
    const b = k % vertexCount;
    const r = directed.get(edgeKey(b, a)) ?? 0;
    if (a > b && r > 0) continue; // visit each undirected edge once (from the a < b side)
    if (c + r > 2) nonManifold++;
    else if (c + r === 1) open++;
    else if (c === 1 && r === 1) union(edgeOwner.get(k)!, edgeOwner.get(edgeKey(b, a))!);
    else inconsistent++;
  }
  let components = 0;
  for (let t = 0; t < count; t++) if (parent[t]! < 0) components++;

  if (degenerate > 0) problems.push(`${degenerate} degenerate triangle(s)`);
  if (open > 0) problems.push(`${open} open edge(s): mesh is not watertight`);
  if (nonManifold > 0) problems.push(`${nonManifold} non-manifold edge(s)`);
  if (inconsistent > 0) problems.push(`${inconsistent} edge(s) with inconsistent triangle winding`);
  if (!(volume > 0)) problems.push(`enclosed volume is not positive (${volume.toFixed(3)} mm^3)`);

  return {
    valid: problems.length === 0,
    problems,
    triangleCount: count,
    vertexCount,
    bbox: { min, max },
    volumeMm3: volume,
    surfaceAreaMm2: area,
    componentCount: components,
    degenerateTriangleCount: degenerate,
    nonManifoldEdgeCount: nonManifold,
    openEdgeCount: open,
    inconsistentWindingEdgeCount: inconsistent,
  };
}
