import type { Manifold } from 'manifold-3d';

/** Plain, transferable triangle mesh in millimetres. Indices are CCW seen from outside. */
export interface MeshData {
  positions: Float32Array; // x,y,z interleaved
  indices: Uint32Array;
}

export interface BoundingBox {
  min: [number, number, number];
  max: [number, number, number];
}

export function meshFromManifold(m: Manifold): MeshData {
  const mesh = m.getMesh();
  const numProp = mesh.numProp;
  const vertexCount = mesh.vertProperties.length / numProp;
  const positions = new Float32Array(vertexCount * 3);
  for (let v = 0; v < vertexCount; v++) {
    positions[v * 3] = mesh.vertProperties[v * numProp]!;
    positions[v * 3 + 1] = mesh.vertProperties[v * numProp + 1]!;
    positions[v * 3 + 2] = mesh.vertProperties[v * numProp + 2]!;
  }
  return { positions, indices: Uint32Array.from(mesh.triVerts) };
}

export function boundingBox(mesh: MeshData): BoundingBox {
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < mesh.positions.length; i += 3) {
    for (let a = 0; a < 3; a++) {
      const v = mesh.positions[i + a]!;
      if (v < min[a]!) min[a] = v;
      if (v > max[a]!) max[a] = v;
    }
  }
  return { min, max };
}

/** Signed volume via the divergence theorem; positive for outward-facing CCW triangles. */
export function signedVolume(mesh: MeshData): number {
  let v = 0;
  const p = mesh.positions;
  const idx = mesh.indices;
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t]! * 3;
    const b = idx[t + 1]! * 3;
    const c = idx[t + 2]! * 3;
    v +=
      (p[a]! * (p[b + 1]! * p[c + 2]! - p[b + 2]! * p[c + 1]!) -
        p[a + 1]! * (p[b]! * p[c + 2]! - p[b + 2]! * p[c]!) +
        p[a + 2]! * (p[b]! * p[c + 1]! - p[b + 1]! * p[c]!)) /
      6;
  }
  return v;
}

/** Return a copy translated by (dx, dy, dz). */
export function translateMesh(mesh: MeshData, dx: number, dy: number, dz: number): MeshData {
  const positions = new Float32Array(mesh.positions.length);
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = mesh.positions[i]! + dx;
    positions[i + 1] = mesh.positions[i + 1]! + dy;
    positions[i + 2] = mesh.positions[i + 2]! + dz;
  }
  return { positions, indices: mesh.indices };
}

/** Triangles below this area (mm^2) count as degenerate in this clean-up. */
const COLLINEAR_AREA_MM2 = 1e-7;

function triangleArea(p: Float32Array, a: number, b: number, c: number): number {
  const ux = p[b * 3]! - p[a * 3]!;
  const uy = p[b * 3 + 1]! - p[a * 3 + 1]!;
  const uz = p[b * 3 + 2]! - p[a * 3 + 2]!;
  const vx = p[c * 3]! - p[a * 3]!;
  const vy = p[c * 3 + 1]! - p[a * 3 + 1]!;
  const vz = p[c * 3 + 2]! - p[a * 3 + 2]!;
  return 0.5 * Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx);
}

export interface CollinearFixResult {
  mesh: MeshData;
  fixed: number;
  /** Degenerate triangles that could not be flipped (kept; the STL validator will report them). */
  remaining: number;
}

/**
 * Removes zero-area triangles whose three vertices are collinear (b lies on the segment a-c).
 * They are legitimate in a boolean-operation result (they avoid a T-junction where another face
 * ends on the same edge) but are degenerate for slicers and for strict mesh validation.
 *
 * Fix: let N = (a, c, d) be the neighbour across the long edge. The directed edges of the pair
 * minus the internal edge form the quad a->b->c->d, which is re-triangulated by the diagonal b-d:
 * (a, b, d) and (b, c, d). No vertex moves; orientation and watertightness are preserved.
 */
export function fixCollinearTriangles(mesh: MeshData): CollinearFixResult {
  const p = mesh.positions;
  const tri: number[][] = [];
  for (let t = 0; t < mesh.indices.length; t += 3) {
    tri.push([mesh.indices[t]!, mesh.indices[t + 1]!, mesh.indices[t + 2]!]);
  }
  let fixed = 0;
  for (let pass = 0; pass < 4; pass++) {
    // directed edge -> triangle index
    const owner = new Map<string, number>();
    tri.forEach((t, i) => {
      for (let k = 0; k < 3; k++) owner.set(`${t[k]},${t[(k + 1) % 3]}`, i);
    });
    let changed = false;
    for (let i = 0; i < tri.length; i++) {
      const t = tri[i]!;
      if (t.length === 0 || triangleArea(p, t[0]!, t[1]!, t[2]!) >= COLLINEAR_AREA_MM2) continue;
      // find the longest edge (a, c); b is the opposite vertex
      let best = 0;
      let bestLen = -1;
      for (let k = 0; k < 3; k++) {
        const u = t[k]!;
        const v = t[(k + 1) % 3]!;
        const len = Math.hypot(
          p[u * 3]! - p[v * 3]!,
          p[u * 3 + 1]! - p[v * 3 + 1]!,
          p[u * 3 + 2]! - p[v * 3 + 2]!,
        );
        if (len > bestLen) {
          bestLen = len;
          best = k;
        }
      }
      const c0 = t[best]!; // edge c0 -> a0 ... name by direction: t[best] -> t[best+1]
      const a0 = t[(best + 1) % 3]!;
      const b = t[(best + 2) % 3]!; // opposite vertex, lies on the segment
      const j = owner.get(`${a0},${c0}`); // neighbour contains the reverse edge a0 -> c0
      if (j === undefined || j === i) continue;
      const n = tri[j]!;
      const idx = n.findIndex((v, k) => v === a0 && n[(k + 1) % 3] === c0);
      if (idx < 0) continue;
      const d = n[(idx + 2) % 3]!;
      if (
        triangleArea(p, a0, d, b) < COLLINEAR_AREA_MM2 ||
        triangleArea(p, d, c0, b) < COLLINEAR_AREA_MM2
      )
        continue;
      // t = (c0, a0, b): edges c0->a0, a0->b, b->c0 ; n = (a0, c0, d): edges a0->c0, c0->d, d->a0
      // remaining directed edges: a0->b, b->c0, c0->d, d->a0  =>  quad a0,b,c0,d
      tri[i] = [a0, b, d];
      tri[j] = [b, c0, d];
      fixed++;
      changed = true;
    }
    if (!changed) break;
  }
  const indices = new Uint32Array(tri.length * 3);
  tri.forEach((t, i) => indices.set(t, i * 3));
  const remaining = tri.filter(
    (t) => triangleArea(p, t[0]!, t[1]!, t[2]!) < COLLINEAR_AREA_MM2,
  ).length;
  return { mesh: { positions: mesh.positions, indices }, fixed, remaining };
}
