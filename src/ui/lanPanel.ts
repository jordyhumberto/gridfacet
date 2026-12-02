// Botón «Otros dispositivos…»: muestra la dirección para abrir esta misma página desde otro dispositivo de la wifi.

const NO_ADDRESS = 'No se encontró la dirección de red. Arranca Gridfacet con «npm run dev:red» o «npm run servir» y conecta el PC a la wifi.';
const LOCAL_ONLY = 'El servidor solo atiende a este PC. Ciérralo y arranca con «npm run dev:red» para entrar desde otros dispositivos.';

/** ¿Responde esa dirección? (1,5 s de espera). */
async function reachable(url: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 1500);
  try {
    const response = await fetch(`${url}__red`, { signal: controller.signal });
    return response.ok;
  } catch {
    return false;
  } finally {
    window.clearTimeout(timer);
  }
}

export function createLanPanel(statusEl: HTMLElement): void {
  const listEl = document.getElementById('lanList')!;
  const button = document.getElementById('lanShare')!;

  async function toggle(): Promise<void> {
    if (!listEl.hidden) {
      listEl.hidden = true;
      return;
    }
    let urls: string[] = [];
    try {
      const response = await fetch('/__red');
      urls = ((await response.json()) as { urls?: string[] }).urls ?? [];
    } catch {
      urls = [];
    }
    if (urls.length === 0) {
      statusEl.textContent = NO_ADDRESS;
      return;
    }
    const local = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (local && !(await reachable(urls[0]))) {
      statusEl.textContent = LOCAL_ONLY;
      return;
    }
    listEl.replaceChildren();
    const note = document.createElement('small');
    note.textContent = 'Con el otro dispositivo en la misma wifi, abre en su navegador:';
    listEl.append(note);
    for (const url of urls) {
      const item = document.createElement('button');
      item.textContent = url;
      // Al tocarla se selecciona el texto para poder copiarla.
      item.addEventListener('click', () => {
        const range = document.createRange();
        range.selectNodeContents(item);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      });
      listEl.append(item);
    }
    listEl.hidden = false;
    // Código QR de la primera dirección, para abrirla con la cámara del celular. Se carga solo si se pide, y si falla no se muestra nada.
    const canvas = document.createElement('canvas');
    listEl.append(canvas);
    try {
      const { toCanvas } = await import('qrcode');
      await toCanvas(canvas, urls[0], { width: 180, margin: 1 });
    } catch {
      canvas.remove();
    }
  }

  button.addEventListener('click', () => void toggle());
}
