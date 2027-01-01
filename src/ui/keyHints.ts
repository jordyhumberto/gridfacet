// Las teclas escritas en los botones («S Elegir», «Cortar (Enter)») sobran en pantalla táctil: van en un <span class="key"> que los estilos esconden ahí.
import { splitKeyHint } from '../core/touchText';

/** Un trozo de texto que es una tecla: se ve con ratón y teclado, y se esconde en pantalla táctil. */
export function keySpan(text: string): HTMLSpanElement {
  const span = document.createElement('span');
  span.className = 'key';
  span.textContent = text;
  return span;
}

/** Marca la tecla entre paréntesis con la que terminan algunos botones. Va después de escribir los atajos (`applyShortcutLabels`). */
export function markKeyHints(root: ParentNode): void {
  for (const button of root.querySelectorAll<HTMLButtonElement>('button')) {
    const last = button.lastChild;
    if (!last || last.nodeType !== Node.TEXT_NODE) continue;
    const parts = splitKeyHint(last.textContent ?? '');
    if (!parts) continue;
    last.textContent = parts.text;
    button.append(keySpan(` ${parts.key}`));
  }
}
