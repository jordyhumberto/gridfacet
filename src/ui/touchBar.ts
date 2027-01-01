// La barra táctil: Deshacer, Rehacer, Borrar, Cancelar y Confirmar, más los botones que reemplazan a Ctrl, Shift y Alt en cada herramienta.
import { clearVirtualMods, setVirtualMod, virtualMod } from '../core/modifiers';
import { modButtons } from '../core/touchBar';

export interface TouchBar {
  /** Rehace los botones de modificador para esta herramienta (y apaga los que estaban pegados). Solo actúa si la herramienta o el modo táctil cambiaron. */
  sync(mode: string, pixels: boolean, transforming?: boolean): void;
}

/** Cada botón fijo suena como la tecla del teclado: así vale todo lo que ya sabe hacer (deshacer en Cortar, confirmar un giro de Malla…). */
const KEYS: Record<string, { key: string; code: string; ctrl: boolean }> = {
  undo: { key: 'z', code: 'KeyZ', ctrl: true },
  redo: { key: 'y', code: 'KeyY', ctrl: true },
  delete: { key: 'Delete', code: 'Delete', ctrl: false },
  cancel: { key: 'Escape', code: 'Escape', ctrl: false },
  confirm: { key: 'Enter', code: 'Enter', ctrl: false },
  // Mientras Malla gira o escala, 1, 2 y 3 fijan el eje X, Y o Z.
  axis0: { key: '1', code: 'Digit1', ctrl: false },
  axis1: { key: '2', code: 'Digit2', ctrl: false },
  axis2: { key: '3', code: 'Digit3', ctrl: false },
};

function press({ key, code, ctrl }: { key: string; code: string; ctrl: boolean }): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { key, code, ctrlKey: ctrl, bubbles: true, cancelable: true }));
}

export function createTouchBar(): TouchBar {
  const bar = document.getElementById('touchBar')!;
  const modsEl = document.getElementById('touchMods')!;
  const deleteButton = bar.querySelector<HTMLButtonElement>('[data-bar="delete"]')!;
  let shown = '';
  // La guía, la brújula y el menú se apoyan sobre la barra: su alto se publica para los estilos (cambia entre una y dos filas).
  const publishHeight = (): void => document.documentElement.style.setProperty('--touchbar-h', `${bar.hidden ? 0 : bar.offsetHeight}px`);
  if (typeof ResizeObserver !== 'undefined') new ResizeObserver(publishHeight).observe(bar);

  bar.addEventListener('click', (e) => {
    const button = (e.target as HTMLElement).closest<HTMLButtonElement>('button[data-bar]');
    const keys = button && KEYS[button.dataset.bar!];
    if (keys) press(keys);
  });

  return {
    sync(mode, pixels, transforming = false) {
      const touch = document.body.classList.contains('touch');
      const key = `${touch}|${mode}|${pixels}|${transforming}`;
      if (key === shown) return;
      shown = key;
      bar.hidden = !touch;
      queueMicrotask(publishHeight);
      clearVirtualMods();
      modsEl.replaceChildren();
      deleteButton.hidden = !(mode === 'select' || mode === 'mesh');
      if (!touch) return;
      if (transforming) {
        // Los modificadores no sirven mientras se gira o escala: en su lugar, el eje.
        ['X', 'Y', 'Z'].forEach((label, i) => {
          const button = document.createElement('button');
          button.textContent = label;
          button.dataset.bar = `axis${i}`;
          modsEl.append(button);
        });
        return;
      }
      for (const { mod, label } of modButtons(mode, pixels)) {
        const button = document.createElement('button');
        button.textContent = label;
        button.classList.toggle('active', virtualMod(mod));
        button.addEventListener('click', () => {
          setVirtualMod(mod, !virtualMod(mod));
          button.classList.toggle('active', virtualMod(mod));
        });
        modsEl.append(button);
      }
    },
  };
}
