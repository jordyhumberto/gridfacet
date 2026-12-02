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

/** Con qué se apunta: el ratón, un lápiz o un dedo. Lo que no se reconoce cuenta como ratón. */
export type PointerKind = 'mouse' | 'pen' | 'touch';

export function pointerKind(type: string | undefined): PointerKind {
  return type === 'touch' ? 'touch' : type === 'pen' ? 'pen' : 'mouse';
}

/** Cuánto puede moverse el puntero entre pulsar y soltar para que siga siendo un clic (píxeles): el dedo tiembla más. */
export function clickSlop(kind: PointerKind): number {
  return kind === 'touch' ? 12 : kind === 'pen' ? 6 : 4;
}

/** Lo que hay que mover el puntero antes de que un clic pase a ser un arrastre (píxeles). */
export function dragThreshold(kind: PointerKind): number {
  return kind === 'touch' ? 10 : kind === 'pen' ? 5 : 3;
}

/** A cuántos píxeles de un vértice se «agarra» (el dedo tapa lo que toca y es más ancho). */
export function pickRadius(kind: PointerKind): number {
  return kind === 'touch' ? 24 : 12;
}

/** A cuántos píxeles de un segmento se «agarra». */
export function edgeRadius(kind: PointerKind): number {
  return kind === 'touch' ? 18 : 8;
}
