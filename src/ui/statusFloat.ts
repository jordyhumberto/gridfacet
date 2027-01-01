// Los mensajes de estado viven dentro del menú, en Herramientas: con el menú cerrado, o en celular con otra pestaña abierta, no se ven. Entonces se repiten arriba, 4 segundos.

const SHOW_MS = 4000;

export function createStatusFloat(statusEl: HTMLElement): void {
  const floatEl = document.getElementById('statusFloat')!;
  let timer: number | undefined;
  new MutationObserver(() => {
    const text = statusEl.textContent ?? '';
    // offsetParent es null cuando el mensaje (o algo que lo contiene) no se está mostrando.
    if (statusEl.offsetParent !== null || text === '') return;
    floatEl.textContent = text;
    floatEl.hidden = false;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      floatEl.hidden = true;
    }, SHOW_MS);
  }).observe(statusEl, { childList: true, characterData: true, subtree: true });
}
