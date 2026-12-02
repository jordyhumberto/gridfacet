import { afterEach, describe, expect, it } from 'vitest';
import { clearVirtualMods, modAlt, modCtrl, modShift, setVirtualMod, virtualMod } from './modifiers';

afterEach(clearVirtualMods);

describe('modificadores virtuales', () => {
  it('apagados, valen lo que dice el evento', () => {
    expect(modCtrl({})).toBe(false);
    expect(modShift({ shiftKey: true })).toBe(true);
    expect(modAlt({ altKey: false })).toBe(false);
  });

  it('encendidos, valen como la tecla pulsada', () => {
    setVirtualMod('shift', true);
    expect(modShift({})).toBe(true);
    expect(modCtrl({})).toBe(false);
    expect(virtualMod('shift')).toBe(true);
  });

  it('Cmd cuenta como Ctrl', () => {
    expect(modCtrl({ metaKey: true })).toBe(true);
  });

  it('se apagan los tres de una vez', () => {
    setVirtualMod('ctrl', true);
    setVirtualMod('alt', true);
    clearVirtualMods();
    expect([modCtrl({}), modShift({}), modAlt({})]).toEqual([false, false, false]);
  });
});
