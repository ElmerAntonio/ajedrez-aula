/* ============================================================
   Ajedrez en el Aula · Los rivales que hablan (personajes.js)
   Frases escritas de antemano: no hay conversación ni internet.
   Regla de la casa: las bromas son sobre la jugada o sobre el propio
   personaje, nunca sobre la persona que juega.
   {p} es la pieza de la que se habla ("la torre", "the rook").
   ============================================================ */
(function(global){
'use strict';
var P={
 maestra:{
  nombre:['Maestra Dama','Teacher Queen'], ficha:'♛',
  inicio:[['Vamos con calma. Mira todo el tablero antes de mover.','Let\'s take it slow. Look at the whole board before you move.'],
   ['Un buen comienzo: peones al centro y piezas en juego.','A good start: pawns to the center and pieces into play.'],
   ['Antes de mover, pregúntate qué busca mi última jugada.','Before you move, ask yourself what my last move is after.']],
  come:[['Capturé {p}. Revisa si puedes recuperar algo.','I captured {p}. Check if you can win something back.'],
   ['Me llevo {p}. Pasa mucho; busca ahora tu mejor respuesta.','I take {p}. It happens a lot; now look for your best reply.'],
   ['Cayó {p}. Para la próxima, cuenta cuántas piezas atacan y cuántas defienden.','There goes {p}. Next time, count how many pieces attack and how many defend.']],
  pierde:[['Te llevaste {p}. Ahora mira si puedo capturar yo.','You took {p}. Now check if I can capture back.'],
   ['Capturaste {p}. ¿Tu pieza quedó bien defendida?','You captured {p}. Is your piece well defended?'],
   ['Perdí {p}. Buen momento para revisar quién tiene más puntos.','I lost {p}. A good moment to check who has more points.']],
  jaque:[['Jaque. Tienes tres salidas: mover el rey, tapar o capturar.','Check. You have three ways out: move the king, block or capture.'],
   ['Jaque. Respira y mira primero si puedes capturar la pieza que ataca.','Check. Breathe, and first see if you can capture the attacker.']],
  leJaque:[['Me diste jaque. Piensa también qué harás después.','You gave me check. Think about what comes next, too.'],
   ['Jaque a mi rey. Un jaque sirve más cuando trae otra amenaza.','Check to my king. A check is worth more when it brings another threat.']],
  enroque:[['Enrocaste. Tu rey está más seguro y tu torre entra en juego.','You castled. Your king is safer and your rook joins the game.']],
  corona:[['¡Tu peón llegó al final! Por eso conviene cuidar los peones.','Your pawn made it! That is why pawns are worth protecting.']],
  cambia:[['Muy bien, volver a pensar también es jugar.','Very good: thinking again is part of playing.'],
   ['Eso hacen los buenos jugadores: revisar antes de decidir.','That is what good players do: check before deciding.']],
  sigue:[['Buen ritmo. Busca la pieza que menos trabaja y mejórala.','Nice pace. Find the piece that works least and improve it.'],
   ['¿Qué cambió con mi última jugada? Míralo antes de mover.','What changed with my last move? Look before you move.'],
   ['Si no ves un ataque, mejora una pieza.','If you don\'t see an attack, improve a piece.'],
   ['Revisa jaques, capturas y amenazas, en ese orden.','Check for checks, captures and threats, in that order.']],
  gana:[['¡Ganaste! Cuéntale a alguien cuál fue tu mejor jugada.','You won! Tell someone which was your best move.'],
   ['¡Partida para ti! Repásala: de las victorias también se aprende.','The game is yours! Review it: you learn from wins, too.']],
  derrota:[['Gané esta vez. Busca la jugada donde cambió la partida.','I won this time. Look for the move where the game turned.'],
   ['Buen esfuerzo. Repasemos un error y juguemos otra.','Good effort. Let\'s review one mistake and play again.']],
  tablas:[['Empatamos. Defenderse bien también cuenta.','It\'s a draw. Defending well counts, too.']]
 },
 bromista:{
  nombre:['Caballo Bromista','Joker Knight'], ficha:'♞',
  inicio:[['Calenté saltando en L. Ya no sé caminar derecho.','I warmed up jumping in an L. Now I can\'t walk straight.'],
   ['Traje mi mejor jugada. Creo que la dejé en el otro establo.','I brought my best move. I think I left it in the other stable.'],
   ['Prometo jugar limpio. Ganar, eso ya lo veremos.','I promise to play fair. Winning, we\'ll see about that.']],
  come:[['¡Gracias por el regalo! Me quedo con {p}.','Thanks for the gift! I\'m keeping {p}.'],
   ['Ñam. {p} sabía a victoria.','Yum. That was {p}, and it tasted like victory.'],
   ['Hora del paseo: {p} se viene conmigo.','Time for a ride: {p} is coming with me.'],
   ['Salto, aterrizo y guardo {p} en mi alforja.','I jump, I land, and {p} goes in my saddlebag.']],
  pierde:[['¡Oye! Le tenía cariño. Era {p} de mi abuela.','Hey! I was fond of it. That was {p} from my grandma.'],
   ['Perdí {p}. Era parte del plan. Del plan malo.','I lost {p}. It was part of the plan. The bad plan.'],
   ['Me quedé sin {p}. Nadie vio nada, ¿verdad?','There goes {p}. Nobody saw that, right?']],
  jaque:[['¡Jaque! Tu rey tiene que hacer ejercicio.','Check! Your king needs some exercise.'],
   ['Toc, toc. ¿Está el rey? Jaque.','Knock, knock. Is the king home? Check.']],
  leJaque:[['¿Jaque a mí? Con lo cómodo que estaba mi rey.','Check on me? And my king was so comfortable.'],
   ['¡Ay! Mi rey se acaba de despertar de la siesta.','Ouch! My king just woke up from his nap.']],
  enroque:[['Tu rey se mudó de casa. ¿Invitará a la fiesta?','Your king moved house. Is there a party?']],
  corona:[['Ese peón se graduó con honores. Protesto un poquito.','That pawn graduated with honors. I object, a little.']],
  cambia:[['¡Ah, no! Ya me estaba saboreando esa jugada.','Oh no! I was already enjoying that move.'],
   ['¿La cambiaste? Yo que ya había abierto la alforja.','You changed it? I had already opened my saddlebag.']],
  sigue:[['Esa jugada la vi venir. Después de que pasó.','I saw that move coming. Right after it happened.'],
   ['Estoy pensando tres jugadas adelante. Dos son sobre el almuerzo.','I\'m thinking three moves ahead. Two are about lunch.'],
   ['Movida interesante. Mi herradura de la suerte tiembla.','Interesting move. My lucky horseshoe is shaking.'],
   ['Yo juego en L porque en línea recta me mareo.','I play in an L because straight lines make me dizzy.']],
  gana:[['¡Me ganaste! Le voy a echar la culpa al jinete.','You beat me! I\'m blaming the rider.'],
   ['Mate en mi propio establo. Exijo revancha y zanahorias.','Mate in my own stable. I demand a rematch and carrots.']],
  derrota:[['¡Gané! Voy a relinchar bajito para no presumir.','I won! I\'ll neigh quietly so I don\'t brag.'],
   ['Esta fue mía. ¿Otra? Prometo tropezarme un poco.','This one was mine. Again? I promise to stumble a little.']],
  tablas:[['Empate. Media zanahoria para cada uno.','A draw. Half a carrot each.']]
 }
};
var usadas={};
global.Personajes={
  hay:function(id){ return !!P[id]; },
  ficha:function(id){ return P[id].ficha; },
  nombre:function(id,en){ return P[id].nombre[en?1:0]; },
  /* frase al azar sin repetir hasta agotar las demás */
  frase:function(id,tema,en,pieza){
    var l=P[id]&&P[id][tema]; if(!l) return '';
    var k=id+tema, u=usadas[k]||[];
    if(u.length>=l.length) u=u.slice(-1).filter(function(){ return l.length>1; });
    var libres=l.map(function(_,i){return i;}).filter(function(i){ return u.indexOf(i)<0; });
    var i=libres[Math.floor(Math.random()*libres.length)];
    usadas[k]=u.concat(i);
    var t=l[i][en?1:0].replace('{p}',pieza||'');
    return t.replace(/(^|[.!?] )([a-záéíóúñ])/g,function(_,a,b){ return a+b.toUpperCase(); });
  }
};
})(typeof window!=='undefined'?window:this);
