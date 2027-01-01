/* ============================================================
   Ajedrez en el Aula · Partidas guardadas (partidas.js)
   Las partidas se guardan solo en este equipo (clave aa_partidas),
   sin nombres ni datos personales: fecha, color, nivel, resultado y
   jugadas. Se conservan las últimas 40.
   Una partida: {id, f:fecha, m:'ia'|'2p', l:'w'|'b', n:nivel,
                 r:'1-0'|'0-1'|'1/2-1/2'|'*', u:['e2e4',…], ev:[…]}
   ============================================================ */
(function(global){
'use strict';
var CLAVE='aa_partidas', TOPE=40;
function lee(){ try{ var l=JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(l)?l:[]; }catch(e){ return []; } }
function pon(l){ try{ localStorage.setItem(CLAVE,JSON.stringify(l.slice(0,TOPE))); return true; }catch(e){ return false; } }
var A_ING={C:'N',A:'B',T:'R',D:'Q',R:'K'}, A_ESP={N:'C',B:'A',R:'T',Q:'D',K:'R'};
function ingles(san){ return san.replace(/0/g,san[0]==='0'?'O':'0').replace(/[CATDR]/g,function(x){ return A_ING[x]; }); }
function pela(s){ return s.replace(/[+#!?]|e\.p\.?/g,'').replace(/=/,'').replace(/O/g,'0'); }

/* recorre las jugadas; entrega [{estado, mv, san}] empezando por la posición inicial */
function recorre(u){
  var s=Chess.parseFEN(Chess.START_FEN), l=[{estado:s}];
  for(var i=0;i<u.length;i++){
    var mv=Motor.jugada(s,u[i]); if(!mv) break;
    var san=Chess.toSAN(s,mv); s=Chess.makeMove(s,mv); l.push({estado:s,mv:mv,san:san});
  }
  return l;
}
function aPGN(p){
  var d=new Date(p.f), f=d.getFullYear()+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+('0'+d.getDate()).slice(-2);
  var t='[Event "Ajedrez en el Aula"]\n[Date "'+f+'"]\n[White "'+(p.m==='ia'&&p.l==='b'?'Stockfish 10, nivel '+p.n:'Blancas')+'"]\n[Black "'+(p.m==='ia'&&p.l==='w'?'Stockfish 10, nivel '+p.n:'Negras')+'"]\n[Result "'+p.r+'"]\n\n', c='';
  recorre(p.u).slice(1).forEach(function(x,i){ c+=(i%2?'':(i/2+1)+'. ')+ingles(x.san)+' '; });
  return t+(c+p.r).replace(/(.{1,78})(\s|$)/g,'$1\n');
}
/* lee un PGN (letras en inglés o en español); devuelve null si una jugada no se entiende */
function dePGN(txt){
  var r=(txt.match(/\[Result "([^"]+)"/)||[])[1]||'*';
  txt=txt.replace(/^\[.*\]\s*$/gm,' ').replace(/\{[^}]*\}/g,' ').replace(/;.*$/gm,' ');
  while(/\([^()]*\)/.test(txt)) txt=txt.replace(/\([^()]*\)/g,' ');
  var f=txt.split(/\s+/).map(function(x){ return x.replace(/^\d+\.+/,''); }), s=Chess.parseFEN(Chess.START_FEN), u=[];
  for(var i=0;i<f.length;i++){
    var x=f[i]; if(!x || x[0]==='$') continue;
    if(/^(1-0|0-1|1\/2-1\/2|\*)$/.test(x)){ if(r==='*') r=x; break; }
    var q=pela(x), hay=Chess.legalMoves(s).filter(function(m){
      var a=pela(Chess.toSAN(s,m)), b=pela(ingles(Chess.toSAN(s,m)));
      if(q===a||q===b) return true;
      // desambiguación escrita de otra forma: Cbd2, C1d2 o Cb1d2
      var k=Chess.rcToSq(m.from[0],m.from[1]), h=Chess.rcToSq(m.to[0],m.to[1]), L=m.piece.toLowerCase();
      if(L==='p'||m.castle) return false;
      var z=q.replace('x',''), ini={n:'NC',b:'BA',r:'RT',q:'QD',k:'KR'}[L];
      if(ini.indexOf(z[0])<0 || z.slice(-2)!==h) return false;
      var med=z.slice(1,-2); return med===k||med===k[0]||med===k[1];
    });
    var m=hay.filter(function(h){ return q===pela(ingles(Chess.toSAN(s,h))); })[0]||hay[0];
    if(!m) return null;
    u.push(Chess.rcToSq(m.from[0],m.from[1])+Chess.rcToSq(m.to[0],m.to[1])+(m.promotion||'')); s=Chess.makeMove(s,m);
  }
  return u.length ? {id:'p'+Date.now(),f:Date.now(),m:'pgn',l:'w',r:r,u:u} : null;
}
global.Partidas={
  todas:lee,
  una:function(id){ return lee().filter(function(p){ return p.id===id; })[0]||null; },
  /* guarda o pone al día una partida (misma id) */
  guarda:function(p){ return pon([p].concat(lee().filter(function(x){ return x.id!==p.id; }))); },
  borra:function(id){ pon(lee().filter(function(x){ return x.id!==id; })); },
  recorre:recorre, aPGN:aPGN, dePGN:dePGN
};
})(typeof window!=='undefined'?window:this);
