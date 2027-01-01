/* ============================================================
   Ajedrez en el Aula · Service Worker
   Guarda TODO el sitio (páginas y recursos) la primera vez que se
   abre con internet. Después funciona sin conexión: puedes navegar
   por todas las páginas y jugar aunque se caiga el internet, incluso
   recargando la página.

   Estrategia:
   - install: precarga todas las páginas y recursos (de forma resistente:
     si algo falla, el resto se guarda igual).
   - fetch (mismo origen): "stale-while-revalidate" — responde al instante
     desde el caché y, si hay internet, actualiza el caché en segundo plano.
     Sin conexión, sirve desde el caché; una navegación sin caché cae en
     index.html.

   Al cambiar el sitio, sube el número de VERSION para renovar el caché.
   ============================================================ */
'use strict';
var VERSION = 'aa-cache-v15';

// rutas relativas (funciona tanto en la raíz como en un subdirectorio de GitHub Pages)
var PRECACHE = [
  './',
  'index.html','aprende.html','guia.html','pedagogia.html','reglas.html',
  'practicas.html','estrategias.html','aperturas.html','jugar.html','ruta.html','arbitraje.html',
  'imprimibles.html','nivel.html','partidas.html','aviso-legal.html',
  'torneos.html','assets/torneo.js',
  'assets/base.css','assets/theme.css','assets/tablero.css','assets/app.js','assets/chess.js','assets/board.js',
  'assets/puzzles.js','assets/i18n-puzzles.js','assets/guia-i18n.js','assets/socratic.js','assets/ensenar.js','assets/openings.js',
  // tablero 3D (ligeros). three.min.js pesa más: se guarda solo en los equipos que abren el 3D
  'assets/pieces3d.js','assets/board3d.js','assets/vista.js','assets/personajes.js','assets/musica.js','assets/partidas.js','assets/repaso.js',
  // lectura en voz alta y modo proyector
  'assets/apoyos.js','assets/apoyos.css',
  // motor de ajedrez (Stockfish, unos 430 KB)
  'assets/motor.js','assets/vendor/stockfish/stockfish.js','assets/vendor/stockfish/stockfish.wasm',
  'assets/fonts/bitter.woff2','assets/fonts/atkinson.woff2','assets/fonts/aula-piezas.woff2',
  'assets/img/portada.webp','assets/img/portada-movil.webp','assets/img/peon.webp','assets/img/caballo.webp','assets/img/rey.webp',
  'assets/img/piezas/wk.webp','assets/img/piezas/wq.webp','assets/img/piezas/wr.webp','assets/img/piezas/wb.webp','assets/img/piezas/wn.webp','assets/img/piezas/wp.webp','assets/img/piezas/bk.webp','assets/img/piezas/bq.webp','assets/img/piezas/br.webp','assets/img/piezas/bb.webp','assets/img/piezas/bn.webp','assets/img/piezas/bp.webp',
  'manifest.webmanifest','icon.svg','icon-maskable.svg','icon-180.png','icon-192.png','icon-512.png'
];

self.addEventListener('install', function(e){
  // No llamamos skipWaiting() aquí: una versión nueva espera a que la persona
  // pulse «Actualizar», para no interrumpir una partida o un ejercicio a medias.
  e.waitUntil(
    caches.open(VERSION).then(function(cache){
      // guarda cada recurso por separado: si uno falla, no se pierde el resto
      return Promise.all(PRECACHE.map(function(url){
        return cache.add(new Request(url, {cache:'reload'})).catch(function(){});
      }));
    })
  );
});

// la página pide activar la versión nueva cuando la persona lo decide
self.addEventListener('message', function(e){
  if(e.data && e.data.type==='SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){
        if(k!==VERSION) return caches.delete(k);   // limpia versiones viejas
      }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  var req = e.request;
  if(req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch(err){ return; }

  // Solo gestionamos nuestro propio origen
  if(url.origin !== self.location.origin) return;

  // stale-while-revalidate: caché al instante + actualización en segundo plano
  e.respondWith(
    caches.open(VERSION).then(function(cache){
      return cache.match(req).then(function(hit){
        var net = fetch(req).then(function(res){
          if(res && res.status===200 && res.type==='basic') cache.put(req, res.clone());
          return res;
        }).catch(function(){
          // sin conexión y sin caché: una navegación cae en la portada
          if(req.mode==='navigate') return cache.match('index.html') || cache.match('./');
          return undefined;
        });
        return hit || net;
      });
    })
  );
});
