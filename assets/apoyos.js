/* ============================================================
   Ajedrez en el Aula · Apoyos (apoyos.js)
   1. Lectura en voz alta, para quien todavía no lee bien.
      Usa las voces instaladas en el equipo: no sale texto a internet.
   2. Modo proyector: letras y tableros grandes para toda el aula.
   Lo carga app.js en todas las páginas. Estilos: assets/apoyos.css
   ============================================================ */
(function(global){
'use strict';
var doc=global.document, raiz=doc&&doc.documentElement;
function lee(s,k){ try{ return global[s].getItem(k); }catch(e){ return null; } }
function pon(s,k,v){ try{ if(v==null) global[s].removeItem(k); else global[s].setItem(k,v); }catch(e){} }
function en(){ return !!(global.AA&&AA.lang&&AA.lang()==='en'); }
function L(es,ing){ return en()?ing:es; }
function ico(n){ return '<i class="i i-'+n+'" aria-hidden="true"></i>'; }
function q(s){ return doc.querySelector(s); }

/* ============================================================
   TEXTO: de lo que se ve a lo que se dice
   ============================================================ */
var NOMBRES={
  es:{K:'rey',Q:'dama',R:'torre',B:'alfil',N:'caballo',P:'peón',x:' por ','+':', jaque','#':', jaque mate','=':' corona ',oo:'enroque corto',ooo:'enroque largo'},
  en:{K:'king',Q:'queen',R:'rook',B:'bishop',N:'knight',P:'pawn',x:' takes ','+':', check','#':', checkmate','=':' promotes to ',oo:'castles kingside',ooo:'castles queenside'}
};
/* en español la notación usa R D T A C; en inglés K Q R B N */
var LETRA={es:{R:'K',D:'Q',T:'R',A:'B',C:'N'},en:{K:'K',Q:'Q',R:'R',B:'B',N:'N'}};
var GLIFO={'♔':'K','♚':'K','♕':'Q','♛':'Q','♖':'R','♜':'R','♗':'B','♝':'B','♘':'N','♞':'N','♙':'P','♟':'P'};
var ORDINAL=['','primero','segundo','tercero','cuarto','quinto','sexto','séptimo','octavo','noveno'];
function L2(l){ return l==='es'?'por':'by'; }
function paraVoz(txt,lang){
  var n=NOMBRES[lang], lt=LETRA[lang], s=' '+txt+' ';
  s=s.replace(/[0O]-[0O]-[0O]/g,n.ooo).replace(/([^\w-])[0O]-[0O](?![\w-])/g,'$1'+n.oo);
  // jugadas: Cf3, Txe5+, exd5, e8=D#, ♘f3
  s=s.replace(/([^A-Za-zÁ-ú0-9])([KQRBNDTAC♔-♟])?([a-h])?([1-8])?(x)?([a-h])([1-8])(?:=([KQRBNDTAC♔-♟]))?([+#])?(?![A-Za-zÁ-ú0-9])/g,
    function(m,pre,p,df,dr,x,c,f,cor,fin){
      if(!p && dr) return m;
      if(p && !GLIFO[p] && !lt[p]) return m;
      function nom(k){ return n[GLIFO[k]||lt[k]]||''; }
      return pre+(p?nom(p)+' ':'')+(df?df+' ':'')+(dr?dr+' ':'')+(x?n.x:'')+c+' '+f+(cor?n['=']+nom(cor):'')+(fin?n[fin]:'');
    });
  if(lang==='es') s=s.replace(/([1-9])\s?\.\s?[°ºo](?![a-z])/g,function(m,d){ return ORDINAL[+d]; });
  return s.replace(/[♔-♟\uFE0E\uFE0F]/g,' ')
    .replace(/\s*[·•|]\s*/g,', ').replace(/\s[–—]\s/g,', ')
    .replace(/(\d)\s?×\s?(\d)/g,'$1 '+L2(lang)+' $2')
    .replace(/[→←↑↓↻⟲▶◀★☆✓✔✗✘✕×❌✅«»“”"]/g,' ')
    .replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g,' ')
    .replace(/\s+/g,' ').replace(/\s+([,.;:!?])/g,'$1').replace(/^[\s,.;:]+/,'').trim();
}
/* frases cortas: algunos navegadores cortan los textos largos a mitad */
function frases(s){
  var p=s.match(/[^.!?…]+[.!?…]*(?:\s|$)|[^.!?…]+[.!?…]*/g)||[s], r=[];
  p.forEach(function(f){
    while(f.length>180){ var c=f.lastIndexOf(',',180); if(c<60) c=f.lastIndexOf(' ',180); if(c<60) c=180; r.push(f.slice(0,c+1).trim()); f=f.slice(c+1); }
    if(!/[\wÁ-ú]/.test(f)) return;
    if(r.length && r[r.length-1].length+f.length<60) r[r.length-1]+=' '+f.trim(); else r.push(f.trim());
  });
  return r;
}

/* ============================================================
   BLOQUES: qué se puede leer de la página, en orden
   ============================================================ */
var FUERA='script,style,noscript,template,svg,canvas,input,select,textarea,nav,[aria-hidden=true],[hidden],.foot,.disclaimer,.skip-link,.cb,.board,.arrow,.promo,'+
  '.relojes,.moves,.captured,.aa-help-btn,.ap-barra,.ap-oir,.offline-toast,.badge-toast,#rail,#hud,#tt,#home,.mcard,.coord,.play';
function visible(el){
  if(!el.getClientRects().length) return false;
  var c=getComputedStyle(el); return c.visibility!=='hidden';
}
function textoDe(el){
  var s='';
  (function r(n){
    for(var h=n.firstChild;h;h=h.nextSibling){
      if(h.nodeType===3) s+=h.nodeValue;
      else if(h.nodeType===1 && !h.matches(FUERA)){
        var d=getComputedStyle(h).display;
        if(h.tagName==='BR') s+=' ';
        else if(d==='none') continue;
        else if(d.indexOf('inline')===0 && d!=='inline-block') r(h);
        else { s=s.replace(/([^\s.!?…:,;])\s*$/,'$1. '); r(h); s+=' '; }
      }
    }
  })(el);
  return s.replace(/\s+/g,' ').trim();
}
function dicho(el){ return paraVoz(textoDe(el),en()?'en':'es'); }
function cara(f){ return f.querySelector(f.classList.contains('flipped')?'.flip-face.back':'.flip-face.front')||f; }
function zona(){
  return q('.rm-overlay.on')||q('.mesa.completa')||q('.slide.on')||doc.body;
}
function bloques(base){
  var r=[];
  (function anda(el){
    if(el!==base && el.matches(FUERA)) return;
    if(!visible(el) && getComputedStyle(el).display!=='contents') return;
    if(el.matches('.flip-card')){ var c=cara(el); if(/[a-zá-ú]/i.test(dicho(c))) r.push(c); return; }
    var hoja=el.matches('button,a,summary,p,h1,h2,h3,h4,h5,h6'), h;
    if(!hoja && el.children.length===0) hoja=true;
    if(!hoja) for(h=el.firstChild;h;h=h.nextSibling) if(h.nodeType===3 && /[\wÁ-ú]/.test(h.nodeValue)){ hoja=true; break; }
    if(!hoja){
      hoja=true;
      for(h=el.firstElementChild;h;h=h.nextElementSibling) if(getComputedStyle(h).display.indexOf('inline')!==0 || h.matches('button,a.btn')){ hoja=false; break; }
    }
    if(hoja){ if(/[a-zá-ú0-9]/i.test(dicho(el))) r.push(el); return; }
    Array.prototype.forEach.call(el.children,anda);
  })(base);
  // «toca para ver» seis veces seguidas cansa: basta una
  return r.filter(function(b,i){ return !i || textoDe(b)!==textoDe(r[i-1]); });
}

/* ============================================================
   VOZ
   ============================================================ */
var S=global.speechSynthesis, Hab=global.SpeechSynthesisUtterance;
var voz=null, activa=false, lista=[], pos=0, sigue=false, pausada=false, turno=0, viva=null, perro=0;
var PREF={es:['es-pa','es-419','es-us','es-mx','es-co','es-cr'],en:['en-us','en-gb']};
function busca(){
  var l=en()?'en':'es', v=(S?S.getVoices():[]).filter(function(x){
    return x.localService!==false && (x.lang||'').toLowerCase().replace('_','-').split('-')[0]===l; });
  function nota(x){ var i=PREF[l].indexOf(x.lang.toLowerCase().replace('_','-')); return (i<0?50:i)-(x['default']?.5:0); }
  v.sort(function(a,b){ return nota(a)-nota(b); });
  voz=v[0]||null; return voz;
}
/* algunos navegadores entregan la lista de voces un poco después */
function conVoz(cb){
  if(!S||!Hab){ cb(false); return; }
  if(busca()){ cb(true); return; }
  var listo=false;
  function fin(){ if(listo) return; if(busca()||fin.ya){ listo=true; clearInterval(r); cb(!!voz); } }
  var n=0, r=setInterval(function(){ if(++n>=10) fin.ya=true; fin(); },250);
}
function lenta(){ return lee('localStorage','aa_voz_lenta')==='1'; }
function marca(el){
  var a=q('.ap-leyendo'); if(a) a.classList.remove('ap-leyendo');
  if(!el) return;
  el.classList.add('ap-leyendo');
  var r=el.getBoundingClientRect(), fin=innerHeight-90;
  if(r.top<70 || r.bottom>fin) el.scrollIntoView({block:r.height>fin-70?'start':'center',
    behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
}
/* dice una lista de frases y avisa al terminar */
function di(fs,alFin){
  var yo=++turno, i=0, quieta=S.speaking||S.pending;
  clearTimeout(perro); S.cancel(); pausada=false;
  function otra(){
    if(yo!==turno) return;
    if(i>=fs.length){ viva=null; if(alFin) alFin(); return; }
    var u=new Hab(fs[i++]); viva=u;                   // la referencia evita que Chrome la descarte
    u.voice=voz; u.lang=voz.lang; u.rate=lenta()?.7:.95;
    var hecho=false;
    function fin(){ if(hecho||yo!==turno) return; hecho=true; clearTimeout(perro); otra(); }
    u.onstart=function(){ if(yo===turno) clearTimeout(perro); };
    u.onend=fin;
    u.onerror=function(e){ if(yo!==turno) return; if(e.error==='interrupted'||e.error==='canceled') return; clearTimeout(perro); falla(); };
    clearTimeout(perro); perro=setTimeout(function(){ if(yo===turno) falla(); },6000);
    S.speak(u);
  }
  // tras cancelar, algunos navegadores necesitan un respiro
  if(quieta) setTimeout(otra,60); else otra();
}
function falla(){ calla(); mensaje(L('No se pudo usar la voz de este equipo. Sube el volumen, recarga la página e inténtalo otra vez.',
  'This device’s voice could not be used. Turn up the volume, reload the page and try again.')); }
function calla(){ turno++; clearTimeout(perro); if(S) S.cancel(); viva=null; sigue=false; pausada=false; marca(null); pinta(); }

/* lectura seguida de la página */
function leeDesde(i){
  if(i<0) i=0;
  if(i>=lista.length){ calla(); return; }
  pos=i; var el=lista[i];
  if(!doc.body.contains(el)||!visible(el)){ leeDesde(i+1); return; }
  sigue=true; marca(el); mensaje('');
  di(frases(dicho(el)),function(){ if(sigue) leeDesde(pos+1); });
  pinta();
}
function empieza(){
  lista=bloques(zona());
  var i=0, alto=q('.nav')&&getComputedStyle(q('.nav')).position==='sticky'?64:0;
  while(i<lista.length && lista[i].getBoundingClientRect().bottom<=alto+4) i++;
  leeDesde(i<lista.length?i:0);
}
function salta(d){
  if(!lista.length || !doc.body.contains(lista[pos])) { empieza(); return; }
  leeDesde(Math.max(0,Math.min(lista.length-1,pos+(sigue||d<0?d:0))));
}
function pausa(){
  if(!sigue){ if(lista.length && pos>0 && pos<lista.length && doc.body.contains(lista[pos]) && visible(lista[pos]) && parada) leeDesde(pos); else empieza(); parada=false; return; }
  // se detiene y vuelve a empezar este texto: «pause» no funciona en todos los teléfonos
  var p=pos; calla(); pos=p; parada=true;
}
var parada=false;

/* ---- lo que cambia en la pantalla: respuestas, avisos, tablero ---- */
var VIVO='[role=status],[aria-live],.status,.big-fb,.consejo,.voz,.explain';
var cambios=[], espera=0, toque=0, previo='', ultimo='';
function anota(ms){
  if(!activa || sigue) return;
  ms.forEach(function(m){
    var nuevos=m.type==='childList'?Array.prototype.filter.call(m.addedNodes,function(n){ return n.nodeType===1; }):[];
    if(nuevos.length) nuevos.forEach(function(n){ cambio(n,m); });
    else cambio(m.target.nodeType===1?m.target:m.target.parentElement,m);
  });
  if(cambios.length){ clearTimeout(espera); espera=setTimeout(cuenta,280); }
}
function cambio(el,m){
  if(!el || el===doc.body || !doc.body.contains(el)) return;
  if(el.closest('.cb,.board,.relojes,.moves,.ap-barra,.ap-oir,nav,.aa-help-btn,.mcard,.flip-card,.cuenta,.balanza')) return;
  var v=el.closest(VIVO);
  if(v) el=v; else if(Date.now()-toque>700) return;
  if(m.type==='attributes' && !el.matches('.explain,.panel,.slide')) return;
  if(cambios.indexOf(el)<0) cambios.push(el);
}
function cuenta(){
  var els=[], c=cambios; cambios=[];
  if(!activa||sigue) return;
  c.forEach(function(el){
    if(!doc.body.contains(el) || !visible(el) || el.closest('.ap-barra')) return;
    bloques(el).forEach(function(b){ if(!els.some(function(x){ return x===b||x.contains(b); })) els=els.filter(function(x){ return !b.contains(x); }).concat(b); });
  });
  els.sort(function(a,b){ return a.compareDocumentPosition(b)&4?-1:1; });
  var fs=[]; els.filter(function(b){ return /[a-zá-ú]/i.test(dicho(b)); }).slice(0,4).forEach(function(b){ fs=fs.concat(frases(dicho(b))); });
  if(previo){ fs.unshift(previo); previo=''; }
  var todo=fs.join(' ');
  if(!todo || todo===ultimo) return;
  ultimo=todo;
  di(fs);
}
function alTocar(e){
  if(!activa || !e.target.closest) return;
  var t=e.target;
  if(t.closest('.ap-barra,.ap-oir,#hud,.cb,.board,input,select,textarea')) return;
  var b=t.closest('button,summary,label,[role=button],.piece-card,.mcard'), a=t.closest('a');
  if(a) return;                                       // un enlace cambia de página
  if(sigue) calla();
  if(b){
    toque=Date.now(); ultimo='';
    setTimeout(function(){
      var f=b.classList.contains('flip-card')?cara(b):b, s;
      if(b.classList.contains('mcard')){ var l=b.querySelector('.lbl'); s=l?paraVoz(l.textContent,en()?'en':'es'):''; }
      else s=doc.body.contains(f)?dicho(f):'';
      if(!s) s=b.getAttribute('aria-label')||'';
      if(!/[a-zá-ú0-9]/i.test(s)) return;
      if(cambios.length){ previo=s; return; }          // se dice junto con lo que cambió
      di(frases(s));
    },60);
    return;
  }
  lista=bloques(zona());
  for(var i=0;i<lista.length;i++) if(lista[i].contains(t)){ leeDesde(i); return; }
}

/* ============================================================
   BARRA DE CONTROLES
   ============================================================ */
var barra, gVoz, gProy, bOir, bOir2, bPausa, bVel, msg, obs=null;
function boton(clase,html,rotulo,fn){
  var b=doc.createElement('button'); b.type='button'; b.className=clase; b.innerHTML=html;
  if(rotulo){ b.setAttribute('aria-label',rotulo); b.title=rotulo; }
  b.addEventListener('click',fn); return b;
}
function mensaje(s){ msg.textContent=s; msg.hidden=!s; }
function pinta(){
  if(!barra) return;
  gVoz.hidden=!activa; gProy.hidden=!proy; barra.hidden=!activa&&!proy;
  bOir.hidden=activa||(!!proy&&!q('#hud')); bOir2.hidden=activa;
  doc.body.classList.toggle('ap-con-barra',!barra.hidden);
  doc.body.classList.toggle('ap-voz',activa);
  bPausa.innerHTML=ico(sigue?'pause':'play')+'<span>'+(sigue?L('Pausa','Pause'):L('Leer','Read'))+'</span>';
  bVel.textContent=lenta()?L('Lenta','Slow'):L('Normal','Normal');
  bVel.setAttribute('aria-label',L('Velocidad: ','Speed: ')+bVel.textContent);
}
function enciende(leer){
  activa=true; pinta();
  Array.prototype.forEach.call(gVoz.querySelectorAll('button:not(.ap-cierra)'),function(b){ b.disabled=true; });
  conVoz(function(hay){
    if(!activa) return;
    if(!hay){
      pon('localStorage','aa_voz',null);
      mensaje(L('Este equipo no tiene una voz en español instalada. En Windows se agrega en Configuración, Hora e idioma, Voz. En Android, en Ajustes, Accesibilidad, Salida de texto a voz. Después, recarga esta página.',
        'This device has no English voice installed. On Windows, add one in Settings, Time & language, Speech. On Android, in Settings, Accessibility, Text-to-speech output. Then reload this page.'));
      return;
    }
    Array.prototype.forEach.call(gVoz.querySelectorAll('button'),function(b){ b.disabled=false; });
    pon('localStorage','aa_voz','1');
    if(!obs && global.MutationObserver){ obs=new MutationObserver(anota);
      obs.observe(doc.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class','hidden']}); }
    if(leer) empieza();
    else mensaje(L('Toca «Leer» o toca cualquier texto para oírlo.','Tap “Read” or tap any text to hear it.'));
  });
}
function apaga(){
  activa=false; calla(); pon('localStorage','aa_voz',null); mensaje(''); lista=[]; pos=0; parada=false;
  if(obs){ obs.disconnect(); obs=null; }
  pinta(); (bOir.hidden||!bOir.offsetWidth?bOir2:bOir).focus();
}

/* ============================================================
   MODO PROYECTOR
   ============================================================ */
var proy=0;                                            // 0 apagado · 1 a 3 tamaño
var TAM=3;
function pideFS(){ var f=raiz.requestFullscreen||raiz.webkitRequestFullscreen;
  if(f) try{ var r=f.call(raiz); if(r&&r.catch) r.catch(function(){}); }catch(e){} }
function enFS(){ return doc.fullscreenElement||doc.webkitFullscreenElement; }
function proyecta(n,aviso){
  proy=n; raiz.classList.toggle('proyector',!!n);
  if(n) raiz.setAttribute('data-pz',n); else raiz.removeAttribute('data-pz');
  // dura mientras la pestaña esté abierta: no sorprende al siguiente grupo
  pon('sessionStorage','aa_proyector',n?String(n):null);
  gProy.querySelector('.ap-menos').disabled=n<=1; gProy.querySelector('.ap-mas').disabled=n>=TAM;
  pinta();
  if(aviso) global.dispatchEvent(new Event('resize'));
}
function entra(){ proyecta(1,true); pideFS();
  var g=q('.game'); if(g&&g.offsetWidth) setTimeout(function(){ g.scrollIntoView(); },350); }   // directo al tablero
function sale(){ proyecta(0,true); if(enFS()) (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc);
  var b=q('.ap-proy'); if(b&&b.offsetWidth) b.focus(); }

/* ============================================================
   ARRANQUE
   ============================================================ */
function monta(){
  barra=doc.createElement('div'); barra.className='ap-barra'; barra.setAttribute('role','group');
  barra.setAttribute('aria-label',L('Lectura y proyector','Reading and projector'));
  msg=doc.createElement('p'); msg.className='ap-msg'; msg.setAttribute('role','status');
  gVoz=doc.createElement('div'); gVoz.className='ap-g'; gProy=doc.createElement('div'); gProy.className='ap-g';
  bPausa=boton('ap-pral','','',pausa);
  bVel=boton('','','',function(){ pon('localStorage','aa_voz_lenta',lenta()?null:'1'); pinta(); if(sigue) leeDesde(pos); });
  gVoz.appendChild(boton('',ico('skip-back'),L('Texto anterior','Previous text'),function(){ salta(-1); }));
  gVoz.appendChild(bPausa);
  gVoz.appendChild(boton('',ico('skip-forward'),L('Texto siguiente','Next text'),function(){ salta(1); }));
  gVoz.appendChild(bVel);
  gVoz.appendChild(boton('ap-cierra',ico('x'),L('Apagar la lectura','Turn reading off'),apaga));
  bOir2=boton('',ico('volume-2'),L('Escuchar esta página','Listen to this page'),function(){ enciende(true); });
  gProy.appendChild(bOir2);
  gProy.appendChild(boton('ap-menos',ico('a-arrow-down'),L('Más pequeño','Smaller'),function(){ proyecta(Math.max(1,proy-1),true); }));
  gProy.appendChild(boton('ap-mas',ico('a-arrow-up'),L('Más grande','Larger'),function(){ proyecta(Math.min(TAM,proy+1),true); }));
  gProy.appendChild(boton('ap-pant',ico('maximize'),L('Pantalla completa','Full screen'),function(){ if(enFS()) (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc); else pideFS(); }));
  gProy.appendChild(boton('',ico('x')+'<span class="ap-salir-tx">'+L('Salir del proyector','Exit projector')+'</span>',L('Salir del proyector','Exit projector'),sale));
  barra.appendChild(msg); barra.appendChild(gVoz); barra.appendChild(gProy);
  // la guía cambia de lámina con espacio: aquí el espacio pulsa el botón
  barra.addEventListener('keydown',function(e){ if(e.key===' '||e.key==='Enter') e.stopPropagation(); });
  bOir=boton('ap-oir',ico('volume-2')+'<span>'+L('Escuchar','Listen')+'</span>',L('Escuchar esta página','Listen to this page'),function(){ enciende(true); });
  bOir.addEventListener('keydown',function(e){ if(e.key===' '||e.key==='Enter') e.stopPropagation(); });

  var hud=q('#hud'), tools=q('.nav-tools');
  var rot=L('Proyector','Projector'), rot2=L('Modo proyector: letras y tableros grandes','Projector mode: large text and boards');
  if(hud){ doc.body.classList.add('ap-guia');                                            // guía docente: junto a sus flechas
    hud.insertBefore(boton('ap-proy',ico('projector'),rot2,entra),hud.firstChild);
    bOir.className='ap-oir-hud'; bOir.innerHTML=ico('volume-2'); hud.insertBefore(bOir,hud.firstChild);
    new MutationObserver(function(){ var s=q('.slide.on'); if(s===monta.lam) return; monta.lam=s;
      if(activa&&sigue){ sigue=false; empieza(); } else { lista=[]; pos=0; } })
      .observe(q('#deck'),{attributes:true,subtree:true,attributeFilter:['class']});
    monta.lam=q('.slide.on');
  } else {
    doc.body.appendChild(bOir);
    if(tools) tools.insertBefore(boton('role-chip ap-proy',ico('projector')+'<span>'+rot+'</span>',rot2,entra),tools.firstChild);
    var gr=q('#navGroups'); if(gr) gr.appendChild(boton('ap-proy-menu',ico('projector')+'<span>'+L('Modo proyector','Projector mode')+'</span>','',entra));
  }
  doc.body.appendChild(barra); mensaje('');
  doc.addEventListener('click',alTocar,true);          // antes que la página, para saber qué cambió por el toque
  global.addEventListener('pagehide',function(){ if(S&&activa) S.cancel(); });
  doc.addEventListener('visibilitychange',function(){ if(doc.hidden&&activa&&(sigue||viva)) { var p=pos,s=sigue; calla(); pos=p; parada=s; } });
  var n=+lee('sessionStorage','aa_proyector'); proyecta(n>=1&&n<=TAM?n:0);
  if(lee('localStorage','aa_voz')==='1') enciende(false);
}
global.Apoyos={_prueba:{paraVoz:paraVoz,frases:frases}};
if(!doc || !doc.body) return;
var css=doc.createElement('link'); css.rel='stylesheet'; css.href='assets/apoyos.css';
css.onload=monta; css.onerror=function(){};
doc.head.appendChild(css);
})(typeof window!=='undefined'?window:this);
