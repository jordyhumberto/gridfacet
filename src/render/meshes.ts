import { vertexKey } from '../core/key';
import * as THREE from 'three';
import { triangulateFace } from '../core/convex';
import { FACE_BEHIND, FACE_DOUBLE, FACE_UNLIT, faceColorOf, piecePoints, type Piece } from '../core/piece';
import type { Visible } from '../core/viewParts';
import { allowUnlit, edgeKey, faceVertexNormals, smoothEdges } from './shading';

/** Geometría sin indexar con normales planas; cada cara se triangula (en abanico si es convexa). */
export function pieceGeometry(piece: Piece, behind = false): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const unlit: number[] = [];
  const paint = new THREE.Color();
  const vertexNormals = faceVertexNormals(piece, smoothShading);
  for (const [faceIndex, face] of piece.faces.entries()) {
    paint.set(faceColorOf(piece, faceIndex));
    const flags = piece.faceFlags?.[faceIndex] ?? 0;
    // Las caras al fondo van en su propia malla (ver createPieceObject).
    if (!!(flags & FACE_BEHIND) !== behind) continue;
    for (const triangle of triangulateFace(face)) {
      // Con doble cara, el mismo triángulo se repite del revés (y con la normal invertida) para verse por detrás.
      for (const back of flags & FACE_DOUBLE ? [false, true] : [false]) {
        for (const v of back ? [...triangle].reverse() : triangle) {
          const p = face[v];
          const n = vertexNormals[faceIndex][v];
          positions.push(p[0], p[1], p[2]);
          normals.push(back ? -n[0] : n[0], back ? -n[1] : n[1], back ? -n[2] : n[2]);
          colors.push(paint.r, paint.g, paint.b);
          unlit.push(flags & FACE_UNLIT ? 1 : 0);
        }
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  // Solo se usa si la pieza tiene caras pintadas (ver createPieceObject).
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setAttribute('unlit', new THREE.Float32BufferAttribute(unlit, 1));
  return geometry;
}

/** Qué se dibuja de cada pieza. Sin caras, las aristas toman el color de la pieza. */
let view: Visible = { faces: true, edges: true, vertices: false };
export const setViewVisible = (next: Visible): void => {
  view = next;
};

/** Sombreado suave: las caras vecinas que forman poco ángulo comparten normales y se ven redondeadas. */
let smoothShading = false;
export const setSmoothShading = (on: boolean): void => {
  smoothShading = on;
};
export const isSmoothShading = (): boolean => smoothShading;

const OUTLINE_COLOR = 0x14161b;
const POINT_COLOR = 0xe6e8ee;

/** Color de las aristas en la vista de líneas: el de la pieza, aclarado para que se vea sobre el fondo oscuro. */
export function wireColor(color: number): number {
  return new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.35).getHex();
}

export function pieceOutline(piece: Piece, color = OUTLINE_COLOR): THREE.LineSegments {
  const points: number[] = [];
  const hide = smoothShading && view.faces ? smoothEdges(piece) : null;
  for (const face of piece.faces) {
    for (let i = 0; i < face.length; i++) {
      const a = face[i];
      const b = face[(i + 1) % face.length];
      if (hide?.has(edgeKey(a, b))) continue;
      points.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    }
  }
  // Los segmentos sueltos se dibujan como líneas, con el mismo color que el contorno (no producen triángulos).
  for (const [a, b] of piece.segments ?? []) points.push(a[0], a[1], a[2], b[0], b[1], b[2]);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const lines = new THREE.LineSegments(geometry, new THREE.LineBasicMaterial({ color }));
  lines.userData.baseColor = color;
  return lines;
}

/** Un punto por vértice distinto de la pieza. */
export function pieceVertices(piece: Piece): THREE.Points {
  const seen = new Set<string>();
  const positions: number[] = [];
  for (const p of piecePoints(piece)) {
    const key = vertexKey(p);
    if (seen.has(key)) continue;
    seen.add(key);
    positions.push(p[0], p[1], p[2]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return new THREE.Points(geometry, vertexMaterial(POINT_COLOR));
}

/** Puntos de vértice: se acercan un poco a la cámara (sin moverse en pantalla) para que su propia cara no los corte por la mitad. */
export function vertexMaterial(color: number): THREE.PointsMaterial {
  const material = new THREE.PointsMaterial({ color, size: 5, sizeAttenuation: false });
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n  mvPosition.xyz *= 0.9940;\n  gl_Position = projectionMatrix * mvPosition;`);
  };
  return material;
}

/** Malla con contorno; `userData.pieceId` permite volver de un clic a la pieza. */
export function createPieceObject(piece: Piece, ghost = false): THREE.Group {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    // Con caras pintadas, el color sale de la geometría (un color por cara).
    color: piece.faceColors ? 0xffffff : piece.color,
    vertexColors: piece.faceColors !== undefined,
    roughness: 0.7,
    metalness: 0,
    transparent: ghost,
    opacity: ghost ? 0.5 : 1,
    // Los fantasmas se superponen a caras existentes; el desplazamiento evita el parpadeo.
    polygonOffset: ghost,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  allowUnlit(material);
  const mesh = new THREE.Mesh(pieceGeometry(piece), material);
  mesh.userData.pieceId = piece.id;
  // Las caras al fondo se dibujan primero y sin escribir profundidad, así quedan siempre debajo de lo demás.
  let behindMesh: THREE.Mesh | null = null;
  if (piece.faceFlags?.some((f) => f & FACE_BEHIND)) {
    const behindMaterial = material.clone();
    behindMaterial.depthWrite = false;
    allowUnlit(behindMaterial);
    behindMesh = new THREE.Mesh(pieceGeometry(piece, true), behindMaterial);
    behindMesh.renderOrder = -1;
    behindMesh.userData.pieceId = piece.id;
  }
  // Los fantasmas y avisos (vistas previas) conservan sus caras y su contorno sea cual sea la vista.
  const faces = ghost || view.faces;
  mesh.visible = faces;
  if (behindMesh) {
    behindMesh.visible = faces;
    group.add(behindMesh);
  }
  const outline = pieceOutline(piece, faces ? OUTLINE_COLOR : wireColor(piece.color));
  outline.visible = ghost || view.edges;
  group.add(mesh, outline);
  if (view.vertices && !ghost) group.add(pieceVertices(piece));
  group.userData.pieceId = piece.id;
  return group;
}

/** Tiñe la pieza y su contorno para marcarla como seleccionada. */
export function setHighlight(object: THREE.Object3D, on: boolean): void {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) {
      (child.material as THREE.MeshStandardMaterial).emissive.setHex(on ? 0x5a3d00 : 0x000000);
    } else if (child instanceof THREE.LineSegments) {
      (child.material as THREE.LineBasicMaterial).color.setHex(on ? 0xffb020 : (child.userData.baseColor as number) ?? OUTLINE_COLOR);
    } else if (child instanceof THREE.Points) {
      (child.material as THREE.PointsMaterial).color.setHex(on ? 0xffb020 : POINT_COLOR);
    }
  });
}

export function disposeObject(object: THREE.Object3D): void {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line || child instanceof THREE.Points) {
      child.geometry.dispose();
      const material = child.material;
      (Array.isArray(material) ? material : [material]).forEach((m) => m.dispose());
    }
  });
}
