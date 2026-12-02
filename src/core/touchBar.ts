// Qué botones de modificador (Ctrl, Shift, Alt) ofrece la barra táctil en cada herramienta: reemplazan a la tecla que con ratón se mantiene pulsada.
import type { ModName } from './modifiers';

export interface ModButton {
  mod: ModName;
  label: string;
}

/** Los botones para esta herramienta, en este orden. `pixels` es true al pintar píxeles (y no caras enteras). Una herramienta sin tabla no ofrece ninguno. */
export function modButtons(mode: string, pixels: boolean): ModButton[] {
  switch (mode) {
    case 'place':
      return [{ mod: 'ctrl', label: 'Borrar' }];
    case 'select':
      return [{ mod: 'ctrl', label: 'Sumar' }, { mod: 'alt', label: 'Vertical' }];
    case 'cut':
      return [{ mod: 'ctrl', label: 'Usar cara' }, { mod: 'alt', label: 'Arista' }];
    case 'fill':
    case 'outline':
    case 'vertex':
      return [{ mod: 'alt', label: 'Arista' }];
    case 'grow':
    case 'sink':
      return [{ mod: 'ctrl', label: 'Toda la cara' }];
    case 'paint':
      return [{ mod: 'ctrl', label: pixels ? 'Copiar' : 'Toda la pieza' }, { mod: 'alt', label: 'Tomar color' }];
    case 'mesh':
      return [{ mod: 'shift', label: 'Sumar' }, { mod: 'ctrl', label: 'Recuadro' }, { mod: 'alt', label: 'Partir arista' }];
    default:
      return [];
  }
}
