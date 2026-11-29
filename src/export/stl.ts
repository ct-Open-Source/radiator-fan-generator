import type { MeshData } from '../geometry/mesh';

/**
 * Binary STL (little endian). STL carries no unit; ALL coordinates are millimetres.
 *
 * Layout: 80-byte header, uint32 triangle count, then per triangle
 * normal (3 x float32), 3 vertices (9 x float32), uint16 attribute (0).
 * The header contains no timestamp so identical input yields identical bytes.
 */
export const STL_HEADER_BYTES = 80;
export const STL_TRIANGLE_BYTES = 50;

export function writeBinaryStl(mesh: MeshData, headerText: string): Uint8Array<ArrayBuffer> {
  const triangleCount = mesh.indices.length / 3;
  const buffer = new ArrayBuffer(STL_HEADER_BYTES + 4 + triangleCount * STL_TRIANGLE_BYTES);
  const bytes = new Uint8Array(buffer);
  const view = new DataView(buffer);
  const header = new TextEncoder().encode(headerText.slice(0, 79));
  bytes.set(header, 0);
  view.setUint32(STL_HEADER_BYTES, triangleCount, true);

  const p = mesh.positions;
  let offset = STL_HEADER_BYTES + 4;
  for (let t = 0; t < triangleCount; t++) {
    const a = mesh.indices[t * 3]! * 3;
    const b = mesh.indices[t * 3 + 1]! * 3;
    const c = mesh.indices[t * 3 + 2]! * 3;
    const ux = p[b]! - p[a]!;
    const uy = p[b + 1]! - p[a + 1]!;
    const uz = p[b + 2]! - p[a + 2]!;
    const vx = p[c]! - p[a]!;
    const vy = p[c + 1]! - p[a + 1]!;
    const vz = p[c + 2]! - p[a + 2]!;
    let nx = uy * vz - uz * vy;
    let ny = uz * vx - ux * vz;
    let nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len;
    ny /= len;
    nz /= len;
    for (const value of [
      nx,
      ny,
      nz,
      p[a]!,
      p[a + 1]!,
      p[a + 2]!,
      p[b]!,
      p[b + 1]!,
      p[b + 2]!,
      p[c]!,
      p[c + 1]!,
      p[c + 2]!,
    ]) {
      view.setFloat32(offset, value, true);
      offset += 4;
    }
    view.setUint16(offset, 0, true);
    offset += 2;
  }
  return bytes;
}
