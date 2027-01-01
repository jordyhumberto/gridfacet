# Plan: Gridfacet táctil y en red local

Plan de trabajo para dos objetivos del dueño:

1. **Usar Gridfacet con el dedo o con lápiz** en celular, tablet y tableta gráfica, en cualquier tamaño de pantalla.
2. **Usar la computadora como servidor**: se arranca Gridfacet en el PC y se entra desde otros dispositivos de la misma red wifi, sin subir nada a internet.

Está escrito sobre el commit `a1ab262` de `main` para que lo ejecute otra persona u otro modelo **sin más contexto que este archivo y el repositorio**.

- **Estado de partida:** `npx tsc --noEmit` limpio, 822 pruebas en verde (`npx vitest run`), `npx vite build` correcto.
- **Qué contiene:** 8 fases (0 a 7). Cada tarea dice dónde se toca, qué se hace exactamente, qué no se hace y cómo saber que está hecha.
- **Regla de oro:** el escritorio con ratón y teclado debe comportarse **igual que hoy** al terminar cada fase. Todo lo nuevo se activa solo en modo táctil o con un control nuevo.

## Cómo usar este plan (léelo entero antes de empezar)

1. **Haz exactamente lo que dice cada tarea.** Nombres de archivo, ids, textos de botones, claves de `localStorage` y números (píxeles, umbrales) están decididos aquí: no los cambies ni añadas otros.
2. **Si algo del plan no coincide con el código** (una función que no existe, una línea que hace otra cosa, una tabla que no cuadra): **no inventes una solución**. Deja esa tarea sin hacer, anótalo en la tabla de seguimiento del final con una frase, sigue con la siguiente tarea y dilo al dueño al abrir el PR.
3. **Si una tarea necesita una decisión que el plan no trae**, para y pregunta al dueño.
4. **No hagas nada de la lista «Fuera de alcance»** de cada fase, aunque parezca una mejora.
5. **Los números de línea son del commit `a1ab262` y se desplazan.** Cada tarea da también un nombre de función o un texto para buscar: usa eso.

## Reglas de trabajo

1. **Una rama y un PR por fase** (`feat/red-local`, `feat/tactil-pantalla`, …; el nombre está en cada fase). Las fases van en orden: cada una parte de `main` con la anterior ya fusionada.
2. **No subir ni fusionar sin permiso del dueño.** Se hace commit en la rama local y se pregunta «¿Subo la rama y abro el PR?». Se sube solo tras «Sí, súbelo». Se fusiona solo tras «Sí, fusiona» (squash, borrar la rama, `git pull` en `main`).
3. **Commits y PR en español**, con el estilo del historial: `feat(tactil): …`, `feat(red): …`, `fix(tactil): …`, `docs(readme): …`.
4. **La lógica nueva va en `src/core/` como función pura con su `*.test.ts`.** Lo que toca el DOM va en `src/ui/` o `src/main.ts`.
5. **Antes de pedir subir:** `npx tsc --noEmit`, `npx vitest run`, `npx vite build`, y la comprobación en navegador que indica la fase.
6. **Textos de la interfaz en español**, frases completas, sin tecnicismos.
7. **No añadir atajos de teclado nuevos.** Este plan no cambia ninguna tecla.
8. **No tocar `../novoxelProjects/`** (los modelos del dueño) bajo ningún concepto.
9. **Finales de línea:** `index.html`, `README.md`, `src/tools/*` y muchos `src/ui/*` usan CRLF. Conserva el final de línea que tenga cada archivo.
10. **Al terminar cada tarea, márcala en la tabla de seguimiento** del final, en el mismo PR.
11. **Di la verdad en el PR:** qué probaste, qué no pudiste probar (por ejemplo, «no probado en un dispositivo real»).

## Contexto técnico mínimo

- **Aplicación:** TypeScript + Three.js + Vite. Casi todo el cableado está en `src/main.ts` (3 118 líneas); el marcado y los estilos, en `index.html` (890 líneas, un solo `<style>`).
- **Lienzo 3D:** `renderer.domElement` (dentro de `#app`). La cámara es `OrbitControls` (`controls`, `src/main.ts`, busca `new OrbitControls`). OrbitControls ya pone `touch-action: none` en el lienzo y, con el dedo, un dedo orbita y dos hacen zoom y desplazan.
- **Todos los gestos usan eventos de puntero** (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`): no hay `mousedown` ni `touchstart`. Un toque llega como `PointerEvent` con `pointerType === 'touch'` y `button === 0`; un lápiz, con `pointerType === 'pen'`.
- **Manejadores del lienzo en `src/main.ts`** (busca `renderer.domElement.addEventListener`):
  - `startDrag` (captura): arrastre de piezas en Elegir, recuadro con Ctrl y `startGrow` (Crecer/Hundir).
  - Un `pointerdown` que guarda `down = { x, y }` y un `pointerup` que, si el puntero se movió menos de `CLICK_MAX_MOVE` (4 px), ejecuta el clic de la herramienta según `mode` (antes llama a `updateHover(e)`, por eso un toque sin movimiento previo ya funciona).
  - `pointermove` → `updateHover`. `pointercancel` → cancela trazo de píxeles, recuadro, arrastre y crecimiento. `pointerleave` → limpia resaltados y la pieza fantasma.
- **Malla:** `MeshTool` (`src/tools/meshTool.ts`) lleva su propio puntero (`down`, `move`, `up`, `cancel`) y su teclado (`handleKey`). Constantes: `PICK_RADIUS = 12` (acertar un vértice), `EDGE_RADIUS = 8` (acertar un segmento), `DRAG_THRESHOLD = 3`. Girar, Escalar, Afinar, Torcer, Curvar y Empujar son **modales**: `beginTransform(kind)` crea `this.modal`, el movimiento del ratón (sin botón pulsado) cambia el valor, y el siguiente `pointerdown` confirma (botón izquierdo) o cancela (derecho). `get busy()` dice si hay un arrastre, recuadro o modal en marcha.
- **Pintar píxeles:** `src/ui/pixelPanel.ts` (`startPixelStroke`, `movePixelStroke`, `finishPixelStroke`, enlazados en `bindPointer`) y el editor de cara en plano `src/tools/faceEditor.ts` (lienzo `#faceCanvas`, que ya tiene `touch-action: none`).
- **Teclado:** `src/ui/keyboard.ts` escucha `keydown` en `window`, busca la tecla en la tabla `src/core/shortcuts.ts` y ejecuta la acción de `keyActions` (`src/main.ts`). Antes pasa por las puertas del editor plano, la ayuda, los campos de texto, el posado y `meshTool.handleKey`.
- **Modificadores en clics** (lo que hoy exige teclado junto al ratón): se leen como `event.ctrlKey || event.metaKey`, `event.shiftKey` y `event.altKey` dentro de los manejadores de puntero. La lista completa está en la tarea 2.2.
- **Menú:** `#hud` (arriba a la izquierda, 300 px), con cabecera `#hudHead` (`#fileName` y el botón `#hudToggle`) y cuerpo `#hudBody`. `toggleHud()` en `src/main.ts` oculta o muestra `#hudBody`. Los mensajes al usuario se escriben en `#status`, que está **dentro** del menú.
- **Guía de la herramienta:** `#hint` (abajo). `setHintHidden(hide)` y la clave `gridfacet.hintHidden` de `localStorage` (`src/main.ts`, busca `HINT_KEY`).
- **Brújula de ejes:** `<canvas id="axisCompass">` de 96×96 abajo a la derecha.
- **Archivos:** `src/ui/files.ts` y `src/fileAccess.ts`. Si el navegador tiene el selector de archivos de Chromium se usa; si no (todos los móviles), Guardar descarga el archivo (`downloadBlob`) y Abrir usa `<input type="file">`. El autoguardado va a `localStorage` (`gridfacet.autosave`).
- **Dibujo:** `renderer.setAnimationLoop` solo vuelve a dibujar si hubo actividad (`wakeRender`). `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
- **Globales de depuración** (solo en desarrollo): `window.__model`, `__mesh`, `__camera`, `__controls`.
- **La página por red local va por `http://`, no `https://`.** Eso no afecta a WebGL ni a nada que el código use hoy (no usa portapapeles del sistema, `crypto.randomUUID` ni service worker). Sí impide instalarla como app y usar «mantener pantalla encendida»: **no intentes ninguna de las dos**.

## Cómo probar lo táctil sin un dispositivo real

1. Arranca `npm run dev` (puerto 5173) y abre la página en Chrome.
2. Abre las herramientas de desarrollo → modo dispositivo (Ctrl+Shift+M) y elige un celular (375×812) o una tablet (768×1024). **Recarga la página** después de cambiar de dispositivo. En ese modo Chrome envía eventos con `pointerType === 'touch'`.
3. Prueba siempre tres tamaños: **375×812** (celular vertical), **812×375** (celular horizontal), **768×1024** (tablet), y además la ventana normal de escritorio con ratón.
4. Para comprobar desde la consola qué modo está activo: `document.body.className` y `document.body.dataset.layout`.
5. Si usas un navegador automatizado cuyos clics llegan como ratón, simula el dedo desde la consola con este ayudante (pégalo tal cual):

```js
const tap = (x, y, type = 'touch') => {
  const el = document.querySelector('#app canvas');
  const o = { clientX: x, clientY: y, pointerId: 7, pointerType: type, button: 0, buttons: 1, isPrimary: true, bubbles: true };
  el.dispatchEvent(new PointerEvent('pointerdown', o));
  el.dispatchEvent(new PointerEvent('pointerup', { ...o, buttons: 0 }));
};
```

6. **Ninguna de estas pruebas sustituye al dispositivo real.** En cada PR di que falta la prueba del dueño en su tablet o celular (desde la fase 0 puede hacerla con `npm run dev:red`).

---

## Fase 0 — Servidor en red local

**Rama:** `feat/red-local` · **Objetivo:** arrancar Gridfacet en el PC y entrar desde otro dispositivo de la wifi. Va primero para que el dueño pruebe las demás fases en sus dispositivos.

### 0.1 Atajos para arrancar abierto a la red

- **Archivo:** `package.json`, bloque `scripts`. Añade exactamente estas dos líneas (sin cambiar las que hay):
  - `"dev:red": "vite --host"`
  - `"servir": "npm run build && vite preview --host"`
- `dev:red` es el modo de desarrollo visible en la red. `servir` compila y sirve la versión compilada (más rápida en móviles), también visible en la red.
- **No** cambies `dev`, `build`, `preview`, `test` ni `.claude/launch.json`.
- **Hecho cuando:** `npm run dev:red` imprime una línea `Network: http://192.168.x.x:5173/` y `npm run servir` imprime `Network: http://192.168.x.x:4173/`.

### 0.2 Que la página sepa su dirección en la red

- **Archivo nuevo:** `servidor/red.ts` (carpeta nueva `servidor/` en la raíz; no la añadas al `include` de `tsconfig.json`).
- Contenido:
  - Función pura exportada `lanUrls(interfaces, port)`: recibe el resultado de `os.networkInterfaces()` y un número de puerto, y devuelve `string[]` con `http://<ip>:<port>/` por cada dirección **IPv4**, **no interna** (`internal === false`) y que **no** empiece por `169.254.`. Sin duplicados, en el orden en que aparecen.
  - Función exportada `redLocal()` que devuelve un plugin de Vite `{ name: 'gridfacet-red', configureServer(server), configurePreviewServer(server) }`. Los dos ganchos registran el mismo middleware con `server.middlewares.use('/__red', handler)`.
  - El `handler` responde solo a `GET`: lee el puerto de `server.httpServer?.address()` (si es un objeto con `port`), calcula `lanUrls(os.networkInterfaces(), port)` y responde `200` con `Content-Type: application/json` y el cuerpo `{"urls":[...]}`. Si no hay puerto, responde `{"urls":[]}`. A cualquier otro método responde `405`.
- **Archivo:** `vite.config.ts`: importa `redLocal` de `./servidor/red` y añade `plugins: [redLocal()]` al objeto de `defineConfig`. No cambies `build`.
- **Prueba:** `servidor/red.test.ts` con 4 casos de `lanUrls`: una IPv4 normal; ignora `127.0.0.1` (interna); ignora IPv6; ignora `169.254.x.x`.
- **Hecho cuando:** con `npm run dev:red`, abrir `http://localhost:5173/__red` devuelve el JSON con la dirección de la wifi; con `npm run dev` devuelve también las direcciones (la lista no depende de `--host`; el aviso de 0.3 lo resuelve).

### 0.3 Botón «Otros dispositivos…» en Archivo

- **Archivo:** `index.html`, sección Archivo (busca `id="addModel"`). Justo después del `<input type="file" id="openFile" …>` añade:
  - `<button id="lanShare" title="Muestra la dirección para abrir este Gridfacet desde un celular o una tablet de tu misma wifi">Otros dispositivos…</button>`
- Justo después de `<div class="row" id="recoverList" hidden></div>` añade `<div class="row" id="lanList" hidden></div>`.
- **Archivo nuevo:** `src/ui/lanPanel.ts` con `createLanPanel(statusEl: HTMLElement): void`, llamado una vez desde `src/main.ts` junto a los demás paneles. Comportamiento del clic en `#lanShare`:
  1. Si `#lanList` está visible, lo oculta y termina (mismo patrón que `toggleRecoverList` en `src/ui/files.ts`).
  2. Hace `fetch('/__red')`. Si falla o `urls` está vacío, escribe en `statusEl`: `No se encontró la dirección de red. Arranca Gridfacet con «npm run dev:red» o «npm run servir» y conecta el PC a la wifi.` y termina.
  3. Si la página se abrió con `localhost` o `127.0.0.1` y **no** responde `fetch(urls[0] + '__red')` en 1,5 s (usa `AbortController`), escribe en `statusEl`: `El servidor solo atiende a este PC. Ciérralo y arranca con «npm run dev:red» para entrar desde otros dispositivos.` y termina.
  4. Si todo va bien, vacía `#lanList`, añade un `<small>` con el texto `Con el otro dispositivo en la misma wifi, abre en su navegador:` y, por cada dirección, un `<button>` cuyo texto es la dirección; al pulsarlo se selecciona su texto (`window.getSelection()` + `selectNodeContents`) para poder copiarlo. Muestra `#lanList`.
- **Prueba:** en `src/core/addModel.test.ts` ya hay un caso «la página tiene el botón» que lee `index.html?raw`; añade uno igual en un archivo nuevo `src/ui/lanPanel.test.ts` que compruebe `id="lanShare"` e `id="lanList"`.
- **Hecho cuando:** con `npm run dev:red`, el botón lista `http://192.168.x.x:5173/`; con `npm run dev`, sale el aviso del paso 3.

### 0.4 Código QR (solo si el dueño lo aprueba)

- **Pregunta antes al dueño**: «¿Añado la dependencia `qrcode` para mostrar un código QR con la dirección?». Si dice que no, salta esta tarea y márcala «no aprobada».
- Si dice que sí: `npm install qrcode` y `npm install -D @types/qrcode`. En `src/ui/lanPanel.ts`, tras listar las direcciones, añade un `<canvas>` de 180×180 a `#lanList` y dibuja el QR de `urls[0]` con `const { toCanvas } = await import('qrcode'); await toCanvas(canvas, urls[0], { width: 180, margin: 1 });` (importación dinámica para no engordar la carga inicial). Si la importación o el dibujo fallan, quita el canvas y no muestres error.

### 0.5 README

- **Archivo:** `README.md`. Añade una sección nueva `## Usarlo desde otros dispositivos de tu red` al final de la parte de uso (antes de la sección de desarrollo o licencia, la que exista), con estos puntos y nada más:
  - Arrancar con `npm run dev:red` (o `npm run servir` para la versión compilada).
  - Abrir en el otro dispositivo la dirección «Network» que muestra la terminal, o la del botón **Otros dispositivos…** de Archivo. Los dos equipos deben estar en la misma wifi.
  - La primera vez, Windows pregunta si se permite el acceso a Node.js: hay que aceptar para redes privadas. Si el otro dispositivo no conecta, casi siempre es el firewall.
  - La dirección puede cambiar otro día; se vuelve a mirar.
  - Solo funciona mientras el servidor está abierto en el PC, y solo dentro de tu red.
  - Lo que se guarda desde el otro dispositivo queda en ese dispositivo (descargas), hasta la fase 6 de este plan.

### Fuera de alcance de la fase 0

- No configurar HTTPS, certificados, túneles, ni exponer nada a internet.
- No cambiar el puerto por defecto ni abrir el firewall desde un script.
- No guardar proyectos en el PC (es la fase 6).

### Comprobación de la fase 0

- `npx tsc --noEmit`, `npx vitest run`, `npx vite build` en verde.
- `npm run dev:red` y `npm run servir` muestran la línea Network; `/__red` responde; el botón funciona en los dos casos de 0.3.
- Di en el PR: «no probado desde un segundo dispositivo» si no pudiste.

---

## Fase 1 — Pantalla adaptable

**Rama:** `feat/tactil-pantalla` · **Objetivo:** que la interfaz quepa y se pueda tocar en cualquier tamaño. En esta fase no cambia ningún gesto del lienzo.

### 1.1 Detectar modo táctil y tamaño

- **Archivo nuevo:** `src/core/device.ts` (+ `device.test.ts`) con, exactamente:
  - `export type TouchPref = 'auto' | 'on' | 'off';`
  - `export type Layout = 'phone' | 'tablet' | 'desktop';`
  - `export function isTouchUi(pref: TouchPref, coarse: boolean, touchPoints: number): boolean` → `pref === 'on'` da `true`; `pref === 'off'` da `false`; `'auto'` da `coarse && touchPoints > 0`.
  - `export function layoutFor(width: number, height: number): Layout` → `'phone'` si `width <= 640` **o** `height <= 500`; si no, `'tablet'` si `width <= 1100`; si no, `'desktop'`.
  - `export function parseTouchPref(value: string | null): TouchPref` → devuelve el valor si es uno de los tres; cualquier otra cosa, `'auto'`.
- **Pruebas:** las 3 ramas de `isTouchUi`; `layoutFor(375, 812)` = phone, `(812, 375)` = phone, `(768, 1024)` = tablet, `(1100, 800)` = tablet, `(1101, 800)` = desktop; `parseTouchPref(null)` y `('x')` = auto.
- **Archivo:** `src/main.ts`. Añade una función `applyDevice()` que:
  1. Lee la preferencia: `parseTouchPref(localStorage.getItem('gridfacet.touchMode'))` (dentro de `try/catch`, como el resto de lecturas de `localStorage` del archivo).
  2. Calcula `touch = isTouchUi(pref, matchMedia('(pointer: coarse)').matches, navigator.maxTouchPoints)`.
  3. Pone `document.body.classList.toggle('touch', touch)` y `document.body.dataset.layout = layoutFor(window.innerWidth, window.innerHeight)`.
  4. Llámala una vez antes del primer `resize()` y también dentro de la función `resize()` existente (busca `function resize()`), y cuando cambie el control de 1.2.
- **Hecho cuando:** en modo dispositivo de 375×812, `document.body.className` contiene `touch` y `dataset.layout` es `phone`; en escritorio no hay clase `touch` y es `desktop`.

### 1.2 Control «Pantalla táctil» en Vista

- **Archivo:** `index.html`, sección Vista, justo después de la fila `<div class="row" id="viewParts">…</div>`. Añade una fila:
  - `<div class="row" title="Botones más grandes y barra táctil. Automático lo decide según tu dispositivo"><label>Pantalla táctil <select id="touchMode"><option value="auto">Automático</option><option value="on">Sí</option><option value="off">No</option></select></label></div>`
- **Archivo:** `src/main.ts`: al iniciar pon el valor guardado en el `<select>`; en su `change` guarda `gridfacet.touchMode`, llama a `applyDevice()` y haz `blur()` del control (igual que los demás `select` del archivo).
- **Hecho cuando:** en escritorio, elegir «Sí» agranda los botones al momento y elegir «No» los devuelve; la elección sobrevive a recargar.

### 1.3 Estilos táctiles

- **Archivo:** `index.html`, dentro del `<style>`, **al final** (después de la regla `#hud details .row`). Añade solo reglas que empiecen por `body.touch` o `body[data-layout=…]`; no modifiques reglas existentes salvo las que se indican.
- Cambia la etiqueta viewport a: `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />`.
- Reglas a añadir (valores exactos):
  - `html, body { overscroll-behavior: none; }` (esta sí es global: evita el «tirar para recargar»).
  - `body.touch { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }` y `body.touch input, body.touch textarea { -webkit-user-select: text; user-select: text; }`.
  - `body.touch #hud button, body.touch #hud select { min-height: 40px; padding: 6px 10px; font-size: 14px; touch-action: manipulation; }`
  - `body.touch #hud button.iconBtn { width: 44px; height: 40px; }` y `body.touch #hud #meshActions button.iconBtn { height: 46px; font-size: 10px; }`
  - `body.touch #hud input[type="number"], body.touch #hud input[type="text"], body.touch #hud select { font-size: 16px; min-height: 36px; }` (16 px evita que iOS haga zoom al enfocar).
  - `body.touch #hud input[type="checkbox"] { width: 22px; height: 22px; }`
  - `body.touch #hud input[type="color"] { width: 44px; height: 40px; }`
  - `body.touch #hud h4 { padding: 8px 0; font-size: 12px; }`
  - `body.touch #recentColors button { height: 36px; }`
  - `body.touch #helpFloat { width: 44px; height: 44px; }`
  - `body.touch #hint button { min-height: 36px; padding: 4px 12px; font-size: 14px; }`
  - `body.touch #hud { width: min(340px, calc(100vw - 16px)); top: calc(8px + env(safe-area-inset-top)); left: calc(8px + env(safe-area-inset-left)); max-height: calc(100dvh - 16px - env(safe-area-inset-top) - env(safe-area-inset-bottom)); }`
  - `body[data-layout="phone"] #hud { width: calc(100vw - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)); }`
  - `body[data-layout="phone"] #hud.closed { width: auto; max-width: calc(100vw - 72px); }`
  - `body[data-layout="phone"] #hint { left: 50%; max-width: calc(100vw - 16px); max-height: 40vh; }`
  - `body[data-layout="phone"] #hint .guide { grid-template-columns: 1fr; }`
- **Archivo:** `src/main.ts`, función `toggleHud()`: añade al final `document.getElementById('hud')!.classList.toggle('closed', hudBody.hidden);`.
- **Hecho cuando:** en 375×812 no hay desplazamiento horizontal (`document.documentElement.scrollWidth === 375`), y con `body.touch` ningún botón visible de `#hud` mide menos de 40 px de alto (compruébalo en consola con `getBoundingClientRect()`).

### 1.4 Valores iniciales en pantallas chicas

- **Archivo:** `src/main.ts`.
  - **Menú:** después de definir `toggleHud`, si `document.body.dataset.layout === 'phone'` llama una vez a `toggleHud()` para que el menú **empiece cerrado**. En tablet y escritorio empieza abierto, como hoy. No lo guardes en `localStorage`.
  - **Guía:** donde se lee `HINT_KEY` (busca `const HINT_KEY`), si el valor guardado es `null` (nunca se eligió) y el layout **no** es `'desktop'`, empieza con `hintHidden = true`. Si hay valor guardado, se respeta.
  - **Cerrar el menú al elegir herramienta (solo celular):** añade un único listener de `click` en `#hudBody` que, si `document.body.dataset.layout === 'phone'` y el clic fue en un `<button>` dentro de un elemento `[data-tools]` o dentro de `#pieces`, llama a `toggleHud()` (cerrándolo) **después** de que la herramienta haya cambiado (usa `setTimeout(…, 0)`).
- **Hecho cuando:** en 375×812, al cargar se ve el modelo con el menú reducido a su cabecera y la guía minimizada; tocar «Mostrar menú», elegir «E Malla» y el menú se cierra solo. En escritorio nada cambia.

### 1.5 Mensajes visibles con el menú cerrado

- Hoy los mensajes (`#status`) están dentro del menú: con el menú cerrado no se ven.
- **Archivo:** `index.html`: añade después de `<div id="rulerLabel" …></div>` el elemento `<div id="statusFloat" hidden></div>` y el estilo `#statusFloat { position: fixed; top: calc(8px + env(safe-area-inset-top)); left: 50%; transform: translateX(-50%); z-index: 7; max-width: calc(100vw - 120px); padding: 6px 12px; border-radius: 8px; background: rgba(20, 22, 28, 0.92); border: 1px solid #ffb020; color: #ffb020; font-size: 13px; pointer-events: none; }` y `#statusFloat[hidden] { display: none; }`.
- **Archivo nuevo:** `src/ui/statusFloat.ts` con `createStatusFloat(statusEl: HTMLElement, hudBody: HTMLElement): void`: un `MutationObserver` sobre `statusEl` (`childList`, `characterData`, `subtree`) que, cuando el texto cambia, **si `hudBody.hidden` es true y el texto no está vacío**, copia el texto a `#statusFloat`, lo muestra y lo oculta a los 4 000 ms (reiniciando el temporizador si llega otro mensaje). Si el menú está abierto, no hace nada. Llámalo una vez desde `src/main.ts`.
- **Hecho cuando:** con el menú cerrado, una acción que escribe en `#status` (por ejemplo Ctrl+clic en vacío en Cortar) muestra el mensaje arriba 4 s; con el menú abierto no aparece el flotante.

### Fuera de alcance de la fase 1

- No cambiar el contenido ni el orden de las secciones del menú. No convertirlo en pestañas ni en barra inferior.
- No cambiar tamaños en escritorio (todo va bajo `body.touch` o `body[data-layout]`).
- No tocar la brújula `#axisCompass` (su tamaño está ligado a cómo se dibuja y se pulsa).
- No añadir la barra táctil (fase 2) ni tocar gestos (fase 3).

### Comprobación de la fase 1

- Capturas en 375×812, 812×375, 768×1024 y escritorio. En las cuatro: sin desplazamiento horizontal, menú utilizable, lienzo visible al cerrar el menú.
- Escritorio (ventana ancha, ratón): aspecto idéntico al de antes salvo la fila nueva «Pantalla táctil» en Vista.

---

## Fase 2 — Barra táctil: lo que hoy pide teclado

**Rama:** `feat/tactil-barra` · **Objetivo:** poder hacer sin teclado Deshacer, Rehacer, Confirmar, Cancelar, Borrar y los clics con Ctrl, Shift y Alt.

### 2.1 Modificadores virtuales

- **Archivo nuevo:** `src/core/modifiers.ts` (+ `modifiers.test.ts`), exactamente:

```ts
/** Modificadores «pegados» desde la barra táctil: valen como tener la tecla pulsada. */
export type ModName = 'ctrl' | 'shift' | 'alt';
type WithMods = { ctrlKey?: boolean; metaKey?: boolean; shiftKey?: boolean; altKey?: boolean };
const virtual: Record<ModName, boolean> = { ctrl: false, shift: false, alt: false };
export const modCtrl = (e: WithMods): boolean => !!(e.ctrlKey || e.metaKey) || virtual.ctrl;
export const modShift = (e: WithMods): boolean => !!e.shiftKey || virtual.shift;
export const modAlt = (e: WithMods): boolean => !!e.altKey || virtual.alt;
export const virtualMod = (name: ModName): boolean => virtual[name];
export function setVirtualMod(name: ModName, on: boolean): void { virtual[name] = on; }
export function clearVirtualMods(): void { virtual.ctrl = virtual.shift = virtual.alt = false; }
```

- **Pruebas:** con todo apagado devuelven lo del evento; `setVirtualMod('shift', true)` hace `modShift({})` true; `metaKey` cuenta como Ctrl; `clearVirtualMods` apaga los tres. Llama a `clearVirtualMods()` en un `afterEach`.

### 2.2 Usar los modificadores virtuales en los clics

Sustituye **solo en manejadores de puntero** la lectura directa del evento por `modCtrl(e)`, `modShift(e)` o `modAlt(e)`. Lista cerrada (línea en `a1ab262` y texto para buscar):

| Archivo | Buscar | Cambio |
|---|---|---|
| `src/main.ts` ~509 | `edge: event.altKey` | `edge: modAlt(event)` |
| `src/main.ts` ~550 | `function withCtrl` | el cuerpo pasa a `return modCtrl(event);` |
| `src/main.ts` ~562 | `screenOf, event.altKey,` | `modAlt(event)` |
| `src/main.ts` ~1570 | `if (event.altKey) {` dentro de `paintAt` | `modAlt(event)` |
| `src/main.ts` ~1767 | `let vertical = event.altKey` | `modAlt(event)` |
| `src/main.ts` ~1975 | `if (e.shiftKey && meshTool.count > 0)` | `modShift(e)` |
| `src/tools/meshTool.ts` ~813–880 | todo el método `private down(` | cada `e.shiftKey` → `modShift(e)`, cada `e.ctrlKey \|\| e.metaKey` (y `e.ctrlKey` / `e.metaKey` sueltos) → `modCtrl(e)`, cada `e.altKey` → `modAlt(e)` |
| `src/tools/meshTool.ts` ~972 y ~1006 | `this.magnet === (e.ctrlKey \|\| e.metaKey)` (dos sitios, en `move`) | `this.magnet === modCtrl(e)` |
| `src/tools/meshTool.ts` ~2545 | `const free = e.ctrlKey \|\| e.metaKey` en `splitEdgeAt` | `modCtrl(e)` |
| `src/ui/animationPanel.ts` ~322 | `free: e.ctrlKey \|\| e.metaKey` | `free: modCtrl(e)` |
| `src/ui/pixelPanel.ts` ~262 | `if (event.altKey) {` en `startPixelStroke` | `modAlt(event)` |
| `src/ui/pixelPanel.ts` ~300 | `t.copy = event.ctrlKey \|\| event.metaKey` | `modCtrl(event)` |
| `src/tools/faceEditor.ts` ~177 | `if (e.altKey) {` en `down` | `modAlt(e)` |
| `src/tools/faceEditor.ts` ~186 | `copy: e.ctrlKey \|\| e.metaKey` | `copy: modCtrl(e)` |

- **No toques** las lecturas en manejadores de **teclado**: `src/core/shortcuts.ts`, `src/ui/keyboard.ts`, `handleKey` de `meshTool.ts` (~1287–1400), `src/ui/animationPanel.ts` ~341, `src/tools/faceEditor.ts` ~50, y `ctrlOf` / `rotateSelection` en `src/main.ts` (~2831, ~2966).
- Como los virtuales empiezan apagados, **nada cambia** todavía en el comportamiento. Las 822 pruebas deben seguir en verde sin tocarlas.

### 2.3 Qué botón de modificador sale en cada herramienta

- **Archivo nuevo:** `src/core/touchBar.ts` (+ `touchBar.test.ts`) con `export function modButtons(mode: string, pixels: boolean): { mod: ModName; label: string }[]` que devuelve, en este orden, según esta tabla (un modo que no esté en la tabla devuelve `[]`):

| `mode` | Botones (modificador → texto) |
|---|---|
| `place` | ctrl → `Borrar` |
| `select` | ctrl → `Sumar`, alt → `Vertical` |
| `cut` | ctrl → `Usar cara`, alt → `Arista` |
| `fill` | alt → `Arista` |
| `outline` | alt → `Arista` |
| `vertex` | alt → `Arista` |
| `grow`, `sink` | ctrl → `Toda la cara` |
| `paint` con `pixels === false` | ctrl → `Toda la pieza`, alt → `Tomar color` |
| `paint` con `pixels === true` | ctrl → `Copiar`, alt → `Tomar color` |
| `mesh` | shift → `Sumar`, ctrl → `Recuadro`, alt → `Partir arista` |

- **Antes de escribirla, verifica cada fila** leyendo en el código el sitio de la tarea 2.2 que le corresponde (por ejemplo, que Alt en `select` hace el arrastre vertical). Si una fila no coincide con lo que hace el código, **quita esa fila**, no inventes otra etiqueta, y anótalo en la tabla de seguimiento.
- **Pruebas:** una por fila de la tabla y una de un modo sin botones (`erase` → `[]`).

### 2.4 La barra

- **Archivo:** `index.html`. Añade antes de `<div id="hud">`:

```html
<div id="touchBar" hidden>
  <button data-bar="undo" title="Deshacer">Deshacer</button>
  <button data-bar="redo" title="Rehacer">Rehacer</button>
  <span id="touchMods"></span>
  <button data-bar="delete" title="Borrar lo elegido">Borrar</button>
  <button data-bar="cancel" title="Cancelar lo que tienes a medias">Cancelar</button>
  <button data-bar="confirm" title="Confirmar o aplicar">Confirmar</button>
</div>
```

- Estilos (al final del `<style>`):
  - `#touchBar { position: fixed; left: 50%; transform: translateX(-50%); bottom: calc(6px + env(safe-area-inset-bottom)); z-index: 8; display: flex; gap: 6px; padding: 6px; max-width: calc(100vw - 12px); overflow-x: auto; box-sizing: border-box; background: rgba(20, 22, 28, 0.92); border: 1px solid #343944; border-radius: 10px; }`
  - `#touchBar[hidden] { display: none; }`
  - `#touchBar button { flex: none; min-height: 44px; min-width: 44px; padding: 6px 12px; font-size: 14px; background: #2a2f3a; color: inherit; border: 1px solid #3d4452; border-radius: 8px; touch-action: manipulation; }`
  - `#touchBar button.active { background: #3b6fd4; border-color: #6c98ee; }`
  - `#touchMods { display: flex; gap: 6px; }`
  - `body.touch #hint { bottom: calc(70px + env(safe-area-inset-bottom)); }`
  - `body.touch #axisCompass { bottom: calc(70px + env(safe-area-inset-bottom)); }`
- **Archivo nuevo:** `src/ui/touchBar.ts` con:

```ts
export interface TouchBar { sync(mode: string, pixels: boolean): void; }
export function createTouchBar(): TouchBar
```

  - **Visibilidad:** la barra se muestra (`hidden = false`) solo si `document.body.classList.contains('touch')`. `sync` vuelve a comprobarlo cada vez.
  - **Teclas simuladas:** una función interna `press(key: string, code: string, ctrl = false)` que hace `window.dispatchEvent(new KeyboardEvent('keydown', { key, code, ctrlKey: ctrl, bubbles: true, cancelable: true }))`. Así se reutilizan todas las reglas del teclado real sin duplicarlas.
  - **Botones fijos:** `undo` → `press('z', 'KeyZ', true)`; `redo` → `press('y', 'KeyY', true)`; `delete` → `press('Delete', 'Delete')`; `cancel` → `press('Escape', 'Escape')`; `confirm` → `press('Enter', 'Enter')`.
  - **Botones de modificador:** `sync(mode, pixels)` llama primero a `clearVirtualMods()`, vacía `#touchMods` y crea un `<button>` por cada elemento de `modButtons(mode, pixels)`. Al pulsar uno: alterna `setVirtualMod(mod, !virtualMod(mod))` y su clase `active`. Se quedan activos hasta volver a pulsarlos o cambiar de herramienta.
  - El botón `delete` se muestra solo si `mode` es `select` o `mesh` (en los demás, `hidden = true`).
- **Archivo:** `src/main.ts`: crea la barra una vez (`const touchBar = createTouchBar()`) y llama a `touchBar.sync(mode, pixelPanel.painting())`:
  - al final de `setMode(next)`;
  - al final de `applyDevice()` (fase 1);
  - cuando cambia entre pintar caras y pintar píxeles (busca dónde se llama a `syncButtons()` tras cambiar el control de píxeles; si no lo encuentras con claridad, llama a `touchBar.sync` al final de `syncButtons()` **solo si** el modo o `pixelPanel.painting()` cambiaron desde la última llamada, guardando los dos valores anteriores).
- **Comprueba** que `press('z', 'KeyZ', true)` deshace de verdad: `matchShortcuts` (en `src/core/shortcuts.ts`) decide con `e.key` y los modificadores. Si exige algo más del evento, añade al `KeyboardEvent` solo el campo que falte y anótalo.
- **Hecho cuando** (en modo dispositivo 768×1024):
  - Colocar un cubo → «Deshacer» lo quita → «Rehacer» lo repone.
  - En Colocar, activar «Borrar» y tocar un cubo lo borra; desactivarlo y tocar coloca.
  - En Malla, activar «Sumar» y tocar tres vértices los deja elegidos a los tres; «Borrar» los quita; «Deshacer» los repone.
  - En Malla, botón «Girar» del panel y luego «Cancelar» de la barra sale del giro sin cambios.
  - En Cortar, marcar tres puntos y «Confirmar» aplica el corte.
  - En escritorio (sin `body.touch`) la barra no aparece.

### Fuera de alcance de la fase 2

- No cambiar ninguna fila de `src/core/shortcuts.ts` ni el comportamiento del teclado real.
- No añadir a la barra copiar, pegar, duplicar, agrupar ni las flechas: esas acciones ya tienen botón en el panel Selección.
- No traducir los textos de la guía que dicen «Ctrl+clic» (se hace en la fase 7).

---

## Fase 3 — Gestos en el lienzo

**Rama:** `feat/tactil-gestos` · **Objetivo:** que el dedo acierte, que dos dedos nunca estropeen el modelo, y que las operaciones modales de Malla funcionen arrastrando.

**Regla de diseño (no cambiarla):** el dedo se comporta **como el botón izquierdo del ratón**. Un toque es un clic; arrastrar en vacío orbita; arrastrar sobre una pieza elegida o un vértice lo mueve. Dos dedos hacen zoom y desplazan la cámara. No hay pulsación larga ni gestos nuevos.

### 3.1 Tolerancias según el puntero

- **Archivo:** `src/core/device.ts` (+ pruebas). Añade:
  - `export type PointerKind = 'mouse' | 'pen' | 'touch';`
  - `export function pointerKind(type: string): PointerKind` → `'touch'` si `type === 'touch'`, `'pen'` si `type === 'pen'`, `'mouse'` en cualquier otro caso.
  - `export function clickSlop(kind: PointerKind): number` → mouse 4, pen 6, touch 12.
  - `export function dragThreshold(kind: PointerKind): number` → mouse 3, pen 5, touch 10.
  - `export function pickRadius(kind: PointerKind): number` → mouse 12, pen 12, touch 24.
  - `export function edgeRadius(kind: PointerKind): number` → mouse 8, pen 8, touch 18.
- **Archivo:** `src/main.ts`: en el `pointerup` del lienzo, la comparación `if (moved > CLICK_MAX_MOVE) return;` pasa a `if (moved > clickSlop(pointerKind(e.pointerType))) return;`. Si `CLICK_MAX_MOVE` se usa en otros sitios, déjalos como están.
- **Archivo:** `src/tools/meshTool.ts`:
  - Añade un campo `private kind: PointerKind = 'mouse';` y, como **primera línea** de `down`, `move` y `up`, `this.kind = pointerKind(e.pointerType);`.
  - Sustituye los usos de las constantes por la función con `this.kind`: `PICK_RADIUS` (en `vertexAt`, ~734) → `pickRadius(this.kind)`; `EDGE_RADIUS` (en `edgeAt` ~2315 y `splitEdgeAt` ~2512) → `edgeRadius(this.kind)`; `DRAG_THRESHOLD` (~991, ~1156, ~1166, ~1270) → `dragThreshold(this.kind)`.
  - Borra las tres constantes si ya no se usan. Con ratón los valores son los mismos de hoy.
- **Hecho cuando:** las pruebas de `meshTool` siguen en verde sin tocarlas, y en modo dispositivo se elige un vértice tocando a 20 px de él.

### 3.2 Dos dedos nunca usan la herramienta

- **Archivo nuevo:** `src/ui/touches.ts`:

```ts
/** Cuenta los dedos que hay sobre la pantalla. */
const ids = new Set<number>();
let blocked = false;
export const touchCount = (): number => ids.size;
/** Hay más de un dedo, o los hubo en este gesto: las herramientas no deben actuar hasta levantar todos. */
export const multiTouch = (): boolean => blocked;
export function watchTouches(onSecondFinger: () => void): void
```

  - `watchTouches` registra en `window`, **en fase de captura** (`{ capture: true }`), `pointerdown`, `pointerup` y `pointercancel`. Solo cuenta eventos con `pointerType === 'touch'`.
  - En `pointerdown`: añade `pointerId` a `ids`; si `ids.size === 2`, pone `blocked = true` y llama a `onSecondFinger()`.
  - En `pointerup` / `pointercancel`: quita el id; si `ids.size === 0`, pone `blocked = false`.
  - No llama a `preventDefault` ni `stopPropagation` (OrbitControls necesita los eventos).
- **Archivo:** `src/main.ts`:
  - Llama una vez a `watchTouches(cancelGesture)`.
  - `cancelGesture()` es una función nueva que:
    1. Calcula `const hadGesture = !!drag || !!marquee || !!growDrag || meshTool.busy || pixelPanel.finish(false);` (el último término cancela el trazo de píxeles y dice si lo había; si `finish` no devuelve boolean en todos los caminos, compruébalo y anótalo).
    2. Ejecuta lo mismo que el manejador `pointercancel` del lienzo (`finishMarquee(false)`, `finishDrag(false)`, `finishGrow(false)`) y además `meshTool.cancel()` y `down = null`.
    3. Si `hadGesture` es true, deja la cámara quieta hasta levantar los dedos: `controls.enabled = false` y registra un `pointerup` de un solo uso en `window` que, cuando `touchCount() === 0`, hace `controls.enabled = true`. Si era false, no toca `controls.enabled` (OrbitControls ya está llevando los dos dedos).
  - Añade como **primera línea** `if (multiTouch()) return;` en: `startDrag` (antes de `startGrow(event)`), el `pointerdown` que guarda `down`, y el `pointerup` que ejecuta el clic (en este, además `down = null` antes del `return`).
- **Archivo:** `src/tools/meshTool.ts`, método `down`: primera línea tras fijar `this.kind`: `if (multiTouch()) return;`. Comprueba que `cancel()` también limpia `pendingAdd` y `pendingEdge`; si no, añade `this.pendingAdd = null; this.pendingEdge = null;` dentro de `cancel()`.
- **Archivo:** `src/ui/pixelPanel.ts`, `startPixelStroke`: primera línea `if (multiTouch()) return;`.
- **Archivo:** `src/main.ts`, tras crear `controls`: añade `controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };` (es el valor por defecto; se deja escrito para que no cambie con una actualización de Three.js).
- **Hecho cuando** (con dos dedos reales o el modo dispositivo con Shift para pellizcar):
  - En Colocar, pellizcar no coloca ningún cubo.
  - En Elegir, empezar a arrastrar una pieza con un dedo y poner el segundo: la pieza vuelve a su sitio y no queda nada en Deshacer.
  - En Pintar píxeles, poner el segundo dedo a mitad de trazo deshace el trazo.
  - En Malla, lo mismo arrastrando un vértice.

### 3.3 Operaciones modales de Malla con el dedo

Hoy Girar, Escalar, Afinar, Torcer, Curvar y Empujar siguen al ratón sin botón pulsado y el clic confirma. Con el dedo no hay movimiento sin tocar, así que el primer toque confirmaría con valor cero.

- **Archivo:** `src/tools/meshTool.ts`.
  - Añade `get transforming(): boolean { return this.modal !== null; }`.
  - En `down`, en el bloque `if (this.active && this.modal) { … }`: si `this.kind === 'touch'`, **no confirmes**: haz `this.consume(e); e.preventDefault(); this.modal.start = null; this.modal.last = null; return;`. (Con `start = null` el siguiente movimiento fija el punto de partida, así cada arrastre empieza desde el valor inicial, sin salto.) Para ratón y lápiz el bloque queda como está.
  - `move` ya actualiza el modal con cada `pointermove`: no lo cambies.
  - `up`: no confirma el modal (ya es así). Con el dedo se confirma con «Confirmar» de la barra (Enter) y se cancela con «Cancelar» (Esc); `handleKey` ya atiende las dos teclas en modal.
  - En `beginTransform`, el texto de estado termina en `· Ctrl invierte el imán · clic o Intro confirma · Esc cancela`. Si `document.body.classList.contains('touch')`, usa en su lugar el final `· arrastra el dedo · Confirmar o Cancelar en la barra`. No cambies el resto del texto.
- **Ejes durante el modal:** en `src/ui/touchBar.ts`, amplía `sync` con un tercer parámetro `transforming: boolean`. Cuando es true, `#touchMods` muestra en vez de los modificadores tres botones `X`, `Y`, `Z` que hacen `press('1', 'Digit1')`, `press('2', 'Digit2')`, `press('3', 'Digit3')` (`handleKey` cambia el eje del modal con esos códigos). En `src/main.ts` pasa `meshTool.transforming` y llama a `touchBar.sync` también al empezar y terminar un modal (el host de Malla tiene `onSelectionChange` y `status`; si no hay un aviso claro de inicio/fin de modal, llama a `touchBar.sync` desde el `click` de los botones `data-mesh` del panel, después de ejecutar la acción, y desde los botones `cancel` y `confirm` de la barra con `setTimeout(…, 0)`).
- **Posado de animación:** `src/ui/animationPanel.ts` tiene el mismo patrón (`poseDrag`, `finishPoseDrag` en un `pointerdown` de `window`). Lee `updatePoseDrag`: si `poseDrag` tiene un campo equivalente a «punto de partida» que se pueda poner a `null` para reiniciar, aplica la misma regla (con `pointerType === 'touch'` no confirma y reinicia). **Si no lo tiene, no lo cambies** y anota «posado con el dedo: pendiente» en la tabla de seguimiento.
- **Hecho cuando:** en modo dispositivo, elegir 4 vértices → «Girar» en el panel → arrastrar el dedo gira en vivo → soltar no confirma → «Y» fija el eje → «Confirmar» aplica (un solo paso de Deshacer). Repetir con «Cancelar»: no queda ningún cambio. Con ratón, el flujo de siempre (mover, clic confirma, clic derecho cancela) sigue igual.

### 3.4 Menú contextual en el editor de cara

- **Archivo:** `src/tools/faceEditor.ts`, constructor: añade `canvas.addEventListener('contextmenu', (e) => e.preventDefault());` para que mantener el dedo sobre `#faceCanvas` no abra el menú del navegador. No lo añadas al lienzo 3D (OrbitControls ya lo hace).

### Fuera de alcance de la fase 3

- No añadir pulsación larga, doble toque nuevo ni gestos de tres dedos.
- No cambiar el reparto «un dedo = herramienta/órbita, dos dedos = cámara».
- No hacer que la pieza fantasma siga al dedo antes de soltar (se coloca con un toque, como hoy con un clic).
- No tocar `src/tools/cutTool.ts`, `fillTool.ts`, `outlineTool.ts` ni `vertexTool.ts` salvo lo que diga la fase 4.

### Comprobación de la fase 3

- Todas las listas «Hecho cuando» de 3.1 a 3.3, en 768×1024 táctil y en escritorio con ratón.
- `npx vitest run` sin haber modificado ninguna prueba existente de `meshTool`.

---

## Fase 4 — Repaso de cada herramienta con el dedo

**Rama:** `fix/tactil-herramientas` · **Objetivo:** recorrer todas las herramientas en táctil, arreglar lo pequeño y dejar anotado lo grande. Es una fase de **verificación**: no añade funciones.

### 4.1 Teclado numérico en los campos

- **Archivo:** `index.html`: a **todos** los `<input type="number">` añádeles `inputmode="decimal"` (los que solo aceptan enteros, es decir, los que tienen `step="1"`, llevan `inputmode="numeric"`). No cambies ningún otro atributo.

### 4.2 Editor de cara en plano en pantallas chicas

- Abre Pintar → píxeles → botón de abrir la cara en plano (`#pixelFlat`) en 375×812.
- Si `#faceCanvas` se sale de la pantalla, añade al `<style>`: `body[data-layout="phone"] #faceCanvas { max-width: 100%; height: auto; }` y `body[data-layout="phone"] #faceEditorBox { padding: 8px; }`. (`cellAt` en `faceEditor.ts` calcula la celda con `getBoundingClientRect`, así que escalar por CSS no rompe el pintado; compruébalo pintando en las cuatro esquinas.)
- Si no se sale, no añadas nada.

### 4.3 Lista de comprobación

Para **cada fila**, pruébala en modo dispositivo 768×1024 con toques. Apunta el resultado en la tabla de seguimiento (`bien`, `arreglado: …` o `pendiente: …`).

| Herramienta | Qué probar | Resultado esperado |
|---|---|---|
| Colocar | tocar el suelo y una cara de un cubo | coloca una pieza por toque |
| Colocar | «Borrar» de la barra + tocar | borra la pieza tocada |
| Elegir | tocar una pieza; arrastrarla | la elige; la mueve; un paso de Deshacer |
| Elegir | «Sumar» + tocar otra | quedan las dos elegidas |
| Elegir | «Sumar» + arrastrar en vacío | recuadro de selección |
| Elegir | «Vertical» + arrastrar | la pieza sube y baja |
| Borrar | tocar una pieza | la borra |
| Cortar | tres toques + «Confirmar» | corta |
| Rellenar | cuatro toques + «Confirmar» | crea la pieza |
| Figura (contorno) | tres toques + «Confirmar» | crea la pieza |
| Punto guía | tocar un vértice | deja el punto |
| Crecer / Hundir | arrastrar una cara | crece o se hunde |
| Forma | tocar el suelo | coloca la forma |
| Chaflán | tocar una arista | la achaflana |
| Cara | tocar una cara | muestra sus propiedades |
| Pintar (caras) | tocar una cara; «Toda la pieza» + tocar; «Tomar color» + tocar | pinta; pinta toda; toma el color |
| Pintar (píxeles) | arrastrar sobre una cara con lápiz, borrador, línea y relleno | dibuja sin girar la cámara |
| Pintar (píxeles) | abrir la cara en plano y pintar | dibuja en la celda tocada |
| Malla | tocar vértice; tocar segmento; tocar cara | elige uno, dos, o todos los de la cara |
| Malla | arrastrar un vértice elegido | lo mueve; un paso de Deshacer |
| Malla | «+ Vértice» y tocar una arista; «− Vértice» y tocar un vértice | añade; quita |
| Malla | «Deslizar» y arrastrar un vértice | se desliza por su arista |
| Malla | «Recuadro» + arrastrar en vacío | elige los de dentro |
| Malla | cada botón del panel con la elección que pide (Crear cara, Extruir, Chaflán, Corte en anillo, Separar, Unir, Soldar, Triangular…) | hace lo mismo que con ratón |
| Malla | botones «Mover en» X / Y / Z y arrastrar | el arrastre queda en ese eje |
| Capas, Grupos, Colores, Simetría, Vista | tocar cada control | responde al primer toque |
| Animación | crear un fotograma y reproducir | funciona (el posado con el dedo solo si 3.3 lo dejó hecho) |
| Archivo | Guardar, Abrir, Agregar modelo, Exportar | descarga / abre el selector del sistema |
| Ayuda y Comandos | abrir, buscar, cerrar tocando fuera | funcionan |

### 4.4 Qué arreglar y qué no

- **Arregla en esta fase** solo fallos que cumplan las tres condiciones: (a) el fallo ocurre solo con el dedo; (b) la causa es una tolerancia en píxeles, un modificador de la tarea 2.2 que se quedó sin sustituir, o un control demasiado pequeño; (c) el arreglo cabe en menos de 30 líneas.
- Tolerancias en píxeles fuera de `meshTool` (por ejemplo `< 14` en `addToolPoint` de `src/main.ts`, o las de `src/tools/vertexTool.ts`): si una fila falla por eso, multiplica ese número por 2 **solo cuando** `pointerKind(event.pointerType) === 'touch'`, y anótalo.
- **Todo lo demás se anota como `pendiente`** con una frase que diga qué pasa y dónde, y se le cuenta al dueño. No rediseñes ninguna herramienta.

---

## Fase 5 — Lápiz y tableta gráfica

**Rama:** `feat/tactil-lapiz` · **Objetivo:** que un lápiz (S Pen, Apple Pencil, Wacom) trabaje con precisión y sin toques accidentales de la mano.

Contexto: un lápiz llega como `pointerType === 'pen'`, tiene cursor flotante (emite `pointermove` sin tocar, así que la pieza fantasma y los resaltados funcionan como con ratón) y trae `pressure` de 0 a 1. Una tableta gráfica conectada al PC ya funciona hoy como un ratón; con esta fase gana la presión.

### 5.1 «Solo el lápiz dibuja» (rechazo de palma)

- **Archivo:** `index.html`, sección Vista, debajo de la fila «Pantalla táctil» de la tarea 1.2: `<div class="row"><label title="Con un lápiz: los dedos y la palma solo mueven la cámara, y solo el lápiz usa la herramienta"><input type="checkbox" id="penOnly" /> Solo el lápiz dibuja</label></div>`.
- **Archivo:** `src/ui/touches.ts`: añade `let penOnly = false; export const setPenOnly = (on: boolean): void => { penOnly = on; };` y `export const toolBlocked = (e: { pointerType: string }): boolean => blocked || (penOnly && e.pointerType === 'touch');`.
- Sustituye **todas** las comprobaciones `if (multiTouch()) return;` añadidas en la tarea 3.2 por `if (toolBlocked(event)) return;` (con el nombre del parámetro que tenga cada función). En el `pointerup` del clic de `src/main.ts` conserva el `down = null` antes del `return`.
- **Archivo:** `src/main.ts`: lee `localStorage` `gridfacet.penOnly` (`'1'` = activado) al iniciar, marca la casilla, llama a `setPenOnly`, y en su `change` guarda y llama de nuevo. `blur()` al cambiar.
- Con la casilla activada, un dedo sobre una pieza ya no la arrastra: orbita. Para que OrbitControls reciba ese dedo no hay que hacer nada más (las herramientas simplemente no desactivan la cámara).
- **Hecho cuando:** con la casilla activada, un toque de dedo en Colocar no coloca nada y arrastrar con el dedo orbita; un evento con `pointerType: 'pen'` (usa el ayudante `tap(x, y, 'pen')` de la sección de pruebas) sí coloca.

### 5.2 Presión del lápiz en Pintar píxeles

- **Archivo nuevo:** `src/core/pressure.ts` (+ prueba): `export function pressureSize(base: number, pressure: number, kind: PointerKind, enabled: boolean): number` → si `!enabled` o `kind !== 'pen'`, devuelve `base`; si no, `Math.max(1, Math.round(base * (0.25 + 0.75 * Math.min(1, Math.max(0, pressure)))))`.
- **Pruebas:** ratón devuelve `base`; lápiz con presión 1 devuelve `base`; con presión 0 y base 16 devuelve 4; con base 1 nunca baja de 1; desactivado devuelve `base`.
- **Archivo:** `index.html`, en `#pixelActions`, junto al control del tamaño del pincel (el de 1 a 16): `<label title="Con un lápiz, apretar más pinta más grueso (hasta el tamaño elegido)"><input type="checkbox" id="pixelPressure" /> Presión</label>`.
- **Archivo:** `src/ui/pixelPanel.ts`: busca dónde se lee el tamaño del pincel para cada punto del trazo (el valor entre 1 y 16). En `startPixelStroke` y `movePixelStroke`, el tamaño usado pasa a ser `pressureSize(tamaño, event.pressure, pointerKind(event.pointerType), casilla.checked)`. Haz lo mismo en `down` y `move` de `src/tools/faceEditor.ts` si el tamaño se lee ahí (si el editor recibe el tamaño por el host, pásale también la presión por el mismo camino). Guarda la casilla en `localStorage` `gridfacet.pixelPressure`.
- **Si el tamaño del pincel no se puede cambiar por punto** sin reescribir el trazo (por ejemplo, porque se fija una vez por trazo en una estructura que no lo admite), **no lo fuerces**: deja la casilla sin añadir, anota «presión: pendiente, el trazo fija el tamaño en …» y díselo al dueño.
- **Hecho cuando:** un trazo simulado con `pointerType: 'pen'` y `pressure: 0.1` pinta más fino que con `pressure: 1`; con ratón nada cambia.

### 5.3 Botón lateral del lápiz

- El botón lateral llega como `button === 2`. Ya cancela las operaciones modales de Malla (igual que el clic derecho) y desplaza la cámara al arrastrar. **No hay que programar nada**: solo verifica con un evento simulado `button: 2, pointerType: 'pen'` que un giro de Malla se cancela, y apúntalo.

### Fuera de alcance de la fase 5

- No usar la inclinación ni la rotación del lápiz. No usar la goma del lápiz (`button === 5`).
- No aplicar presión fuera de Pintar píxeles.
- No activar «Solo el lápiz dibuja» automáticamente.

---

## Fase 6 — Archivos entre dispositivos

**Rama:** `feat/red-archivos` · **Objetivo:** que al usar el PC como servidor, todos los dispositivos de la red guarden y abran los proyectos en una carpeta del PC.

**Antes de empezar, confirma con el dueño** la carpeta: por defecto `proyectos/` dentro del repositorio (ignorada por git). **Nunca** `../novoxelProjects/`.

### 6.1 Servicio de archivos en el servidor

- **Archivo nuevo:** `servidor/proyectos.ts`, con funciones puras exportadas y un plugin de Vite `proyectosLocales()` (ganchos `configureServer` y `configurePreviewServer`, mismo patrón que `servidor/red.ts`).
- **Carpeta:** `process.env.GRIDFACET_PROYECTOS` si está definida; si no, `path.resolve(process.cwd(), 'proyectos')`. Se crea con `fs.mkdirSync(dir, { recursive: true })` al arrancar. Añade `proyectos/` a `.gitignore`.
- **Nombre válido** — función `validName(name: string): boolean`: debe cumplir `/^[\p{L}\p{N} _.\-]{1,80}\.json$/u`, no contener `..`, `/` ni `\`, y no empezar por `.`.
- **Rutas** (todas bajo `/api/proyectos`):
  - `GET /api/proyectos` → `200` y JSON `[{ "name": string, "size": number, "modified": number }]` con los archivos `.json` de la carpeta (sin subcarpetas, sin los `.bak`), ordenados por `modified` descendente.
  - `GET /api/proyectos/<nombre>` → `200` con el archivo (`Content-Type: application/json`), `404` si no existe, `400` si el nombre no es válido.
  - `PUT /api/proyectos/<nombre>` → lee el cuerpo (máximo 50 MB; si se pasa, `413`), comprueba que es JSON con `JSON.parse` (si no, `400`), y escribe así: si el archivo ya existe, cópialo a `<nombre>.bak`; escribe el cuerpo en `<nombre>.tmp`; renómbralo a `<nombre>`. Responde `200` y `{"ok":true}`.
  - El nombre se saca con `decodeURIComponent` de la parte de la ruta tras `/api/proyectos/`. Cualquier otro método o ruta: `405`.
  - **No hay borrar** ni renombrar.
- **Archivo:** `vite.config.ts`: `plugins: [redLocal(), proyectosLocales()]`.
- **Pruebas** (`servidor/proyectos.test.ts`): `validName` acepta `mi casa.gridfacet.json` y `árbol-2.json`; rechaza `../x.json`, `a/b.json`, `.oculto.json`, `x.txt` y un nombre de 200 letras. Una prueba con carpeta temporal (`fs.mkdtempSync` en `os.tmpdir()`) para una función pura `saveProject(dir, name, text)` (deja `.bak` de la versión anterior) y otra para `listProjects(dir)`.

### 6.2 Botones «Guardar en el PC» y «Abrir del PC…»

- **Archivo:** `index.html`, sección Archivo, después de `#lanShare`: `<button id="pcSave" hidden title="Guarda el proyecto en la carpeta de proyectos del PC que hace de servidor; lo ven todos los dispositivos de la red">Guardar en el PC</button>` y `<button id="pcOpen" hidden title="Abre un proyecto de la carpeta del PC que hace de servidor">Abrir del PC…</button>`. Y tras `#lanList`: `<div class="row" id="pcList" hidden></div>`.
- **Archivo:** `src/ui/files.ts`:
  - Al iniciar, `fetch('/api/proyectos')`: si responde `200`, muestra los dos botones; si no (por ejemplo al abrir la versión estática sin servidor), quedan ocultos y no se muestra ningún error.
  - **Guardar en el PC:** usa la **misma serialización** que el Guardar actual (lee cómo `save` obtiene el texto y el nombre sugerido, zona ~116–156, y reutilízalo). Nombre: el del proyecto actual; si es «Sin título», pide uno con `prompt('Nombre del proyecto')` y añade `.gridfacet.json` si falta. Si el nombre no pasa una copia de `validName` en el cliente (pon la función compartida en `src/core/projectName.ts` e impórtala también desde `servidor/proyectos.ts`), escribe en el estado `Ese nombre no sirve: usa letras, números, espacios, guiones y puntos` y no envía nada. Si ya existe en la lista del servidor y no es el proyecto abierto desde ahí, pide `confirm('Ya existe «<nombre>» en el PC. ¿Lo reemplazo? (queda una copia .bak)')`. Envía con `PUT`. Si va bien: estado `Guardado en el PC: <nombre>` y marca el proyecto como guardado igual que el Guardar actual. Si falla: `No se pudo guardar en el PC: <motivo>`.
  - **Abrir del PC…:** alterna `#pcList` (patrón de `toggleRecoverList`). Lista un botón por proyecto con el texto `<nombre> · <fecha y hora local>`. Al pulsar: aplica la **misma confirmación de cambios sin guardar** que `requestOpen`, descarga con `GET`, y carga con el mismo camino que al abrir un archivo (`parseProjectFull` + `host.loadProject`, y el nombre del proyecto pasa a ser el del archivo).
- **README:** añade a la sección de red local: dónde está la carpeta, que cualquiera en tu wifi puede leer y guardar ahí mientras el servidor esté abierto, que cada guardado deja una copia `.bak`, y la variable `GRIDFACET_PROYECTOS` para cambiar de carpeta.
- **Hecho cuando:** con `npm run dev:red`, «Guardar en el PC» crea el archivo en `proyectos/`; desde otra pestaña (u otro dispositivo) «Abrir del PC…» lo lista y lo abre igual que estaba; guardar encima deja el `.bak`.

### Fuera de alcance de la fase 6

- No sincronizar en vivo entre dispositivos ni editar dos a la vez. No fusionar cambios.
- No contraseñas, usuarios ni cifrado (es una red de casa; se avisa en el README).
- No borrar ni renombrar desde la app. No guardar automáticamente en el PC.
- No cambiar Guardar, Guardar como, Abrir ni el autoguardado que ya existen.

---

## Fase 7 — Rendimiento, ayuda y cierre

**Rama:** `feat/tactil-cierre`

### 7.1 Guardar el autoguardado al salir de la pestaña

- En móviles el sistema cierra pestañas en segundo plano sin avisar. El autoguardado actual espera un temporizador (`scheduleAutosave` en `src/ui/files.ts`, busca `autosaveTimer`).
- **Archivo:** `src/ui/files.ts`: extrae el cuerpo del temporizador a una función `flushAutosave()` que guarda ya (y cancela el temporizador pendiente), expónla en la interfaz `Files`, y haz que el temporizador la llame.
- **Archivo:** `src/main.ts`: `document.addEventListener('visibilitychange', () => { if (document.hidden) files.flushAutosave(); });` y lo mismo en `window.addEventListener('pagehide', …)`.
- `flushAutosave` solo debe guardar si había un autoguardado pendiente (si no hay temporizador activo, no hace nada), para no escribir sin cambios.
- **Hecho cuando:** hacer un cambio y ocultar la pestaña de inmediato deja `gridfacet.autosave` actualizado en `localStorage`.

### 7.2 Control de calidad

- **Archivo:** `index.html`, Vista, bajo «Solo el lápiz dibuja»: `<div class="row" title="Media dibuja a menor resolución: va más fluido y gasta menos batería en celulares y tablets"><label>Calidad <select id="quality"><option value="high">Alta</option><option value="medium">Media</option></select></label></div>`.
- **Archivo:** `src/main.ts`: `localStorage` `gridfacet.quality` (por defecto `high`). `high` → `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))` (lo de hoy); `medium` → `renderer.setPixelRatio(1)`. Tras cambiarlo llama a `resize()` y a `wakeRender()`. No cambies el suavizado (`antialias`) ni nada más.

### 7.3 Ayuda y README

- **Archivo:** `index.html`, dentro de `#helpBody`: añade al final una sección `<h3>Pantalla táctil y lápiz</h3>` con una lista `<dl>` que explique, en este orden: un toque es un clic; arrastrar en vacío gira la vista; dos dedos acercan, alejan y desplazan; la barra de abajo (Deshacer, Rehacer, Borrar, Cancelar, Confirmar); los botones que reemplazan a Ctrl, Shift y Alt cambian con la herramienta y se quedan activos hasta volver a tocarlos; Girar y Escalar en Malla se hacen arrastrando y se confirman en la barra; «Solo el lápiz dibuja»; «Presión» (solo si 5.2 quedó hecho); «Pantalla táctil» y «Calidad» en Vista.
- **Archivo:** `src/ui/help.ts`: añade las líneas equivalentes para que el buscador de la ayuda las encuentre (mira cómo están las de Regla y Separar y sigue ese formato).
- **Guía de la herramienta (`MODE_INFO` en `src/main.ts`):** no reescribas los textos. Añade solo, cuando `document.body.classList.contains('touch')`, una línea al final de la guía de cada modo: `Con el dedo: usa los botones de la barra de abajo en lugar de Ctrl, Shift y Alt`.
- **README:** sección nueva `## En celular, tablet y tableta gráfica` con el mismo contenido resumido, y una línea honesta: en un celular sirve para ver, retocar y pintar; modelar piezas complejas es más cómodo en tablet o escritorio.

### 7.4 Prueba final con el dueño

Pide al dueño que pruebe en sus dispositivos reales (con `npm run servir`) y que diga qué falla. Entrégale esta lista:

1. Abrir desde el celular y la tablet con la dirección de «Otros dispositivos…».
2. Girar, acercar y desplazar la vista con uno y dos dedos.
3. Colocar, borrar, elegir y mover piezas.
4. En Malla: elegir vértices, moverlos, girar con el botón y confirmar.
5. Pintar una cara y pintar píxeles; con lápiz, probar «Solo el lápiz dibuja» y «Presión».
6. Guardar en el PC desde la tablet y abrirlo desde el PC.
7. Girar el dispositivo (vertical / horizontal) con un proyecto abierto.
8. Cambiar de app y volver: el proyecto sigue ahí.

Lo que falle se apunta como tareas nuevas; no se arregla dentro de esta fase sin acordarlo.

### Fuera de alcance de la fase 7

- No instalar como app (PWA), ni service worker, ni «mantener la pantalla encendida»: por `http://` en red local no funcionan.
- No bajar la calidad automáticamente. No cambiar luces, sombras ni materiales.

---

## Fuera de alcance de todo el plan

- Publicar Gridfacet en internet o en un servidor externo.
- Edición simultánea de un mismo proyecto desde dos dispositivos.
- Rediseñar el menú, cambiar atajos de teclado o el comportamiento con ratón.
- Aplicación nativa (Android / iOS).
- Cualquier herramienta de modelado nueva.

## Tabla de seguimiento

Marca cada tarea al terminarla (`hecho`, `no aprobada`, `pendiente: motivo`) y apunta el PR.

| Tarea | Estado | PR | Notas |
|---|---|---|---|
| 0.1 Atajos `dev:red` y `servir` | hecho | | |
| 0.2 Dirección de red (`/__red`) | hecho | | La respuesta lleva `Access-Control-Allow-Origin: *`: sin eso el navegador bloquea la comprobación de 0.3 paso 3 entre `localhost` y la IP de la wifi |
| 0.3 Botón «Otros dispositivos…» | hecho | | |
| 0.4 Código QR (requiere aprobación) | hecho | | Aprobado por el dueño. `qrcode` (dependencia) y `@types/qrcode` (desarrollo); el QR de la primera dirección se dibuja en `#lanList` con importación dinámica y, si falla, no se muestra. Probado con la respuesta de red simulada: canvas de 180×180 con el código dibujado. `npm audit` solo avisa de vitest/vite/esbuild, que ya estaban |
| 0.5 README de red local | hecho | | |
| 1.1 Detectar modo táctil y tamaño | hecho | | `applyDevice()` se define junto a `toggleHud()` (no cerca de `resize()`), porque 1.4 necesita el tamaño antes; se llama ahí, y de nuevo en `resize()` |
| 1.2 Control «Pantalla táctil» | hecho | | |
| 1.3 Estilos táctiles | hecho | | Añadido sin estar en el plan, por fallos vistos al probar: en celular, el menú abierto deja 48 px libres para el botón «?» y 130 px abajo para la guía y la brújula; en modo táctil, un `select` con texto largo ya no ensancha el menú |
| 1.4 Valores iniciales en pantallas chicas | hecho | | La guía empieza oculta también en tablet (todo lo que no es escritorio, ancho > 1100 px) |
| 1.5 Mensajes con el menú cerrado | hecho | | |
| 2.1 Modificadores virtuales | hecho | | |
| 2.2 Usarlos en los clics | hecho | | En Malla la comparación de la línea ~1006 era `this.magnet !== (…)` (no `===` como decía la tabla); se cambió igual. Los cambios de `meshTool.ts` se hicieron por rango (todo `down`) y se comprobó que solo quedan lecturas directas en `handleKey` (teclado) |
| 2.3 Tabla de botones por herramienta | hecho | | Las 11 filas se verificaron contra el código y la guía de cada herramienta; todas coinciden. «Copiar» (píxeles) solo actúa con la herramienta Mover (Ctrl+arrastrar copia en vez de mover) |
| 2.4 La barra táctil | hecho | | `touchBar.sync` solo rehace los botones cuando cambian la herramienta, píxeles o el modo táctil (no en cada `resize`, que en móviles salta al mostrar u ocultar la barra del navegador). En Cortar hay que tocar «Confirmar» dos veces (cierra la región y luego corta), igual que Enter. En celular el espaciado de la barra se reduce para que quepan los cinco botones en 375 px |
| 3.1 Tolerancias según el puntero | hecho | | `pointerKind` en `device.ts`; radios de vértice/arista y umbral de arrastre según ratón, lápiz o dedo (dedo: 24/18/10 px). Otros sitios siguen con `CLICK_MAX_MOVE` |
| 3.2 Dos dedos nunca usan la herramienta | hecho | | `ui/touches.ts` cuenta los dedos en cualquier parte de la pantalla; el segundo dedo cancela el gesto (`cancelGesture`) y congela la cámara hasta levantar todos. Si se pierde un «soltar», un dedo primario nuevo reinicia la cuenta |
| 3.3 Modales de Malla con el dedo | hecho | | Con dedo, soltar no confirma: Confirmar/Cancelar vienen de la barra y X/Y/Z reemplazan a los modificadores. Se usó el callback `modalChanged` del anfitrión (no el plan alternativo). El panel del celular no se cierra solo al iniciar el modal. Los botones de eje no existen en la pose de animación |
| 3.4 Menú contextual en el editor de cara | hecho | | `contextmenu` con `preventDefault` en `faceEditor.ts` |
| 4.1 Teclado numérico en los campos | hecho | | 51 campos de `index.html` (`decimal`; `numeric` los de `step="1"`) más el campo de `referencesPanel.ts`, que se crea por código |
| 4.2 Editor de cara en pantallas chicas | hecho | | En 375 px el lienzo de 520 px se salía: reglas añadidas para `data-layout="phone"` (lienzo `max-width: 100%` con `height: auto !important`, porque el alto va en línea; caja con `border-box`). Queda cuadrado de 342 px sin desplazamiento; `cellAt` usa `getBoundingClientRect`, así que sigue acertando la celda |
| 4.3 Lista de comprobación (una nota por fila) | hecho con toques simulados; falta el dispositivo real | | Recorrida entera en 768×1024 con eventos `pointerType: 'touch'` simulados. **Bien:** Colocar (suelo, cara y «Borrar» + toque); Elegir (toque, arrastrar con un solo paso de Deshacer, «Sumar» + toque, «Sumar» + recuadro, «Vertical»); Borrar; Cortar (tres toques, «Confirmar» cierra y «Confirmar» corta); Rellenar; Figura; Punto guía (pide elegir antes la pieza, como con ratón); Crecer y Hundir (toque y arrastre); Forma; Chaflán; Cara; Pintar caras (cara, «Toda la pieza», «Tomar color»); Pintar píxeles (lápiz, línea, relleno y borrador sin girar la cámara; en plano pinta la celda tocada); Malla (vértice, segmento, cara, arrastre con un paso de Deshacer, Añadir y Quitar vértice, Deslizar, «Recuadro», 14 botones del panel, «Mover en» X / Y / Z y plano XY, Girar y Escalar con «Confirmar» / «Cancelar» de la barra); Capas; Simetría; Vista; Animación (dos claves y reproducir); Ayuda (abrir, buscar, cerrar tocando fuera). **Arreglado:** lo de 4.4. Comandos solo se abría con Ctrl+K: ahora está en «Buscar acción…», en el selector rápido de herramientas (abrir, buscar, ejecutar y cerrar tocando fuera: bien). **Pendiente:** Archivo (Guardar, Abrir, Agregar modelo, Exportar) abre el selector del sistema y no se puede simular; en Malla, con «Ver vértices de atrás», un vértice o segmento escondido justo detrás del toque le gana a la cara (igual que con ratón). Que cada control responda al primer toque solo se confirma en un dispositivo real (7.4) |
| 4.4 Arreglos pequeños | hecho | | Los de 4.1 y 4.2, y tres que salieron al recorrer 4.3: (1) Malla con el dedo no dejaba elegir una cara que se ve pequeña, porque el radio de agarre de vértices y segmentos la tapaba entera: `fingerFace` en `meshTool.ts` recorta ese radio a la distancia del toque al centro de la cara que hay debajo, y lo que está detrás de esa cara pide la puntería del ratón (solo con `pointerType` táctil; ratón y lápiz no cambian); (2) la barra no cambiaba «Toda la pieza» por «Copiar» al pasar de caras a píxeles; (3) textos: «lo que apuntas» pasa a «lo que tocas», Chaflán ya no dice «(marcada en amarillo)» y el aviso de Girar repetía «arrastra el dedo». No hizo falta multiplicar tolerancias fuera de `meshTool` |
| 5.1 Solo el lápiz dibuja | hecho | | Casilla en Vista (`gridfacet.penOnly`); `toolBlocked(e)` en `touches.ts` sustituye a `multiTouch()` en main, meshTool y pixelPanel. Probado: con la casilla, un dedo no coloca nada, el lápiz y el ratón sí; sin la casilla el dedo vuelve a colocar |
| 5.2 Presión en Pintar píxeles | hecho | | `core/pressure.ts` + 6 pruebas; casilla «Presión» (`gridfacet.pixelPressure`). El tamaño se calcula por punto (en la vista 3D con el último puntero; en el editor de cara con `host.size(evento)`), así que no hizo falta rehacer el trazo. Probado con pincel de 8 px: lápiz con presión 0,1 pinta 9 casillas, con presión 1 pinta 64; el ratón siempre 64 |
| 5.3 Botón lateral del lápiz (verificar) | hecho | | Con un giro de Malla en curso, un evento `button: 2` de tipo lápiz lo cancela y deja la malla como estaba |
| 6.1 Servicio de archivos | hecho | | `servidor/proyectos.ts` (+ 4 pruebas) con GET/PUT `/api/proyectos`; `validName` vive en `src/core/projectName.ts` y la comparten página y servidor. Probado en vivo: lista 200, nombre malo 400, inexistente 404, JSON inválido 400, otro método 405. Carpeta `proyectos/` (ignorada por git) o `GRIDFACET_PROYECTOS`; se usó la de por defecto sin consultar aparte al dueño |
| 6.2 Guardar en el PC / Abrir del PC | hecho | | Botones en Archivo, ocultos si el servidor no responde. Probado: guardar crea el archivo, guardar de nuevo deja el `.bak` sin preguntar, «Abrir del PC…» lo lista y lo recarga igual. «Abrir» reutiliza `openProject`. README actualizado con el aviso de que no hay contraseña. No probado desde otro dispositivo real |
| 7.1 Autoguardado al salir | hecho | | `flushAutosave()` en `files.ts` (solo guarda si había una copia pendiente), llamada al ocultar la pestaña y en `pagehide`. Probado: cambio + `pagehide` deja `gridfacet.autosave` escrito |
| 7.2 Control de calidad | hecho | | Selector «Calidad» en Vista (`gridfacet.quality`): Alta = hasta 2 píxeles por punto, Media = 1. Se aplica al arrancar y al cambiar. Probado: el lienzo pasa de 2× a 1× y vuelve |
| 7.3 Ayuda y README | hecho | | Sección «Pantalla táctil y lápiz» en `#helpBody` (el buscador de la ayuda ya recorre esas entradas, así que no se duplicó nada en `help.ts`); línea táctil al final de la guía de cada herramienta; sección nueva en el README |
| 7.4 Prueba final con el dueño | pendiente: la hace el dueño con sus dispositivos reales (`npm run servir`), con la lista del plan | | |
