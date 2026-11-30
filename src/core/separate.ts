// Separar: parte una pieza por un contorno cerrado de vértices en dos piezas, cada una con su hueco tapado. Sirve también en mallas libres.
import { triangulateFace } from './convex';
import { vertexKey } from './key';
import { faceNormal, keepGroup, makePiece, type Piece, type PieceSegment, type Vec3 } from './piece';
import type { FaceTexture } from './texture';
import { connectVertices, faceWarp, uniqueVertices, WARP_TOLERANCE } from './vertices';

/** Por qué no se pudo: el contorno no cierra, no divide la pieza, o una de las partes quedaría plana (sin volumen). */
export type SeparateFailure = 'open' | 'nodivide' | 'flat';

export type SeparateResult = { ok: true; main: Piece; part: Piece } | { ok: false; reason: SeparateFailure };

const edgeId = (a: string, b: string): string => (a < b ? `${a}|${b}` : `${b}|${a}`);

const faceEdges = (face: Vec3[]): [string, string][] => face.map((p, i) => [vertexKey(p), vertexKey(face[(i + 1) % face.length])]);

const edgeSet = (piece: Piece): Set<string> => new Set(piece.faces.flatMap((face) => faceEdges(face).map(([a, b]) => edgeId(a, b))));

/** Tope de pasos al buscar un recorrido que pase por todos los vértices. */
const SEARCH_LIMIT = 20000;

/**
 * El orden en que el contorno pasa por todos los vértices elegidos y vuelve al primero. Cada paso va por una arista o cruza una cara.
 * Primero se prueba el orden en que se eligieron; si no cierra, se busca otro, prefiriendo las aristas.
 */
function findLoop(piece: Piece, keys: string[]): string[] | null {
  const edges = edgeSet(piece);
  const faces = piece.faces.map((face) => new Set(face.map(vertexKey)));
  const chords = new Map<string, boolean>();
  const crosses = (a: string, b: string): boolean => {
    const id = edgeId(a, b);
    let known = chords.get(id);
    if (known === undefined) {
      known = faces.some((face) => face.has(a) && face.has(b)) && connectVertices(piece, new Set([a, b])) !== null;
      chords.set(id, known);
    }
    return known;
  };
  const linked = (a: string, b: string): boolean => edges.has(edgeId(a, b)) || crosses(a, b);
  if (keys.every((key, i) => linked(key, keys[(i + 1) % keys.length]))) return keys;

  let steps = 0;
  const path = [keys[0]];
  const used = new Set(path);
  const walk = (): boolean => {
    if (path.length === keys.length) return linked(path[path.length - 1], path[0]);
    if (++steps > SEARCH_LIMIT) return false;
    const at = path[path.length - 1];
    const rest = keys.filter((k) => !used.has(k));
    for (const next of [...rest.filter((k) => edges.has(edgeId(at, k))), ...rest.filter((k) => !edges.has(edgeId(at, k)) && crosses(at, k))]) {
      path.push(next);
      used.add(next);
      if (walk()) return true;
      path.pop();
      used.delete(next);
    }
    return false;
  };
  return walk() ? path : null;
}

/** Los grupos de caras que quedan unidas entre sí sin pasar por el contorno. */
function sides(piece: Piece, cut: ReadonlySet<string>): number[][] {
  const byEdge = new Map<string, number[]>();
  piece.faces.forEach((face, i) => {
    for (const [a, b] of faceEdges(face)) {
      const id = edgeId(a, b);
      if (!cut.has(id)) byEdge.set(id, [...(byEdge.get(id) ?? []), i]);
    }
  });
  const seen = new Set<number>();
  const groups: number[][] = [];
  piece.faces.forEach((_, start) => {
    if (seen.has(start)) return;
    seen.add(start);
    const group = [start];
    for (let n = 0; n < group.length; n++) {
      for (const [a, b] of faceEdges(piece.faces[group[n]])) {
        for (const other of byEdge.get(edgeId(a, b)) ?? []) {
          if (seen.has(other)) continue;
          seen.add(other);
          group.push(other);
        }
      }
    }
    groups.push(group);
  });
  return groups;
}

const area = (face: Vec3[]): number => Math.hypot(...faceNormal(face)) / 2;

/** ¿Están todos los puntos de estas caras en un mismo plano? */
function isFlat(faces: Vec3[][]): boolean {
  const widest = faces.reduce((best, face) => (area(face) > area(best) ? face : best), faces[0]);
  const n = faceNormal(widest);
  const length = Math.hypot(...n);
  if (length < 1e-9) return true;
  const o = widest[0];
  return faces.every((face) => face.every((p) => Math.abs((p[0] - o[0]) * n[0] + (p[1] - o[1]) * n[1] + (p[2] - o[2]) * n[2]) / length < WARP_TOLERANCE));
}

/** La tapa del hueco: una sola cara si el contorno es plano; si no, triángulos. */
const cap = (ring: Vec3[]): Vec3[][] => (ring.length > 3 && faceWarp(ring) > WARP_TOLERANCE ? triangulateFace(ring).map((t) => t.map((i) => ring[i])) : [ring]);

/** La pieza formada por unas caras de `source` más la tapa. */
function build(source: Piece, indices: number[], caps: Vec3[][], segments: PieceSegment[]): Piece {
  const faces = [...indices.map((i) => source.faces[i]), ...caps];
  const colors = [...indices.map((i) => source.faceColors?.[i] ?? source.color), ...caps.map(() => source.color)];
  const textures: (FaceTexture | null)[] = [...indices.map((i) => source.faceTextures?.[i] ?? null), ...caps.map(() => null)];
  const flags = [...indices.map((i) => source.faceFlags?.[i] ?? 0), ...caps.map(() => 0)];
  return keepGroup(makePiece(faces, source.color, colors, source.faceTextures ? textures : undefined, flags, segments.length > 0 ? segments : undefined), source);
}

/**
 * Separa `piece` por el contorno que pasa por los vértices `chosen` (en el orden en que se eligieron). La parte más pequeña sale como pieza
 * aparte, sin grupo para poder moverla sola; la otra se queda con el grupo de la original.
 */
export function separatePiece(piece: Piece, chosen: readonly string[]): SeparateResult {
  const present = new Set(uniqueVertices(piece).map(vertexKey));
  const keys = [...new Set(chosen)].filter((key) => present.has(key));
  if (keys.length < 3) return { ok: false, reason: 'open' };
  const loop = findLoop(piece, keys);
  if (!loop) return { ok: false, reason: 'open' };

  // Donde el contorno cruza una cara, se parte la cara para que pase por una arista.
  let current = piece;
  for (let i = 0; i < loop.length; i++) {
    const a = loop[i];
    const b = loop[(i + 1) % loop.length];
    if (edgeSet(current).has(edgeId(a, b))) continue;
    const split = connectVertices(current, new Set([a, b]));
    if (!split) return { ok: false, reason: 'open' };
    current = split.piece;
  }

  const pairs = loop.map((a, i) => [a, loop[(i + 1) % loop.length]] as const);
  const cut = new Set(pairs.map(([a, b]) => edgeId(a, b)));
  const users = (indices: number[], id: string): number => indices.reduce((n, i) => n + faceEdges(current.faces[i]).filter(([a, b]) => edgeId(a, b) === id).length, 0);
  const all = current.faces.map((_, i) => i);
  // Una parte sirve si su borde pasa una vez por cada lado del contorno y al otro lado queda algo.
  const candidates = sides(current, cut)
    .filter((group) => [...cut].every((id) => users(group, id) === 1 && users(all, id) > 1))
    .sort((a, b) => a.reduce((s, i) => s + area(current.faces[i]), 0) - b.reduce((s, i) => s + area(current.faces[i]), 0));
  if (candidates.length === 0) return { ok: false, reason: 'nodivide' };
  const own = candidates[0];
  const rest = all.filter((i) => !own.includes(i));

  const position = new Map(uniqueVertices(current).map((p) => [vertexKey(p), p]));
  const ring = loop.map((key) => position.get(key)!);
  // La tapa recorre cada arista al revés que la cara que ya la usa, para mirar hacia fuera.
  const forward = own.some((i) => faceEdges(current.faces[i]).some(([a, b]) => a === loop[0] && b === loop[1]));
  const back = [...ring].reverse();
  const ownCap = cap(forward ? back : ring);
  const restCap = cap(forward ? ring : back);

  const flatSide = (indices: number[], caps: Vec3[][]): boolean => isFlat([...indices.map((i) => current.faces[i]), ...caps]);
  if (flatSide(own, ownCap) || flatSide(rest, restCap)) return { ok: false, reason: 'flat' };

  const ownKeys = new Set(own.flatMap((i) => current.faces[i].map(vertexKey)));
  const restKeys = new Set(rest.flatMap((i) => current.faces[i].map(vertexKey)));
  const ownSegments: PieceSegment[] = [];
  const restSegments: PieceSegment[] = [];
  for (const segment of current.segments ?? []) {
    const ends = segment.map(vertexKey);
    const goesWithOwn = ends.some((k) => ownKeys.has(k)) && !ends.some((k) => restKeys.has(k));
    (goesWithOwn ? ownSegments : restSegments).push(segment);
  }

  const part = build(current, own, ownCap, ownSegments);
  delete part.group;
  delete part.groupName;
  return { ok: true, main: build(current, rest, restCap, restSegments), part };
}
