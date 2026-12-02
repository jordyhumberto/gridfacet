// Qué tipo de dispositivo y de pantalla es: decide si la interfaz usa botones grandes y cómo se acomoda el menú.

export type TouchPref = 'auto' | 'on' | 'off';
export type Layout = 'phone' | 'tablet' | 'desktop';

/** ¿Se usa la interfaz táctil? «Sí» y «No» mandan; en automático, solo si el puntero principal es táctil y el dispositivo tiene pantalla táctil. */
export function isTouchUi(pref: TouchPref, coarse: boolean, touchPoints: number): boolean {
  if (pref === 'on') return true;
  if (pref === 'off') return false;
  return coarse && touchPoints > 0;
}

/** Celular: hasta 640 px de ancho o 500 de alto (un celular en horizontal). Tablet: hasta 1100 px de ancho. Escritorio: el resto. */
export function layoutFor(width: number, height: number): Layout {
  if (width <= 640 || height <= 500) return 'phone';
  return width <= 1100 ? 'tablet' : 'desktop';
}

export function parseTouchPref(value: string | null): TouchPref {
  return value === 'on' || value === 'off' || value === 'auto' ? value : 'auto';
}
