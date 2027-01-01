// Qué herramientas ofrece el selector rápido de la pantalla táctil y en qué grupos, en el mismo orden que el menú.
import type { KeyMode } from './shortcuts';

export interface ToolSheetGroup {
  title: string;
  tools: KeyMode[];
}

/** Colocar no está aquí: se elige tocando una de las piezas del catálogo, que van en su propio grupo. */
export const TOOL_SHEET: readonly ToolSheetGroup[] = [
  { title: 'Crear', tools: ['shape', 'fill'] },
  { title: 'Elegir', tools: ['select', 'erase'] },
  { title: 'Caras', tools: ['grow', 'sink', 'face', 'outline', 'cut', 'bevel'] },
  { title: 'Vértices, pintura y guías', tools: ['mesh', 'paint', 'vertex'] },
];
