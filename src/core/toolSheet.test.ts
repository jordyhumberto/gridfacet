import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import { ALL_MODES } from './shortcuts';
import { TOOL_SHEET } from './toolSheet';

describe('selector rápido de herramientas', () => {
  it('ofrece cada herramienta una sola vez (Colocar va con las piezas)', () => {
    const listed = TOOL_SHEET.flatMap((group) => group.tools);
    expect([...listed].sort()).toEqual(ALL_MODES.filter((mode) => mode !== 'place').sort());
    expect(new Set(listed).size).toBe(listed.length);
  });
  it('ningún grupo queda vacío ni sin título', () => {
    for (const group of TOOL_SHEET) {
      expect(group.title).not.toBe('');
      expect(group.tools.length).toBeGreaterThan(0);
    }
  });
  it('la página tiene el selector y la barra con sus dos partes', () => {
    for (const id of ['toolSheet', 'toolSheetBox', 'touchBar', 'touchMods', 'touchFixed']) expect(html).toContain(`id="${id}"`);
  });
});
