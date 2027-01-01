// Comprueba el sitio sin dependencias: node tests/comprobar.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { archivosUSB } from '../herramientas/version-usb.mjs';
import probarTorneos from './torneo.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => readFileSync(join(raiz, ruta), 'utf8');
const fallos = [];
const comprobar = (bien, mensaje) => { if (!bien) fallos.push(mensaje); };

// El archivo google….html solo demuestra a Google de quién es el sitio: no es una página.
const paginas = readdirSync(raiz).filter((f) => f.endsWith('.html') && !/^google[0-9a-f]+\.html$/.test(f));
const guiones = readdirSync(join(raiz, 'assets')).filter((f) => f.endsWith('.js')).map((f) => `assets/${f}`);

// 1. Todos los guiones tienen sintaxis válida.
for (const ruta of [...guiones, 'sw.js']) {
  try { new vm.Script(leer(ruta), { filename: ruta }); } catch (e) { fallos.push(`${ruta}: ${e.message}`); }
}

// 2. Los enlaces y recursos locales existen.
for (const pagina of paginas) {
  const html = leer(pagina).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (s) => s.slice(0, s.indexOf('>') + 1));
  for (const [, destino] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(destino)) continue;
    const ruta = destino.split(/[?#]/)[0];
    if (ruta) comprobar(existsSync(join(raiz, ruta)), `${pagina}: no existe ${ruta}`);
  }
}

// 3. El uso sin internet guarda todas las páginas y guiones.
const bloque = leer('sw.js').match(/PRECACHE\s*=\s*\[([\s\S]*?)\]/)[1];
const guardados = [...bloque.matchAll(/'([^']+)'/g)].map((m) => m[1]);
for (const ruta of guardados) comprobar(ruta === './' || existsSync(join(raiz, ruta)), `sw.js: no existe ${ruta}`);
for (const ruta of [...paginas, ...guiones]) comprobar(guardados.includes(ruta), `sw.js: falta ${ruta} en PRECACHE`);

// 3b. Buscadores y enlaces compartidos: cada página tiene sus etiquetas y está en el mapa del sitio.
const SITIO = 'https://elmerantonio.github.io/ajedrez-aula/';
const enMapa = [...leer('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const direcciones = paginas.map((p) => SITIO + (p === 'index.html' ? '' : p));
paginas.forEach((pagina, i) => {
  const html = leer(pagina);
  const dato = (patron) => html.match(patron)?.[1];
  const titulo = dato(/<title>([^<]+)<\/title>/);
  const descripcion = dato(/<meta name="description" content="([^"]+)">/);
  comprobar(descripcion, `${pagina}: falta la descripción`);
  comprobar(dato(/<link rel="canonical" href="([^"]+)">/) === direcciones[i], `${pagina}: la dirección canónica no es ${direcciones[i]}`);
  comprobar(dato(/<meta property="og:url" content="([^"]+)">/) === direcciones[i], `${pagina}: og:url no es ${direcciones[i]}`);
  comprobar(dato(/<meta property="og:title" content="([^"]+)">/) === titulo, `${pagina}: og:title no coincide con el título`);
  comprobar(dato(/<meta property="og:description" content="([^"]+)">/) === descripcion, `${pagina}: og:description no coincide con la descripción`);
  const imagen = dato(/<meta property="og:image" content="([^"]+)">/);
  comprobar(imagen?.startsWith(SITIO) && existsSync(join(raiz, imagen.slice(SITIO.length))), `${pagina}: falta la imagen para compartir`);
  comprobar(enMapa.includes(direcciones[i]), `sitemap.xml: falta ${pagina}`);
});
for (const d of enMapa) comprobar(direcciones.includes(d), `sitemap.xml: ${d} no existe`);

// 4. El motor genera el número conocido de jugadas legales.
const contexto = vm.createContext({});
contexto.window = contexto;
for (const ruta of ['assets/chess.js', 'assets/puzzles.js']) vm.runInContext(leer(ruta), contexto, { filename: ruta });
const { Chess, CHESS_PUZZLES } = contexto;
const contar = (estado, nivel) => nivel === 0 ? 1
  : Chess.legalMoves(estado).reduce((total, jugada) => total + contar(Chess.makeMove(estado, jugada), nivel - 1), 0);
const posiciones = [
  ['inicial', 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 3, 8902],
  ['enroques y capturas', 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 2, 2039],
  ['al paso', '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 3, 2812],
];
for (const [nombre, fen, nivel, esperado] of posiciones) {
  const total = contar(Chess.parseFEN(fen), nivel);
  comprobar(total === esperado, `Motor (${nombre}): ${total} jugadas, se esperaban ${esperado}`);
}

// 5. Cada solución es legal y consigue lo que pide el ejercicio.
for (const { t, fen, sol, want } of CHESS_PUZZLES.all) {
  const estado = Chess.parseFEN(fen);
  for (const [desde, hasta, corona] of sol) {
    const jugada = Chess.findMove(estado, Chess.sqToRC(desde), Chess.sqToRC(hasta))
      .find((j) => !corona || j.promotion?.toLowerCase() === corona);
    if (!jugada) { fallos.push(`Ejercicio «${t}»: ${desde}-${hasta} no es legal`); continue; }
    const [fila, columna] = jugada.to;
    const final = Chess.status(Chess.makeMove(estado, jugada));
    const cumple = want === 'capture' ? Boolean(estado.board[fila][columna] || jugada.ep)
      : want === 'check' ? final.result === 'check' || final.result === 'checkmate'
      : want === 'mate' ? final.result === 'checkmate'
      : true;
    comprobar(cumple, `Ejercicio «${t}»: ${desde}-${hasta} no consigue «${want}»`);
  }
}

// 6. Los torneos arman bien las rondas y la tabla.
vm.runInContext(leer('assets/torneo.js'), contexto, { filename: 'assets/torneo.js' });
fallos.push(...probarTorneos(contexto.Torneo));

// 7. La lectura en voz alta dice las jugadas con palabras.
vm.runInContext(leer('assets/apoyos.js'), contexto, { filename: 'assets/apoyos.js' });
const { paraVoz } = contexto.Apoyos._prueba;
for (const [idioma, texto, esperado] of [
  ['es', 'Juega Cf3 y Txe5+', 'Juega caballo f 3 y torre por e 5, jaque'],
  ['es', '1. e4 e5 2. ♘f3', '1. e 4 e 5 2. caballo f 3'],
  ['es', 'Termina con e8=D# o con O-O-O.', 'Termina con e 8 corona dama, jaque mate o con enroque largo.'],
  ['es', 'De 2.° a 4.° grado · 20 minutos', 'De segundo a cuarto grado, 20 minutos'],
  ['es', 'El caballo ♞ salta.', 'El caballo salta.'],
  ['en', 'Play Nf3 or exd5', 'Play knight f 3 or e takes d 5'],
]) {
  const dicho = paraVoz(texto, idioma);
  comprobar(dicho === esperado, `Voz: «${texto}» se dice «${dicho}», se esperaba «${esperado}»`);
}

// 8. El material del docente: 12 clases completas en los dos idiomas y respuestas correctas en las hojas.
vm.runInContext(leer('assets/ensenar.js'), contexto, { filename: 'assets/ensenar.js' });
const { clases, juegos, destinos, mates, ubica } = contexto.ENSENAR;
const pareja = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === 'string' && x.trim());
const laminas = [...leer('guia.html').matchAll(/<section class="slide/g)].length;
comprobar(clases.length === 12, `Clases: hay ${clases.length}, deben ser 12`);
clases.forEach((c, i) => {
  for (const campo of ['t', 'prac', 'obj', 'ind', 'mat', 'ini', 'cie', 'err', 'p', 'm', 'g']) comprobar(pareja(c[campo]), `Clase ${i + 1}: falta «${campo}» en español o inglés`);
  comprobar(c.des.length === 3 && c.des.every(pareja), `Clase ${i + 1}: el desarrollo debe tener tres pasos en los dos idiomas`);
  comprobar(c.lam.every((n) => n >= 1 && n <= laminas), `Clase ${i + 1}: lámina inexistente`);
  comprobar(!c.j || juegos.some((j) => j.id === c.j), `Clase ${i + 1}: mini-juego inexistente`);
});
for (const j of juegos) comprobar(['n', 'c', 'g', 'e'].every((k) => pareja(j[k])), `Mini-juego ${j.id}: faltan textos`);
const ubicar = (fen) => Object.fromEntries(fen.split(' ')[0].split('/').flatMap((fila, r) => {
  let c = 0; const salida = [];
  for (const ch of fila) { if (/\d/.test(ch)) c += +ch; else salida.push(['abcdefgh'[c++] + (8 - r), ch]); }
  return salida;
}));
for (const { fen, de, a } of destinos) {
  // los reyes no estorban: se ponen en dos casillas que no cambian la respuesta
  const con = Object.entries({ ...ubicar(fen), a8: 'k', h1: 'K' });
  const tablero = Array.from({ length: 8 }, () => Array(8).fill(''));
  for (const [s, p] of con) tablero[8 - s[1]]['abcdefgh'.indexOf(s[0])] = p;
  const texto = tablero.map((f) => f.map((x) => x || '1').join('').replace(/1+/g, (u) => u.length)).join('/');
  const estado = Chess.parseFEN(`${texto} w - - 0 1`);
  const [r0, c0] = Chess.sqToRC(de);
  const legales = Chess.legalMoves(estado).filter((m) => m.from[0] === r0 && m.from[1] === c0).map((m) => 'abcdefgh'[m.to[1]] + (8 - m.to[0]));
  comprobar([...new Set(legales)].sort().join() === a.split(' ').sort().join(), `Hoja de destinos (${de}): la respuesta no coincide con el motor: ${legales.sort()}`);
}
for (const { fen, de, a } of mates) {
  const estado = Chess.parseFEN(fen);
  const dan = Chess.legalMoves(estado).filter((m) => Chess.status(Chess.makeMove(estado, m)).result === 'checkmate')
    .map((m) => [m.from, m.to].map(([r, c]) => 'abcdefgh'[c] + (8 - r)).join(''));
  comprobar(dan.join() === de + a, `Hoja de mates: ${fen} debe tener un solo mate (${de}${a}) y tiene: ${dan}`);
}
const letra = { K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C', P: '' };
comprobar(Object.entries(ubicar(ubica.fen)).map(([s, p]) => letra[p.toUpperCase()] + s).sort().join() === ubica.a.split(' ').sort().join(), 'Hoja de coordenadas: las respuestas no coinciden con el tablero');
const glotón = ubicar(juegos.find((j) => j.id === 'caballo').fen);
let desde = Object.keys(glotón).find((s) => glotón[s] === 'N');
for (const s of juegos.find((j) => j.id === 'caballo').r[0].split(', ')) {
  const dx = Math.abs(s.charCodeAt(0) - desde.charCodeAt(0)), dy = Math.abs(s[1] - desde[1]);
  comprobar(dx * dy === 2 && glotón[s] === 'p', `Caballo glotón: ${desde}-${s} no captura un peón`);
  delete glotón[s]; desde = s;
}
comprobar(!Object.values(glotón).includes('p'), 'Caballo glotón: quedan peones sin capturar');

// 9. Los guiones escritos dentro de las páginas no tienen errores de sintaxis.
for (const pagina of readdirSync(raiz).filter((f) => f.endsWith('.html'))) {
  for (const [, atributos, codigo] of leer(pagina).matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/src=|type="(?!text\/javascript)/.test(atributos)) continue;
    try { new vm.Script(codigo); } catch (e) { comprobar(false, `${pagina}: ${e.message}`); }
  }
}

// En el teléfono las fichas de Pedagogía cambian de cara sin girar: si la ficha
// virada conserva el giro, el guion del reverso queda invisible.
comprobar(/@media\(max-width:700px\)\{[^}]*\.gira\.vuelta \.gira-in[^}]*\{transform:none\}/.test(leer('pedagogia.html')),
  'pedagogia.html: en el teléfono, la ficha virada no debe quedar girada');

// 10. La versión para USB se puede preparar, está completa y trae el motor sin cambios.
try {
  const usb = archivosUSB();
  const texto = (ruta) => usb.get(ruta).toString('utf8');
  for (const pagina of paginas) {
    comprobar(usb.has(`ajedrez/${pagina}`), `USB: falta ${pagina}`);
    const html = texto(`ajedrez/${pagina}`).replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (s) => s.slice(0, s.indexOf('>') + 1));
    for (const [, destino] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(destino)) continue;
      const ruta = destino.split(/[?#]/)[0];
      if (ruta) comprobar(usb.has(`ajedrez/${ruta}`), `USB: ${pagina} usa ${ruta}, que no está en la copia`);
    }
  }
  for (const [ruta, dato] of usb) if (ruta.endsWith('.js')) new vm.Script(dato.toString('utf8'), { filename: ruta });
  // Se abre el paquete del motor y se compara con los archivos originales.
  let partes;
  const caja = vm.createContext({ window: {}, URL: { createObjectURL: (b) => b }, Blob: function (p) { partes = p; }, Worker: function () {} });
  vm.runInContext(texto('ajedrez/assets/vendor/stockfish/stockfish-usb.js'), caja);
  vm.runInContext('window.StockfishUSB()', caja);
  const hilo = vm.createContext({ atob });
  vm.runInContext('self=this;' + partes[0] + 'x=new self.XMLHttpRequest;x.open();x.send()', hilo);
  comprobar(partes[1] === leer('assets/vendor/stockfish/stockfish.js')
    && Buffer.from(hilo.x.response).equals(readFileSync(join(raiz, 'assets/vendor/stockfish/stockfish.wasm'))), 'USB: el motor empaquetado no es igual al original');
} catch (e) { fallos.push(e.message); }

if (fallos.length) {
  console.error(fallos.map((f) => `✗ ${f}`).join('\n'));
  process.exit(1);
}
console.log(`Todo bien: ${paginas.length} páginas, ${guiones.length} guiones y ${CHESS_PUZZLES.all.length} ejercicios.`);
