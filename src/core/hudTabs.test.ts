import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { DEFAULT_TAB, OPTIONS_TAB, pickTab } from './hudTabs';

describe('pestañas del menú en celular', () => {
  const all = ['Archivo', 'Herramientas', 'Selección', 'Colores'];
  it('muestra la pestaña pedida si su sección está', () => {
    expect(pickTab('Colores', all)).toBe('Colores');
  });
  it('sin pestaña pedida, o si su sección no está, muestra Herramientas', () => {
    expect(pickTab(null, all)).toBe(DEFAULT_TAB);
    expect(pickTab('Selección', ['Archivo', 'Herramientas', 'Colores'])).toBe(DEFAULT_TAB);
    expect(pickTab('algo viejo', all)).toBe(DEFAULT_TAB);
  });
  it('sin Herramientas cae en la primera disponible, y sin ninguna no hay pestaña', () => {
    expect(pickTab('Selección', ['Archivo', 'Colores'])).toBe('Archivo');
    expect(pickTab(null, [])).toBeUndefined();
  });
  it('«Opciones» se recuerda: vuelve sola cuando la herramienta activa tiene controles', () => {
    expect(pickTab(OPTIONS_TAB, ['Archivo', 'Herramientas', 'Colores'])).toBe(DEFAULT_TAB);
    expect(pickTab(OPTIONS_TAB, ['Archivo', 'Herramientas', OPTIONS_TAB, 'Colores'])).toBe(OPTIONS_TAB);
  });
  it('la página tiene la tira de pestañas y la pestaña por defecto existe como sección', () => {
    for (const id of ['hudTabs', 'hudTabList', 'hudTall']) expect(html).toContain(`id="${id}"`);
    expect(html).toContain(`<span class="title">${DEFAULT_TAB}</span>`);
  });
});
