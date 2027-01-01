// Nombres bajo los iconos: en pantalla táctil no hay ratón que enseñe el nombre de un botón al pasar por encima.

/**
 * Escribe el nombre de cada botón de icono y de cada casilla de `root` en un `<span class="cap">` (los estilos lo muestran solo en táctil).
 * El nombre sale de `data-cap` (uno corto, cuando el de lectura es largo) o del `aria-label` del botón o de su casilla.
 */
export function addCaptions(root: HTMLElement): void {
  for (const el of root.querySelectorAll<HTMLElement>('button.iconBtn, label.iconToggle')) {
    const input = el.querySelector('input');
    const name = el.dataset.cap ?? el.getAttribute('aria-label') ?? input?.getAttribute('aria-label');
    if (!name) continue;
    const cap = document.createElement('span');
    cap.className = 'cap';
    cap.textContent = name;
    el.append(cap);
    if (input?.type === 'number') el.classList.add('num');
  }
}
