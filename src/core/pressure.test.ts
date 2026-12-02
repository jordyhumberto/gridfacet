import { describe, expect, it } from 'vitest';
import { pressureSize } from './pressure';

describe('presión del lápiz', () => {
  it('el ratón y el dedo usan el tamaño elegido', () => {
    expect(pressureSize(8, 0.1, 'mouse', true)).toBe(8);
    expect(pressureSize(8, 0.1, 'touch', true)).toBe(8);
  });
  it('apretando a fondo el lápiz pinta el tamaño elegido', () => expect(pressureSize(16, 1, 'pen', true)).toBe(16));
  it('sin apretar pinta un cuarto', () => expect(pressureSize(16, 0, 'pen', true)).toBe(4));
  it('nunca baja de 1', () => expect(pressureSize(1, 0, 'pen', true)).toBe(1));
  it('desactivado devuelve el tamaño elegido', () => expect(pressureSize(16, 0.1, 'pen', false)).toBe(16));
  it('una presión fuera de rango se recorta', () => {
    expect(pressureSize(16, 5, 'pen', true)).toBe(16);
    expect(pressureSize(16, -1, 'pen', true)).toBe(4);
  });
});
