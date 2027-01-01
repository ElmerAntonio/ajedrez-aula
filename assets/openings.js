/* ============================================================
   Ajedrez en el Aula · Libro de aperturas (reconocedor)
   Idea inspirada en un explorador de aperturas: mientras juegas,
   la página reconoce y NOMBRA la apertura que estás jugando.

   - Todo local, sin internet, sin datos.
   - La notación coincide con la de assets/chess.js (SAN en español:
     C=caballo, A=alfil, T=torre, D=dama, R=rey; enroque 0-0 / 0-0-0).
   - Nombres: lista de aperturas de lichess (dominio público, CC0),
     traducidos/adaptados al español para el aula.

   API:
     Openings.detect(sanArray)  -> {eco, es, en, seq} de la línea nombrada
                                    MÁS LARGA que sea prefijo de lo jugado,
                                    o null si aún no coincide ninguna.
     Openings.LINES             -> todas las líneas (para un explorador).
   ============================================================ */
(function(global){
'use strict';

/* Cada línea: eco, nombre en español, nombre en inglés, y la secuencia
   de jugadas en SAN español. El reconocedor elige la coincidencia más
   larga, así que el orden no importa. */
var LINES=[
  // --- 1.e4 ---
  {eco:'B00', es:'Apertura de peón de rey', en:'King\'s Pawn Opening', seq:['e4']},
  {eco:'C20', es:'Juego abierto', en:'Open Game', seq:['e4','e5']},
  {eco:'C40', es:'Partida del caballo de rey', en:'King\'s Knight Opening', seq:['e4','e5','Cf3']},
  {eco:'C60', es:'Apertura Española (Ruy López)', en:'Ruy López (Spanish)', seq:['e4','e5','Cf3','Cc6','Ab5']},
  {eco:'C70', es:'Española, defensa Morphy', en:'Ruy López, Morphy Defense', seq:['e4','e5','Cf3','Cc6','Ab5','a6']},
  {eco:'C50', es:'Apertura Italiana', en:'Italian Game', seq:['e4','e5','Cf3','Cc6','Ac4']},
  {eco:'C50', es:'Italiana, Giuoco Piano', en:'Giuoco Piano', seq:['e4','e5','Cf3','Cc6','Ac4','Ac5']},
  {eco:'C55', es:'Defensa de los dos caballos', en:'Two Knights Defense', seq:['e4','e5','Cf3','Cc6','Ac4','Cf6']},
  {eco:'C44', es:'Apertura Escocesa', en:'Scotch Game', seq:['e4','e5','Cf3','Cc6','d4']},
  {eco:'C44', es:'Apertura Ponziani', en:'Ponziani Opening', seq:['e4','e5','Cf3','Cc6','c3']},
  {eco:'C42', es:'Defensa Petrov (Rusa)', en:'Petrov\'s Defense', seq:['e4','e5','Cf3','Cf6']},
  {eco:'C41', es:'Defensa Philidor', en:'Philidor Defense', seq:['e4','e5','Cf3','d6']},
  {eco:'C46', es:'Partida de los tres caballos', en:'Three Knights Opening', seq:['e4','e5','Cf3','Cc6','Cc3']},
  {eco:'C47', es:'Partida de los cuatro caballos', en:'Four Knights Game', seq:['e4','e5','Cf3','Cc6','Cc3','Cf6']},
  {eco:'C25', es:'Partida Vienesa', en:'Vienna Game', seq:['e4','e5','Cc3']},
  {eco:'C23', es:'Apertura del alfil', en:'Bishop\'s Opening', seq:['e4','e5','Ac4']},
  {eco:'C30', es:'Gambito de Rey', en:'King\'s Gambit', seq:['e4','e5','f4']},
  {eco:'C21', es:'Gambito del Centro', en:'Center Game', seq:['e4','e5','d4']},
  {eco:'B20', es:'Defensa Siciliana', en:'Sicilian Defense', seq:['e4','c5']},
  {eco:'B27', es:'Siciliana, variante cerrada', en:'Sicilian, Closed', seq:['e4','c5','Cc3']},
  {eco:'B50', es:'Siciliana, con Cf3', en:'Sicilian, with Nf3', seq:['e4','c5','Cf3']},
  {eco:'B21', es:'Siciliana, gambito Smith-Morra', en:'Sicilian, Smith-Morra Gambit', seq:['e4','c5','d4']},
  {eco:'C00', es:'Defensa Francesa', en:'French Defense', seq:['e4','e6']},
  {eco:'C00', es:'Francesa, con d4 d5', en:'French Defense, main', seq:['e4','e6','d4','d5']},
  {eco:'B10', es:'Defensa Caro-Kann', en:'Caro-Kann Defense', seq:['e4','c6']},
  {eco:'B01', es:'Defensa Escandinava', en:'Scandinavian Defense', seq:['e4','d5']},
  {eco:'B07', es:'Defensa Pirc', en:'Pirc Defense', seq:['e4','d6']},
  {eco:'B06', es:'Defensa Moderna', en:'Modern Defense', seq:['e4','g6']},
  {eco:'B02', es:'Defensa Alekhine', en:'Alekhine\'s Defense', seq:['e4','Cf6']},
  {eco:'B00', es:'Defensa Nimzowitsch', en:'Nimzowitsch Defense', seq:['e4','Cc6']},
  // --- 1.d4 ---
  {eco:'A40', es:'Apertura de peón de dama', en:'Queen\'s Pawn Opening', seq:['d4']},
  {eco:'D00', es:'Peón de dama, juego cerrado', en:'Closed Game', seq:['d4','d5']},
  {eco:'D06', es:'Gambito de Dama', en:'Queen\'s Gambit', seq:['d4','d5','c4']},
  {eco:'D20', es:'Gambito de Dama Aceptado', en:'Queen\'s Gambit Accepted', seq:['d4','d5','c4','dxc4']},
  {eco:'D30', es:'Gambito de Dama Rehusado', en:'Queen\'s Gambit Declined', seq:['d4','d5','c4','e6']},
  {eco:'D10', es:'Defensa Eslava', en:'Slav Defense', seq:['d4','d5','c4','c6']},
  {eco:'D02', es:'Sistema Londres', en:'London System', seq:['d4','d5','Af4']},
  {eco:'A45', es:'Defensa India', en:'Indian Defense', seq:['d4','Cf6']},
  {eco:'D02', es:'Sistema Londres (vs Cf6)', en:'London System', seq:['d4','Cf6','Af4']},
  {eco:'E00', es:'India, con c4 y e6', en:'Indian, with c4 e6', seq:['d4','Cf6','c4','e6']},
  {eco:'E20', es:'Defensa Nimzo-India', en:'Nimzo-Indian Defense', seq:['d4','Cf6','c4','e6','Cc3','Ab4']},
  {eco:'E12', es:'Defensa India de Dama', en:'Queen\'s Indian Defense', seq:['d4','Cf6','c4','e6','Cf3','b6']},
  {eco:'E60', es:'India de Rey (fianchetto)', en:'King\'s Indian Defense', seq:['d4','Cf6','c4','g6']},
  {eco:'E60', es:'Defensa India de Rey', en:'King\'s Indian Defense', seq:['d4','Cf6','c4','g6','Cc3','Ag7']},
  {eco:'D80', es:'Defensa Grünfeld', en:'Grünfeld Defense', seq:['d4','Cf6','c4','g6','Cc3','d5']},
  {eco:'A80', es:'Defensa Holandesa', en:'Dutch Defense', seq:['d4','f5']},
  {eco:'A57', es:'Gambito Benko', en:'Benko Gambit', seq:['d4','Cf6','c4','c5','d5','b5']},
  // --- otras primeras jugadas ---
  {eco:'A04', es:'Apertura Réti', en:'Réti Opening', seq:['Cf3']},
  {eco:'A10', es:'Apertura Inglesa', en:'English Opening', seq:['c4']},
  {eco:'A01', es:'Apertura Larsen (Nimzo-Larsen)', en:'Nimzo-Larsen Attack', seq:['b3']},
  {eco:'A02', es:'Apertura Bird', en:'Bird\'s Opening', seq:['f4']},
  {eco:'A00', es:'Apertura Sokolsky (Polaca)', en:'Polish (Sokolsky) Opening', seq:['b4']},
  {eco:'A00', es:'Apertura Grob', en:'Grob\'s Opening', seq:['g4']},
  {eco:'A00', es:'Apertura Benko (fianchetto)', en:'Benko / Hungarian Opening', seq:['g3']},
  {eco:'A00', es:'Apertura Van Geet (Dunst)', en:'Van Geet (Dunst) Opening', seq:['Cc3']}
];

function norm(s){ return (s||'').replace(/[+#]/g,'').replace(/^O-O-O$/,'0-0-0').replace(/^O-O$/,'0-0'); }

/* ¿la secuencia `pre` es prefijo (ya normalizado) de `seq`? */
function isPrefix(pre, seq){
  if(pre.length>seq.length) return false;
  for(var j=0;j<pre.length;j++){ if(norm(seq[j])!==pre[j]) return false; }
  return true;
}

function detect(sanArray){
  if(!sanArray || !sanArray.length) return null;
  var played=sanArray.map(norm);
  var best=null;
  for(var i=0;i<LINES.length;i++){
    var seq=LINES[i].seq;
    if(seq.length>played.length) continue;
    if(isPrefix(seq.map(norm), played.slice(0,seq.length)) && (!best || seq.length>best.seq.length)) best=LINES[i];
  }
  return best;
}

/* Líneas nombradas que CONTINÚAN lo jugado: su siguiente jugada nombrada.
   Devuelve [{san, eco, es, en}] sin repetir jugada (la más corta gana). */
function continuations(sanArray){
  var played=(sanArray||[]).map(norm);
  var seen={}, out=[];
  // ordena por longitud para que la línea más corta defina el nombre del paso
  var sorted=LINES.slice().sort(function(a,b){return a.seq.length-b.seq.length;});
  for(var i=0;i<sorted.length;i++){
    var seq=sorted[i].seq;
    if(seq.length!==played.length+1) continue;
    if(!isPrefix(played, seq)) continue;
    var san=seq[seq.length-1];
    if(seen[san]) continue; seen[san]=1;
    out.push({san:san, eco:sorted[i].eco, es:sorted[i].es, en:sorted[i].en});
  }
  return out;
}

/* Cuántas líneas nombradas tienen lo jugado como prefijo estricto. */
function ahead(sanArray){
  var played=(sanArray||[]).map(norm), n=0;
  for(var i=0;i<LINES.length;i++){
    if(LINES[i].seq.length>played.length && isPrefix(played, LINES[i].seq)) n++;
  }
  return n;
}

/* Aperturas famosas para explorar con un toque (secuencia completa). */
var FAMOUS=[
  {es:'Italiana', en:'Italian', seq:['e4','e5','Cf3','Cc6','Ac4']},
  {es:'Española', en:'Ruy López', seq:['e4','e5','Cf3','Cc6','Ab5']},
  {es:'Siciliana', en:'Sicilian', seq:['e4','c5']},
  {es:'Francesa', en:'French', seq:['e4','e6','d4','d5']},
  {es:'Caro-Kann', en:'Caro-Kann', seq:['e4','c6']},
  {es:'Escandinava', en:'Scandinavian', seq:['e4','d5']},
  {es:'Gambito de Dama', en:'Queen\'s Gambit', seq:['d4','d5','c4']},
  {es:'Eslava', en:'Slav', seq:['d4','d5','c4','c6']},
  {es:'India de Rey', en:'King\'s Indian', seq:['d4','Cf6','c4','g6','Cc3','Ag7']},
  {es:'Nimzo-India', en:'Nimzo-Indian', seq:['d4','Cf6','c4','e6','Cc3','Ab4']},
  {es:'Londres', en:'London', seq:['d4','d5','Af4']},
  {es:'Inglesa', en:'English', seq:['c4']},
  {es:'Réti', en:'Réti', seq:['Cf3']},
  {es:'Gambito de Rey', en:'King\'s Gambit', seq:['e4','e5','f4']}
];

global.Openings={ LINES:LINES, detect:detect, continuations:continuations, ahead:ahead, FAMOUS:FAMOUS };
})(typeof window!=='undefined'?window:this);
