import { describe, expect, it } from 'vitest';
import { ALL_MODES } from './shortcuts';
import { modButtons } from './touchBar';
import { splitKeyHint, TOUCH_GUIDE, touchWording } from './touchText';

describe('guía táctil de cada herramienta', () => {
  it('todas las herramientas tienen guía', () => {
    for (const mode of ALL_MODES) expect(TOUCH_GUIDE[mode].length, mode).toBeGreaterThan(2);
  });
  it('no habla de ratón ni de teclas', () => {
    for (const mode of ALL_MODES) {
      for (const [keys, what] of TOUCH_GUIDE[mode]) {
        expect(`${keys} ${what}`, mode).not.toMatch(/\b(clic|clics|ratón|cursor|Ctrl|Shift|Mayús|Alt|tecla|teclas|Esc|Enter|Supr|rueda)\b/i);
      }
    }
  });
  it('nombra cada botón de modificador que la barra ofrece en esa herramienta', () => {
    for (const mode of ALL_MODES) {
      const text = TOUCH_GUIDE[mode].map(([keys, what]) => `${keys} ${what}`).join(' ');
      for (const { label } of modButtons(mode, false)) expect(text, `${mode}: ${label}`).toContain(`«${label}»`);
    }
  });
});

describe('textos de ratón y teclado pasados a pantalla táctil', () => {
  const mesh = modButtons('mesh', false);
  const select = modButtons('select', false);
  it('clic es toque y el ratón es el dedo', () => {
    expect(touchWording('Clic: colocar Cubo', [])).toBe('Toque: colocar Cubo');
    expect(touchWording('Clic en un segmento: elige sus dos vértices (doble clic: lo sigue recto)', [])).toBe('Toque en un segmento: elige sus dos vértices (doble toque: lo sigue recto)');
    expect(touchWording('la pieza sigue al cursor', [])).toBe('la pieza sigue al dedo');
  });
  it('los modificadores se nombran por su botón de la barra en esa herramienta', () => {
    expect(touchWording('Clic en un vértice para elegirlo y arrástralo para moverlo (Ctrl+arrastrar en vacío: recuadro)', mesh)).toBe(
      'Toque en un vértice para elegirlo y arrástralo para moverlo («Recuadro» + arrastrar en vacío: recuadro)',
    );
    expect(touchWording('Shift+clic en una cara: elige sus vértices · Alt+clic en una arista: vértice nuevo', mesh)).toBe('«Sumar» + toque en una cara: elige sus vértices · «Partir arista» + toque en una arista: vértice nuevo');
    expect(touchWording('Clic en una cara la hace crecer (Ctrl: toda la cara conectada)', modButtons('grow', false))).toBe('Toque en una cara la hace crecer («Toda la cara»: toda la cara conectada)');
  });
  it('un modificador sin botón en esa herramienta se deja como está', () => {
    expect(touchWording('Shift+clic suma', select)).toBe('Shift+toque suma');
  });
  it('las teclas con botón en la barra se nombran por el botón', () => {
    expect(touchWording('Rellenar: 5 puntos · clic en el primero (o Enter) crea la pieza que los une', [])).toBe('Rellenar: 5 puntos · toque en el primero (o «Confirmar») crea la pieza que los une');
    expect(touchWording('3 vértice(s): arrastra o usa Supr (las flechas mueven la cámara)', mesh)).toBe('3 vértice(s): arrastra o usa «Borrar»');
    expect(touchWording('Región cerrada · F cambia el lado que se borra (el rojo) · Enter corta', [])).toBe('Región cerrada · «Cambiar lado» (en el menú) cambia el lado que se borra (el rojo) · «Confirmar» corta');
    expect(touchWording('Arrastra para pintar · Ctrl+Z deshace el trazo', [])).toBe('Arrastra para pintar · «Deshacer» deshace el trazo');
  });
  it('girar y escalar se explican con el dedo y la barra', () => {
    expect(touchWording('Girar: Gira los vértices elegidos alrededor de su centro moviendo el ratón (R). 1/2/3 fija el eje X/Y/Z, clic confirma', mesh)).toBe(
      'Girar: Gira los vértices elegidos alrededor de su centro arrastrando el dedo. X, Y y Z en la barra eligen el eje, «Confirmar» lo aplica',
    );
    expect(touchWording('mueve el ratón en la dirección de la cara, clic confirma, Esc cancela. Atajo: tecla N', mesh)).toBe('arrastra el dedo en la dirección de la cara, «Confirmar» lo aplica, «Cancelar» cancela.');
  });
  it('quita la mención del atajo de teclado y no toca los atajos con letra', () => {
    expect(touchWording('Crear cara: Crea una cara con los vértices elegidos. Atajo: tecla F', mesh)).toBe('Crear cara: Crea una cara con los vértices elegidos.');
    expect(touchWording('Copiar: la selección o toda la cara (Ctrl+C)', select)).toBe('Copiar: la selección o toda la cara');
    expect(touchWording('Elegir región: Ctrl+C y Ctrl+V la copian y pegan', select)).toBe('Elegir región: Ctrl+C y Ctrl+V la copian y pegan');
    expect(touchWording('Ctrl+Alt+G desagrupa', select)).toBe('Ctrl+Alt+G desagrupa');
  });
  it('no confunde palabras que empiezan como una tecla', () => {
    expect(touchWording('Escalar: Alto y ancho del Entero', mesh)).toBe('Escalar: Alto y ancho del Entero');
  });
  it('14 elegida(s) manda al panel Selección en vez de a las teclas', () => {
    expect(touchWording('2 elegida(s): arrastra para moverlas o usa las teclas de la lista', select)).toBe('2 elegida(s): arrastra para moverlas o usa el panel «Selección» del menú');
  });
  it('lo que con ratón se apunta, con el dedo se toca', () => {
    expect(touchWording('Clic: apoyar esfera sobre lo que apuntas', [])).toBe('Toque: apoyar esfera sobre lo que tocas');
    expect(touchWording('Clic en una arista (marcada en amarillo) para cortarla en chaflán', [])).toBe('Toque en una arista para cortarla en chaflán');
    expect(touchWording('solo el cuadrito apuntado', [])).toBe('solo el cuadrito tocado');
  });
  it('Borrar no habla de una pieza ya marcada: con el dedo no se apunta antes de tocar', () => {
    expect(touchWording('Clic en la pieza marcada en rojo para borrarla', [])).toBe('Toca una pieza para borrarla; «Deshacer» la devuelve');
    expect(touchWording('Clic para borrar la pieza marcada en rojo', [])).toBe('Un toque borra la pieza marcada en rojo');
  });
});

describe('tecla al final del texto de un botón', () => {
  it('separa el texto de la tecla', () => {
    expect(splitKeyHint('Cortar (Enter)')).toEqual({ text: 'Cortar', key: '(Enter)' });
    expect(splitKeyHint('Quitar punto (Ctrl+Z)')).toEqual({ text: 'Quitar punto', key: '(Ctrl+Z)' });
    expect(splitKeyHint('Cambiar lado (F)')).toEqual({ text: 'Cambiar lado', key: '(F)' });
    expect(splitKeyHint('Ayuda y atajos (?)')).toEqual({ text: 'Ayuda y atajos', key: '(?)' });
  });
  it('deja en paz los paréntesis que no son una tecla', () => {
    expect(splitKeyHint('Asentada (vertical, base cortada)')).toBeNull();
    expect(splitKeyHint('Unión por color (sin interior)')).toBeNull();
    expect(splitKeyHint('Guardar')).toBeNull();
  });
});
