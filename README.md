# ♞ Ajedrez en el Aula

[![Ajedrez en el Aula: enseñar y aprender ajedrez en la escuela](assets/img/compartir.jpg)](https://elmerantonio.github.io/ajedrez-aula/)

**Plataforma educativa libre para enseñar y aprender ajedrez en la escuela.**

### [Abrir el sitio](https://elmerantonio.github.io/ajedrez-aula/)

Pensada para maestros que nunca han dado una clase de ajedrez y para alumnos que
mueven su primera pieza, desde CEFACEI hasta 9.° grado. Funciona en el navegador
de la computadora o del celular, **sin cuenta, sin costo y, una vez abierta, sin
internet**.

*In English: a free, open platform to teach and learn chess at school, with a
teacher's guide, 36 exercises, an opening explorer, a chess engine to play
against and printables. No account needed, works offline after the first visit.
Use the language button on the site to switch to English.*

En todas las páginas con tablero, si el equipo lo aguanta, se ve en **3D real
con WebGL** (piezas estilo Staunton creadas por código, luz y sombras; botón «Ver en 3D»). La detección
es automática: en equipos viejos, celulares con poca memoria o sin WebGL se usa
el tablero plano, que funciona en todas partes. Los dos se pueden poner a
**pantalla completa**. La librería 3D (Three.js) se
guarda local y solo se descarga en los equipos que de verdad la usan.

En todas las páginas hay **lectura en voz alta** («Escuchar»), para quien todavía no lee bien: lee la página,
el texto que se toca y los avisos del tablero, con las voces instaladas en el equipo. El **modo proyector** agranda letras, tableros
y piezas para verlos desde el fondo del aula. Los dos están en `assets/apoyos.js` y `assets/apoyos.css`.

> [!IMPORTANT]
> ### 📌 Este material es solo para enseñar y educar
> - **No acredita nada.** No otorga certificados, títulos, notas oficiales ni
>   reconocimiento de ningún tipo. Su único propósito es didáctico y de práctica.
> - Es **gratuito y libre**: cualquiera puede usarlo, copiarlo y compartirlo.
> - Se **publica y aloja con GitHub** (GitHub Pages). El código es abierto.
> - **No pide datos personales.** Nada de lo que se hace en el sitio se guarda
>   ni se envía a ningún servidor: todo ocurre dentro del navegador.

---

## 🧭 Secciones

| Página | Para qué sirve | Dirigido a |
|---|---|---|
| **`index.html`** | Portal de inicio que reúne todo. | Todos |
| **`aprende.html`** | Para los más pequeños que aún no saben jugar: conocer las piezas, ver cómo se mueven, juegos de adivinar la ficha, de memoria (cartas) y **El caballo glotón** (capturar todos los peones). Colorido y con celebraciones. | Niños pequeños |
| **`guia.html`** | Guía docente: 40 láminas para proyectar o leer en el teléfono, con el tablero, las piezas, las reglas, las Leyes FIDE y cómo explicarlo. Tiene **índice con filtro por grado**, enlaces directos (`guia.html#13`), tableros animados y el plan de 12 clases. | Maestros |
| **`pedagogia.html`** | **Planificador**: se elige la clase (12) y el grupo (CEFACEI a 1.°, 2.° a 4.°, 5.° a 9.° o multigrado) y sale un plan de una hoja para imprimir. Además, 12 métodos con guion, organización de 30 minutos en **multigrado**, inclusión, formación del maestro y qué dice la evidencia, con fuentes. | Maestros |
| **`reglas.html`** | Referencia **completa y explicada** de todas las reglas, con diagramas: el objetivo del juego, el tablero, cómo se mueve cada pieza, **el valor de las piezas**, enroque, al paso, coronación, jaque, mate, tablas, **cómo termina una partida**, reglas de competencia, notación y una sección de **dudas frecuentes**. | Todos |
| **`practicas.html`** | **36 ejercicios** en 3 niveles reales (fácil, medio, difícil) tomados de un banco verificado y **barajados** para que no se repitan, **más un modo de notación**. Con pistas, solución y verificación automática, y un **Modo Foco Socrático**. | Alumnos |
| **`estrategias.html`** | **Ocho tácticas** (con **clips animados** del movimiento), **nociones de final** (oposición, peón pasado), **escuelas históricas** (romántica, clásica, hipermoderna, moderna) y planes de medio juego, más una **prueba interactiva con selector de dificultad**, clips y **Modo Foco Socrático**. | Alumnos y maestros |
| **`aperturas.html`** | **Explorador de aperturas:** mueve en un **tablero de sobremesa 3D** y el mapa nombra la apertura que juegas (con su **código ECO**), sugiere la continuación más trillada, muestra los **caminos con nombre** que salen de cada posición y deja **recorrer aperturas famosas con un toque**. Más de **50 aperturas** en español. | Alumnos y maestros |
| **`jugar.html`** | **Juega contra Stockfish 10**, un motor de ajedrez real que trabaja sin internet, en diez niveles que suben cuando ganas, **o en modo 2 jugadores**. Con tablero 3D, pantalla completa, pistas en dos pasos, avisos de piezas en peligro, repaso de errores, deshacer, lista de jugadas, capturas, **reloj** y un **reconocedor de aperturas** que nombra la apertura que estás jugando mientras mueves (p. ej. «Defensa Siciliana»). | Todos |
| **`partidas.html`** | **Mis partidas:** repasa tus partidas jugada por jugada, busca los momentos clave, sigue jugando desde cualquier posición y abre o descarga en PGN. Se guardan solo en ese equipo, sin nombres. | Todos |
| **`ruta.html`** | **Mi ruta:** un **árbol de habilidades tipo videojuego** que avanza de la iniciación a la competencia; cada nodo se ilumina al ganar su medalla, con **rango** y barra de progreso. | Alumnos |
| **`arbitraje.html`** | Prácticas de **árbitro**: banco de **17 casos** de torneo (8 al azar por sesión) con la regla FIDE que los respalda y la adaptación para primaria. | Estudiantes de 7.º–9.º |
| **`torneos.html`** | **Organiza el torneo de la clase:** escribes los nombres y arma las rondas (todos contra todos o sistema suizo), lleva la tabla con desempates e imprime ambas. Los nombres se guardan solo en ese equipo. | Maestros |
| **`imprimibles.html`** | 15 materiales tamaño carta y con poca tinta. **Para jugar**: tableros, piezas, cartas y mini-juegos. **Para practicar**: seis hojas por grado. **Para el docente**: respuestas, rúbrica, registro de clase (asistencia y avances) y diploma. | Maestros |
| **`nivel.html`** | Test **riguroso por áreas** (reglas, piezas, especiales, táctica, estrategia, finales, notación, competencia) con preguntas de dificultad creciente y retos en el tablero. Puntuación **ponderada** que ubica en **cinco niveles** (Principiante → Experto) con **desglose por área** y recomendaciones. | Alumnos |

---

## 🤖 ¿Cómo funciona la IA?

No usa internet ni un modelo de lenguaje. En **Jugar**, el rival es
**Stockfish 10**, que trabaja dentro del navegador (`assets/motor.js`), con
**diez niveles**. Los primeros mezclan jugadas de principiante, para que quien
empieza pueda ganar sus primeras partidas; los últimos juegan en serio.

El sitio tiene además un **motor propio** en JavaScript (`assets/chess.js`), que
genera todas las jugadas legales, comprueba los ejercicios y reemplaza a
Stockfish en los equipos que no pueden con él. Busca con **minimax y poda
alfa-beta**.

El motor propio está verificado con pruebas **perft** estándar
(`perft(4) = 197 281` desde la posición inicial y la posición *Kiwipete*), que
es la forma habitual de comprobar que la generación de movimientos es correcta.

---

## 🦉 Modo Foco Socrático

En **Prácticas** y **Estrategias** hay un **Modo Foco Socrático**: una pantalla
sin distracciones (se ocultan la barra, los títulos y el resto de la página) con
un **tutor basado en reglas** que, en lugar de dar la respuesta, hace
**preguntas cada vez más concretas** hasta que el estudiante encuentra la jugada.

- Las preguntas se escalonan según el **objetivo** del ejercicio (capturar, dar
  jaque, dar mate, mejorar) y su **tema táctico** (tenedor, clavada, brocheta,
  descubierto, ataque doble, pasillo, coronación, enroque…), leyendo la posición
  con el motor. El último paso muestra la jugada resaltada en el tablero.
- El tutor es un módulo reutilizable (`assets/socratic.js`) compartido por ambas
  páginas. No usa internet ni un modelo de lenguaje: son reglas y el motor local.
- En **Nivel** hay un **Modo concentración** (sin tutor ni pistas, a propósito):
  quita las distracciones sin comprometer el rigor del test.

---

## 📁 Estructura del proyecto

```
ajedrez-aula/
├── index.html          Portal de inicio
├── aprende.html        Aprende jugando (niños pequeños)
├── guia.html           Guía docente (presentación de 40 láminas)
├── pedagogia.html      Planificador de clases, métodos y contexto
├── reglas.html         Reglamento completo (referencia)
├── practicas.html      Ejercicios interactivos + notación
├── estrategias.html    Estrategias + prueba interactiva
├── aperturas.html      Explorador de aperturas (tablero 3D + mapa)
├── jugar.html          Jugar contra la IA (con reloj)
├── partidas.html       Mis partidas: repaso jugada por jugada, momentos clave y PGN
├── ruta.html           Mi ruta (árbol de habilidades tipo videojuego)
├── arbitraje.html      Prácticas de árbitro
├── imprimibles.html    Materiales para imprimir
├── torneos.html        Organizador de torneos
├── nivel.html          Test de nivel
├── aviso-legal.html    Aviso legal · términos · licencia · privacidad
├── assets/
│   ├── base.css        Letras, colores, iconos y ayudante (cambia aquí los colores)
│   ├── theme.css       Tema visual compartido: menú, tarjetas, botones, tableros
│   ├── tablero.css     Aspecto del tablero plano y del 3D
│   ├── fonts/          Letras del sitio y letra de las piezas (sin internet)
│   ├── img/            Portada, piezas e imagen para compartir el enlace
│   ├── chess.js        Motor de ajedrez + IA (sin dependencias)
│   ├── puzzles.js      Banco de 36 ejercicios verificados con el motor
│   ├── board.js        Tablero interactivo 3D de sobremesa (CSS) + confeti
│   ├── board3d.js      Tablero 3D real (WebGL/Three.js), opcional y detectado
│   ├── pieces3d.js     Modelos 3D propios de las seis piezas (sin archivos externos)
│   ├── vista.js        Elige tablero 3D o plano y pone la pantalla completa
│   ├── torneo.js       Rondas, emparejamientos y tabla de los torneos
│   ├── motor.js        Niveles de la IA y comunicación con Stockfish
│   ├── personajes.js   Frases de la maestra y del rival bromista
│   ├── musica.js       Diez piezas tocadas por el navegador (dominio público y propias)
│   ├── partidas.js     Partidas guardadas en el equipo y lectura de PGN
│   ├── repaso.js       Los ejercicios fallados vuelven otros días
│   ├── vendor/stockfish/    Motor Stockfish 10 (GPL 3.0, licencia aparte)
│   ├── vendor/three.min.js  Three.js local (solo se carga con el tablero 3D)
│   ├── openings.js     Libro de aperturas: nombra la apertura y sus caminos
│   ├── socratic.js     Tutor Socrático reutilizable (Prácticas y Estrategias)
│   ├── i18n-puzzles.js Traducción EN del banco de ejercicios (compartida)
│   ├── ensenar.js      Las 12 clases, los mini-juegos y los ejercicios de papel (ES y EN)
│   ├── guia-i18n.js    Traducción EN de las 40 láminas de la guía
│   └── app.js          Rol, medallas, navegación, idioma y accesibilidad
├── herramientas/       Letra de las piezas y versión para USB
├── sw.js               Service Worker (funcionamiento sin conexión)
├── manifest.webmanifest  App instalable (PWA)
├── icon.svg            Logo e icono de la app (caballo sobre un libro abierto)
├── icon-maskable.svg, icon-180/192/512.png  Variantes del icono para instalar en celular
├── sitemap.xml         Lista de páginas para los buscadores
├── CONTRIBUTING.md     Cómo colaborar
├── LICENSE             Licencia CC BY-NC-SA 4.0 + avisos legales
└── README.md
```

No hay dependencias, ni paso de compilación, ni instalación. Son archivos
HTML, CSS y JavaScript que se abren directamente.

---

## 📴 Funciona sin conexión (app instalable / PWA)

La **primera vez** que abres el sitio con internet, un **Service Worker**
(`sw.js`) guarda **todas las páginas y recursos** en el navegador. A partir de
ahí:

- Puedes **navegar por todas las secciones y jugar sin internet**, aunque se
  caiga la conexión — **incluso recargando la página**.
- El sitio es **instalable** (PWA): en el celular o la computadora puedes
  «Agregar a la pantalla de inicio» y usarlo como una app, a pantalla completa.
- Cuando vuelve el internet, el contenido se **actualiza solo** en segundo plano
  (estrategia *stale-while-revalidate*). Al publicar cambios grandes, se sube el
  número de versión del caché en `sw.js` para renovarlo del todo.
- Si hay una **versión nueva** del sitio, aparece un aviso discreto
  **«Nueva versión disponible»**: la persona decide cuándo actualizar (con un
  toque), para no interrumpir una partida o un ejercicio a medias.
- Requiere abrirse por **HTTPS** (como en GitHub Pages) o en `localhost`; con
  `file://` el navegador no permite el modo sin conexión.

Ideal para el aula rural: se carga una vez donde haya señal y luego funciona en
clase sin internet.

### Versión para USB

Para computadoras que **nunca** se conectan hay una copia que se abre con doble
clic desde una memoria, con todo el sitio, el motor de ajedrez y el 3D. Se
prepara así, con [Node.js](https://nodejs.org):

```
node herramientas/version-usb.mjs
```

Crea la carpeta `salida-usb/Ajedrez-en-el-Aula-USB`, con `ABRIR-AJEDREZ.html` y
un `LEEME.txt` para el docente. Los ajustes se hacen solo en la copia: el sitio
publicado no cambia. Conviene usarla con Chrome o Edge.

---

## 🚀 Cómo verlo

- **En línea:** con GitHub Pages, activando *Settings → Pages → Branch: main*.
  El sitio queda disponible en `https://elmerantonio.github.io/ajedrez-aula/`.
- **En tu computadora, sin internet:** usa la [versión para USB](#versión-para-usb).
- **Para programar:** descarga el repositorio y ábrelo con un servidor local
  simple, por ejemplo `python3 -m http.server`. Si abres `index.html` con doble
  clic, el sitio funciona, pero juega el motor sencillo en vez de Stockfish.

---

## 👤 Personalización por rol y progreso

- Al entrar por primera vez, el sitio pregunta **si eres maestro, estudiante o
  niño pequeño** y **reacomoda el inicio y la navegación** según la respuesta.
  Puedes cambiar de rol cuando quieras desde el botón de la barra superior.
- Cada rol ve **solo las secciones apropiadas**: el estudiante y el niño no ven
  el material docente (guía, pedagogía, imprimibles); el niño ve únicamente lo
  esencial (aprender, jugar, practicar, reglas).
- La barra de navegación se **colapsa en un menú (☰)** en pantallas pequeñas.
- Un sistema de **medallas** (gamificación) premia cada logro: resolver un
  ejercicio, acertar una notación, aplicar una estrategia, ganarle a la IA,
  completar el test de nivel, aprobar las prácticas de árbitro, etc.
- **Mi ruta** (`ruta.html`) muestra esas medallas como un **árbol de habilidades
  tipo videojuego**: cada nodo se ilumina al conseguir su medalla y el progreso
  otorga un **rango** (de Aprendiz a Gran maestro escolar).
- El **test de nivel** (`nivel.html`) guarda tu **mejor marca** (porcentaje y
  nivel alcanzado) y la muestra como objetivo a superar, tanto al empezar el
  test como en «Mi ruta».
- El rol, las medallas y la mejor marca se guardan **solo en tu dispositivo**
  (almacenamiento local del navegador). **No se envía nada a ningún servidor** y
  no hace falta cuenta.

## 🌐 Idioma e interfaz

- **Español / Inglés (todo el sitio):** botón 🌐 en la barra que traduce **la
  plataforma completa, página por página** —incluidos los textos que genera el
  JavaScript (cuestionarios, planificador, rangos, estados de la partida)—.
  Funciona con un **motor de traducción por diccionario** (`PAGE_I18N` por
  página + diccionarios compartidos); el español sigue siendo el idioma por
  defecto y la preferencia se recuerda.
- **Logo propio** (caballo en un escudo verde) como favicon del navegador y
  marca en la barra.
- **Animaciones cuidadas** en todo el sitio (respetando la preferencia de
  «reducir animaciones»): aparición suave del contenido al desplazarse; en el
  tablero, las piezas se deslizan, las capturas se desvanecen, las pistas
  aparecen con un pequeño rebote y el rey en jaque late; botones, tarjetas y
  navegación con microinteracciones; y **clips animados** en Estrategias que
  muestran cómo se mueve la pieza de cada táctica (siempre hacia adelante,
  partiendo de la casilla de origen).
- **Tarjetas que giran**: en «Aprende» las piezas se voltean para mostrar su
  nombre y valor; en «Pedagogía» las tarjetas de método **se viran** y muestran
  el guion paso a paso completo con letra legible.
- **Avance automático**: en el test de nivel y en árbitro, una respuesta
  correcta pasa sola a la siguiente; una incorrecta se queda para que leas el
  porqué antes de continuar.
- Tipografía más grande y legible en computadora; las piezas de los tableros
  de ejemplo se dimensionan respecto al tablero (no a la pantalla).

## ♿ Accesibilidad y diseño responsive

Aplicando las pautas **WCAG 2.2**:

- **Operable por teclado:** los tableros se recorren con Tab y se juega con
  Enter o la barra espaciadora; el modal de rol se cierra con Escape y atrapa
  el foco correctamente.
- **Foco visible** con contraste suficiente en casillas, botones y enlaces.
- **Lectores de pantalla:** cada casilla anuncia su coordenada y la pieza que
  contiene (por ejemplo, «e4, dama blanca») mediante etiquetas ARIA. Hay un
  enlace «Saltar al contenido».
- Respeta la preferencia del sistema de **reducir animaciones**.
- Se adapta a pantallas de celular, tableta y computadora.
- Textos en lenguaje sencillo, con analogías pensadas para niñas y niños.

---

## 🔜 Pendiente (roadmap)

- **Lengua materna (ngäbere u otras):** el sitio está preparado para rotular en
  otro idioma, pero las traducciones deben hacerse **con hablantes nativos**;
  no se incluyen palabras inventadas. Queda pendiente para trabajarlo con la
  comunidad.
- **Videos:** por ahora no se incluyen (requerirían alojamiento externo). Las
  explicaciones son con texto, diagramas y tableros animados.
- Prácticas de mate en dos jugadas.

## 🤝 Colaborar

Puedes avisar de un error, proponer una idea o enviar un cambio, aunque no sepas
programar. Lee [cómo colaborar](CONTRIBUTING.md).

## 🧑‍🏫 Créditos y licencia

Creado como recurso educativo libre para escuelas. Se publica bajo la licencia
**Creative Commons Atribución-NoComercial-CompartirIgual 4.0 (CC BY-NC-SA 4.0)**:
puedes **compartirlo y adaptarlo** dando crédito, **sin fines comerciales** y
compartiendo tus cambios bajo la misma licencia. El texto completo está en el
archivo [`LICENSE`](LICENSE).

El sitio incluye recursos de terceros con licencia libre: las letras
[Bitter](https://github.com/solmatas/BitterPro) y
[Atkinson Hyperlegible Next](https://github.com/googlefonts/atkinson-hyperlegible-next)
(SIL Open Font License 1.1), los iconos de [Lucide](https://lucide.dev) (ISC) y
[Three.js](https://threejs.org) (MIT). El rival de «Jugar» es
[Stockfish.js 10](https://github.com/nmrugg/stockfish.js/tree/8e50b722353b5fc111b240ea060e872b8b97f42e), un programa aparte con
licencia **GPL 3.0**; su licencia y el enlace a su código fuente están en
`assets/vendor/stockfish/`. La letra de las piezas se genera con
`herramientas/fuente-piezas.py`.

El **aviso legal, los términos de uso, la privacidad y la limitación de
responsabilidad** están en [`aviso-legal.html`](aviso-legal.html) (enlazado
desde el pie de cada página). En resumen:

- **No acredita nada.** Es material de enseñanza y práctica; no otorga
  certificados, títulos ni acreditación, y no equivale a un Elo oficial.
- **Sin garantías.** El contenido se ofrece «tal cual», basado en las Leyes de
  la FIDE explicadas de forma divulgativa; en competencia oficial prevalece el
  reglamento vigente.
- **Privacidad.** No recopila datos ni requiere cuenta; todo se guarda solo en
  tu navegador.
- **Marcas.** «FIDE» y «GitHub» pertenecen a sus titulares; se mencionan de
  forma nominativa. El proyecto no está afiliado ni respaldado por ellos.

**Recuerda: es material de enseñanza, no acredita ni certifica nada.**

