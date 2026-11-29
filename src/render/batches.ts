import { vertexKey } from '../core/key';
import * as THREE from 'three';
import { triangulateFace } from '../core/convex';
import { FACE_BEHIND, FACE_DOUBLE, FACE_UNLIT, faceColorOf, piecePoints, type Piece } from '../core/piece';
import { allowUnlit, edgeKey, faceVertexNormals, smoothEdges } from './shading';
import { vertexMaterial, wireColor } from './meshes';
import type { Visible } from '../core/viewParts';

/** Lado de cada zona, en celdas. Cambiar una pieza solo reconstruye la malla de su zona. */
const CHUNK_SIZE = 8;
const OUTLINE = new THREE.Color(0x14161b);

interface Chunk {
  pieces: Map<number, Piece>;
  mesh: THREE.Mesh;
  /** Las caras al fondo: se dibujan antes que todo y sin escribir profundidad. */
  behind: THREE.Mesh;
  behindOwners: Int32Array;
  outline: THREE.LineSegments;
  points: THREE.Points;
  /** Para cada triángulo de la malla, la pieza a la que pertenece. */
  owners: Int32Array;
  dirty: boolean;
}

/**
 * Dibuja muchas piezas con pocas llamadas a la GPU: las agrupa por zonas y funde cada zona en una
 * sola malla con colores por vértice y un solo juego de contornos. Las llamadas de dibujo pasan a
 * depender del número de zonas y no del de piezas.
 */
export class PieceBatches {
  readonly group = new THREE.Group();

  private chunks = new Map<string, Chunk>();
  private chunkOf = new Map<number, string>();
  private material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0 });
  private behindMaterial = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0, depthWrite: false });
  private lineMaterial = new THREE.LineBasicMaterial({ vertexColors: true });
  private pointMaterial = vertexMaterial(0xe6e8ee);
  private view: Visible = { faces: true, edges: true, vertices: false };

  constructor() {
    allowUnlit(this.material);
    allowUnlit(this.behindMaterial);
  }

  private smooth = false;

  setSmooth(on: boolean): void {
    if (on === this.smooth) return;
    this.smooth = on;
    for (const chunk of this.chunks.values()) chunk.dirty = true;
  }

  /** Qué se dibuja. Las caras ocultas siguen siendo apuntables; sin ellas, las aristas toman el color de cada pieza. */
  setView(view: Visible): void {
    if (view.faces === this.view.faces && view.edges === this.view.edges && view.vertices === this.view.vertices) return;
    this.view = view;
    for (const chunk of this.chunks.values()) chunk.dirty = true;
  }

  add(piece: Piece): void {
    const key = chunkKey(piece);
    let chunk = this.chunks.get(key);
    if (!chunk) {
      chunk = this.createChunk();
      this.chunks.set(key, chunk);
    }
    chunk.pieces.set(piece.id, piece);
    chunk.dirty = true;
    this.chunkOf.set(piece.id, key);
  }

  remove(id: number): void {
    const key = this.chunkOf.get(id);
    if (key === undefined) return;
    this.chunkOf.delete(id);
    const chunk = this.chunks.get(key)!;
    chunk.pieces.delete(id);
    chunk.dirty = true;
  }

  has(id: number): boolean {
    return this.chunkOf.has(id);
  }

  /** Mallas que conviene usar al apuntar con el ratón. */
  meshes(): THREE.Mesh[] {
    return [...this.chunks.values()].flatMap((chunk) => [chunk.mesh, chunk.behind]);
  }

  /** Pieza a la que pertenece un impacto sobre una de las mallas de lotes. */
  pieceIdAt(hit: THREE.Intersection): number | undefined {
    const chunk = [...this.chunks.values()].find((c) => c.mesh === hit.object || c.behind === hit.object);
    if (!chunk || hit.faceIndex == null) return undefined;
    return (chunk.mesh === hit.object ? chunk.owners : chunk.behindOwners)[hit.faceIndex];
  }

  /** Reconstruye las zonas que cambiaron desde la última vez. */
  flush(): void {
    for (const [key, chunk] of this.chunks) {
      if (!chunk.dirty) continue;
      chunk.dirty = false;
      if (chunk.pieces.size === 0) {
        this.group.remove(chunk.mesh, chunk.behind, chunk.outline, chunk.points);
        chunk.mesh.geometry.dispose();
        chunk.behind.geometry.dispose();
        chunk.outline.geometry.dispose();
        chunk.points.geometry.dispose();
        this.chunks.delete(key);
        continue;
      }
      this.rebuild(chunk);
    }
  }

  private createChunk(): Chunk {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), this.material);
    const outline = new THREE.LineSegments(new THREE.BufferGeometry(), this.lineMaterial);
    const points = new THREE.Points(new THREE.BufferGeometry(), this.pointMaterial);
    const behind = new THREE.Mesh(new THREE.BufferGeometry(), this.behindMaterial);
    behind.renderOrder = -1;
    this.group.add(mesh, behind, outline, points);
    return { pieces: new Map(), mesh, behind, behindOwners: new Int32Array(0), outline, points, owners: new Int32Array(0), dirty: true };
  }

  private rebuild(chunk: Chunk): void {
    const positions: number[] = [];
    const normals: number[] = [];
    const colors: number[] = [];
    const unlit: number[] = [];
    const owners: number[] = [];
    const behindPositions: number[] = [];
    const behindNormals: number[] = [];
    const behindColors: number[] = [];
    const behindUnlit: number[] = [];
    const behindOwners: number[] = [];
    const linePositions: number[] = [];
    const lineColors: number[] = [];
    const vertexPositions: number[] = [];
    const color = new THREE.Color();
    const line = new THREE.Color();

    for (const piece of chunk.pieces.values()) {
      const edge = this.view.faces ? OUTLINE : line.set(wireColor(piece.color));
      const vertexNormals = faceVertexNormals(piece, this.smooth);
      const hideEdges = this.smooth && this.view.faces ? smoothEdges(piece) : null;
      const seen = new Set<string>();
      for (const [faceIndex, face] of piece.faces.entries()) {
        color.set(faceColorOf(piece, faceIndex));
        const flags = piece.faceFlags?.[faceIndex] ?? 0;
        const toBehind = (flags & FACE_BEHIND) !== 0;
        const [P, N, C, U, O] = toBehind ? [behindPositions, behindNormals, behindColors, behindUnlit, behindOwners] : [positions, normals, colors, unlit, owners];
        for (const triangle of triangulateFace(face)) {
          for (const back of flags & FACE_DOUBLE ? [false, true] : [false]) {
            for (const v of back ? [...triangle].reverse() : triangle) {
              const p = face[v];
              const n = vertexNormals[faceIndex][v];
              P.push(p[0], p[1], p[2]);
              N.push(back ? -n[0] : n[0], back ? -n[1] : n[1], back ? -n[2] : n[2]);
              C.push(color.r, color.g, color.b);
              U.push(flags & FACE_UNLIT ? 1 : 0);
            }
            O.push(piece.id);
          }
        }
        for (let i = 0; i < face.length; i++) {
          const a = face[i];
          const b = face[(i + 1) % face.length];
          if (!hideEdges?.has(edgeKey(a, b))) {
            linePositions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
            lineColors.push(edge.r, edge.g, edge.b, edge.r, edge.g, edge.b);
          }
          if (this.view.vertices) {
            const key = vertexKey(a);
            if (!seen.has(key)) {
              seen.add(key);
              vertexPositions.push(a[0], a[1], a[2]);
            }
          }
        }
      }
      // Los segmentos sueltos son líneas del color del contorno de la pieza; no producen triángulos.
      for (const [a, b] of piece.segments ?? []) {
        linePositions.push(a[0], a[1], a[2], b[0], b[1], b[2]);
        lineColors.push(edge.r, edge.g, edge.b, edge.r, edge.g, edge.b);
        if (this.view.vertices) {
          for (const p of [a, b]) {
            const key = vertexKey(p);
            if (seen.has(key)) continue;
            seen.add(key);
            vertexPositions.push(p[0], p[1], p[2]);
          }
        }
      }
    }

    chunk.owners = Int32Array.from(owners);
    replaceGeometry(chunk.mesh, { position: positions, normal: normals, color: colors }, { unlit });
    chunk.behindOwners = Int32Array.from(behindOwners);
    replaceGeometry(chunk.behind, { position: behindPositions, normal: behindNormals, color: behindColors }, { unlit: behindUnlit });
    replaceGeometry(chunk.outline, { position: linePositions, color: lineColors });
    replaceGeometry(chunk.points, { position: vertexPositions });
    chunk.mesh.visible = this.view.faces;
    chunk.behind.visible = this.view.faces;
    chunk.outline.visible = this.view.edges;
    chunk.points.visible = this.view.vertices;
  }
}

function replaceGeometry(object: THREE.Mesh | THREE.LineSegments | THREE.Points, attributes: Record<string, number[]>, scalars: Record<string, number[]> = {}): void {
  const geometry = new THREE.BufferGeometry();
  for (const [name, values] of Object.entries(attributes)) {
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 3));
  }
  for (const [name, values] of Object.entries(scalars)) {
    geometry.setAttribute(name, new THREE.Float32BufferAttribute(values, 1));
  }
  geometry.computeBoundingSphere();
  object.geometry.dispose();
  object.geometry = geometry;
}

function chunkKey(piece: Piece): string {
  let x = 0;
  let y = 0;
  let z = 0;
  let count = 0;
  for (const p of piecePoints(piece)) {
    x += p[0];
    y += p[1];
    z += p[2];
    count++;
  }
  const c = (v: number) => Math.floor(v / count / CHUNK_SIZE);
  return `${c(x)},${c(y)},${c(z)}`;
}
