// Qué pestaña del menú se muestra en un celular, donde las secciones se ven de una en una.

/** La pestaña a la que se vuelve cuando la pedida no está (por ejemplo «Selección» sin nada elegido). */
export const DEFAULT_TAB = 'Herramientas';
/** Los controles de la herramienta activa (operaciones de Malla, botones de Cortar…): la otra mitad de la sección Herramientas. */
export const OPTIONS_TAB = 'Opciones';

/**
 * De las pestañas disponibles, la que toca mostrar: la pedida si está; si no, Herramientas; si tampoco, la primera.
 * La pedida no se olvida: cuando su sección vuelve a aparecer, se muestra otra vez.
 */
export function pickTab(wanted: string | null, available: readonly string[]): string | undefined {
  if (wanted !== null && available.includes(wanted)) return wanted;
  if (available.includes(DEFAULT_TAB)) return DEFAULT_TAB;
  return available[0];
}
