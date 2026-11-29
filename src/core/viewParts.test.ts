import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { LINES_VIEW, SOLID_VIEW, setViewPart, toggleLines, visibleParts } from './viewParts';

describe('qué se ve de las piezas', () => {
  it('de entrada: caras y segmentos; los vértices solo en Malla', () => {
    expect(visibleParts(SOLID_VIEW, false)).toEqual({ faces: true, edges: true, vertices: false });
    expect(visibleParts(SOLID_VIEW, true)).toEqual({ faces: true, edges: true, vertices: true });
  });

  it('la casilla de vértices se recuerda aparte en Malla', () => {
    const parts = setViewPart(SOLID_VIEW, true, 'vertices', false)!;
    expect(parts.meshVertices).toBe(false);
    expect(parts.vertices).toBe(false);
    expect(setViewPart(parts, false, 'vertices', true)).toMatchObject({ vertices: true, meshVertices: false });
  });

  it('no deja quitar lo último que queda a la vista', () => {
    const onlyFaces = setViewPart(SOLID_VIEW, false, 'edges', false)!;
    expect(setViewPart(onlyFaces, false, 'faces', false)).toBeNull();
  });

  it('si al cambiar de modo no quedara nada, vuelven las caras', () => {
    const onlyMeshDots = { faces: false, edges: false, vertices: false, meshVertices: true };
    expect(visibleParts(onlyMeshDots, true).faces).toBe(false);
    expect(visibleParts(onlyMeshDots, false).faces).toBe(true);
  });

  it('W alterna entre la vista normal y solo líneas', () => {
    expect(toggleLines(SOLID_VIEW)).toEqual(LINES_VIEW);
    expect(toggleLines(LINES_VIEW)).toEqual(SOLID_VIEW);
  });

  it('la página tiene las tres casillas', () => {
    for (const part of ['faces', 'edges', 'vertices']) expect(html).toContain(`data-viewpart="${part}"`);
  });
});
