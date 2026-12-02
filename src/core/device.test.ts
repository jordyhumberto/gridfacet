import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { clickSlop, dragThreshold, edgeRadius, isTouchUi, layoutFor, parseTouchPref, pickRadius, pointerKind } from './device';

describe('dispositivo', () => {
  it('«Sí» y «No» mandan sobre lo que detecta el navegador', () => {
    expect(isTouchUi('on', false, 0)).toBe(true);
    expect(isTouchUi('off', true, 5)).toBe(false);
  });

  it('en automático hace falta puntero táctil y pantalla táctil', () => {
    expect(isTouchUi('auto', true, 5)).toBe(true);
    expect(isTouchUi('auto', true, 0)).toBe(false);
    expect(isTouchUi('auto', false, 5)).toBe(false);
  });

  it('clasifica el tamaño de la pantalla', () => {
    expect(layoutFor(375, 812)).toBe('phone');
    expect(layoutFor(812, 375)).toBe('phone');
    expect(layoutFor(768, 1024)).toBe('tablet');
    expect(layoutFor(1100, 800)).toBe('tablet');
    expect(layoutFor(1101, 800)).toBe('desktop');
  });

  it('una preferencia guardada que no vale es automático', () => {
    expect(parseTouchPref(null)).toBe('auto');
    expect(parseTouchPref('x')).toBe('auto');
    expect(parseTouchPref('on')).toBe('on');
  });

  it('la página tiene el control y el aviso flotante', () => {
    expect(html).toContain('id="touchMode"');
    expect(html).toContain('id="statusFloat"');
    expect(html).toContain('viewport-fit=cover');
  });

  it('reconoce el tipo de puntero', () => {
    expect(pointerKind('touch')).toBe('touch');
    expect(pointerKind('pen')).toBe('pen');
    expect(pointerKind('mouse')).toBe('mouse');
    expect(pointerKind('')).toBe('mouse');
    expect(pointerKind(undefined)).toBe('mouse');
  });

  it('el dedo es más tolerante que el ratón y el lápiz queda en medio', () => {
    expect([clickSlop('mouse'), clickSlop('pen'), clickSlop('touch')]).toEqual([4, 6, 12]);
    expect([dragThreshold('mouse'), dragThreshold('pen'), dragThreshold('touch')]).toEqual([3, 5, 10]);
    expect([pickRadius('mouse'), pickRadius('pen'), pickRadius('touch')]).toEqual([12, 12, 24]);
    expect([edgeRadius('mouse'), edgeRadius('pen'), edgeRadius('touch')]).toEqual([8, 8, 18]);
  });
});
