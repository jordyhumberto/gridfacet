// La regla: distancia entre dos vértices y la diferencia en cada eje, en celdas de la rejilla.
import type { Vec3 } from './piece';

export interface Measure {
  distance: number;
  /** Cuánto se separan en X, Y y Z (sin signo). */
  delta: Vec3;
}

export function measure(a: Vec3, b: Vec3): Measure {
  const delta: Vec3 = [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), Math.abs(b[2] - a[2])];
  return { distance: Math.hypot(...delta), delta };
}

/** Hasta tres decimales, sin ceros de más. */
export const formatLength = (n: number): string => String(+n.toFixed(3));

export const formatDelta = ({ delta }: Measure): string => `X ${formatLength(delta[0])} · Y ${formatLength(delta[1])} · Z ${formatLength(delta[2])}`;
