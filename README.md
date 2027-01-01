# Gridfacet

Editor web de modelos *low poly* hechos con **poliedros convexos** sobre una malla. Pensado para armar figuras con estética de PS1 (como Mega Man Legends), exportarlas a **GLB** y rigearlas o animarlas en Blender o Godot.

TypeScript + Three.js + Vite. Todo corre en el navegador; no hay servidor.

## Cómo usarlo

```bash
npm install
npm run dev      # editor en http://localhost:5173
npm test         # pruebas unitarias
npm run build    # compilación de producción
```

Dentro de la app, el botón **Ayuda y atajos (?)** explica cada herramienta.

## Qué se puede hacer

- **Colocar** cubo, placa, rampa, ladrillo, lámina, cilindro, arco y esquinas, con **tamaño** a elegir (1, ¾, ½, ⅓, ¼ o exacto). La pieza sigue al cursor en pasos de ¼, con imán a las aristas y a la rejilla, tanto en el suelo y las paredes de la sala como sobre otras piezas, sin saltar de celda en celda.
- **Cortar** con planos o regiones, **rellenar** volúmenes entre puntos, **chaflán**, **formas** (esfera, cilindro, cono, cápsula).
- **Cara**: extruir, cavar (cráteres con paredes inclinadas y reborde) y dividir. **Excavar** resta una pieza de otras; **Fusionar** une piezas si el resultado es convexo.
- **Crecer** una cara o toda la cara conectada, con la cantidad que quieras (¼, ⅓, ½, 1…).
- **Repetir** en serie con desplazamiento, giro y escala; **simetría**, grupos con nombre, espejo, pintar por cara y últimos colores.
- **Malla libre (estilo picoCAD)**: además de poliedros convexos, las piezas se pueden volver mallas libres (abiertas, cóncavas, de una sola cara). Con la herramienta **Malla** eliges vértices (clic, recuadro con Ctrl, *Todos*) y los mueves, **giras** (R), **escalas** (T), **afinas**, **tuerces** o **curvas**; también **fusionar** y **borrar** vértices, **a la rejilla**, **añadir vértices** (botón *+ Vértice*: un clic sobre una arista o dentro de una cara le pone uno nuevo, listo para moverlo; Alt+clic en una arista también), también en la pieza espejo si la simetría está activa y respetar la **simetría**. Los botones **Mover en: Libre · X · Y · Z** limitan el movimiento a un solo eje y se mantienen entre arrastres (en Malla, con vértices elegidos, las teclas 1, 2 y 3 hacen lo mismo; X, Y y Z son siempre de la simetría). Una **brújula de ejes** en la esquina del visor (X rojo, Y verde, Z azul) gira con la cámara y resalta el eje bloqueado; un clic en una letra mira desde ese eje. Al arrastrar, tres líneas guía cruzan el vértice agarrado. Con los vértices elegidos puedes **crear**, **borrar**, **invertir** y **extruir caras**.
- **Más herramientas de Malla**: **Separar** parte una pieza en dos por el contorno cerrado de los vértices elegidos y tapa los dos huecos (sirve también en figuras con partes hundidas; después mueves cada parte con Elegir). **Igualar X · Y · Z** deja los vértices elegidos en la misma coordenada que el último que elegiste. **Corte en anillo**, **Chaflán**, **Triangular**, **Trazar** y **Quitar segmento**, **Punta**, **Tapar hueco**, **Deslizar vértice** y **Simetrizar**. Shift+clic en un segmento suma sus dos vértices a la elección, y en una cara, todos los suyos.
- **Regla**: con exactamente dos vértices elegidos (o un segmento) aparece una línea punteada con la **distancia** entre ellos y la diferencia en X, Y y Z, en celdas. Se apaga con la casilla *Regla* del panel Vista.
- **Qué se ve de las piezas**: en el panel Vista, las casillas **Caras · Segmentos · Vértices** muestran u ocultan cada parte (por ejemplo, solo vértices y segmentos para ver la estructura). La tecla W alterna entre la vista normal y solo líneas. En Malla, sin *Vértices* quedan a la vista los elegidos. Es solo la vista: no cambia el modelo ni lo que se exporta.
- **Paneles con iconos**: los botones de Pintar y de Malla son iconos agrupados por tipo (la tecla del atajo va bajo el icono y el nombre al pasar el ratón).
- **Pintar píxeles**: además de pintar caras enteras, el modo *Pintar* dibuja **píxeles** sobre cada cara, con lápiz, borrador, relleno y reemplazo de color, **espray**, pinceles de **aclarar** y **oscurecer**, **patrones** (tramado, líneas, entramado, puntos, ladrillos), formas (línea, rectángulo, elipse, llenas o no), **selección** con mover, copiar, pegar, **sello** con lo copiado, voltear, girar y contorno. Pincel cuadrado o redondo de 1 a 16 píxeles, con espejo en X o en Y. Doble clic abre la cara en plano para pintarla de frente.
- **Propiedades de cara**: *Doble cara* (hojas, ropa), *Sin sombra* (se ve con su color tal cual) y *Al fondo* (se dibuja bajo todo lo demás: huellas, sombras pintadas; solo en el editor, porque el GLB no guarda el orden de dibujo). Doble cara y Sin sombra sí viajan al GLB.
- **Vistas ortogonales**: teclado numérico 1 (frente), 3 (lado), 7 (arriba) y 5 (alternar perspectiva/ortogonal) para modelar con precisión.
- **Animación por claves, por grupo**: panel *Animación* con fotogramas y FPS; eliges un grupo, pones **claves** de posición, giro y escala (en los campos o **posando con el ratón**: Mover, Girar, Escalar) y reproduces en bucle. Ctrl+Z y Ctrl+Y deshacen y rehacen también las claves, en orden con el resto de cambios. La animación se guarda en el proyecto y sale en el GLB como un clip llamado `Animacion` (un nodo por grupo animado), validado con `gltf-validator`.
- **Deshacer sin perder la selección**: al deshacer o rehacer, los vértices elegidos vuelven a como estaban. Abrir un archivo se deshace de una vez, piezas y animación.
- **Contador de triángulos** con presupuesto, útil para mantenerse en el rango de un personaje PS1 (300–800).
- **Agregar modelo**: en Archivo, *+ Agregar modelo…* suma a tu proyecto las piezas de otro archivo guardado, sin reemplazar nada. Entran como un grupo elegido, en el centro de lo que ves y con la base en el suelo, listas para mover (Ctrl+Z lo quita de una vez).
- **Exportar GLB** (uniendo por color o una malla por pieza) y guardar/abrir proyectos `.gridfacet.json`. Los proyectos antiguos (`.novoxel.json`) se siguen abriendo.

## Ejemplos

En [`ejemplos/`](ejemplos) hay un gato, un árbol, un tiburón y una cabeza low poly (`cabeza.gridfacet.json`, de 22 piezas, para abrir con “Abrir”). Los tres primeros se generan con scripts reproducibles:

```bash
npx vite-node scripts/tiburon.ts
```

## Usarlo desde otros dispositivos de tu red

Tu computadora puede hacer de servidor para que entres desde un celular o una tablet, sin subir nada a internet:

- Arranca con `npm run dev:red` (o con `npm run servir`, que compila primero y va más fluido en móviles).
- En el otro dispositivo abre la dirección «Network» que muestra la terminal, o la que muestra el botón **Otros dispositivos…** del panel Archivo (con un código QR para abrirla con la cámara del celular). Los dos equipos deben estar en la misma wifi.
- La primera vez, Windows pregunta si permite el acceso a Node.js: acepta para redes privadas. Si el otro dispositivo no conecta, casi siempre es el cortafuegos.
- La dirección puede cambiar otro día: vuelve a mirarla.
- Solo funciona mientras el servidor esté abierto en tu PC, y solo dentro de tu red.
- **Guardar en el PC** y **Abrir del PC…** (en Archivo) guardan y abren proyectos en la carpeta `proyectos/` de este repositorio (o la que indiques con la variable `GRIDFACET_PROYECTOS`), así todos tus dispositivos ven los mismos archivos. Cada guardado encima deja una copia `.bak` de la versión anterior.
- Ojo: mientras el servidor esté abierto, cualquiera conectado a tu wifi puede leer y guardar en esa carpeta. No hay contraseña; úsalo solo en una red de confianza.
- El botón normal **Guardar** sigue descargando en el dispositivo desde el que lo usas.

## En celular, tablet y tableta gráfica

Gridfacet funciona con el dedo y el lápiz, además del ratón:

- Un toque es un clic; arrastrar en vacío gira la vista; con dos dedos acercas, alejas y desplazas.
- La barra de abajo trae Deshacer, Rehacer, Borrar, Cancelar y Confirmar, y los botones que reemplazan a Ctrl, Shift y Alt cambian según la herramienta.
- Tocar el nombre de la herramienta (sobre la barra) abre el selector de piezas y herramientas, sin abrir el menú.
- En un celular el menú va por pestañas (Archivo, Herramientas, Opciones, Colores…) y empieza reducido para que se vea el modelo; «Ampliar» lo lleva a toda la altura. En horizontal es una columna a la izquierda.
- En Malla, Girar y Escalar se hacen arrastrando el dedo y se confirman en la barra.
- «Buscar acción…» (al tocar el nombre de la herramienta) abre Comandos, el buscador de acciones, que con teclado es Ctrl+K.
- En Malla y al pintar píxeles cada botón lleva su nombre bajo el icono y los botones van por grupos: una tira de fichas cambia de grupo y «Todo» los muestra juntos. Mantener pulsado cualquier botón del menú o de la barra muestra su explicación sin pulsarlo.
- La guía de cada herramienta, los mensajes y las explicaciones hablan de toques y de los botones de la barra; las teclas escritas en los botones se esconden.
- «Solo el lápiz dibuja» (Vista) hace que los dedos y la palma solo muevan la cámara; con un lápiz, «Presión» (Pintar píxeles) pinta más grueso al apretar más.
- «Pantalla táctil» y «Calidad» (Vista) ajustan los botones y la resolución de dibujo.

En un celular sirve para ver, retocar y pintar; modelar piezas complejas es más cómodo en tablet o escritorio.

## Estructura

- `src/core/`: geometría y operaciones sobre piezas (corte, casco convexo, resta, extrusión, exportación…), con sus pruebas.
- `src/tools/`: herramientas interactivas (cortar, rellenar, vértices y malla libre).
- `src/core/animation.ts` y `src/render/animationPlayer.ts`: claves, muestreo y reproducción de la animación.
- `src/render/`: mallas, sombreado y GLB.
- `src/main.ts`: interfaz y cableado.

## Licencia

MIT. Ver [LICENSE](LICENSE).
