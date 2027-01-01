// Textos para pantalla táctil: la guía de cada herramienta escrita para el dedo, y el paso de los textos de ratón y teclado
// («clic», «Ctrl+», «Esc») a lo que hay en una pantalla táctil («toque», los botones de la barra de abajo).
import type { KeyMode } from './shortcuts';
import type { ModButton } from './touchBar';

const VIEW: [string, string][] = [
  ['Arrastrar en vacío', 'girar la vista'],
  ['Dos dedos', 'acercar, alejar y desplazar la cámara'],
  ['Mantener pulsado', 'un botón del menú o de la barra: muestra qué hace, sin pulsarlo'],
];
const UNDO_POINT: [string, string] = ['«Deshacer» / «Rehacer»', 'quitar / reponer el último punto'];
const BACK: [string, string] = ['«Cancelar»', 'volver a Colocar'];
const EDGE: [string, string] = ['«Arista» + toque', 'puntos libres sobre la arista'];

/**
 * Guía de cada herramienta para el dedo: solo lo que se puede hacer tocando, con los botones de la barra de abajo por su nombre.
 * Es más corta que la de ratón y teclado (`GUIDE`), que sigue en la ayuda.
 */
export const TOUCH_GUIDE: Record<KeyMode, [string, string][]> = {
  place: [
    ['Toque', 'colocar la pieza elegida (la lámina crece desde la cara que tocas)'],
    ['«Borrar» + toque', 'borrar la pieza que tocas'],
    ['Nombre de la herramienta', 'tócalo para cambiar de pieza o de herramienta; ahí está también «Buscar acción…», que busca cualquier acción por su nombre'],
    ['Tamaño · Pendiente · Grosor', 'en el menú, con las piezas'],
    ...VIEW,
  ],
  select: [
    ['Toque', 'elegir una pieza (o su grupo entero)'],
    ['«Sumar» + toque', 'sumar o quitar una pieza de la selección'],
    ['«Sumar» + arrastrar', 'desde un hueco: recuadro que suma lo de dentro'],
    ['Arrastrar una pieza', 'mover la selección; con «Vertical», hacia arriba y abajo. «Mover en» (en el menú) limita el movimiento a X, Y o Z'],
    ['«Borrar» de la barra', 'borrar la selección'],
    ['«Cancelar»', 'quitar la selección'],
    ['Panel «Selección»', 'aparece en el menú al elegir piezas: ocultar, agrupar, copiar, reflejar, unir, alinear, y centro, tamaño y giro exactos'],
    ...VIEW,
  ],
  erase: [['Toque', 'borrar la pieza que tocas (también los puntos guía)'], BACK, ...VIEW],
  cut: [
    ['Toque', 'marcar un punto de la región (se pega a vértices, a la rejilla y a los puntos morados)'],
    ['«Usar cara» + toque', 'sobre una cara: cortar con el plano de esa cara'],
    EDGE,
    ['Toque en el primer punto o «Confirmar»', 'cerrar la región; con la región cerrada, «Confirmar» corta'],
    ['«Cambiar lado» (en el menú)', 'cambia el lado que se borra (el rojo)'],
    UNDO_POINT,
    ['«Cancelar»', 'cancelar el corte'],
    ['Con selección', 'solo se cortan las piezas elegidas'],
    ...VIEW,
  ],
  fill: [
    ['Toque', 'marcar un punto (4 o más, no todos en un mismo plano)'],
    EDGE,
    ['Toque en el primer punto o «Confirmar»', 'crear la pieza que los une'],
    UNDO_POINT,
    ['«Cancelar»', 'cancelar'],
    ...VIEW,
  ],
  outline: [
    ['Toque', 'marcar un punto de la figura (3 o más, en una misma cara)'],
    EDGE,
    ['Toque en el primer punto o «Confirmar»', 'hacer crecer o hundir solo esa figura'],
    ['Crecer · Hundir · Cuánto', 'se eligen en el menú'],
    UNDO_POINT,
    ['«Cancelar»', 'cancelar'],
    ...VIEW,
  ],
  vertex: [
    ['Toque', 'crear un punto guía (no se exporta)'],
    EDGE,
    ['Puntos por arista', 'en cuántas partes se divide cada arista: se elige en el menú'],
    BACK,
    ...VIEW,
  ],
  mesh: [
    ['Toque en un vértice', 'elegirlo; con «Sumar», se suma a los elegidos'],
    ['Arrastrar un vértice', 'moverlo con imán a ¼ de celda'],
    ['Toque en un segmento o en una cara', 'elegir sus vértices'],
    ['«Recuadro» + arrastrar en vacío', 'elegir todos los vértices de dentro, también los de detrás'],
    ['«Partir arista» + toque en una arista', 'ponerle un vértice nuevo'],
    ['Operaciones', 'en el menú, cada una con su nombre: girar, escalar, crear cara, extruir, fusionar…'],
    ['Girar · Escalar · Afinar · Torcer · Curvar', 'arrastra el dedo; X, Y y Z en la barra eligen el eje; «Confirmar» lo aplica y «Cancelar» lo deja como estaba'],
    ['«Borrar» de la barra', 'quitar los vértices elegidos'],
    ...VIEW,
  ],
  grow: [
    ['Toque', 'hacer crecer la cara que tocas la cantidad elegida'],
    ['«Toda la cara» + toque', 'invierte «Toda la cara conectada» solo para ese toque'],
    ['Arrastrar', 'elegir otra distancia al momento'],
    ['Cuánto', '¼, ½, ¾, 1 celda, valor exacto o Auto: se elige en el menú'],
    BACK,
    ...VIEW,
  ],
  sink: [
    ['Toque', 'hundir la cara que tocas la cantidad elegida (la parte roja es lo que se quita)'],
    ['«Toda la cara» + toque', 'invierte «Toda la cara conectada» solo para ese toque'],
    ['Arrastrar', 'elegir otra distancia al momento (hacia dentro)'],
    ['Cuánto', '¼, ½, ¾, 1 celda, valor exacto o Auto: se elige en el menú'],
    BACK,
    ...VIEW,
  ],
  paint: [
    ['Toque', 'pintar la cara que tocas'],
    ['«Toda la pieza» + toque', 'pintar toda la pieza'],
    ['«Tomar color» + toque', 'tomar el color de la cara (cuentagotas)'],
    ['Botones de píxeles (en el menú)', 'pintan píxeles sueltos en vez de la cara entera: arrastra con lápiz, borrador o relleno. «Cara entera» vuelve atrás'],
    ['Plano', 'con una herramienta de píxeles, abre la cara ampliada para pintarla de frente'],
    ['Colores', 'en el menú: selector y los últimos usados'],
    BACK,
    ...VIEW,
  ],
  shape: [
    ['Toque', 'apoyar la forma sobre lo que tocas'],
    ['Medidas · Lados · Sección · Giro', 'se eligen en el menú'],
    BACK,
    ...VIEW,
  ],
  bevel: [['Toque en una arista', 'cortarla en chaflán'], ['Tamaño del chaflán', 'se elige en el menú'], BACK, ...VIEW],
  face: [
    ['Toque', 'aplicar a la cara que tocas la acción elegida (Extruir / cavar o Dividir)'],
    ['Extruir · Dividir', 'se eligen en el menú'],
    BACK,
    ...VIEW,
  ],
};

/** Teclas que en la barra de abajo son un botón. */
const BAR_KEYS: [RegExp, string][] = [
  [/Ctrl\+Z/g, '«Deshacer»'],
  [/Ctrl\+Y/g, '«Rehacer»'],
  [/\bEsc\b/g, '«Cancelar»'],
  [/\bEnter\b/g, '«Confirmar»'],
  [/\bSupr\b/g, '«Borrar»'],
];
/** Cómo se escribe cada modificador en los textos de ratón y teclado. */
const MOD_NAMES: Record<ModButton['mod'], string> = { ctrl: 'Ctrl', shift: '(?:Shift|Mayús)', alt: 'Alt' };

/**
 * Pasa un texto pensado para ratón y teclado a pantalla táctil: «clic» es «toque», el ratón es el dedo, y las teclas que tienen
 * botón en la barra de abajo se nombran por ese botón (`mods` son los de la herramienta activa). Lo que no tiene equivalente se deja igual.
 */
export function touchWording(text: string, mods: readonly ModButton[]): string {
  let out = text
    .replace(/\s*Atajo: tecla \S+(?: \([^)]*\))?\.?/g, '')
    // Con el dedo no hay pieza «apuntada» antes de tocar: la marca roja solo sale mientras el dedo está sobre ella.
    .replace(/Clic en la pieza marcada en rojo para borrarla/g, 'Toca una pieza para borrarla; «Deshacer» la devuelve')
    .replace(/Clic para borrar la pieza marcada en rojo/g, 'Un toque borra la pieza marcada en rojo')
    .replace(/usa las teclas de la lista/g, 'usa el panel «Selección» del menú')
    .replace(/\s*\(las flechas mueven la cámara\)/g, '')
    .replace(/\bF cambia el lado/g, '«Cambiar lado» (en el menú) cambia el lado')
    .replace(/1\/2\/3 [^,.;·]*?eje X\/Y\/Z/g, 'X, Y y Z en la barra eligen el eje')
    .replace(/\bclic confirma/g, '«Confirmar» lo aplica');
  for (const [key, button] of BAR_KEYS) out = out.replace(key, button);
  // Un atajo de teclado (Ctrl+G, Ctrl+Alt+G) no es un modificador con toque: entre paréntesis sobra, y suelto se deja tal cual.
  out = out.replace(/\s*\((?:(?:Ctrl|Alt|Shift|Mayús)\+)+[A-Z0-9]\)/g, '');
  const combos: string[] = [];
  out = out.replace(/(?:(?:Ctrl|Alt|Shift|Mayús)\s*\+\s*)+[A-Z0-9]\b/g, (combo) => `\u0001${combos.push(combo) - 1}\u0001`);
  for (const { mod, label } of mods) {
    const name = MOD_NAMES[mod];
    out = out.replace(new RegExp(`\\b${name}\\s*\\+\\s*`, 'g'), `«${label}» + `).replace(new RegExp(`\\b${name}\\b`, 'g'), `«${label}»`);
  }
  return out
    .replace(/\u0001(\d+)\u0001/g, (_, index: string) => combos[Number(index)])
    .replace(/\s*\([A-Z](?: \/ [A-Z])?\)/g, '')
    .replace(/\bDoble clic\b/g, 'Doble toque')
    .replace(/\bdoble clic\b/g, 'doble toque')
    .replace(/\bClics\b/g, 'Toques')
    .replace(/\bclics\b/g, 'toques')
    .replace(/\bClic\b/g, 'Toque')
    .replace(/\bclic\b/g, 'toque')
    .replace(/\bMueve el ratón\b/g, 'Arrastra el dedo')
    .replace(/\bmueve el ratón\b/g, 'arrastra el dedo')
    .replace(/\bmoviendo el ratón\b/g, 'arrastrando el dedo')
    .replace(/\bratón\b/g, 'dedo')
    .replace(/\bcursor\b/g, 'dedo')
    // Con el dedo no se apunta antes de tocar, ni se ve lo que se marca al pasar por encima.
    .replace(/\s*\(marcada en amarillo\)/g, '')
    .replace(/\bapuntas\b/g, 'tocas')
    .replace(/\bapuntad([oa])\b/g, 'tocad$1');
}

/**
 * Parte el texto de un botón que termina con su tecla entre paréntesis («Cortar (Enter)», «Quitar punto (Ctrl+Z)»):
 * devuelve el texto y la tecla por separado, para esconder la tecla en pantalla táctil. Si no termina así, null.
 */
export function splitKeyHint(label: string): { text: string; key: string } | null {
  const match = /^(.*\S)\s*(\((?:(?:Ctrl|Alt|Shift)\+)*(?:[A-Z0-9?]|Enter|Esc|Supr|Re Pág|Av Pág)\))\s*$/s.exec(label);
  return match ? { text: match[1], key: match[2] } : null;
}
