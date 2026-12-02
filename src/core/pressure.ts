// Presión del lápiz: apretar más pinta más grueso, hasta el tamaño elegido.
import type { PointerKind } from './device';

/** Tamaño del pincel para este punto del trazo. Solo un lápiz con la opción activada lo cambia; ratón y dedo usan el tamaño elegido. */
export function pressureSize(base: number, pressure: number, kind: PointerKind, enabled: boolean): number {
  if (!enabled || kind !== 'pen') return base;
  return Math.max(1, Math.round(base * (0.25 + 0.75 * Math.min(1, Math.max(0, pressure)))));
}
