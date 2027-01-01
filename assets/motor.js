/* ============================================================
   Ajedrez en el Aula · La IA que juega (motor.js)
   Usa Stockfish 10 dentro del navegador, en un proceso aparte para
   no congelar la página. No necesita internet una vez guardado.
   Si el equipo no puede con él, juega el motor sencillo de chess.js.
   ============================================================ */
(function(global){
'use strict';
/* Diez niveles. «azar» es la parte de jugadas de principiante que mezcla;
   skill, d (profundidad) y ms (tiempo) son ajustes de Stockfish.
   El orden se comprobó enfrentando cada nivel con el anterior. */
var NIVELES=[
  {azar:1},
  {azar:.68,skill:0,d:1},
  {azar:.45,skill:0,d:1},
  {azar:.30,skill:0,d:2},
  {azar:.17,skill:0,d:2},
  {azar:.07,skill:0,d:3},
  {skill:0,d:4},
  {skill:2,d:4},
  {skill:8,d:7},
  {skill:20,ms:1200}
];
var w=null, listo=false, caido=false, cola=[], actual=null, reloj=0;

function caer(){                       // sin Stockfish: cada pedido recibe null y decide quien llama
  if(caido) return;
  caido=true; listo=false; clearTimeout(reloj);
  try{ if(w) w.terminate(); }catch(e){}
  w=null;
  var p=actual?[actual].concat(cola):cola; actual=null; cola=[];
  p.forEach(function(x){ x.cb(null); });
}
function arranca(){
  if(w||caido) return;
  if(typeof Worker==='undefined' || typeof WebAssembly==='undefined' || location.protocol==='file:'){ caer(); return; }
  try{ w=new Worker('assets/vendor/stockfish/stockfish.js'); }catch(e){ caer(); return; }
  w.onerror=caer;
  w.onmessage=function(e){ lee(String(e.data)); };
  reloj=setTimeout(caer,20000);        // un equipo lento puede tardar en abrirlo
  w.postMessage('uci');
}
function lee(l){
  if(l==='uciok'){ listo=true; clearTimeout(reloj); sigue(); return; }
  if(!actual) return;
  var m=l.match(/score (cp|mate) (-?\d+)/);
  if(m && l.indexOf('bound')<0 && / pv /.test(l)){
    actual.cp = m[1]==='cp' ? +m[2] : (+m[2]>0 ? 10000 : -10000);
    actual.mate = m[1]==='mate' ? +m[2] : null;
    actual.pv=l.split(' pv ')[1].trim().split(' ');
  }
  m=l.match(/^bestmove (\S+)/);
  if(m){
    clearTimeout(reloj);
    var x=actual; actual=null;
    x.cb(m[1]==='(none)' ? null : {mejor:m[1], cp:x.cp, mate:x.mate, pv:x.pv||[]});
    sigue();
  }
}
function sigue(){
  if(!listo||actual||!cola.length) return;
  actual=cola.shift();
  w.postMessage('setoption name Skill Level value '+actual.skill);
  w.postMessage('position fen '+actual.fen);
  w.postMessage('go '+(actual.d ? 'depth '+actual.d : 'movetime '+actual.ms));
  reloj=setTimeout(caer,(actual.ms||1000)+12000);
}
function pide(x){
  arranca();
  if(caido){ setTimeout(function(){ x.cb(null); },0); return; }
  cola.push(x); sigue();
}

/* de «e2e4» a la jugada legal de chess.js */
function jugada(state,uci){
  if(!uci) return null;
  return Chess.findMove(state,Chess.sqToRC(uci.slice(0,2)),Chess.sqToRC(uci.slice(2,4)))
    .filter(function(m){ return !uci[4] || m.promotion===uci[4]; })[0] || null;
}
function fen(s){
  var filas=s.board.map(function(f){
    var t='',v=0;
    f.forEach(function(p){ if(!p) v++; else { if(v){ t+=v; v=0; } t+=p; } });
    return t+(v||'');
  });
  var k=s.castling, cs=(k.K?'K':'')+(k.Q?'Q':'')+(k.k?'k':'')+(k.q?'q':'')||'-';
  return filas.join('/')+' '+s.turn+' '+cs+' '+(s.ep?Chess.rcToSq(s.ep[0],s.ep[1]):'-')+' '+s.half+' '+s.full;
}

global.Motor={
  NIVELES:NIVELES.length,
  prepara:arranca,
  fen:fen,
  jugada:jugada,
  hay:function(){ return listo; },
  /* elige jugada para un nivel de 1 a 10; cb(jugada) */
  juega:function(state,n,cb){
    var v=NIVELES[Math.max(1,Math.min(NIVELES.length,n))-1];
    if(Math.random()<(v.azar||0)){ setTimeout(function(){ cb(Chess.bestMove(state,1)); },0); return; }
    pide({fen:fen(state),skill:v.skill,d:v.d,ms:v.ms,cb:function(r){
      cb((r&&jugada(state,r.mejor)) || Chess.bestMove(state, n<=3?1:n<=7?2:3));
    }});
  },
  /* valora la posición con toda su fuerza; cb({mejor,cp,mate,pv}) o cb(null).
     cp está en centésimas de peón, a favor de quien mueve. */
  analiza:function(state,ms,cb){ pide({fen:fen(state),skill:20,ms:ms,cb:cb}); }
};
})(typeof window!=='undefined'?window:this);
