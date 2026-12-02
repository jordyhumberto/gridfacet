import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { modButtons } from './touchBar';

const labels = (mode: string, pixels = false): string[] => modButtons(mode, pixels).map((b) => `${b.mod}:${b.label}`);

describe('botones de modificador de la barra táctil', () => {
  it('Colocar', () => expect(labels('place')).toEqual(['ctrl:Borrar']));
  it('Elegir', () => expect(labels('select')).toEqual(['ctrl:Sumar', 'alt:Vertical']));
  it('Cortar', () => expect(labels('cut')).toEqual(['ctrl:Usar cara', 'alt:Arista']));
  it('Rellenar, Figura y Punto guía', () => {
    for (const mode of ['fill', 'outline', 'vertex']) expect(labels(mode)).toEqual(['alt:Arista']);
  });
  it('Crecer y Hundir', () => {
    for (const mode of ['grow', 'sink']) expect(labels(mode)).toEqual(['ctrl:Toda la cara']);
  });
  it('Pintar caras', () => expect(labels('paint', false)).toEqual(['ctrl:Toda la pieza', 'alt:Tomar color']));
  it('Pintar píxeles', () => expect(labels('paint', true)).toEqual(['ctrl:Copiar', 'alt:Tomar color']));
  it('Malla', () => expect(labels('mesh')).toEqual(['shift:Sumar', 'ctrl:Recuadro', 'alt:Partir arista']));
  it('una herramienta sin modificadores no ofrece botones', () => {
    for (const mode of ['erase', 'shape', 'bevel', 'face']) expect(labels(mode)).toEqual([]);
  });
  it('la página tiene la barra', () => {
    expect(html).toContain('id="touchBar"');
    expect(html).toContain('id="touchMods"');
  });
});
