// Qué se ve de las piezas: caras, segmentos y vértices. Es solo la vista; no cambia el modelo ni lo que se exporta.

export type ViewPart = 'faces' | 'edges' | 'vertices';

export interface ViewParts {
  faces: boolean;
  edges: boolean;
  /** Los vértices fuera del modo Malla. */
  vertices: boolean;
  /** Los vértices en el modo Malla, donde de entrada se ven porque son con lo que se edita. */
  meshVertices: boolean;
}

export type Visible = Record<ViewPart, boolean>;

export const SOLID_VIEW: ViewParts = { faces: true, edges: true, vertices: false, meshVertices: true };
export const LINES_VIEW: ViewParts = { faces: false, edges: true, vertices: true, meshVertices: true };

/** Lo que se ve en un modo. Si al cambiar de modo no quedara nada, vuelven las caras para no perder las piezas de vista. */
export function visibleParts(parts: ViewParts, mesh: boolean): Visible {
  const vertices = mesh ? parts.meshVertices : parts.vertices;
  return { faces: parts.faces || (!parts.edges && !vertices), edges: parts.edges, vertices };
}

/** Marca o desmarca una casilla; `null` si con eso no quedaría nada a la vista. */
export function setViewPart(parts: ViewParts, mesh: boolean, part: ViewPart, on: boolean): ViewParts | null {
  const seen = { ...visibleParts(parts, mesh), [part]: on };
  if (!seen.faces && !seen.edges && !seen.vertices) return null;
  return { ...parts, faces: seen.faces, edges: seen.edges, [mesh ? 'meshVertices' : 'vertices']: seen.vertices };
}

/** La tecla W: de una vista con caras a solo líneas, y de vuelta. */
export const toggleLines = (parts: ViewParts): ViewParts => ({ ...(parts.faces ? LINES_VIEW : SOLID_VIEW) });
