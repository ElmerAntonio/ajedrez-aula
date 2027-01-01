// Prepara la copia del sitio que se abre desde una memoria USB, sin internet ni servidor.
//   node herramientas/version-usb.mjs [carpeta de salida]
// El sitio publicado no cambia: los ajustes se hacen solo en la copia.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = (ruta) => readFileSync(join(raiz, ruta));
export const CARPETA = 'Ajedrez-en-el-Aula-USB';
const MOTOR = 'assets/vendor/stockfish/';

// Si el sitio cambia y un ajuste deja de encajar, se avisa en vez de entregar una copia rota.
function cambia(texto, de, a, donde) {
  if (texto.split(de).length !== 2) throw new Error(`Versión USB: revisar el ajuste de ${donde}; no aparece una sola vez: ${de}`);
  return texto.replace(de, () => a);
}

// Desde una carpeta el navegador no deja que el motor corra aparte ni que lea su .wasm.
// Aquí los dos van dentro de un guion, sin cambiarlos: el motor arranca desde la memoria del
// equipo y, cuando pide su .wasm, recibe los datos que ya trae al lado.
function motorUSB() {
  const entrega = `self.XMLHttpRequest=function(){};
self.XMLHttpRequest.prototype={open:function(){},send:function(){
  var b=atob('${leer(MOTOR + 'stockfish.wasm').toString('base64')}'),n=b.length,u=new Uint8Array(n);
  while(n--) u[n]=b.charCodeAt(n);
  this.status=200; this.response=u.buffer;
}};
`;
  return `/* Stockfish.js 10.0.2 sin cambios, empaquetado para abrirse sin servidor.
   Licencia GPL 3.0: LICENSE.txt, AUTHORS.txt y LEEME.md, en esta carpeta. */
window.StockfishUSB=function(){
  return new Worker(URL.createObjectURL(new Blob([${JSON.stringify(entrega)},${JSON.stringify(leer(MOTOR + 'stockfish.js').toString('utf8'))}],{type:'text/javascript'})));
};
`;
}

/** Devuelve todos los archivos de la copia: ruta dentro de la carpeta → contenido. */
export function archivosUSB(fecha = new Date()) {
  const bloque = leer('sw.js').toString().match(/PRECACHE\s*=\s*\[([\s\S]*?)\]/)[1];
  const fuera = ['./', 'manifest.webmanifest', MOTOR + 'stockfish.js', MOTOR + 'stockfish.wasm'];
  const rutas = [...bloque.matchAll(/'([^']+)'/g)].map((m) => m[1]).filter((r) => !fuera.includes(r));
  rutas.push('assets/vendor/three.min.js', 'LICENSE', ...['LICENSE.txt', 'AUTHORS.txt', 'LEEME.md'].map((f) => MOTOR + f));

  const copia = new Map(rutas.map((r) => [r, leer(r)]));
  const ajusta = (ruta, ...pares) => {
    let t = copia.get(ruta).toString('utf8');
    for (const [de, a] of pares) t = cambia(t, de, a, ruta);
    copia.set(ruta, Buffer.from(t));
  };
  ajusta('assets/motor.js',
    [" || location.protocol==='file:'", ''],
    [`new Worker('${MOTOR}stockfish.js')`, 'StockfishUSB()']);
  ajusta('assets/app.js',
    [`if(!document.querySelector('link[rel="manifest"]')){`, 'if(false){   // sin servidor no se puede instalar como aplicación'],
    ['Puedes usar el sitio sin internet una vez que lo abras con conexión la primera vez.', 'Esta es la versión para USB: funciona sin internet. Tu avance se guarda en esta computadora.'],
    ['You can use the site offline once you open it online the first time.', 'This is the USB version: it works offline. Your progress is saved on this computer.']);
  copia.set(MOTOR + 'stockfish-usb.js', Buffer.from(motorUSB()));
  copia.set('presente.js', Buffer.from('/* ABRIR-AJEDREZ.html lo busca para saber que la carpeta está completa. */\n'));

  const guionMotor = '<script src="assets/motor.js"></script>';
  for (const [ruta, dato] of copia) {
    if (!ruta.endsWith('.html')) continue;
    // Sin servidor, estas dos etiquetas solo producen errores.
    let t = dato.toString('utf8').replace(/<link rel="(?:manifest|preload)"[^>]*>\n?/g, '');
    if (t.includes(guionMotor)) t = cambia(t, guionMotor, `<script src="${MOTOR}stockfish-usb.js"></script>\n${guionMotor}`, ruta);
    copia.set(ruta, Buffer.from(t));
  }

  const todo = new Map([...copia].map(([r, d]) => [`ajedrez/${r}`, d]));
  todo.set('ABRIR-AJEDREZ.html', leer('herramientas/usb/ABRIR-AJEDREZ.html'));
  // Con marca UTF-8 y saltos de Windows, para que el Bloc de notas viejo muestre bien las tildes.
  const dia = new Intl.DateTimeFormat('es-PA', { dateStyle: 'long', timeZone: 'America/Panama' }).format(fecha);
  todo.set('LEEME.txt', Buffer.from('\ufeff' + leer('herramientas/usb/LEEME.txt').toString('utf8').replace('{FECHA}', dia).replace(/\r?\n/g, '\r\n')));
  return todo;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const destino = join(resolve(process.argv[2] || 'salida-usb'), CARPETA);
  const todo = archivosUSB();
  rmSync(destino, { recursive: true, force: true });
  let peso = 0;
  for (const [ruta, dato] of todo) {
    mkdirSync(dirname(join(destino, ruta)), { recursive: true });
    writeFileSync(join(destino, ruta), dato);
    peso += dato.length;
  }
  console.log(`Lista: ${destino} (${todo.size} archivos, ${(peso / 1048576).toFixed(1)} MB)`);
}
