// En un celular el menú muestra una sección a la vez, elegida con una tira de pestañas, y puede ir reducido (deja ver el modelo) o ampliado.
// Los estilos cuelgan de `body[data-layout="phone"]`: en tablet y escritorio estas clases no cambian nada.
import { OPTIONS_TAB, pickTab } from '../core/hudTabs';

const TAB_KEY = 'gridfacet.hudTab';
const TALL_KEY = 'gridfacet.hudTall';

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Sin almacenamiento la elección vale solo hasta recargar.
  }
}

/** Una pestaña muestra una sección entera o, en Herramientas, una de sus dos mitades. */
interface Tab {
  name: string;
  section: HTMLElement;
  /** `tools`: solo los botones de herramienta. `options`: solo los controles de la herramienta activa. */
  part?: 'tools' | 'options';
  available(): boolean;
  button: HTMLButtonElement;
}

export function createHudTabs(hud: HTMLElement, hudBody: HTMLElement): void {
  const list = document.getElementById('hudTabList')!;
  const tallButton = document.getElementById('hudTall')!;
  const sections = [...hudBody.querySelectorAll<HTMLElement>(':scope > section')];
  const nameOf = (section: HTMLElement): string => section.dataset.tab ?? section.querySelector('h4 .title')?.textContent ?? '';
  let wanted = read(TAB_KEY);
  let tall = read(TALL_KEY) === '1';
  const watcher = new MutationObserver(() => sync());
  const watch = (el: Element): void => watcher.observe(el, { attributes: true, attributeFilter: ['hidden'] });

  const tabs: Tab[] = [];
  function add(name: string, section: HTMLElement, available: () => boolean, part?: Tab['part']): void {
    const button = document.createElement('button');
    button.textContent = name;
    button.addEventListener('click', () => {
      wanted = name;
      write(TAB_KEY, name);
      sync();
      hudBody.scrollTop = 0;
    });
    list.append(button);
    tabs.push({ name, section, part, available, button });
  }
  for (const section of sections) {
    const visible = (): boolean => !section.hidden;
    // Herramientas es larga y mezcla dos cosas: los botones para cambiar de herramienta y los controles de la que está activa.
    // En celular van en dos pestañas; «Opciones» solo está cuando la herramienta activa tiene controles.
    const options = [...section.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el.tagName !== 'H4' && !el.classList.contains('toolGroup') && el.id !== 'status');
    if (section.querySelector(':scope > .toolGroup') && options.length > 0) {
      add(nameOf(section), section, visible, 'tools');
      add(OPTIONS_TAB, section, () => visible() && options.some((el) => !el.hidden), 'options');
      options.forEach(watch);
    } else {
      add(nameOf(section), section, visible);
    }
    watch(section);
  }
  watch(hudBody);

  /** Desliza la tira lo justo para que la pestaña activa quede a la vista (al aparecer «Selección», por ejemplo, las demás se corren). */
  function reveal(button: HTMLElement): void {
    const strip = list.getBoundingClientRect();
    const tab = button.getBoundingClientRect();
    if (tab.width === 0) return;
    if (tab.left < strip.left) list.scrollLeft -= strip.left - tab.left + 8;
    else if (tab.right > strip.right) list.scrollLeft += tab.right - strip.right + 8;
  }

  function sync(): void {
    const active = pickTab(wanted, tabs.filter((tab) => tab.available()).map((tab) => tab.name));
    const shown = tabs.find((tab) => tab.name === active);
    for (const tab of tabs) {
      tab.button.hidden = !tab.available();
      tab.button.classList.toggle('active', tab === shown);
    }
    for (const section of sections) {
      const on = shown?.section === section;
      section.classList.toggle('tabOn', on);
      section.classList.toggle('partTools', on && shown?.part === 'tools');
      section.classList.toggle('partOptions', on && shown?.part === 'options');
    }
    if (shown) reveal(shown.button);
    hud.classList.toggle('tall', tall);
    tallButton.textContent = tall ? 'Reducir ▴' : 'Ampliar ▾';
    tallButton.title = tall ? 'Menú más bajo, para ver el modelo' : 'Menú a toda la altura';
    // Ampliado y abierto, el menú llega hasta la brújula: los estilos la esconden mientras tanto.
    document.body.classList.toggle('hudCovers', tall && !hudBody.hidden);
  }

  tallButton.addEventListener('click', () => {
    tall = !tall;
    write(TALL_KEY, tall ? '1' : '0');
    sync();
  });
  sync();
}
