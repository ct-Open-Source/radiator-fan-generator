import { describe, expect, it } from 'vitest';
import { writeBinaryStl } from '../../src/export/stl';
import { validateBinaryStl } from '../../src/export/validateStl';
import { fixCollinearTriangles, signedVolume, type MeshData } from '../../src/geometry/mesh';

/** A unit-ish box whose top face is split along its edge so that one triangle is collinear. */
function boxWithCollinearSliver(): MeshData {
  // 8 box corners + one extra vertex E in the middle of the top-front edge (z=1, y=0), x=1.
  const positions = new Float32Array([
    0,
    0,
    0, // 0
    2,
    0,
    0, // 1
    2,
    2,
    0, // 2
    0,
    2,
    0, // 3
    0,
    0,
    1, // 4
    2,
    0,
    1, // 5
    2,
    2,
    1, // 6
    0,
    2,
    1, // 7
    1,
    0,
    1, // 8 : on the edge 4-5
  ]);
  const indices = new Uint32Array([
    // bottom (normal -z): 0,3,2 / 0,2,1
    0,
    3,
    2,
    0,
    2,
    1,
    // top (normal +z) with the extra vertex 8: triangle (4,8,5) is degenerate; neighbours fan from 7/6
    4,
    8,
    5, // collinear sliver
    4,
    5,
    6, // covers the rest, shares long edge 4-5? no: keep topology valid below
    4,
    6,
    7,
    // front (y=0, normal -y): 0,1,5 / 0,5,4 -> must use vertex 8 to stay T-junction free
    0,
    1,
    5,
    0,
    5,
    8,
    0,
    8,
    4,
    // back (y=2, normal +y): 3,7,6 / 3,6,2
    3,
    7,
    6,
    3,
    6,
    2,
    // left (x=0, normal -x): 0,4,7 / 0,7,3
    0,
    4,
    7,
    0,
    7,
    3,
    // right (x=2, normal +x): 1,2,6 / 1,6,5
    1,
    2,
    6,
    1,
    6,
    5,
  ]);
  return { positions, indices };
}

describe('collinear triangle clean-up', () => {
  it('turns a zero-area collinear triangle into proper triangles without moving vertices', () => {
    const mesh = boxWithCollinearSliver();
    const before = validateBinaryStl(writeBinaryStl(mesh, 't'));
    expect(before.degenerateTriangleCount).toBeGreaterThan(0);
    const result = fixCollinearTriangles(mesh);
    expect(result.fixed).toBeGreaterThan(0);
    expect(result.remaining).toBe(0);
    expect(Array.from(result.mesh.positions)).toEqual(Array.from(mesh.positions));
    const after = validateBinaryStl(writeBinaryStl(result.mesh, 't'));
    expect(after.problems).toEqual([]);
    expect(after.componentCount).toBe(1);
    expect(signedVolume(result.mesh)).toBeCloseTo(signedVolume(mesh), 9);
    expect(signedVolume(result.mesh)).toBeCloseTo(2 * 2 * 1, 6);
  });

  it('leaves a clean mesh untouched', () => {
    const clean: MeshData = {
      positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]),
      indices: new Uint32Array([0, 2, 1, 0, 1, 3, 1, 2, 3, 0, 3, 2]),
    };
    const r = fixCollinearTriangles(clean);
    expect(r.fixed).toBe(0);
    expect(Array.from(r.mesh.indices)).toEqual(Array.from(clean.indices));
  });
});
