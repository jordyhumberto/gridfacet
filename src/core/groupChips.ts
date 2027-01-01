// Qué grupo de botones de un panel largo (Malla, píxeles) se muestra en pantalla táctil, donde los grupos se ven de uno en uno.

/** La ficha que muestra todos los grupos a la vez, como en escritorio. */
export const ALL_GROUPS = 'Todo';

/** De los grupos del panel, el que toca mostrar: el pedido si existe (o «Todo»); si no, el primero. */
export function pickGroup(wanted: string | null, names: readonly string[]): string | undefined {
  if (wanted !== null && (wanted === ALL_GROUPS || names.includes(wanted))) return wanted;
  return names[0];
}
