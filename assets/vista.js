/* ============================================================
   Ajedrez en el Aula · Vista del tablero (vista.js)
   Lo usan todas las páginas con tablero:
   - decide si el equipo aguanta el tablero 3D o conviene el plano,
     y permite cambiarlo con un botón sin perder la partida;
   - pone el tablero en pantalla completa.
   Vista(...) avisa a la página cada vez que cambia el tablero.
   Tablero(caja, opciones, mesa) da un tablero que no cambia de nombre:
   la página lo usa como siempre y él pasa de plano a 3D por dentro.
   El plano siempre se monta primero; el 3D (Three.js) se descarga
   solo en los equipos que pueden con él.
   ============================================================ */
(function(global){
'use strict';
var PREF='aa_view3d';      // '1' la persona pidió 3D · '0' pidió plano · '' automático
var LENTO='aa_3d_lento';   // '1' se midió y este equipo lo mueve despacio
function lee(k){ try{ return localStorage.getItem(k)||''; }catch(e){ return ''; } }
function pon(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
function T(s){ return global.AA&&AA.t ? AA.t(s) : s; }

function webgl(){
  try{ var c=document.createElement('canvas'); return !!(c.getContext('webgl2')||c.getContext('webgl')); }
  catch(e){ return false; }
}
function aguanta3D(){
  if(lee(PREF)==='0' || !webgl()) return false;
  if(lee(PREF)==='1') return true;
  if(lee(LENTO)==='1') return false;
  if(navigator.connection && navigator.connection.saveData) return false;
  if(navigator.deviceMemory && navigator.deviceMemory<3) return false;
  if(navigator.hardwareConcurrency && navigator.hardwareConcurrency<4) return false;
  return true;
}
var pedido=null;
function carga3D(cb){
  if(global.Board3D){ cb(true); return; }
  if(pedido){ pedido.push(cb); return; }
  pedido=[cb];
  var lista=['assets/vendor/three.min.js','assets/pieces3d.js','assets/board3d.js'];
  function fin(ok){ var p=pedido; pedido=null; p.forEach(function(f){ f(ok); }); }
  (function otro(){
    if(!lista.length){ fin(!!global.Board3D); return; }
    var s=document.createElement('script'); s.src=lista.shift();
    s.onload=otro; s.onerror=function(){ fin(false); };
    document.head.appendChild(s);
  })();
}
var todas=[];                // las vistas de esta página cambian juntas

/* o: {caja, mesa, boton, completa, nota, opciones, perezoso, alMontar(tablero,es3D)} */
global.Vista=function(o){
  var tab=null, es3D=false, v={};
  function monta(en3D){
    var antes=tab;
    if(antes && antes._animating){ setTimeout(function(){ monta(en3D); },120); return; }
    if(antes && antes.pendingPromo){ antes.pendingPromo=null; antes.sel=null; antes.legal=[]; }
    function crea(tresD){
      o.caja.className = tresD ? 'cb' : 'cb d3 walnut'+(o.opciones.interactive===false?' muestra':'');
      o.caja.innerHTML='';
      return tresD ? new global.Board3D(o.caja,o.opciones) : new ChessBoard(o.caja,o.opciones);
    }
    if(antes && antes.destroy) antes.destroy();
    try{ tab=crea(en3D); es3D=en3D; }
    catch(e){ tab=crea(false); es3D=false; }
    if(antes){                                // la partida sigue donde estaba
      tab.state=antes.state; tab.lastMove=antes.lastMove;
      tab.allowedSide=antes.allowedSide; tab.interactive=antes.interactive;
      tab.sel=antes.sel; tab.legal=antes.legal; tab.marcas=antes.marcas;
      tab.setFlip(antes.flip);
    }
    v.tablero=tab; v.es3D=es3D;
    o.alMontar(tab,es3D);
    rotula();
  }
  function rotula(){
    if(o.boton) o.boton.textContent=T(es3D?'Ver plano':'Ver en 3D');
    if(!o.nota) return;
    o.nota.textContent=T(es3D ? 'Tablero 3D: tu equipo puede con él.'
      : lee(PREF)==='0' ? 'Tablero plano, como lo elegiste.'
      : 'Tablero plano: el más rápido para este equipo.');
  }
  function sube(auto){
    if(o.nota) o.nota.textContent=T('Preparando el tablero 3D…');
    if(o.boton) o.boton.disabled=true;
    carga3D(function(ok){
      if(o.boton) o.boton.disabled=false;
      if(!ok || es3D || lee(PREF)==='0'){ rotula(); return; }
      monta(true);
      if(auto && es3D && lee(PREF)!=='1' && tab.tarda()>90){ pon(LENTO,'1'); todas.forEach(function(x){ x.cambia(false); }); }
    });
  }
  if(o.boton){
    o.boton.hidden=!webgl();
    o.boton.addEventListener('click',function(){
      var a=!es3D; pon(PREF,a?'1':'0'); todas.forEach(function(x){ x.cambia(a); });
    });
  }

  /* ---- pantalla completa: la del navegador y, donde no existe
     (iPhone), el tablero ocupa toda la ventana ---- */
  var raiz=document.documentElement, llena=false;
  function pideFS(){ var f=raiz.requestFullscreen||raiz.webkitRequestFullscreen;
    if(f) try{ var r=f.call(raiz); if(r&&r.catch) r.catch(function(){}); }catch(e){} }
  function enFS(){ return document.fullscreenElement||document.webkitFullscreenElement; }
  function pone(si){
    llena=si; o.mesa.classList.toggle('completa',si); document.body.classList.toggle('sin-scroll',si);
    o.completa.innerHTML='<i class="i i-'+(si?'minimize':'maximize')+'" aria-hidden="true"></i>'+T(si?'Salir':'Pantalla completa');
    o.completa.setAttribute('aria-pressed',si?'true':'false');
    if(si) pideFS();
    else if(enFS()) (document.exitFullscreen||document.webkitExitFullscreen).call(document);
  }
  if(o.completa){
    pone(false);
    o.completa.addEventListener('click',function(){ pone(!llena); });
    ['fullscreenchange','webkitfullscreenchange'].forEach(function(n){
      document.addEventListener(n,function(){ if(llena && !enFS()) pone(false); });
    });
    document.addEventListener('keydown',function(e){ if(e.key==='Escape' && llena) pone(false); });
  }

  monta(false);
  /* los tableros de muestra suben a 3D cuando están por verse */
  var visto=!o.perezoso || !global.IntersectionObserver;
  v.cambia=function(a){ if(!a){ if(es3D) monta(false); } else if(visto && !es3D) sube(false); };
  todas.push(v);
  if(visto){ if(aguanta3D()) sube(true); }
  else {
    var ojo=new IntersectionObserver(function(e){
      if(!e[e.length-1].isIntersecting) return;
      ojo.disconnect(); visto=true; if(aguanta3D()) sube(true);
    },{rootMargin:'250px'});
    ojo.observe(o.caja);
  }
  v.quita=function(){ if(ojo) ojo.disconnect(); todas.splice(todas.indexOf(v),1); if(tab.destroy) tab.destroy(); };
  return v;
};

/* Un tablero con nombre fijo para la página.
   mesa (opcional): {mesa, boton, completa} activa esos botones. */
global.Tablero=function(caja,opciones,mesa){
  var t=null, h={caja:caja}, o=mesa||{};
  o.caja=caja; o.opciones=opciones||{}; o.perezoso=true;
  o.alMontar=function(b){ t=b; };
  var v=global.Vista(o);
  ['state','sel','legal','allowedSide','interactive','lastMove','flip','marcas'].forEach(function(k){
    Object.defineProperty(h,k,{get:function(){ return t[k]; },set:function(x){ t[k]=x; }});
  });
  ['render','setState','applyMove','setFlip','lock','senala','marca','_click','_apply'].forEach(function(k){
    h[k]=function(a,b){ return t[k](a,b); };
  });
  h.quita=v.quita; h.es3D=function(){ return v.es3D; };
  return h;
};

/* Muestra una jugada una y otra vez mientras el tablero está a la vista.
   Al tocarlo se detiene o sigue. */
global.Demostracion=function(tab,de,a){
  var p0=tab.state, f=Chess.sqToRC(de), d=Chess.sqToRC(a), quieto=false, aLaVista=false, reloj=0;
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var mv=Chess.findMove(p0,f,d)[0]||{from:f,to:d,piece:p0.board[f[0]][f[1]],capture:p0.board[d[0]][d[1]]};
  function pon(){ tab.state=p0; tab.lastMove=null; tab.marca({sel:[f]}); }
  function paso(ida){
    clearTimeout(reloj); if(quieto||!aLaVista) return;
    reloj=setTimeout(function(){
      if(ida) tab.applyMove(mv,function(){ tab.marca(null); paso(false); }); else { pon(); paso(true); }
    },ida?1100:1700);
  }
  function rotula(){ tab.caja.title=T(quieto?'Toca para ver la jugada':'Toca para detener la jugada'); }
  pon(); rotula();
  tab.caja.addEventListener('click',function(){ quieto=!quieto; rotula(); pon(); paso(true); });
  if(!global.IntersectionObserver){ aLaVista=true; paso(true); return; }
  new IntersectionObserver(function(e){ var x=e[e.length-1].isIntersecting; if(x===aLaVista) return; aLaVista=x; if(x){ pon(); paso(true); } }).observe(tab.caja);
};
})(typeof window!=='undefined'?window:this);
