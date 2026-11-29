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
