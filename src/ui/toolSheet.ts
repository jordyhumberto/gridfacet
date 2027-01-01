// Selector rápido de herramientas para pantallas táctiles: se abre tocando el nombre de la herramienta y deja cambiarla sin abrir el menú.
import type { KeyMode as Mode } from '../core/shortcuts';
import { TOOL_SHEET } from '../core/toolSheet';
import { MODE_INFO } from './help';

export interface ToolSheetHost {
  mode(): Mode;
  /** Pieza del catálogo elegida para Colocar. */
  piece(): number;
  /** Nombres cortos de las piezas del catálogo, en orden. */
  pieces: readonly string[];
  setMode(mode: Mode): void;
  selectPiece(index: number): void;
  /** Abre Comandos, el buscador de acciones (con teclado, Ctrl+K). */
  openCommands(): void;
}

export interface ToolSheet {
  toggle(): void;
  close(): void;
  /** Marca la herramienta (o la pieza) activa. */
  sync(): void;
}

export function createToolSheet(host: ToolSheetHost): ToolSheet {
  const sheet = document.getElementById('toolSheet')!;
  const box = document.getElementById('toolSheetBox')!;
  const marks: { button: HTMLButtonElement; active: () => boolean }[] = [];

  const close = (): void => {
    sheet.hidden = true;
  };

  function group(title: string): HTMLElement {
    const label = document.createElement('small');
    label.textContent = title;
    const grid = document.createElement('div');
    grid.className = 'grid';
    box.append(label, grid);
    return grid;
  }

  function add(grid: HTMLElement, label: string, color: string, active: () => boolean, pick: () => void): void {
    const button = document.createElement('button');
    button.textContent = label;
    button.style.setProperty('--mode', color);
    button.addEventListener('click', () => {
      pick();
      close();
    });
    grid.append(button);
    marks.push({ button, active });
  }

  const head = document.createElement('div');
  head.className = 'head';
  const title = document.createElement('b');
  title.textContent = 'Herramientas';
  const closeButton = document.createElement('button');
  closeButton.textContent = 'Cerrar';
  closeButton.addEventListener('click', close);
  // Comandos solo tenía atajo de teclado: en pantalla táctil se abre desde aquí.
  const commandsButton = document.createElement('button');
  commandsButton.textContent = 'Buscar acción…';
  commandsButton.title = 'Comandos: busca cualquier acción por su nombre (reflejar, alinear, guardar…) y la hace';
  commandsButton.addEventListener('click', () => {
    close();
    host.openCommands();
  });
  head.append(title, commandsButton, closeButton);
  box.append(head);

  const pieces = group('Colocar una pieza');
  host.pieces.forEach((name, i) => {
    add(pieces, name, MODE_INFO.place.color, () => host.mode() === 'place' && host.piece() === i, () => host.selectPiece(i));
  });
  for (const { title: groupTitle, tools } of TOOL_SHEET) {
    const grid = group(groupTitle);
    for (const tool of tools) {
      add(grid, MODE_INFO[tool].name, MODE_INFO[tool].color, () => host.mode() === tool, () => host.setMode(tool));
    }
  }

  // Tocar fuera del recuadro cierra el selector.
  sheet.addEventListener('click', (e) => {
    if (e.target === sheet) close();
  });

  const sync = (): void => {
    for (const { button, active } of marks) button.classList.toggle('active', active());
  };

  return {
    toggle() {
      sync();
      sheet.hidden = !sheet.hidden;
    },
    close,
    sync,
  };
}
