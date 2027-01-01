import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { tipPosition } from './touchTip';

describe('explicación al mantener pulsado', () => {
  const view = { width: 375, height: 812 };
  const tip = { width: 200, height: 80 };
  it('va encima del botón y centrada sobre él', () => {
    expect(tipPosition({ left: 150, top: 400, right: 194, bottom: 446 }, tip, view)).toEqual({ left: 72, top: 312 });
  });
  it('si arriba no cabe, va debajo', () => {
    expect(tipPosition({ left: 150, top: 40, right: 194, bottom: 86 }, tip, view)).toEqual({ left: 72, top: 94 });
  });
  it('no se sale por los lados', () => {
    expect(tipPosition({ left: 0, top: 400, right: 44, bottom: 446 }, tip, view).left).toBe(8);
    expect(tipPosition({ left: 331, top: 400, right: 375, bottom: 446 }, tip, view).left).toBe(167);
  });
  it('una explicación más alta que el hueco de arriba y de abajo se queda dentro de la pantalla', () => {
    const tall = { width: 300, height: 500 };
    const at = tipPosition({ left: 100, top: 300, right: 144, bottom: 346 }, tall, view);
    expect(at.top).toBeGreaterThanOrEqual(8);
    expect(at.top + tall.height).toBeLessThanOrEqual(view.height - 8);
  });
  it('más ancha que la pantalla, empieza en el margen', () => {
    expect(tipPosition({ left: 100, top: 300, right: 144, bottom: 346 }, { width: 500, height: 40 }, view).left).toBe(8);
  });
  it('cada botón de solo icono de Malla tiene nombre para su etiqueta', () => {
    const panel = html.slice(html.indexOf('id="meshActions"'), html.indexOf('id="bevelActions"'));
    const buttons = panel.match(/<button[^>]*class="iconBtn"[^>]*>/g) ?? [];
    expect(buttons.length).toBeGreaterThan(25);
    for (const button of buttons) expect(button).toMatch(/aria-label="[^"]+"/);
  });
});
