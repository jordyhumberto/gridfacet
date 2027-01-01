// Fichas de grupo: en pantalla táctil un panel largo (Malla, píxeles) muestra sus grupos de botones de uno en uno, elegidos con una tira de fichas.
// Los estilos cuelgan de `body.touch`: en escritorio la tira no se ve y todos los grupos siguen a la vista.
import { ALL_GROUPS, pickGroup } from '../core/groupChips';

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

/**
 * Pone la tira de fichas delante de los grupos (`.meshGroup`) de `panel`. El nombre de cada ficha es el título del grupo
 * (o `data-chip`, cuando el título es largo). El grupo elegido se recuerda con la clave `key`.
 */
export function createGroupChips(panel: HTMLElement, key: string): void {
  const groups = [...panel.querySelectorAll<HTMLElement>(':scope > .meshGroup')];
  if (groups.length < 2) return;
  const names = groups.map((group) => group.dataset.chip ?? group.querySelector('.groupTitle')?.textContent?.trim() ?? '');
  const storageKey = `gridfacet.group.${key}`;
  let wanted = read(storageKey);
  const strip = document.createElement('div');
  strip.className = 'groupChips';
  const buttons = [...names, ALL_GROUPS].map((name) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    if (name === ALL_GROUPS) button.title = 'Todos los grupos a la vez';
    button.addEventListener('click', () => {
      wanted = name;
      write(storageKey, name);
      sync();
      button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    });
    strip.append(button);
    return button;
  });
  groups[0].before(strip);
  panel.classList.add('chipped');

  function sync(): void {
    const active = pickGroup(wanted, names);
    for (const button of buttons) button.classList.toggle('active', button.textContent === active);
    groups.forEach((group, index) => group.classList.toggle('groupOn', active === ALL_GROUPS || names[index] === active));
  }
  sync();
}
