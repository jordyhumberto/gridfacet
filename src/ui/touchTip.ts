// En pantalla táctil no hay ratón que pase por encima: mantener pulsado un botón del menú o de la barra muestra su explicación (su `title`) sin pulsarlo.
import { HOLD_MS, HOLD_SLOP, tipPosition } from '../core/touchTip';

/** Tras soltar, el navegador aún puede mandar el clic del toque: durante este rato se descarta. */
const SWALLOW_MS = 700;

/** `wording` pasa la explicación, escrita para ratón y teclado, a palabras de pantalla táctil. */
export function setupTouchTip(wording: (text: string) => string = (text) => text): void {
  const tip = document.createElement('div');
  tip.id = 'touchTip';
  tip.hidden = true;
  document.body.append(tip);

  let timer: number | undefined;
  let start: { x: number; y: number } | null = null;
  /** La explicación salió con el dedo aún puesto: ese toque ya no debe pulsar el botón. */
  let held = false;
  let swallowUntil = 0;

  const cancel = (): void => {
    window.clearTimeout(timer);
    timer = undefined;
    start = null;
  };
  const hide = (): void => {
    tip.hidden = true;
  };

  function show(owner: HTMLElement): void {
    const text = owner.title;
    if (text === '' || !owner.isConnected) return;
    tip.textContent = wording(text);
    tip.style.left = '0px';
    tip.style.top = '0px';
    tip.hidden = false;
    const at = tipPosition(owner.getBoundingClientRect(), { width: tip.offsetWidth, height: tip.offsetHeight }, { width: window.innerWidth, height: window.innerHeight });
    tip.style.left = `${at.left}px`;
    tip.style.top = `${at.top}px`;
    held = true;
  }

  document.addEventListener(
    'pointerdown',
    (e) => {
      hide();
      cancel();
      held = false;
      if (e.pointerType === 'mouse' || !document.body.classList.contains('touch')) return;
      const target = e.target instanceof Element ? e.target : null;
      // En una casilla de texto o de número, mantener pulsado es para mover el cursor o pegar.
      if (!target || target.closest('input:not([type="checkbox"]):not([type="color"]), textarea')) return;
      const owner = target.closest<HTMLElement>('#hud [title], #touchBar [title]');
      if (!owner || owner.title === '') return;
      start = { x: e.clientX, y: e.clientY };
      timer = window.setTimeout(() => show(owner), HOLD_MS);
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    (e) => {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > HOLD_SLOP) cancel();
    },
    true,
  );
  const release = (): void => {
    cancel();
    if (held) swallowUntil = performance.now() + SWALLOW_MS;
    held = false;
  };
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);
  // Deslizar el menú quita la explicación: el botón ya no está donde apuntaba.
  document.addEventListener(
    'scroll',
    () => {
      cancel();
      hide();
    },
    true,
  );
  document.addEventListener(
    'click',
    (e) => {
      if (!held && performance.now() >= swallowUntil) return;
      swallowUntil = 0;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  // Algunos navegadores abren su propio menú al mantener pulsado: aquí estorba.
  document.addEventListener(
    'contextmenu',
    (e) => {
      if (timer !== undefined || held) e.preventDefault();
    },
    true,
  );
}
