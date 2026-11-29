import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { formatDelta, formatLength, measure } from './measure';

describe('la regla', () => {
  it('mide la distancia y la diferencia en cada eje, sin signo', () => {
    const m = measure([1.5, 0, 2], [0, 2, 2]);
    expect(m.distance).toBeCloseTo(2.5);
    expect(m.delta).toEqual([1.5, 2, 0]);
    expect(formatDelta(m)).toBe('X 1.5 · Y 2 · Z 0');
  });

  it('escribe hasta tres decimales', () => {
    expect(formatLength(Math.SQRT2)).toBe('1.414');
    expect(formatLength(3)).toBe('3');
  });

  it('la página tiene su casilla, marcada de entrada', () => {
    expect(html).toMatch(/id="rulerToggle" checked/);
  });
});
