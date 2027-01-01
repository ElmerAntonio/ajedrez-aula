/* ============================================================
   Ajedrez en el Aula · Contenido para el docente
   Una sola fuente para las 12 clases y los 6 mini-juegos. La usan:
     - pedagogia.html   (plan de clase para elegir e imprimir)
     - guia.html        (lámina 37: abre el plan de cada clase)
     - imprimibles.html (registro de clase, mini-juegos y hojas)
   Cada texto va en pareja: [español, inglés].
   Para cambiar una clase, cámbiala solo aquí.
   ============================================================ */
(function(global){
'use strict';

/* ---------- LOS 6 MINI-JUEGOS (fen = cómo se colocan las piezas) ---------- */
var JUEGOS=[
 {id:'peones', n:['Carrera de peones','Pawn race'], fen:'8/pppppppp/8/8/8/8/PPPPPPPP/8',
  c:['Solo los ocho peones de cada bando. Empiezan las blancas.','Only the eight pawns on each side. White starts.'],
  g:['Gana quien llegue primero al otro lado o deje al rival sin jugadas.','The first to reach the far side, or to leave the opponent with no moves, wins.'],
  e:['Avanzar, capturar en diagonal y bloquear.','Advancing, capturing diagonally and blocking.']},
 {id:'torres', n:['Duelo de torres','Rook duel'], fen:'7r/3p1p2/4p3/8/8/3P4/2P1P3/R7',
  c:['Una torre y tres peones por bando. Los peones no se mueven: son el tesoro.','One rook and three pawns per side. The pawns do not move: they are the treasure.'],
  g:['Gana quien capture los tres peones del rival o su torre.','Whoever captures the opponent\'s three pawns, or their rook, wins.'],
  e:['Moverse recto y mirar antes si la casilla es peligrosa.','Moving straight and checking first whether the square is dangerous.']},
 {id:'caballo', n:['El caballo glotón','The greedy knight'], fen:'8/5p2/3p1p2/3p4/2p3p1/2p1p3/8/1N6',
  c:['Un caballo blanco y ocho peones negros que no se mueven. Solo juega el caballo.','One white knight and eight black pawns that do not move. Only the knight plays.'],
  g:['Reto: comerse los ocho peones en solo ocho saltos.','Challenge: eat all eight pawns in just eight jumps.'],
  e:['El salto en L y pensar varias jugadas seguidas.','The L-shaped jump and thinking several moves ahead.'],
  r:['c3, d5, f6, g4, e3, c4, d6, f7','c3, d5, f6, g4, e3, c4, d6, f7']},
 {id:'alfiles', n:['Alfiles contra peones','Bishops against pawns'], fen:'8/2pppp2/8/8/8/8/8/2B2B2',
  c:['Dos alfiles blancos contra cuatro peones negros. Empiezan los peones.','Two white bishops against four black pawns. The pawns start.'],
  g:['Los peones ganan si uno corona y no se lo comen enseguida. Los alfiles ganan si capturan a los cuatro.','The pawns win if one promotes and is not captured at once. The bishops win if they capture all four.'],
  e:['Las diagonales largas y vigilar casillas de lejos. Luego cambien de bando.','Long diagonals and guarding squares from afar. Then switch sides.']},
 {id:'escalera', n:['Mate de la escalera','Ladder mate'], fen:'8/8/8/4k3/8/8/8/RR4K1',
  c:['Dos torres y rey contra un rey solo.','Two rooks and king against a lone king.'],
  g:['Una torre cierra una fila y la otra da jaque en la siguiente. Repite hasta el borde.','One rook closes a rank and the other checks on the next one. Repeat to the edge.'],
  e:['El primer jaque mate que se domina. Si el rey ataca una torre, llévala lejos por la misma fila.','The first checkmate to master. If the king attacks a rook, slide it far away along the same rank.']},
 {id:'dama', n:['Rey y dama contra rey','King and queen against king'], fen:'8/8/8/4k3/8/8/8/3QK3',
  c:['Rey y dama blancos contra un rey solo.','White king and queen against a lone king.'],
  g:['Hay que dar mate. Regla del juego: si ahogas al rey, el punto es del rival. En una partida real sería empate.','You must give mate. Game rule: if you stalemate the king, the opponent gets the point. In a real game it would be a draw.'],
  e:['Dejarle siempre una casilla al rey hasta el mate final.','Always leaving the king one square until the final mate.']}
];

/* ---------- LAS 12 CLASES ----------
   t título · prac práctica · lam láminas de la guía · j mini-juego
   obj objetivo · ind indicador de logro · mat material
   ini inicio · des desarrollo (tres pasos) · cie cierre · err error común
   p pequeños (CEFACEI a 1.°) · m medianos (2.° a 4.°) · g mayores (5.° a 9.°) */
var CLASES=[
 {t:['El tablero','The board'], prac:['64 casillas · armar y desarmar','64 squares · setting up and taking down'], lam:[5,6,9,10],
  obj:['Orientar el tablero y colocar las 32 piezas en su lugar.','Turn the board the right way and place the 32 pieces.'],
  ind:['Coloca el tablero con la casilla clara a la derecha y arma las piezas.','Places the board with the light square on the right and sets up the pieces.'],
  mat:['Un tablero y un juego de piezas por pareja; tablero mural.','One board and one set per pair; wall board.'],
  ini:['Entrega los tableros sin decir nada y pregunta: «¿Cuántas casillas hay? ¿Cómo lo saben sin contarlas una por una?».','Hand out the boards without a word and ask: “How many squares are there? How can you tell without counting one by one?”'],
  des:[['Muestra la regla de la casilla clara a la derecha. Cada pareja gira su tablero y lo revisa con el de al lado.','Show the rule: light square on the right. Each pair turns its board and checks it with the next pair.'],
       ['Arma en el mural de afuera hacia adentro: torres, caballos, alfiles, dama a su color, rey y peones. Las parejas te copian pieza por pieza.','Set up on the wall board from the outside in: rooks, knights, bishops, queen on her color, king and pawns. Pairs copy you piece by piece.'],
       ['Juego «arma y desarma»: una pareja arma, la vecina busca errores y cambian.','“Set up, take down”: one pair sets up, the next pair looks for mistakes, then they switch.']],
  cie:['Cambia dos piezas de lugar en el mural. ¿Quién encuentra el error y explica cómo lo supo?','Swap two pieces on the wall board. Who finds the mistake and explains how they knew?'],
  err:['Invertir al rey y la dama. Revisión rápida: las dos damas quedan en la misma columna, cada una en su color.','Swapping king and queen. Quick check: both queens share a file, each on her own color.'],
  p:['Separan las piezas por color y por forma, y dicen su nombre. Arman solo torres y peones.','They sort pieces by color and shape and say their names. They set up only rooks and pawns.'],
  m:['Arman todo el tablero en pareja y revisan el de otra mesa.','They set up the whole board in pairs and check another table.'],
  g:['Arman sin ayuda y explican por qué hay 32 casillas claras y 32 oscuras.','They set up with no help and explain why there are 32 light and 32 dark squares.']},

 {t:['La torre','The rook'], prac:['Duelo de torres','Rook duel'], lam:[13], j:'torres',
  obj:['Mover la torre y capturar con ella en línea recta.','Move the rook and capture with it in a straight line.'],
  ind:['Mueve y captura en línea recta, sin saltar piezas.','Moves and captures in a straight line, without jumping over pieces.'],
  mat:['Una torre y tres peones por bando; tablero mural.','One rook and three pawns per side; wall board.'],
  ini:['Sin decir las reglas, mueve una torre cinco veces en el mural. Pregunta: «¿Qué puede hacer? ¿Qué no hizo nunca?».','Without stating the rules, move a rook five times on the wall board. Ask: “What can it do? What did it never do?”'],
  des:[['El grupo dice la regla con sus palabras y tú la completas: recto, todo lo que quiera, sin saltar.','The group states the rule in its own words and you complete it: straight, as far as it likes, no jumping.'],
       ['Pon un peón en el camino. «¿Hasta dónde llega ahora?» Muestra la captura: entra en la casilla y el otro sale.','Put a pawn in the way. “How far does it reach now?” Show the capture: it enters the square and the other piece leaves.'],
       ['Duelo de torres en parejas. Al terminar, cambian de color y repiten.','Rook duel in pairs. When they finish, they switch colors and play again.']],
  cie:['«¿Cómo supieron que una casilla era peligrosa?» Escucha dos respuestas.','“How did you know a square was dangerous?” Listen to two answers.'],
  err:['Saltar por encima de una pieza. Pide que deslicen la torre con el dedo, sin levantarla.','Jumping over a piece. Ask them to slide the rook with a finger, without lifting it.'],
  p:['Con un cartón en la mano son «torres» y caminan por las líneas del piso, sin cruzar en diagonal.','Holding a piece of cardboard, they are “rooks” walking along lines on the floor, never diagonally.'],
  m:['Juegan el duelo de torres.','They play the rook duel.'],
  g:['Juegan el duelo y buscan una jugada que ataque dos peones a la vez.','They play the duel and look for a move that attacks two pawns at once.']},

 {t:['El alfil','The bishop'], prac:['Alfiles contra peones','Bishops against pawns'], lam:[14], j:'alfiles',
  obj:['Mover el alfil y capturar con él en diagonal.','Move the bishop and capture with it diagonally.'],
  ind:['Mueve y captura en diagonal, siempre en casillas del mismo color.','Moves and captures diagonally, always on squares of the same color.'],
  mat:['Dos alfiles y cuatro peones por pareja; tablero mural.','Two bishops and four pawns per pair; wall board.'],
  ini:['Repaso de dos minutos: un estudiante muestra cómo mueve la torre. Después pregunta: «Si la torre va recto, ¿qué camino queda libre?».','Two-minute review: a student shows how the rook moves. Then ask: “If the rook goes straight, which path is left?”'],
  des:[['Muestra el alfil desde el centro y marca sus casillas. «¿De qué color son todas?»','Show the bishop in the center and mark its squares. “What color are they all?”'],
       ['Explica la regla provisional de hoy: el peón avanza una casilla y captura en diagonal. Los detalles vienen en la clase 6.','Explain today\'s temporary rule: the pawn moves one square and captures diagonally. Details come in lesson 6.'],
       ['Alfiles contra peones en parejas. Después cambian de bando.','Bishops against pawns in pairs. Then they switch sides.']],
  cie:['«¿Un alfil puede comerse al otro alfil de su rival que está en casillas de distinto color?» Que lo prueben.','“Can a bishop capture an enemy bishop that lives on the other color?” Let them try.'],
  err:['Cambiar de color al mover. Que sigan la diagonal con el dedo, de punta a punta.','Changing color while moving. Have them trace the diagonal with a finger, corner to corner.'],
  p:['Pintan en papel las casillas de una diagonal y pasean el alfil por ellas.','They color the squares of a diagonal on paper and walk the bishop along them.'],
  m:['Juegan alfiles contra peones avanzando siempre de una casilla.','They play bishops against pawns, always moving one square.'],
  g:['Juegan con los dos bandos y comparan: ¿qué es más fácil, atacar o defender?','They play both sides and compare: which is easier, attacking or defending?']},

 {t:['La dama','The queen'], prac:['Torre + alfil · dominio del centro','Rook + bishop · center control'], lam:[15],
  obj:['Mover la dama combinando la torre y el alfil.','Move the queen by combining the rook and the bishop.'],
  ind:['Mueve la dama como torre y como alfil, pero no como caballo.','Moves the queen like a rook and a bishop, but not like a knight.'],
  mat:['Una dama y ocho peones por pareja; granos o piedritas para marcar casillas.','One queen and eight pawns per pair; seeds or pebbles to mark squares.'],
  ini:['Repaso: la mitad del grupo marca los caminos de la torre y la otra mitad los del alfil, desde la misma casilla.','Review: half the group marks the rook\'s paths and the other half the bishop\'s, from the same square.'],
  des:[['Junta las dos marcas en el mural: «Existe una pieza que hace las dos cosas». Presenta la dama.','Join both sets of marks on the wall board: “There is a piece that does both.” Introduce the queen.'],
       ['Ponen la dama en el centro y cuentan casillas con piedritas. Luego en una esquina. ¿Dónde manda más?','They place the queen in the center and count squares with pebbles. Then in a corner. Where is she stronger?'],
       ['Reparten ocho peones quietos y se turnan: ¿en cuántas jugadas los captura la dama? Gana quien use menos.','They scatter eight still pawns and take turns: how many moves does the queen need to capture them? Fewest wins.']],
  cie:['«Si es la más fuerte, ¿por qué no conviene sacarla de primera?» Acepta ideas sin corregir todavía.','“If she is the strongest, why not bring her out first?” Accept ideas without correcting yet.'],
  err:['Mezclar los dos caminos en una sola jugada, recto y después en diagonal. Cada jugada usa un solo camino.','Mixing both paths in one move, straight and then diagonal. Each move uses only one path.'],
  p:['Juegan «sigue a la dama»: tú la mueves y ellos dicen «recto» o «de ladito».','They play “follow the queen”: you move her and they say “straight” or “slanted”.'],
  m:['Cuentan las casillas del centro y de la esquina.','They count squares from the center and from the corner.'],
  g:['Calculan el total sin piedritas: 14 de torre y 13 de alfil desde d4.','They work out the total without pebbles: 14 as a rook and 13 as a bishop from d4.']},

 {t:['El caballo','The knight'], prac:['La L · el caballo glotón','The L · the greedy knight'], lam:[16], j:'caballo',
  obj:['Mover el caballo en L y usar su salto.','Move the knight in an L and use its jump.'],
  ind:['Señala todas las casillas a las que puede saltar el caballo.','Points out every square the knight can jump to.'],
  mat:['Un caballo y ocho peones por pareja; tiza para el piso.','One knight and eight pawns per pair; chalk for the floor.'],
  ini:['Repaso: «¿Qué piezas no pueden saltar?». Después da en el piso tres saltos de caballo y pregunta qué forma dibujaste.','Review: “Which pieces cannot jump?” Then make three knight jumps on the floor and ask what shape you drew.'],
  des:[['En el mural: dos casillas rectas y una de lado. Pon piezas alrededor para que vean que pasa por encima.','On the wall board: two squares straight and one sideways. Surround it with pieces so they see it goes over them.'],
       ['Cada pareja marca las ocho casillas del caballo en d4 y las dos del caballo en a1.','Each pair marks the eight squares of a knight on d4 and the two of a knight on a1.'],
       ['El caballo glotón: ¿quién se come los ocho peones en ocho saltos?','The greedy knight: who can eat the eight pawns in eight jumps?']],
  cie:['«¿De qué color era la casilla de salida y de qué color la de llegada? ¿Pasa siempre?»','“What color was the starting square, and the landing square? Does it always happen?”'],
  err:['Hacer la L de tres y uno. Que cuenten en voz alta: «uno, dos y doblo».','Making the L three and one. Have them count aloud: “one, two and turn”.'],
  p:['Saltan la L sobre cuadros de tiza en el piso, diciendo «uno, dos y doblo».','They jump the L on chalk squares, saying “one, two and turn”.'],
  m:['Marcan los saltos desde d4 y desde a1, y juegan al caballo glotón.','They mark the jumps from d4 and from a1, and play the greedy knight.'],
  g:['Buscan el camino más corto del caballo de a1 a h8 y comparan soluciones. Son seis saltos.','They look for the knight\'s shortest path from a1 to h8 and compare solutions. It takes six jumps.']},

 {t:['El peón','The pawn'], prac:['Carrera de peones','Pawn race'], lam:[12], j:'peones',
  obj:['Avanzar y capturar con el peón sin confundir los dos movimientos.','Advance and capture with the pawn without mixing up the two moves.'],
  ind:['Avanza de frente, captura en diagonal y usa bien el doble paso.','Advances straight, captures diagonally and uses the double step correctly.'],
  mat:['Ocho peones por bando; tablero mural.','Eight pawns per side; wall board.'],
  ini:['Repaso: «¿Qué pieza come igual que camina?». Todas las que conocen. Hoy llega la excepción.','Review: “Which piece captures the same way it moves?” All the ones they know. Today comes the exception.'],
  des:[['Muestra por separado el avance, el doble paso desde su casilla inicial y la captura. Una demostración para cada uno.','Show separately the advance, the double step from its starting square and the capture. One demonstration each.'],
       ['Dos peones frente a frente: «¿Quién puede comer a quién?». Nadie: están bloqueados.','Two pawns face to face: “Who can capture whom?” Nobody: they are blocked.'],
       ['Carrera de peones. Juegan dos veces, cambiando de color.','Pawn race. They play twice, switching colors.']],
  cie:['Completen entre todos: «El peón camina… y come…».','Complete together: “The pawn walks… and captures…”'],
  err:['Comer de frente o retroceder. Vuelve a la frase: «camina derechito, come de ladito, nunca da marcha atrás».','Capturing straight ahead or moving back. Return to the phrase: “walks straight, captures sideways, never goes back”.'],
  p:['Carrera con tres peones por bando, avanzando de uno en uno.','A race with three pawns per side, one square at a time.'],
  m:['Carrera completa con doble paso.','Full race with the double step.'],
  g:['Carrera completa y, al final, presentas la captura al paso (lámina 19).','Full race and, at the end, you introduce en passant (slide 19).']},

 {t:['El rey y el jaque','The king and check'], prac:['Las tres salidas','The three ways out'], lam:[17,21],
  obj:['Reconocer un jaque y salir de él de tres maneras.','Recognize a check and get out of it in three ways.'],
  ind:['Sale del jaque de tres maneras: mueve el rey, tapa o captura.','Gets out of check in three ways: moves the king, blocks or captures.'],
  mat:['Juego completo por pareja; tablero mural.','Full set per pair; wall board.'],
  ini:['Repaso: cada mesa dice cómo se mueve una pieza distinta. Muestra el rey: un pasito a cualquier lado.','Review: each table says how a different piece moves. Show the king: one small step in any direction.'],
  des:[['Arma el diagrama de la lámina 21. «El rey está amenazado. ¿Qué podemos hacer?» Que salgan las tres ideas.','Set up the diagram from slide 21. “The king is threatened. What can we do?” Draw out the three ideas.'],
       ['Ponle nombre a cada salida: me muevo, me tapo, me lo como. Escríbelas en el tablero.','Name each way out: I move, I block, I capture. Write them on the board.'],
       ['En parejas, uno pone un jaque y el otro busca todas las salidas. Cambian cada vez.','In pairs, one sets up a check and the other finds every way out. They switch each time.']],
  cie:['Muestra un jaque de caballo: «¿Se puede tapar?». No, porque el caballo salta.','Show a knight check: “Can it be blocked?” No, because the knight jumps.'],
  err:['No ver el jaque y hacer otra jugada. Detén la mesa sin regañar y pregunta: «¿Cómo está tu rey?».','Missing the check and making another move. Pause the table without scolding and ask: “How is your king?”'],
  p:['Juegan «el rey y sus guardianes»: uno es el rey, da pasitos y los demás lo cuidan.','They play “the king and the guards”: one is the king, takes small steps and the others protect.'],
  m:['Resuelven jaques buscando las tres salidas.','They solve checks by looking for the three ways out.'],
  g:['Inventan un jaque que solo tenga una salida y lo pasan a otra mesa.','They invent a check with only one way out and pass it to another table.']},

 {t:['Jaque mate','Checkmate'], prac:['Mate del pasillo · mate de la escalera','Back-rank mate · ladder mate'], lam:[22], j:'escalera',
  obj:['Distinguir jaque de jaque mate y dar mate con dos torres.','Tell check from checkmate and give mate with two rooks.'],
  ind:['Distingue jaque de jaque mate y da el mate de la escalera.','Tells check from checkmate and delivers the ladder mate.'],
  mat:['Dos torres y dos reyes por pareja; tablero mural.','Two rooks and two kings per pair; wall board.'],
  ini:['Repaso: «Díganme las tres salidas del jaque». Muestra el mate del pasillo y prueben las tres. No sirve ninguna.','Review: “Tell me the three ways out of check.” Show the back-rank mate and try all three. None works.'],
  des:[['Define con el grupo: mate es jaque sin salida. Muestra dos posiciones y votan: ¿jaque o mate?','Define it with the group: mate is check with no way out. Show two positions and vote: check or mate?'],
       ['Muestra la escalera despacio: una torre cierra la fila, la otra da jaque, y así hasta el borde.','Show the ladder slowly: one rook closes the rank, the other checks, and so on to the edge.'],
       ['En parejas, uno lleva las torres y el otro huye con el rey. Cambian.','In pairs, one plays the rooks and the other runs with the king. They switch.']],
  cie:['Cada pareja muestra su mate a otra y comprueban las tres salidas.','Each pair shows its mate to another and they test the three ways out.'],
  err:['Cantar «mate» cuando todavía queda una salida. Que el rival revise: ¿me muevo?, ¿tapo?, ¿como?','Calling “mate” when there is still a way out. Let the opponent check: can I move, block or capture?'],
  p:['Juegan a encerrar al rey entre dos filas que ellos mismos forman de pie.','They play at trapping the king between two lines they form standing up.'],
  m:['Practican la escalera con ayuda del dibujo del mini-juego.','They practice the ladder with help from the mini-game drawing.'],
  g:['Practican la escalera y resuelven la hoja «Mate en una jugada».','They practice the ladder and solve the “Mate in one” sheet.']},

 {t:['Enroque y coronación','Castling and promotion'], prac:['Las cinco condiciones','The five conditions'], lam:[18,20],
  obj:['Enrocar cuando se puede y coronar un peón.','Castle when allowed and promote a pawn.'],
  ind:['Hace el enroque corto, explica una condición y corona un peón.','Castles kingside, explains one condition and promotes a pawn.'],
  mat:['Juego completo por pareja; tablero mural.','Full set per pair; wall board.'],
  ini:['Repaso: muestra un mate del pasillo. Pregunta: «¿Dónde estaría más seguro el rey al empezar: en el centro o en una esquina?».','Review: show a back-rank mate. Ask: “Where is the king safer early on: in the center or in a corner?”'],
  des:[['Muestra el enroque corto: el rey va dos casillas hacia la torre y la torre salta al otro lado. Ellos lo repiten.','Show kingside castling: the king moves two squares toward the rook and the rook hops to the other side. They repeat it.'],
       ['Presenta cinco tableros, uno por condición, y preguntan: «¿Se puede enrocar aquí?».','Present five boards, one per condition, and ask: “Can we castle here?”'],
       ['Juegan una partida con una meta: enrocar antes de la jugada 10. Quien corone un peón lo cambia por la pieza que elija.','They play a game with a goal: castle before move 10. Whoever promotes a pawn swaps it for the piece of their choice.']],
  cie:['Cada mesa dice una condición del enroque sin repetir la anterior.','Each table names one castling condition without repeating the last one.'],
  err:['Mover primero la torre. En el enroque se mueve primero el rey, con una sola mano.','Moving the rook first. In castling the king moves first, with one hand.'],
  p:['Carrera de tres peones: el que llega se pone una corona de papel.','Three-pawn race: whoever arrives wears a paper crown.'],
  m:['Practican el enroque corto y la coronación.','They practice kingside castling and promotion.'],
  g:['Practican los dos enroques y buscan un caso en que convenga coronar caballo.','They practice both castlings and look for a case where promoting to a knight is best.']},

 {t:['Tablas y ahogado','Draws and stalemate'], prac:['Rey y dama contra rey sin ahogar','King and queen against king without stalemate'], lam:[23,24], j:'dama',
  obj:['Reconocer el rey ahogado y explicar por qué es empate.','Recognize stalemate and explain why it is a draw.'],
  ind:['Reconoce el ahogado y explica por qué es tablas.','Recognizes stalemate and explains why it is a draw.'],
  mat:['Rey, dama y rey rival por pareja; tablero mural.','King, queen and enemy king per pair; wall board.'],
  ini:['Arma la lámina 23 y pregunta: «Juegan las negras. ¿Qué pueden mover? ¿Están en jaque? Entonces, ¿quién ganó?».','Set up slide 23 and ask: “Black to move. What can they move? Are they in check? So who won?”'],
  des:[['Compara dos tableros: en uno hay jaque y es mate; en el otro no hay jaque y es ahogado.','Compare two boards: in one there is check and it is mate; in the other there is no check and it is stalemate.'],
       ['Muestra cómo la dama va quitando espacio y el rey propio se acerca a ayudar.','Show how the queen takes away space while her own king comes to help.'],
       ['Rey y dama contra rey, por turnos. Anoten cuántas veces hubo mate y cuántas ahogado.','King and queen against king, taking turns. Write down how many times it was mate and how many stalemate.']],
  cie:['«¿A quién le conviene el ahogado?» Al que va perdiendo.','“Who benefits from stalemate?” The one who is losing.'],
  err:['Acercar demasiado la dama sin dar jaque. Antes de soltarla: «¿Le queda alguna casilla al rey?».','Bringing the queen too close without check. Before letting go: “Does the king have any square left?”'],
  p:['Repiten la carrera de peones. Cuando nadie puede mover, aprenden la palabra «empate».','They replay the pawn race. When nobody can move, they learn the word “draw”.'],
  m:['Separan tarjetas en dos grupos: jaque mate y ahogado.','They sort cards into two groups: checkmate and stalemate.'],
  g:['Dan mate con rey y dama, y aprenden las otras formas de tablas.','They mate with king and queen, and learn the other kinds of draw.']},

 {t:['Coordenadas y notación','Coordinates and notation'], prac:['Anotar una partida corta entre todos','Recording a short game together'], lam:[7,8,29,30],
  obj:['Nombrar casillas y escribir jugadas con notación.','Name squares and write moves in notation.'],
  ind:['Nombra tres casillas por su coordenada y anota una jugada.','Names three squares by their coordinate and writes down a move.'],
  mat:['Tablero mural con letras y números; una planilla por pareja.','Wall board with letters and numbers; one scoresheet per pair.'],
  ini:['«Encuentra la casilla»: dices una coordenada y ponen el dedo encima. Quien acierta dice la siguiente.','“Find the square”: you say a coordinate and they put a finger on it. Whoever gets it says the next one.'],
  des:[['Primero la letra, después el número. Leen juntos diez casillas del mural.','Letter first, then number. Together they read ten squares on the wall board.'],
       ['Explica las iniciales: R, D, T, A y C. El peón no lleva. Muestra Cf3 y que adivinen qué significa.','Explain the initials: K, Q, R, B and N. The pawn has none. Show Nf3 and let them guess what it means.'],
       ['Jueguen todos contra ti en el mural, cuatro o cinco jugadas, y cada pareja las anota.','The whole group plays you on the wall board for four or five moves, and each pair writes them down.']],
  cie:['Borra el tablero. ¿Pueden volver a armar la partida leyendo su planilla?','Clear the board. Can they rebuild the game by reading their scoresheet?'],
  err:['Escribir el número antes que la letra. Recuerda: «nombre y apellido: letra y número».','Writing the number before the letter. Remember: “first name, last name: letter, number”.'],
  p:['Colocan un grano donde tú señalas y dicen si la casilla es clara u oscura.','They place a seed where you point and say whether the square is light or dark.'],
  m:['Hacen la hoja «Dibujo secreto».','They do the “Secret drawing” sheet.'],
  g:['Anotan una partida completa de diez jugadas.','They record a full ten-move game.']},

 {t:['Torneo interno','Internal tournament'], prac:['Suizo de 3 rondas · premiación','3-round Swiss · awards'], lam:[32,26,28],
  obj:['Jugar partidas completas con respeto y aplicar lo aprendido.','Play full games with respect and apply what was learned.'],
  ind:['Juega una partida completa sin jugadas ilegales y reconoce el mate.','Plays a full game with no illegal moves and recognizes checkmate.'],
  mat:['Un juego por pareja, tabla de puntos en el pizarrón y diplomas.','One set per pair, a points table on the board and diplomas.'],
  ini:['Acuerden las reglas: darse la mano, silencio, levantar la mano si hay una duda y volver atrás si la jugada es ilegal.','Agree on the rules: shake hands, quiet, raise a hand if in doubt and take back an illegal move.'],
  des:[['Ronda 1 por sorteo, con tiempo fijo por partida. Victoria 1 punto, tablas medio punto.','Round 1 by draw, with a fixed time per game. A win is 1 point, a draw half a point.'],
       ['Rondas 2 y 3: juegan entre sí quienes tienen puntos parecidos, sin repetir rival.','Rounds 2 and 3: players with similar points meet, without repeating opponents.'],
       ['Mientras juegan, pasa por las mesas y completa la ficha del docente.','While they play, walk around the tables and fill in the teacher sheet.']],
  cie:['Cada quien dice una buena jugada que le vio a su rival. Entrega los diplomas a todos.','Everyone names one good move they saw their opponent make. Hand out diplomas to all.'],
  err:['Terminar solo con un podio. Reconoce también la mejor jugada, la ayuda y el juego limpio.','Ending with only a podium. Also recognize the best move, helpfulness and fair play.'],
  p:['Hacen su propio torneo de carrera de peones.','They hold their own pawn-race tournament.'],
  m:['Juegan las tres rondas.','They play the three rounds.'],
  g:['Juegan, llevan la tabla de puntos y arbitran a los pequeños.','They play, keep the points table and referee the little ones.']}
];

/* ---------- HOJAS PARA ESTUDIANTES (las respuestas se comprueban en tests/) ---------- */
var DESTINOS=[
 {p:['la torre','the rook'],   fen:'8/8/3p4/8/1P1R4/8/8/8', de:'d4', a:'c4 e4 f4 g4 h4 d1 d2 d3 d5 d6'},
 {p:['el alfil','the bishop'], fen:'8/8/1p6/8/3B4/8/5P2/8', de:'d4', a:'a1 b2 c3 e5 f6 g7 h8 c5 b6 e3'},
 {p:['el caballo','the knight'],fen:'8/8/8/2PPP3/2PNP3/2PPP3/8/8', de:'d4', a:'b5 c6 e6 f5 f3 e2 c2 b3'},
 {p:['el peón blanco','the white pawn'],fen:'8/8/8/8/8/3p1p2/4P3/8', de:'e2', a:'e3 e4 d3 f3'}
];
var MATES=[
 {fen:'7k/1R6/8/8/8/8/8/R3K3 w - - 0 1',          de:'a1', a:'a8', s:['Ta8#','Ra8#']},
 {fen:'4r1k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',    de:'e8', a:'e1', s:['Te1#','Re1#']},
 {fen:'k7/8/1K6/8/8/8/8/7R w - - 0 1',            de:'h1', a:'h8', s:['Th8#','Rh8#']},
 {fen:'6k1/6p1/6KP/8/8/8/8/1Q6 w - - 0 1',        de:'b1', a:'b8', s:['Db8#','Qb8#']},
 {fen:'6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1',         de:'h6', a:'f7', s:['Cf7#','Nf7#']},
 {fen:'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 1', de:'h5', a:'f7', s:['Dxf7#','Qxf7#']}
];
var SECRETO='a1 b1 c1 d1 e1 f1 g1 h1 b2 c2 d2 e2 f2 g2 c3 d3 e3 f3 c4 d4 e4 f4 c5 d5 e5 f5 c6 d6 e6 f6 b7 c7 d7 e7 f7 g7 b8 d8 e8 g8';
var UBICA={fen:'4k3/8/2b5/6n1/1Q6/5N2/P7/7R', a:'Re8 Ac6 Cg5 Db4 Cf3 a2 Th1', en:'Ke8 Bc6 Ng5 Qb4 Nf3 a2 Rh1'};

/* ---------- DIAGRAMA PARA PAPEL (SVG, poca tinta) ----------
   op: marca 'd5 e4' (círculos) · pinta 'a1 b2' (relleno) · coord false (sin letras ni números) · linea (borde en cada casilla) · blanco (sin gris) */
var LLENA={k:'\u265a',q:'\u265b',r:'\u265c',b:'\u265d',n:'\u265e',p:'\u265f'};
var LINEA={k:'\u2654',q:'\u2655',r:'\u2656',b:'\u2657',n:'\u2658',p:'\u2659'};
function lista(s){ return (s||'').split(/\s+/).filter(Boolean); }
function diagrama(fen, op){
  op=op||{};
  var marca=lista(op.marca), pinta=lista(op.pinta), m=op.coord===false?0:7, h='', filas=(fen||'8/8/8/8/8/8/8/8').split(' ')[0].split('/');
  for(var r=0;r<8;r++) for(var c=0;c<8;c++){
    var sq='abcdefgh'[c]+(8-r), x=m+c*10, y=r*10;
    h+='<rect x="'+x+'" y="'+y+'" width="10" height="10" fill="'+(pinta.indexOf(sq)>=0?'#555':(r+c)%2&&!op.blanco?'#d9d9d9':'#fff')+'"'+(op.linea?' stroke="#777" stroke-width=".2"':'')+'/>';
    if(marca.indexOf(sq)>=0) h+='<circle cx="'+(x+5)+'" cy="'+(y+5)+'" r="2" fill="#111"/>';
  }
  filas.forEach(function(f,r2){ var c2=0;
    f.split('').forEach(function(ch){
      if(ch>='1'&&ch<='8'){ c2+=+ch; return; }
      var t=ch.toLowerCase(), b=ch!==t, pos='x="'+(m+c2*10+5)+'" y="'+(r2*10+8.35)+'" text-anchor="middle" font-size="9.4"';
      if(marca.indexOf('abcdefgh'[c2]+(8-r2))>=0) h+='<circle cx="'+(m+c2*10+5)+'" cy="'+(r2*10+5)+'" r="4.7" fill="none" stroke="#111" stroke-width=".7"/>';
      h+=b?'<text '+pos+' fill="#fff">'+LLENA[t]+'</text><text '+pos+' fill="#111">'+LINEA[t]+'</text>':'<text '+pos+' fill="#111">'+LLENA[t]+'</text>';
      c2++;
    });
  });
  h+='<rect x="'+m+'" y="0" width="80" height="80" fill="none" stroke="#111" stroke-width=".7"/>';
  if(m) for(var i=0;i<8;i++){
    h+='<text class="dco" x="3" y="'+(i*10+6.6)+'" text-anchor="middle" font-size="4.6">'+(8-i)+'</text>'+
       '<text class="dco" x="'+(m+i*10+5)+'" y="86" text-anchor="middle" font-size="4.6">'+'abcdefgh'[i]+'</text>';
  }
  return '<svg class="dia" viewBox="-.5 -.5 '+(81+m)+' '+(m?88.5:81)+'" role="img" aria-label="'+(op.titulo||'')+'">'+h+'</svg>';
}

function idioma(){ return global.AA&&global.AA.lang&&global.AA.lang()==='en'?1:0; }
global.ENSENAR={clases:CLASES, juegos:JUEGOS, destinos:DESTINOS, mates:MATES, secreto:SECRETO, ubica:UBICA,
  diagrama:diagrama,
  /* L(['es','en']) devuelve el texto en el idioma activo */
  L:function(p){ return p[idioma()]; },
  juego:function(id){ return JUEGOS.filter(function(j){ return j.id===id; })[0]; }};
})(window);
