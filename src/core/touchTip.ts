// Dónde va la explicación que sale al mantener pulsado un botón en pantalla táctil.

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Cuánto hay que mantener pulsado, en milisegundos, para que salga la explicación en vez de pulsarse el botón. */
export const HOLD_MS = 450;
/** Si el dedo se mueve más que esto (en píxeles) es que está deslizando el menú, no manteniendo pulsado. */
export const HOLD_SLOP = 10;

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value));

/**
 * Esquina de arriba a la izquierda de la explicación: centrada sobre el botón y encima de él (el dedo tapa lo de abajo);
 * si arriba no cabe, debajo; y siempre dentro de la pantalla.
 */
export function tipPosition(anchor: Box, tip: { width: number; height: number }, view: { width: number; height: number }, margin = 8): { left: number; top: number } {
  const left = clamp((anchor.left + anchor.right) / 2 - tip.width / 2, margin, Math.max(margin, view.width - tip.width - margin));
  const above = anchor.top - margin - tip.height;
  const below = anchor.bottom + margin;
  const lowest = Math.max(margin, view.height - tip.height - margin);
  const top = above >= margin ? above : clamp(below, margin, lowest);
  return { left, top };
}
