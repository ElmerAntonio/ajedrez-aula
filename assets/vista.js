/* ============================================================
   Ajedrez en el Aula · Vista del tablero (vista.js)
   Lo comparten Jugar y Aperturas:
   - decide si el equipo aguanta el tablero 3D o conviene el plano,
     y permite cambiarlo con un botón sin perder la partida;
   - pone el tablero en pantalla completa.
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
/* ¿cuánto tarda en dibujar? Se mide de verdad, no por la marca del equipo */
function vaLento(b){
  var gl=b.renderer.getContext(), px=new Uint8Array(4), t=0, i;
  for(i=0;i<4;i++){
    if(i===1) t=performance.now();         // el primero prepara los materiales: no cuenta
    b.renderer.render(b.scene,b.cam); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  }
  return (performance.now()-t)/3 > 90;
}

/* o: {caja, mesa, boton, completa, nota, opciones, alMontar(tablero,es3D)} */
global.Vista=function(o){
  var tab=null, es3D=false, v={};
  function monta(en3D){
    var antes=tab;
    if(antes && antes._animating){ setTimeout(function(){ monta(en3D); },120); return; }
    if(antes && antes.pendingPromo) antes.pendingPromo=null;
    function crea(tresD){
      o.caja.className = tresD ? 'cb' : 'cb d3 walnut';
      o.caja.innerHTML='';
      return tresD ? new global.Board3D(o.caja,o.opciones) : new ChessBoard(o.caja,o.opciones);
    }
    if(antes && antes.destroy) antes.destroy();
    try{ tab=crea(en3D); es3D=en3D; }
    catch(e){ tab=crea(false); es3D=false; }
    if(antes){                                // la partida sigue donde estaba
      tab.state=antes.state; tab.lastMove=antes.lastMove;
      tab.allowedSide=antes.allowedSide; tab.interactive=antes.interactive;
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
      if(!ok || (auto && lee(PREF)==='0')){ rotula(); return; }
      monta(true);
      if(auto && es3D && lee(PREF)!=='1' && vaLento(tab)){ pon(LENTO,'1'); monta(false); }
    });
  }
  if(o.boton){
    o.boton.hidden=!webgl();
    o.boton.addEventListener('click',function(){
      if(es3D){ pon(PREF,'0'); monta(false); } else { pon(PREF,'1'); sube(false); }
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
  if(aguanta3D()) sube(true);
  return v;
};
})(typeof window!=='undefined'?window:this);
