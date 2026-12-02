import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { insertModel, modelName } from './addModel';
import { makePiece, type Piece, type Vec3 } from './piece';
import { boundsOf } from './transform';

function cube(x: number, y: number, z: number, size = 1): Piece {
  const [a, b]: [Vec3, Vec3] = [[x, y, z], [x + size, y + size, z + size]];
  const v = (i: number, j: number, k: number): Vec3 => [i ? b[0] : a[0], j ? b[1] : a[1], k ? b[2] : a[2]];
  return makePiece(
    [
      [v(0, 0, 0), v(0, 1, 0), v(1, 1, 0), v(1, 0, 0)],
      [v(0, 0, 1), v(1, 0, 1), v(1, 1, 1), v(0, 1, 1)],
      [v(0, 0, 0), v(0, 0, 1), v(0, 1, 1), v(0, 1, 0)],
      [v(1, 0, 0), v(1, 1, 0), v(1, 1, 1), v(1, 0, 1)],
      [v(0, 0, 0), v(1, 0, 0), v(1, 0, 1), v(0, 0, 1)],
      [v(0, 1, 0), v(0, 1, 1), v(1, 1, 1), v(1, 1, 0)],
    ],
    0xff0000,
  );
}

describe('agregar modelo', () => {
  const saved = (): Piece[] => {
    const a = cube(10, 2, 10);
    const b = cube(11, 2, 10);
    a.group = 3;
    b.layer = 4;
    return [a, b];
  };

  it('junta todas las piezas en un grupo con el nombre del archivo', () => {
    const result = insertModel({ pieces: saved(), marks: [] }, 'mi-casa.gridfacet.json', [0, 0], 99)!;
    expect(result.added).toHaveLength(2);
    expect(result.added.map((p) => [p.group, p.groupName])).toEqual([[99, 'mi-casa'], [99, 'mi-casa']]);
  });

  it('pone el centro donde se pide, en pasos de ¼, y la base en el suelo', () => {
    const result = insertModel({ pieces: saved(), marks: [] }, 'x.json', [3.1, -2.4], 1)!;
    const box = boundsOf(result.added)!;
    expect(box.min[1]).toBeCloseTo(0);
    // El desplazamiento es múltiplo de ¼ (para no sacar los vértices de la rejilla): el centro queda a menos de 1/8 de lo pedido.
    expect(Math.abs((box.min[0] + box.max[0]) / 2 - 3.1)).toBeLessThanOrEqual(0.125);
    expect(Math.abs((box.min[2] + box.max[2]) / 2 + 2.4)).toBeLessThanOrEqual(0.125);
    expect(result.offset[0] % 0.25).toBeCloseTo(0);
  });

  it('las piezas nuevas no repiten id ni capa, y el original no cambia', () => {
    const pieces = saved();
    const result = insertModel({ pieces, marks: [] }, 'x.json', [0, 0], 1)!;
    expect(new Set([...pieces, ...result.added].map((p) => p.id)).size).toBe(4);
    expect(result.added.every((p) => p.layer === undefined)).toBe(true);
    expect(pieces[1].layer).toBe(4);
    expect(boundsOf(pieces)!.min).toEqual([10, 2, 10]);
  });

  it('lleva consigo los puntos de referencia', () => {
    const result = insertModel({ pieces: saved(), marks: [[10, 2, 10]] }, 'x.json', [0, 0], 1)!;
    const [dx, dy, dz] = result.offset;
    expect(result.marks).toEqual([[10 + dx, 2 + dy, 10 + dz]]);
  });

  it('un proyecto sin piezas no agrega nada', () => {
    expect(insertModel({ pieces: [], marks: [] }, 'x.json', [0, 0], 1)).toBeNull();
  });

  it('quita la extensión al nombre', () => {
    expect(['a.gridfacet.json', 'b.novoxel.json', 'c.json', '.json'].map(modelName)).toEqual(['a', 'b', 'c', 'Modelo']);
  });

  it('la página tiene el botón', () => {
    expect(html).toContain('id="addModel"');
  });
});
