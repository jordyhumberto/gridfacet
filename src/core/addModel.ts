// Agregar modelo: las piezas de un proyecto guardado, listas para sumarse a las de ahora como un grupo.
import { withGroup, type Piece, type Vec3 } from './piece';
import { boundsOf, translatePiece } from './transform';

/** Los pasos de la rejilla de movimiento en X y Z: el modelo se desplaza en múltiplos para no sacar sus vértices de ella. */
const STEP = 0.25;

export interface Insert {
  added: Piece[];
  marks: Vec3[];
  /** Lo que se desplazó el modelo respecto a como estaba guardado. */
  offset: Vec3;
}

/** El nombre del archivo sin su extensión (`.gridfacet.json`, `.novoxel.json`, `.json`). */
export const modelName = (fileName: string): string => fileName.replace(/(\.(gridfacet|novoxel|polygrid))?\.json$/i, '').trim() || 'Modelo';

/**
 * Las piezas del proyecto, juntas en un solo grupo y puestas con su centro (en X y Z) en `center` y su base en el suelo.
 * Las capas, la animación, las referencias y el tamaño de sala del archivo se dejan: las piezas van a la capa activa. Devuelve null si no hay piezas.
 */
export function insertModel(project: { pieces: Piece[]; marks: Vec3[] }, fileName: string, center: [number, number], group: number): Insert | null {
  const box = boundsOf(project.pieces);
  if (!box) return null;
  const snap = (value: number): number => Math.round(value / STEP) * STEP;
  const offset: Vec3 = [snap(center[0] - (box.min[0] + box.max[0]) / 2), -box.min[1], snap(center[1] - (box.min[2] + box.max[2]) / 2)];
  const name = modelName(fileName).slice(0, 60);
  const added = project.pieces.map((piece) => {
    const copy = withGroup(translatePiece(piece, ...offset), group, name);
    // Sin capa propia, el modelo toma la capa activa al sumarse.
    delete copy.layer;
    return copy;
  });
  const marks = project.marks.map((p): Vec3 => [p[0] + offset[0], p[1] + offset[1], p[2] + offset[2]]);
  return { added, marks, offset };
}
