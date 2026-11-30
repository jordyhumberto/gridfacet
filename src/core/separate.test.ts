import { describe, expect, it } from 'vitest';
import { vertexKey } from './key';
import { makePiece, volume, type Piece, type Vec3 } from './piece';
import { separatePiece } from './separate';
import { openLoops, uniqueVertices } from './vertices';

/** Un prisma vertical con la base dada (antihoraria vista desde arriba) y anillos a las alturas dadas. */
function column(base: [number, number][], heights: number[]): Piece {
  const at = ([x, z]: [number, number], y: number): Vec3 => [x, y, z];
  const faces: Vec3[][] = [];
  for (let h = 0; h + 1 < heights.length; h++) {
    base.forEach((p, i) => {
      const q = base[(i + 1) % base.length];
      faces.push([at(p, heights[h]), at(q, heights[h]), at(q, heights[h + 1]), at(p, heights[h + 1])]);
    });
  }
  faces.push(base.map((p) => at(p, heights[heights.length - 1])));
  faces.push([...base].reverse().map((p) => at(p, heights[0])));
  return makePiece(faces, 0xff0000);
}

const SQUARE: [number, number][] = [[0, 0], [0, 1], [1, 1], [1, 0]];
const ring = (base: [number, number][], y: number): string[] => base.map(([x, z]) => vertexKey([x, y, z]));

const expectSolid = (piece: Piece, size: number): void => {
  expect(openLoops(piece)).toEqual([]);
  expect(volume(piece)).toBeCloseTo(size);
};

describe('separar por un contorno', () => {
  it('parte una columna por su anillo en dos cuerpos cerrados', () => {
    const result = separatePiece(column(SQUARE, [0, 1, 3]), ring(SQUARE, 1));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expectSolid(result.part, 1);
    expectSolid(result.main, 2);
  });

  it('da igual el orden en que se elijan los vértices', () => {
    const [a, b, c, d] = ring(SQUARE, 1);
    const result = separatePiece(column(SQUARE, [0, 1, 3]), [a, c, b, d]);
    expect(result.ok).toBe(true);
    if (result.ok) expectSolid(result.part, 1);
  });

  it('traza el contorno por las caras que aún no estaban partidas', () => {
    // Un cubo partido por la diagonal vertical: dos aristas ya existen y las otras dos cruzan la tapa y el suelo.
    const cube = column(SQUARE, [0, 1]);
    const keys = [vertexKey([0, 0, 0]), vertexKey([0, 1, 0]), vertexKey([1, 1, 1]), vertexKey([1, 0, 1])];
    const result = separatePiece(cube, keys);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expectSolid(result.part, 0.5);
    expectSolid(result.main, 0.5);
  });

  it('sirve en una figura con partes hundidas', () => {
    const ell: [number, number][] = [[0, 0], [0, 2], [1, 2], [1, 1], [2, 1], [2, 0]];
    const result = separatePiece(column(ell, [0, 1, 2]), ring(ell, 1));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expectSolid(result.part, 3);
    expectSolid(result.main, 3);
  });

  it('la parte que se desprende no se queda en el grupo', () => {
    const piece = column(SQUARE, [0, 1, 3]);
    piece.group = 7;
    piece.layer = 2;
    const result = separatePiece(piece, ring(SQUARE, 1));
    expect(result.ok && [result.main.group, result.part.group, result.part.layer]).toEqual([7, undefined, 2]);
  });

  it('no separa si el contorno no cierra', () => {
    const piece = column(SQUARE, [0, 1, 3]);
    const far = [vertexKey([0, 0, 0]), vertexKey([0, 3, 0]), vertexKey([1, 3, 1])];
    expect(separatePiece(piece, far)).toEqual({ ok: false, reason: 'open' });
    expect(separatePiece(piece, ring(SQUARE, 1).slice(0, 2))).toEqual({ ok: false, reason: 'open' });
  });

  it('no separa una sola cara: quedaría una parte plana', () => {
    expect(separatePiece(column(SQUARE, [0, 1]), ring(SQUARE, 1))).toEqual({ ok: false, reason: 'flat' });
  });

  it('no cambia la pieza original', () => {
    const piece = column(SQUARE, [0, 1, 3]);
    const faces = piece.faces.length;
    separatePiece(piece, ring(SQUARE, 1));
    expect(piece.faces.length).toBe(faces);
    expect(uniqueVertices(piece).length).toBe(12);
  });
});
