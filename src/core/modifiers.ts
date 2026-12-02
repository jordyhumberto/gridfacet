// Modificadores «pegados» desde la barra táctil: valen como tener la tecla pulsada mientras se hace un clic o un arrastre.

export type ModName = 'ctrl' | 'shift' | 'alt';
type WithMods = { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; altKey?: boolean };

const virtual: Record<ModName, boolean> = { ctrl: false, shift: false, alt: false };

export const modCtrl = (e: WithMods): boolean => !!(e.ctrlKey || e.metaKey) || virtual.ctrl;
export const modShift = (e: WithMods): boolean => !!e.shiftKey || virtual.shift;
export const modAlt = (e: WithMods): boolean => !!e.altKey || virtual.alt;

export const virtualMod = (name: ModName): boolean => virtual[name];

export function setVirtualMod(name: ModName, on: boolean): void {
  virtual[name] = on;
}

export function clearVirtualMods(): void {
  virtual.ctrl = virtual.shift = virtual.alt = false;
}
