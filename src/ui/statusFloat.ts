// Con el menú cerrado los mensajes de estado (que viven dentro del menú) no se ven: se repiten arriba, 4 segundos.

const SHOW_MS = 4000;

export function createStatusFloat(statusEl: HTMLElement, hudBody: HTMLElement): void {
  const floatEl = document.getElementById('statusFloat')!;
  let timer: number | undefined;
  new MutationObserver(() => {
    const text = statusEl.textContent ?? '';
    if (!hudBody.hidden || text === '') return;
    floatEl.textContent = text;
    floatEl.hidden = false;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      floatEl.hidden = true;
    }, SHOW_MS);
  }).observe(statusEl, { childList: true, characterData: true, subtree: true });
}
