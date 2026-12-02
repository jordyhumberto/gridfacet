// Cuenta los dedos que hay sobre la pantalla: con más de uno, las herramientas no actúan (dos dedos son cámara: acercar, alejar y desplazar).

const ids = new Set<number>();
let blocked = false;

/** Cuántos dedos hay ahora sobre la pantalla. */
export const touchCount = (): number => ids.size;

/** Hubo más de un dedo en este gesto: las herramientas no deben actuar hasta que se levanten todos. */
export const multiTouch = (): boolean => blocked;

let penOnly = false;

/** Con «Solo el lápiz dibuja», los dedos y la palma solo mueven la cámara. */
export const setPenOnly = (on: boolean): void => {
  penOnly = on;
};

/** Las herramientas no deben actuar con este puntero: hay varios dedos, o solo vale el lápiz y es un dedo. */
export const toolBlocked = (e: { pointerType: string }): boolean => blocked || (penOnly && e.pointerType === 'touch');

function reset(): void {
  ids.clear();
  blocked = false;
}

/**
 * Vigila los dedos desde el principio de cada evento (fase de captura) sin quitarle nada a la cámara.
 * `onSecondFinger` se llama cuando entra el segundo dedo: ahí se deshace lo que el primero había empezado.
 */
export function watchTouches(onSecondFinger: () => void, target: EventTarget = window): void {
  const isTouch = (e: Event): e is PointerEvent => (e as PointerEvent).pointerType === 'touch';
  target.addEventListener(
    'pointerdown',
    (e) => {
      if (!isTouch(e)) return;
      // Un primer dedo nuevo solo puede empezar con todos levantados: si se perdió algún «soltar» (el sistema se quedó con el gesto), se vuelve a empezar.
      if (e.isPrimary) reset();
      ids.add(e.pointerId);
      if (ids.size === 2) {
        blocked = true;
        onSecondFinger();
      }
    },
    { capture: true },
  );
  const lift = (e: Event): void => {
    if (!isTouch(e)) return;
    ids.delete(e.pointerId);
    if (ids.size === 0) blocked = false;
  };
  target.addEventListener('pointerup', lift, { capture: true });
  target.addEventListener('pointercancel', lift, { capture: true });
  // Sin foco o con la pestaña oculta no llegan los «soltar»: se olvida todo.
  target.addEventListener('blur', reset);
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => document.hidden && reset());
}
