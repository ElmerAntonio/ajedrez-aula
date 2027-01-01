/* ============================================================
   Ajedrez en el Aula · Capa de aplicación compartida
   - Rol del usuario (maestro / estudiante / niño) con persistencia
   - Reconfigura el inicio y la navegación según el rol
   - Progreso con medallas (almacenamiento local, sin cuenta)
   - Modal de selección de rol accesible (teclado + ARIA)
   Se carga en todas las páginas y se ejecuta solo.
   ============================================================ */
(function(global){
'use strict';
var LS_ROLE='aa_role', LS_PROG='aa_prog', LS_LEVEL='aa_level';

/* icono de la familia del sitio (los dibujos están en base.css) */
function ICO(n){ return '<i class="i i-'+n+'" aria-hidden="true"></i>'; }

/* ---------- almacenamiento seguro (por si el navegador lo bloquea) ---------- */
function lsGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function lsSet(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

/* ---------- ROL ---------- */
var ROLES={
  maestro:{icono:'graduation-cap', label:'Maestro',
    // el maestro ve todo
    allow:null,
    hero:'Aquí tienes la guía, la pedagogía, los imprimibles y las prácticas para llevar el ajedrez a tu aula, aunque nunca hayas jugado.'},
  estudiante:{icono:'backpack', label:'Estudiante',
    // el estudiante no ve material docente (guía, pedagogía, imprimibles)
    allow:['aprende','practicas','jugar','partidas','ruta','estrategias','aperturas','nivel','reglas','arbitraje'],
    hero:'Aprende, practica, juega contra la computadora y descubre tu nivel. Gana medallas y avanza en tu ruta.'},
  nino:{icono:'blocks', label:'Niño pequeño',
    // para los pequeños, solo lo esencial y divertido
    allow:['aprende','jugar','partidas','practicas','ruta','reglas'],
    hero:'Conoce las piezas, mira cómo se mueven y diviértete con los juegos. No necesitas saber nada todavía.'}
};
function getRole(){ var r=lsGet(LS_ROLE); return ROLES[r]?r:null; }
function setRole(r){ if(ROLES[r]){ lsSet(LS_ROLE,r); applyRole(); } }

function base(href){ return (href||'').split('/').pop().replace('.html','').split('#')[0]; }

function applyRole(){
  var r=getRole();
  document.body.setAttribute('data-role', r||'');
  var allow = r ? ROLES[r].allow : null; // null = ver todo
  // ---- navegación: muestra solo lo que sirve a ese rol ----
  // (con clase, no con estilo, para que el menú del teléfono tampoco lo revele)
  var visible=function(a){ return !allow || allow.indexOf(base(a.getAttribute('href')))>=0; };
  var navIn=document.querySelector('.nav-in');
  if(navIn){
    Array.prototype.forEach.call(navIn.querySelectorAll('.nav-g'),function(g){
      var n=0;
      Array.prototype.forEach.call(g.querySelectorAll('a.lnk'),function(a){
        var v=visible(a); a.classList.toggle('role-hidden',!v); if(v) n++;
      });
      g.classList.toggle('role-hidden',!n);
    });
    ensureTools(navIn, r);
  }
  // ---- portada: la misma regla para sus secciones ----
  var inicio=document.getElementById('secciones');
  if(inicio){
    Array.prototype.forEach.call(inicio.querySelectorAll('.bloque'),function(b){
      var n=0;
      Array.prototype.forEach.call(b.querySelectorAll('a[data-sec]'),function(a){ var v=visible(a); a.hidden=!v; if(v) n++; });
      b.hidden=!n;
    });
    // el maestro encuentra primero lo suyo
    var ens=inicio.querySelector('#ensenar');
    if(ens){ if(r==='maestro') inicio.insertBefore(ens,inicio.firstChild); else inicio.appendChild(ens); }
  }
  Array.prototype.forEach.call(document.querySelectorAll('.rm-opts button[data-role]'),function(b){
    b.setAttribute('aria-pressed', b.dataset.role===r ? 'true':'false');
  });
  // ---- personaliza el texto de la portada ----
  var heroLead=document.getElementById('heroLead');
  if(heroLead && r){ heroLead.textContent=t(ROLES[r].hero); heroLead.removeAttribute('data-en'); }
  // ---- muestra el muro de medallas si existe ----
  renderBadges();
}

/* ---------- BARRA: botón de menú (teléfono), rol e idioma ----------
   Los grupos son <details> escritos en cada página: abren sin JavaScript.
   Aquí solo se añade la comodidad: uno abierto a la vez, Escape y clic fuera. */
var ANCHO_MENU='(max-width:980px)';
function navGroups(navIn){ return Array.prototype.slice.call(navIn.querySelectorAll('.nav-g')); }
function closeGroups(navIn, except){ navGroups(navIn).forEach(function(g){ if(g!==except) g.open=false; }); }
function setMenu(navIn, open){
  var b=document.getElementById('navBurger');
  navIn.classList.toggle('open',open);
  b.setAttribute('aria-expanded',open?'true':'false');
  b.setAttribute('aria-label',t(open?'Cerrar el menú':'Abrir el menú'));
  b.innerHTML=ICO(open?'x':'menu');
  navGroups(navIn).forEach(function(g){ g.open=open; });   // en el teléfono se ve todo de una vez
}
function ensureTools(navIn, r){
  var box=navIn.querySelector('.nav-tools');
  if(!box){
    navIn.classList.add('js');
    box=document.createElement('div'); box.className='nav-tools';
    box.innerHTML='<button id="roleChip" class="role-chip" type="button" aria-haspopup="dialog"></button>'+
      '<button id="langChip" class="role-chip" type="button"></button>'+
      '<button id="navBurger" class="nav-burger" type="button" aria-controls="navGroups"></button>';
    navIn.appendChild(box);
    var small=function(){ return matchMedia(ANCHO_MENU).matches; };
    box.querySelector('#roleChip').addEventListener('click',function(){ openRoleModal(false); });
    box.querySelector('#langChip').addEventListener('click',function(){ setLang(getLang()==='en'?'es':'en'); });
    box.querySelector('#navBurger').addEventListener('click',function(){ setMenu(navIn,!navIn.classList.contains('open')); });
    navGroups(navIn).forEach(function(g){
      g.addEventListener('toggle',function(){ if(g.open && !small()) closeGroups(navIn,g); });
    });
    document.addEventListener('click',function(e){ if(!small() && !e.target.closest('.nav-g')) closeGroups(navIn); });
    document.addEventListener('keydown',function(e){
      if(e.key!=='Escape') return;
      if(small()){ if(navIn.classList.contains('open')){ setMenu(navIn,false); document.getElementById('navBurger').focus(); } return; }
      var g=navIn.querySelector('.nav-g[open]'); if(g){ g.open=false; g.querySelector('summary').focus(); }
    });
    matchMedia(ANCHO_MENU).addListener(function(){ setMenu(navIn,false); });
    setMenu(navIn,false);
    var lang=box.querySelector('#langChip');
    lang.innerHTML=ICO('languages')+'<span>'+(getLang()==='en'?'ES':'EN')+'</span>';
    lang.setAttribute('aria-label', getLang()==='en'?'Cambiar a español':'Switch to English');
  }
  var chip=document.getElementById('roleChip');
  chip.innerHTML=ICO(r?ROLES[r].icono:'user-round')+'<span class="tx">'+t(r?ROLES[r].label:'Elegir rol')+'</span>';
  chip.setAttribute('aria-label', r ? (t('Rol')+': '+t(ROLES[r].label)+'. '+t('Cambiar')) : t('Elegir rol'));
}

/* ---------- MODAL DE ROL (accesible) ---------- */
var lastFocused=null;
function openRoleModal(firstTime){
  var ov=document.getElementById('roleModal');
  if(!ov){ ov=buildModal(); document.body.appendChild(ov); }
  ov.querySelector('.rm-skip').style.display = firstTime ? 'none' : 'inline-flex';
  lastFocused=document.activeElement;
  ov.classList.add('on');
  var first=ov.querySelector('button[data-role]');
  if(first) first.focus();
  document.addEventListener('keydown', modalKeydown, true);
}
function closeRoleModal(){
  var ov=document.getElementById('roleModal');
  if(ov) ov.classList.remove('on');
  document.removeEventListener('keydown', modalKeydown, true);
  if(lastFocused && lastFocused.focus) lastFocused.focus();
}
function modalKeydown(e){
  var ov=document.getElementById('roleModal'); if(!ov||!ov.classList.contains('on')) return;
  if(e.key==='Escape'){ e.preventDefault(); closeRoleModal(); return; }
  if(e.key==='Tab'){ // trampa de foco
    var f=Array.prototype.slice.call(ov.querySelectorAll('button'));
    if(!f.length) return;
    var i=f.indexOf(document.activeElement);
    if(e.shiftKey){ if(i<=0){ e.preventDefault(); f[f.length-1].focus(); } }
    else { if(i===f.length-1){ e.preventDefault(); f[0].focus(); } }
  }
}
/* peón, caballo y rey: cada quien empieza en su casilla */
function roleButtons(){
  return [['nino','peon','Niño pequeño','Aprende jugando desde cero'],
          ['estudiante','caballo','Estudiante','Practica, juega y sube de nivel'],
          ['maestro','rey','Maestro','Guía, pedagogía e imprimibles']].map(function(o){
    return '<button data-role="'+o[0]+'" type="button" aria-pressed="'+(getRole()===o[0])+'">'+
      '<img src="assets/img/'+o[1]+'.webp" alt=""><b>'+t(o[2])+'</b><small>'+t(o[3])+'</small></button>';
  }).join('');
}
function buildModal(){
  var ov=document.createElement('div');
  ov.id='roleModal'; ov.className='rm-overlay';
  ov.innerHTML=
    '<div class="rm-box" role="dialog" aria-modal="true" aria-labelledby="rmTitle" aria-describedby="rmDesc">'+
      '<h2 id="rmTitle">'+t('¿Quién eres?')+'</h2>'+
      '<p id="rmDesc" class="note" style="margin-bottom:18px">'+t('Elige tu rol para acomodar la página a lo que necesitas. Puedes cambiarlo cuando quieras.')+'</p>'+
      '<div class="rm-opts">'+roleButtons()+'</div>'+
      '<button class="rm-skip btn ghost sm" type="button" style="margin-top:18px">'+t('Ahora no')+'</button>'+
    '</div>';
  ov.addEventListener('click',function(e){ if(e.target===ov) closeRoleModal(); });
  ov.querySelectorAll('button[data-role]').forEach(function(b){
    b.addEventListener('click',function(){ setRole(b.dataset.role); closeRoleModal(); });
  });
  ov.querySelector('.rm-skip').addEventListener('click', closeRoleModal);
  return ov;
}

/* ---------- PROGRESO Y MEDALLAS ---------- */
var BADGES=[
  {id:'aprende', icon:ICO('blocks'), label:'Explorador', desc:'Jugaste a conocer las piezas'},
  {id:'memoria', icon:ICO('layers'), label:'Buena memoria', desc:'Ganaste el juego de memoria'},
  {id:'practica', icon:ICO('puzzle'), label:'Primer acierto', desc:'Resolviste un ejercicio'},
  {id:'notacion', icon:ICO('case-sensitive'), label:'Sé anotar', desc:'Acertaste una notación'},
  {id:'estrategia',icon:ICO('swords'), label:'Estratega', desc:'Aplicaste una estrategia'},
  {id:'gana', icon:ICO('trophy'), label:'Ganador', desc:'Le ganaste a la IA'},
  {id:'nivel', icon:ICO('target'), label:'Me conozco', desc:'Completaste el test de nivel'},
  {id:'arbitro', icon:ICO('scale'), label:'Juez justo', desc:'Aprobaste las prácticas de árbitro'}
];
function getProg(){ try{ return JSON.parse(lsGet(LS_PROG)||'{}'); }catch(e){ return {}; } }
function award(id){
  var p=getProg(); if(p[id]) { return false; }
  p[id]=Date.now(); lsSet(LS_PROG, JSON.stringify(p));
  renderBadges();
  toast(id);
  return true;
}
function toast(id){
  var b=BADGES.filter(function(x){return x.id===id;})[0]; if(!b) return;
  var box=document.createElement('div'); box.className='badge-toast'; box.setAttribute('role','status');
  box.innerHTML='<span class="bt-ic">'+b.icon+'</span><div><b>'+t('¡Medalla nueva!')+'</b><br>'+t(b.label)+'</div>';
  document.body.appendChild(box);
  requestAnimationFrame(function(){ box.classList.add('on'); });
  setTimeout(function(){ box.classList.remove('on'); setTimeout(function(){box.remove();},400); }, 3200);
  if(global.celebrate) global.celebrate(box);
}
function renderBadges(){
  var wall=document.getElementById('badgeWall'); if(!wall) return;
  var p=getProg();
  wall.innerHTML='';
  BADGES.forEach(function(b){
    var got=!!p[b.id];
    var d=document.createElement('div'); d.className='badge'+(got?' got':'');
    d.innerHTML='<span class="b-ic">'+b.icon+'</span><span class="b-lb">'+t(b.label)+'</span>';
    d.title=t(b.desc)+(got?'':' ('+t('por ganar')+')');
    wall.appendChild(d);
  });
  var n=BADGES.filter(function(b){return p[b.id];}).length;
  var cnt=document.getElementById('badgeCount'); if(cnt) cnt.textContent=n+' / '+BADGES.length;
}

/* ---------- MEJOR MARCA DEL TEST DE NIVEL (local, sin cuenta) ----------
   Guarda solo la mejor marca en este dispositivo, para animar a superarla. */
function getLevel(){ try{ return JSON.parse(lsGet(LS_LEVEL)||'null'); }catch(e){ return null; } }
function setLevel(pct, name){
  pct=Math.max(0,Math.min(100,Math.round(pct||0)));
  var prev=getLevel();
  var improved = !prev || pct>prev.pct;
  if(improved){ lsSet(LS_LEVEL, JSON.stringify({pct:pct, name:name||'', date:Date.now()})); }
  return { best:getLevel(), improved:improved };
}

/* ---------- API pública ---------- */
global.AA={ getRole:getRole, setRole:setRole, openRoleModal:openRoleModal, award:award,
            getProgress:getProg, badges:BADGES,
            getLevel:getLevel, setLevel:setLevel,
            lang:getLang,
            // traduce una cadena suelta generada por JS (usa el diccionario de página o el compartido)
            t:function(es){ if(getLang()!=='en') return es;
              var d=global.PAGE_I18N; if(d&&d[es]!=null) return d[es];
              if(COMMON[es]!=null) return COMMON[es];
              if(global.I18N_EXTRA&&global.I18N_EXTRA[es]!=null) return global.I18N_EXTRA[es];
              return DICT[es]||es; },
            // vuelve a traducir el contenido tras generar HTML nuevo dinámicamente
            translateEls:function(){ translateEls(); } };

/* enlace "saltar al contenido" para usuarios de teclado (WCAG 2.4.1) */
function injectSkipLink(){
  if(document.querySelector('.skip-link')) return;
  var main=document.querySelector('main')||document.querySelector('.wrap'); if(!main) return;
  if(!main.id) main.id='main';
  var a=document.createElement('a'); a.className='skip-link'; a.href='#'+main.id;
  a.textContent=t('Saltar al contenido');
  document.body.insertBefore(a, document.body.firstChild);
}

/* ---------- LOGO Y FAVICON ----------
   Un caballo de ajedrez que sale de un libro abierto: ajedrez + aula.
   Dibujo vectorial propio, en dos tintas planas (también sirve en blanco
   y negro para imprimir). Las versiones para instalar la app están en
   icon.svg, icon-maskable.svg e icon-180/192/512.png. */
var MARK={
  knight:'M46.6 46.4C50.2 36.6 49.8 23.6 42.2 15C39.2 11.6 35.6 9.8 32.2 9.3L30.2 3.2C27.4 5.2 25.8 7.9 25.5 11C22 12.8 19.6 15.9 18.1 19.5C16.4 23.4 12 26.2 10.7 30C9.5 33.6 11.5 36.9 14.9 37C17.2 37.1 18.2 35.4 20.4 34.9C23.8 34.2 27.4 34 30 31.4C29.6 37.4 19.4 38.8 18 46.4C23.2 46 28 47 32 49.4C36.2 47 41.2 46 46.6 46.4Z',
  cuts:'M50 24.6C45.2 23.8 41.4 21.2 38.6 17.4C39.8 22.6 43.8 26.9 50 28.2ZM50 33.6C44.6 32.6 40.4 29.6 37.6 25C38.6 31 43 35.8 50 37.2ZM21.8 20.8C22.7 18.6 25 17.7 27.3 18.5C26.6 20.9 24.1 22 21.8 20.8ZM14.2 30.6A1.1 1.1 0 1 1 14.2 32.8A1.1 1.1 0 1 1 14.2 30.6Z',
  book:'M32 53.2C26.2 49.4 17.8 48.8 9.6 50.6V57.4C17.8 55.7 26.2 56.4 32 60C37.8 56.4 46.2 55.7 54.4 57.4V50.6C46.2 48.8 37.8 49.4 32 53.2Z'
};
/* dibujo del logo: fg = tinta, bg = color del fondo (para los calados);
   sin libro queda el caballo solo, más legible en tamaños muy pequeños */
function logoMark(fg,bg,noBook){
  return '<path fill="'+fg+'" d="'+MARK.knight+'"/><path fill="'+bg+'" d="'+MARK.cuts+'"/>'+
    (noBook?'':'<path fill="'+fg+'" d="'+MARK.book+'"/><path d="M32 52.6V60.4" stroke="'+bg+'" stroke-width="1.6"/>');
}
var LOGO_SVG='<svg viewBox="0 0 64 64" width="100%" height="100%" aria-hidden="true">'+
  '<rect width="64" height="64" rx="14" fill="#1F5F3B"/>'+
  '<g transform="translate(2.6 2.9) scale(.92)">'+logoMark('#F6ECD6','#1F5F3B')+'</g></svg>';
/* disponible para otras páginas (p. ej. membrete de imprimibles) */
if(global.AA) global.AA.logoMark=logoMark;
function injectBranding(){
  // favicon
  if(!document.querySelector('link[rel="icon"]')){
    // en la pestaña del navegador se ve a 16 px: solo el caballo, más grande
    var uri='data:image/svg+xml,'+encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#1F5F3B"/>'+
      '<g transform="translate(-3.6 1.4) scale(1.16)">'+logoMark('#F6ECD6','#1F5F3B',true)+'</g></svg>');
    var link=document.createElement('link'); link.rel='icon'; link.type='image/svg+xml'; link.href=uri;
    document.head.appendChild(link);
  }
  // logo en la marca de la barra
  var brand=document.querySelector('.brand');
  if(brand && !brand.querySelector('.logo')){
    Array.prototype.slice.call(brand.childNodes).forEach(function(n){
      if(n.nodeType===3 && n.textContent.indexOf('♞')>=0) n.textContent=n.textContent.replace('♞','').replace(/^\s+/,'');
    });
    var logo=document.createElement('span'); logo.className='logo'; logo.innerHTML=LOGO_SVG;
    brand.insertBefore(logo, brand.firstChild);
  }
  // PWA: manifiesto, color de tema e icono para instalar/usar sin conexión
  if(!document.querySelector('link[rel="manifest"]')){
    var mf=document.createElement('link'); mf.rel='manifest'; mf.href='manifest.webmanifest'; document.head.appendChild(mf);
  }
  if(!document.querySelector('meta[name="theme-color"]')){
    var tc=document.createElement('meta'); tc.name='theme-color'; tc.content='#173F2A'; document.head.appendChild(tc);
  }
  if(!document.querySelector('link[rel="apple-touch-icon"]')){
    var at=document.createElement('link'); at.rel='apple-touch-icon'; at.href='icon-180.png'; document.head.appendChild(at);
  }
}

/* ---------- AYUDANTE FLOTANTE (ayuda contextual por página) ----------
   Un botón fijo abre un panel con consejos de la página actual. Todo local,
   sin internet y sin IA: son explicaciones escritas, bilingües (ES/EN). */
var HELP={
  _def:{es:['Toca cualquier tablero o tarjeta para empezar. Nada se guarda en servidores: todo ocurre en tu navegador.',
            'Cambia el idioma o tu rol con los botones de la barra de arriba.',
            'Puedes usar el sitio sin internet una vez que lo abras con conexión la primera vez.'],
        en:['Tap any board or card to begin. Nothing is stored on servers: everything happens in your browser.',
            'Switch the language or your role with the buttons in the top bar.',
            'You can use the site offline once you open it online the first time.']},
  index:{es:['Elige tu rol (maestro, estudiante o niño) para acomodar la página a lo que necesitas.',
             'Gana medallas al aprender, practicar y jugar. Se guardan en este dispositivo.'],
         en:['Choose your role (teacher, student or child) to tailor the page to your needs.',
             'Earn badges as you learn, practice and play. They are saved on this device.']},
  aprende:{es:['Mueve las piezas para ver cómo anda cada una. No hay forma de equivocarse: es para explorar.',
               'Cuando te sientas listo, ve a «Reglas» o «Prácticas».'],
           en:['Move the pieces to see how each one travels. There is no wrong move here: it is for exploring.',
               'When you feel ready, go to “Rules” or “Practice”.']},
  reglas:{es:['Cada regla trae un tablero: toca las casillas marcadas para ver el movimiento.',
              'El enroque, la captura al paso y la coronación tienen su propia tarjeta.'],
          en:['Every rule comes with a board: tap the marked squares to see the move.',
              'Castling, en passant and promotion each have their own card.']},
  jugar:{es:['Elige jugar contra la computadora o entre dos personas. Si marcas «Subir el nivel cuando gano», cada victoria trae un rival un poco más fuerte.',
             'Toca «Pista» una vez para saber qué pieza mirar y otra vez para ver la jugada. «Deshacer» te devuelve a tu turno anterior.',
             'Elige quién te acompaña: una maestra que explica, un rival que bromea o nadie. La música se enciende con su botón y empieza con tu primera jugada.',
             'El tablero 3D aparece solo si tu equipo puede con él; cámbialo con «Ver en 3D» o «Ver plano».',
             'Para estudiar aperturas con calma, visita la página «Aperturas».'],
         en:['Choose to play the computer or two players. With “Raise the level when I win” on, every win brings a slightly stronger opponent.',
             'Tap “Hint” once to learn which piece to look at, and again to see the move. “Undo” takes you back to your previous turn.',
             'Choose your company: a teacher who explains, a rival who jokes, or nobody. Music has its own button and starts with your first move.',
             'The 3D board appears only if your device can handle it; switch with “View in 3D” or “View flat”.',
             'To study openings calmly, visit the “Openings” page.']},
  partidas:{es:['Avanza con «Siguiente» o con las flechas del teclado. Toca una jugada de la lista para saltar a ella.',
                '«Buscar los momentos clave» revisa la partida y te muestra dónde había una jugada mejor.',
                '«Jugar desde aquí» abre esa posición contra la computadora para probar otra idea.'],
            en:['Move on with “Next” or the arrow keys. Tap a move in the list to jump to it.',
                '“Find the key moments” checks the game and shows you where there was a better move.',
                '“Play from here” opens that position against the computer so you can try another idea.']},
  aperturas:{es:['Mueve en el tablero y el mapa te dice qué apertura estás jugando.',
                 'Toca una «apertura famosa» para recorrerla entera, o un «camino» para avanzar una jugada con nombre.',
                 '«Atrás» deshace; «Reiniciar» vuelve al principio.'],
             en:['Move on the board and the map tells you which opening you are playing.',
                 'Tap a “famous opening” to travel the whole line, or a “road” to advance one named move.',
                 '“Back” undoes; “Restart” returns to the start.']},
  practicas:{es:['Resuelve el ejercicio moviendo la pieza correcta. Si te equivocas, puedes reintentar.',
                 'Cada acierto suma a tus medallas.'],
             en:['Solve the exercise by moving the right piece. If you miss, you can retry.',
                 'Each correct answer adds to your badges.']},
  estrategias:{es:['Sigue los clips paso a paso. El tutor te hace preguntas para que pienses la idea.',
                   'No corras: entender una idea vale más que memorizar diez.'],
               en:['Follow the clips step by step. The tutor asks questions so you think the idea through.',
                   'Don’t rush: understanding one idea is worth more than memorizing ten.']},
  nivel:{es:['Responde con calma. No es un examen escolar; solo se guarda tu mejor marca en este dispositivo.',
             'Al terminar verás tu nivel y una ruta sugerida.'],
         en:['Answer calmly. It is not a school exam; only your best score is saved on this device.',
             'When you finish you’ll see your level and a suggested path.']},
  ruta:{es:['Esta es tu ruta tipo juego: avanza completando secciones y ganando medallas.'],
        en:['This is your game-like path: advance by completing sections and earning badges.']},
  arbitraje:{es:['Practica decisiones de árbitro con casos reales. Cada caso explica la regla.'],
             en:['Practice referee decisions with real cases. Each case explains the rule.']},
  guia:{es:['Guía para el maestro que nunca jugó: léela en orden, de arriba a abajo.'],
        en:['Guide for the teacher who never played: read it in order, top to bottom.']},
  pedagogia:{es:['Ideas para enseñar ajedrez en el aula, paso a paso y por edades.'],
             en:['Ideas to teach chess in the classroom, step by step and by age.']},
  torneos:{es:['Toca el nombre de quien ganó, o «Tablas». Si te equivocas, toca otra vez para borrar el resultado.',
               'Si alguien falta, da la partida a quien sí vino. Si alguien se va, usa «Retirar» en la lista de participantes.',
               'Los nombres se quedan en este equipo. Con «Guardar copia» puedes pasar el torneo a otro.'],
           en:['Tap the name of the winner, or “Draw”. If you make a mistake, tap again to clear the result.',
               'If someone is absent, give the game to the player who came. If someone leaves, use “Withdraw” in the list of players.',
               'The names stay on this device. Use “Save a copy” to move the tournament to another one.']},
  imprimibles:{es:['Descarga e imprime tableros, fichas y diplomas. Todo en blanco y negro para ahorrar tinta.'],
               en:['Download and print boards, pieces and diplomas. All in black and white to save ink.']}
};
function injectHelper(){
  if(document.querySelector('.aa-help-btn')) return;
  var pg=base(location.pathname)||'index';
  var data=HELP[pg]||HELP._def;
  var btn=document.createElement('button');
  btn.className='aa-help-btn'; btn.type='button';
  btn.setAttribute('aria-label', t('Ayuda de esta página')); btn.setAttribute('aria-expanded','false');
  btn.innerHTML=ICO('circle-question-mark');
  var panel=document.createElement('div');
  panel.className='aa-help-panel'; panel.setAttribute('role','dialog'); panel.setAttribute('aria-label', t('Ayudante'));
  var en=getLang()==='en';
  var tips=(en?data.en:data.es).map(function(x){return '<li>'+x+'</li>';}).join('');
  panel.innerHTML='<button class="hint-close" type="button" aria-label="'+t('Cerrar')+'">'+ICO('x')+'</button>'+
    '<h4>'+t('Ayuda')+'</h4>'+
    '<ul>'+tips+'</ul>'+
    '<div class="hint-foot">'+t('Gratis · sin cuenta · sin internet')+'</div>';
  var open=false;
  function setOpen(v){ open=v; panel.classList.toggle('on',v); btn.setAttribute('aria-expanded',v?'true':'false'); btn.innerHTML=ICO(v?'x':'circle-question-mark'); }
  btn.addEventListener('click',function(){ setOpen(!open); });
  panel.querySelector('.hint-close').addEventListener('click',function(){ setOpen(false); btn.focus(); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&open){ setOpen(false); btn.focus(); } });
  document.body.appendChild(btn); document.body.appendChild(panel);
}

/* ---------- MODO SIN CONEXIÓN (Service Worker) ----------
   Guarda todo el sitio la primera vez que se abre con internet, para poder
   navegar y jugar sin conexión después, incluso al recargar. */
function registerSW(){
  if(!('serviceWorker' in navigator)) return;
  if(location.protocol==='file:') return;   // los SW no funcionan con file://
  try{
    navigator.serviceWorker.register('sw.js').then(function(reg){
      // ¿ya hay una versión nueva esperando? ofrece actualizar
      if(reg.waiting && navigator.serviceWorker.controller) updateReadyNotice(reg);
      // detecta cuando se instala una versión nueva del sitio
      reg.addEventListener('updatefound', function(){
        var nw=reg.installing; if(!nw) return;
        nw.addEventListener('statechange', function(){
          if(nw.state==='installed' && navigator.serviceWorker.controller) updateReadyNotice(reg);
        });
      });
    }).catch(function(){});
    // cuando ya hay un Service Worker activo, todo está guardado: avisa una vez
    navigator.serviceWorker.ready.then(function(){ offlineReadyNotice(); }).catch(function(){});
    // recarga una sola vez, SOLO cuando la persona pidió actualizar
    // (así la primera visita, cuando el SW toma el control, no se recarga sola)
    navigator.serviceWorker.addEventListener('controllerchange', function(){
      if(swUpdating){ swUpdating=false; location.reload(); }
    });
  }catch(e){}
}
var swUpdating=false;
/* Aviso «nueva versión disponible» — el usuario decide cuándo actualizar,
   para no interrumpir una partida o un ejercicio a medias. */
function updateReadyNotice(reg){
  if(document.querySelector('.update-toast')) return;
  var box=document.createElement('div');
  box.className='offline-toast update-toast'; box.setAttribute('role','status');
  box.innerHTML='<span class="ot-ic" aria-hidden="true">'+ICO('refresh-cw')+'</span>'+
    '<div><b>'+t('Nueva versión disponible')+'</b>'+
    '<small>'+t('Toca aquí para actualizar la página.')+'</small></div>';
  box.addEventListener('click', function(){
    swUpdating=true;
    if(reg.waiting){ reg.waiting.postMessage({type:'SKIP_WAITING'}); }
    else { location.reload(); }
  });
  document.body.appendChild(box);
  requestAnimationFrame(function(){ box.classList.add('on'); });
}
/* Aviso «listo para usar sin internet» (una sola vez por dispositivo) */
function offlineReadyNotice(){
  if(lsGet('aa_offline_shown')) return;
  lsSet('aa_offline_shown','1');
  var box=document.createElement('div');
  box.className='offline-toast'; box.setAttribute('role','status');
  box.innerHTML='<span class="ot-ic" aria-hidden="true">'+ICO('circle-check')+'</span>'+
    '<div><b>'+t('Listo para usar sin internet')+'</b>'+
    '<small>'+t('Ya puedes desconectarte: la página seguirá funcionando.')+'</small></div>';
  document.body.appendChild(box);
  requestAnimationFrame(function(){ box.classList.add('on'); });
  var hide=function(){ box.classList.remove('on'); setTimeout(function(){ if(box.parentNode) box.remove(); },450); };
  box.addEventListener('click', hide);
  setTimeout(hide, 6500);
}

/* ---------- ANIMACIÓN DE CONTENIDO (scroll reveal) ---------- */
function setupReveal(){
  if(typeof IntersectionObserver==='undefined') return;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var sel='.card, .rule, .concept, .bloque';
  var io=new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  },{threshold:.06, rootMargin:'0px 0px -40px 0px'});
  Array.prototype.slice.call(document.querySelectorAll(sel)).forEach(function(el){
    if(el.closest('.rm-box')) return;                 // no animar el modal
    var top=el.getBoundingClientRect().top;
    if(top > window.innerHeight*0.9){ el.classList.add('reveal'); io.observe(el); } // solo lo que está más abajo
  });
}

/* ---------- IDIOMA (ES / EN) — traduce la interfaz compartida ---------- */
var LS_LANG='aa_lang';
var DICT={
  'Aprende':'Learn','Guía':'Guide','Pedagogía':'Pedagogy','Reglas':'Rules','Prácticas':'Practice',
  'Estrategias':'Strategies','Aperturas':'Openings','Jugar':'Play','Ruta':'Path','Árbitro':'Referee','Imprimibles':'Printables','Nivel':'Level',
  'Saltar al contenido':'Skip to content','Elegir rol':'Choose role','Ahora no':'Not now',
  'Aviso legal':'Legal notice',
  'Listo para usar sin internet':'Ready to use offline',
  'Ya puedes desconectarte: la página seguirá funcionando.':'You can disconnect now: the page will keep working.',
  'Nueva versión disponible':'New version available',
  'Toca aquí para actualizar la página.':'Tap here to update the page.',
  'Ayuda de esta página':'Help for this page','Ayudante':'Helper','Cerrar':'Close',
  'Tu ayudante':'Your helper','Consejos rápidos para esta página:':'Quick tips for this page:',
  'Gratis · sin cuenta · sin internet':'Free · no account · offline',
  'Aprender':'Learn','Practicar':'Practice','Enseñar':'Teach',
  'Aprende jugando':'Learn by playing','Conoce las piezas con juegos':'Meet the pieces through games',
  'Todas, con tableros para tocar':'All of them, with boards to tap',
  'Tácticas y planes paso a paso':'Tactics and plans, step by step',
  'Explora más de 50 comienzos':'Explore more than 50 openings',
  'Contra la computadora o en pareja':'Against the computer or in pairs',
  'Ejercicios de fácil a difícil':'Exercises from easy to hard',
  'Mi ruta':'My path','Avanza y gana medallas':'Move ahead and earn badges',
  'Mi nivel':'My level','Un test para saber qué sigue':'A test to see what comes next',
  'Casos reales de torneo escolar':'Real school-tournament cases',
  'Guía docente':'Teacher guide','40 láminas para proyectar':'40 slides to project',
  'Métodos y planificador de clase':'Methods and lesson planner',
  'Torneos':'Tournaments','Rondas y tabla de tu clase':'Rounds and standings for your class',
  'Tableros, fichas y diplomas':'Boards, pieces and diplomas',
  'Abrir el menú':'Open the menu','Cerrar el menú':'Close the menu','Rol':'Role','Cambiar':'Change','Ayuda':'Help',
  '¡Medalla nueva!':'New badge!','por ganar':'not earned yet',
  'Explorador':'Explorer','Buena memoria':'Good memory','Primer acierto':'First solve','Sé anotar':'I can notate',
  'Estratega':'Strategist','Ganador':'Winner','Me conozco':'I know myself','Juez justo':'Fair referee',
  'Jugaste a conocer las piezas':'You played to meet the pieces','Ganaste el juego de memoria':'You won the memory game',
  'Resolviste un ejercicio':'You solved an exercise','Acertaste una notación':'You got a notation right',
  'Aplicaste una estrategia':'You applied a strategy','Le ganaste a la IA':'You beat the AI',
  'Completaste el test de nivel':'You completed the level test','Aprobaste las prácticas de árbitro':'You passed the referee practice',
  'Aquí tienes la guía, la pedagogía, los imprimibles y las prácticas para llevar el ajedrez a tu aula, aunque nunca hayas jugado.':
    'Here you have the guide, the pedagogy, the printables and the exercises to bring chess to your classroom, even if you have never played.',
  'Aprende, practica, juega contra la computadora y descubre tu nivel. Gana medallas y avanza en tu ruta.':
    'Learn, practice, play the computer and find out your level. Earn badges and move along your path.',
  'Conoce las piezas, mira cómo se mueven y diviértete con los juegos. No necesitas saber nada todavía.':
    'Meet the pieces, see how they move and have fun with the games. You don’t need to know anything yet.',
  'Guía, pedagogía e imprimibles':'Guide, pedagogy and printables',
  '¿Quién eres?':'Who are you?','Maestro':'Teacher','Estudiante':'Student','Niño pequeño':'Young child',
  'Guía, reglamento e imprimibles':'Guide, rules and printables','Practica, juega y sube de nivel':'Practice, play and level up',
  'Aprende jugando desde cero':'Learn by playing from scratch',
  'Elige tu rol para acomodar la página a lo que necesitas. Puedes cambiarlo cuando quieras.':
    'Choose your role to tailor the page to what you need. You can change it anytime.',
  'Ajedrez en el Aula · material educativo libre · sin fines de acreditación':
    'Chess in the Classroom · free educational material · not for accreditation'
};
/* cadenas que se repiten en todo el sitio (pie de página, avisos, botones comunes) */
var COMMON={
  'Mis partidas':'My games','Repasa jugada por jugada':'Review move by move',
  'Ver en 3D':'View in 3D','Ver plano':'View flat','Pantalla completa':'Full screen','Salir':'Exit','Tablero de ajedrez en 3D':'3D chess board',
  'Toca para ver la jugada':'Tap to see the move','Toca para detener la jugada':'Tap to stop the move',
  'Ajedrez en el Aula · material educativo libre · alojado en GitHub':
    'Chess in the Classroom · free educational material · hosted on GitHub',
  'Solo para enseñar y aprender. Material educativo abierto. No otorga certificados ni acreditación. Publicado con GitHub Pages.':
    'For teaching and learning only. Open educational material. It grants no certificates or accreditation. Published with GitHub Pages.',
  'Siguiente':'Next','Siguiente →':'Next →','Reiniciar':'Restart','Empezar':'Start','Volver a empezar':'Start over',
  'Comprobar':'Check','Correcto':'Correct','Incorrecto':'Incorrect','¡Correcto!':'Correct!','¡Muy bien!':'Great!',
  'Pista':'Hint','Siguiente pregunta':'Next question','Reintentar':'Try again','Continuar':'Continue'
};
function getLang(){ return lsGet(LS_LANG)==='en' ? 'en' : 'es'; }
function t(es){ return getLang()==='en' && DICT[es] ? DICT[es] : es; }
function setLang(l){ lsSet(LS_LANG, l); location.reload(); }
function applyLang(){
  var en=getLang()==='en';
  document.documentElement.lang = en?'en':'es';
  if(!en) return; // el contenido base ya está en español
  // navegación
  Array.prototype.slice.call(document.querySelectorAll('.nav-g>summary,.nav a.lnk b,.nav a.lnk small')).forEach(function(a){
    var k=a.textContent.trim(); if(DICT[k]) a.textContent=DICT[k];
  });
  // marca: NO tocar el span del logo, solo el de "en el Aula"
  var bs=document.querySelector('.brand span:not(.logo)'); if(bs) bs.textContent='in the Classroom';
  var bt=document.querySelector('.brand');
  if(bt) Array.prototype.slice.call(bt.childNodes).forEach(function(n){ if(n.nodeType===3 && /Ajedrez/.test(n.textContent)) n.textContent=n.textContent.replace('Ajedrez','Chess'); });
  // elementos marcados con data-en (traducción manual por elemento, p. ej. títulos con <br>)
  Array.prototype.slice.call(document.querySelectorAll('[data-en]')).forEach(function(el){
    el.innerHTML=el.getAttribute('data-en');
  });
  // traducción por diccionario de página (contenido estático y generado por JS)
  translateEls();
}

/* Recorre el contenido y traduce cada elemento "hoja" cuyo texto esté en el
   diccionario de la página (global.PAGE_I18N). Se puede volver a llamar después
   de que el JS genere contenido nuevo (preguntas, planes, rangos…). */
function normTxt(s){ return (s||'').replace(/\s+/g,' ').trim(); }
/* texto de un elemento tratando <br> como espacio (para que los títulos con
   salto de línea coincidan con claves escritas de forma natural) */
function elText(el){
  var s='';
  Array.prototype.forEach.call(el.childNodes,function(n){
    if(n.nodeType===3) s+=n.nodeValue;
    else if(n.nodeType===1){ s+= (n.tagName==='BR') ? ' ' : elText(n); }
  });
  return s;
}
function translateEls(){
  if(getLang()!=='en') return;
  var dict=global.PAGE_I18N; if(!dict) return;
  if(dict.__title) document.title=dict.__title;
  var sel='p,li,h1,h2,h3,h4,h5,h6,summary,figcaption,caption,th,td,button,label,dt,dd,'+
          'blockquote,span.tag,.eyebrow,.lead,.note,.disclaimer,.k,.foot,option,.pill,.chip-t,.toc a,.say,.cap';
  Array.prototype.slice.call(document.querySelectorAll(sel)).forEach(function(el){
    if(el.closest('.nav')||el.closest('.rm-box')) return;      // barra y modal se traducen aparte
    if(el.hasAttribute('data-en')) return;                     // ya traducido a mano
    if(el.querySelector('p,li,ul,ol,h1,h2,h3,h4,h5,h6,table')) return; // no es una hoja de texto
    var key=normTxt(elText(el)); if(!key) return;
    var en=dict[key];
    if(en==null) en=COMMON[key];
    if(en==null && global.I18N_EXTRA) en=global.I18N_EXTRA[key];
    if(en!=null && normTxt(el.innerHTML)!==normTxt(en)) el.innerHTML=en;
  });
}

/* ---------- ENLACE LEGAL EN EL PIE ---------- */
function injectFooterLegal(){
  if(base(location.pathname)==='aviso-legal') return;   // no enlazar la página a sí misma
  Array.prototype.slice.call(document.querySelectorAll('.foot')).forEach(function(f){
    if(f.querySelector('.legal-link')) return;
    f.appendChild(document.createTextNode(' · '));
    var a=document.createElement('a'); a.className='legal-link'; a.href='aviso-legal.html';
    a.textContent=t('Aviso legal');
    f.appendChild(a);
    f.appendChild(document.createTextNode(' · '));
    var cc=document.createElement('a'); cc.className='legal-link'; cc.rel='license';
    cc.href='https://creativecommons.org/licenses/by-nc-sa/4.0/'; cc.textContent='CC BY-NC-SA 4.0';
    f.appendChild(cc);
  });
}

/* ---------- LECTURA EN VOZ ALTA Y MODO PROYECTOR (apoyos.js) ---------- */
function loadApoyos(){ var s=document.createElement('script'); s.src='assets/apoyos.js'; document.body.appendChild(s); }

/* ---------- arranque ---------- */
function init(){
  injectBranding();
  injectSkipLink();
  // en la portada se elige el rol en la misma página, sin ventana que interrumpa
  var doors=document.getElementById('puertas');
  if(doors){
    doors.innerHTML=roleButtons();
    doors.addEventListener('click',function(e){ var b=e.target.closest('button[data-role]'); if(b) setRole(b.dataset.role); });
  }
  applyRole();
  applyLang();
  injectFooterLegal();
  injectHelper();
  setupReveal();
  loadApoyos();
  registerSW();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', init);
else init();
})(typeof window!=='undefined'?window:this);
