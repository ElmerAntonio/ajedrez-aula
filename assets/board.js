/* ============================================================
   Ajedrez en el Aula · Tablero interactivo
   Componente reutilizable que dibuja un tablero jugable sobre
   el motor de Chess (assets/chess.js). Click para seleccionar,
   click para mover. Muestra jugadas legales y coronación.
   ============================================================ */
(function(global){
'use strict';
var FILL={k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟'};
var OUTL={k:'♔',q:'♕',r:'♖',b:'♗',n:'♘',p:'♙'};

function el(tag,cls){ var e=document.createElement(tag); if(cls)e.className=cls; return e; }

/* casilla «e4» o [fila,columna] -> [fila,columna] */
var MARCAS={sel:1,hint:1,cap:1,amb:1,mal:1,info:1};
function rc(x){ return typeof x==='string' ? Chess.sqToRC(x) : x; }

/* ---------- teclado y lector de pantalla ----------
   Lo usan el tablero plano y el 3D. Se entra al tablero con Tab (una sola
   parada), las flechas recorren las casillas, Intro o espacio elige y mueve,
   Escape suelta la pieza, y escribir «e4» lleva a esa casilla. Las jugadas se
   anuncian en voz del lector. Un tablero de muestra se describe como imagen. */
var NOM={es:{p:'peón',n:'caballo',b:'alfil',r:'torre',q:'dama',k:'rey'},en:{p:'pawn',n:'knight',b:'bishop',r:'rook',q:'queen',k:'king'}};
function en(){ return !!(global.AA&&AA.lang&&AA.lang()==='en'); }
function pieza(code){
  var t=code.toLowerCase(), b=code!==t, i=en();
  return i ? (b?'white ':'black ')+NOM.en[t] : NOM.es[t]+' '+(t==='r'||t==='q'?(b?'blanca':'negra'):(b?'blanco':'negro'));
}
/* «Cxf7+» dicho con palabras */
function enPalabras(san){
  var i=en(), fin=/#$/.test(san)?(i?', checkmate':', jaque mate'):/\+$/.test(san)?(i?', check':', jaque'):'';
  var s=san.replace(/[+#]$/,'');
  if(/^[O0]-/.test(s)) return (s.length>3?(i?'queenside castling':'enroque largo'):(i?'kingside castling':'enroque corto'))+fin;
  var L={R:'k',D:'q',T:'r',A:'b',C:'n'}, n=i?NOM.en:NOM.es;   // las letras de la notación en español
  var m=s.match(/^([A-Z]?)([a-h1-8]*?)(x?)([a-h][1-8])(?:=?([A-Z]))?/); if(!m) return san;
  var tipo=function(c){ return n[L[c]||'p']; };
  return tipo(m[1])+(m[3]?(i?' takes on ':' captura en '):(i?' to ':' a '))+m[4]+(m[5]?(i?', promotes to ':', corona ')+tipo(m[5]):'')+fin;
}
var vozEl=null;
function di(t){
  if(!vozEl){ vozEl=el('div','oculto-ver'); vozEl.setAttribute('aria-live','polite'); document.body.appendChild(vozEl); }
  vozEl.textContent=''; setTimeout(function(){ vozEl.textContent=t; },60);
}
function etiquetaPromo(p){
  p.setAttribute('role','dialog');
  p.setAttribute('aria-label',en()?'Choose the new piece':'Elige la pieza nueva');
  Array.prototype.forEach.call(p.querySelectorAll('button'),function(b,i){ b.setAttribute('aria-label',(en()?NOM.en:NOM.es)['qrbn'[i]]); });
}
function Accesible(tab,g,cells){
  var act=[7,4], tecla='';
  function celda(p){ return cells[p[0]+'-'+p[1]]; }
  g.setAttribute('role',tab.interactive?'grid':'img');
  if(tab.interactive){
    g.setAttribute('aria-label',en()?'Chessboard. Arrow keys to move around, Enter to choose.':'Tablero de ajedrez. Flechas para recorrerlo, Intro para elegir.');
    for(var k in cells){ cells[k].setAttribute('role','gridcell'); cells[k].tabIndex=-1; }
    celda(act).tabIndex=0;
    g.addEventListener('focusin',function(e){
      var d=e.target.dataset; if(d.r==null) return;
      celda(act).tabIndex=-1; act=[+d.r,+d.c]; celda(act).tabIndex=0;
      var v=true; try{ v=e.target.matches(':focus-visible'); }catch(x){}
      tab.foco=v?act:null; if(tab.enFoco) tab.enFoco();
    });
    g.addEventListener('focusout',function(){ tab.foco=null; if(tab.enFoco) tab.enFoco(); });
    g.addEventListener('keydown',function(e){
      if(e.ctrlKey||e.metaKey||e.altKey) return;
      var s=tab.flip?-1:1, d={ArrowUp:[-s,0],ArrowDown:[s,0],ArrowLeft:[0,-s],ArrowRight:[0,s]}[e.key], a=act.slice();
      if(d){ a=[Math.max(0,Math.min(7,a[0]+d[0])),Math.max(0,Math.min(7,a[1]+d[1]))]; }
      else if(e.key==='Home'||e.key==='End'){ a[1]=(e.key==='Home')!==tab.flip?0:7; }
      else if(e.key==='Enter'||e.key===' '){ e.preventDefault(); elige(); return; }
      else if(e.key==='Escape' && tab.sel){ e.stopPropagation(); tab.sel=null; tab.legal=[]; tab.render(); return; }
      else if(/^[a-h]$/i.test(e.key)){ tecla=e.key.toLowerCase(); return; }
      else if(/^[1-8]$/.test(e.key) && tecla){ a=Chess.sqToRC(tecla+e.key); tecla=''; }
      else return;
      e.preventDefault(); celda(a).focus();
    });
  }
  function elige(){
    var antes=tab.sel; tab._click(act[0],act[1]);
    if(tab.pendingPromo){ var b=tab.promoEl.querySelector('button'); if(b) b.focus(); return; }
    if(tab.sel && tab.sel!==antes){
      var a=tab.legal.map(function(m){ return Chess.rcToSq(m.to[0],m.to[1]); }).filter(function(x,i,l){ return l.indexOf(x)===i; });
      di(pieza(tab.state.board[act[0]][act[1]])+'. '+(a.length?(en()?'Can go to ':'Puede ir a ')+a.join(', '):(en()?'Has no moves':'No tiene jugadas')));
    }
  }
  return {
    lee:function(){
      var b=tab.state.board, i=en(), r, c;
      if(!tab.interactive && g.getAttribute('role')==='img'){
        var W=[],N=[];
        for(r=0;r<8;r++)for(c=0;c<8;c++) if(b[r][c]) (Chess.isWhite(b[r][c])?W:N).push(pieza(b[r][c]).replace(/^(white|black) | (blanc|negr)[oa]$/,'')+' '+Chess.rcToSq(r,c));
        g.setAttribute('aria-label',(i?'Board. White: ':'Tablero. Blancas: ')+(W.join(', ')||(i?'none':'ninguna'))+(i?'. Black: ':'. Negras: ')+(N.join(', ')||(i?'none':'ninguna')));
        return;
      }
      var va={}; (tab.sel?tab.legal:[]).forEach(function(m){ va[m.to[0]+'-'+m.to[1]]=1; });
      for(r=0;r<8;r++)for(c=0;c<8;c++){
        var k=r+'-'+c, es=tab.sel&&tab.sel[0]===r&&tab.sel[1]===c;
        cells[k].setAttribute('aria-label',Chess.rcToSq(r,c)+', '+(b[r][c]?pieza(b[r][c]):(i?'empty':'vacía'))+(es?(i?', chosen':', elegida'):va[k]?(i?', can move here':', puede ir aquí'):''));
      }
    },
    anuncia:function(san,st){ di(((st.turn==='b')?(en()?'White: ':'Blancas: '):(en()?'Black: ':'Negras: '))+enPalabras(san)); }
  };
}

function ChessBoard(container, opts){
  opts=opts||{};
  this.box=container;
  this.state=Chess.parseFEN(opts.fen);
  this.flip=!!opts.flip;                     // ver desde las negras
  this.interactive=opts.interactive!==false; // permite jugar
  this.allowedSide=opts.allowedSide||null;   // 'w','b' o null (ambos)
  this.onMove=opts.onMove||function(){};      // callback(move, san, state)
  this.onDrop=opts.onDrop||null;              // valida drop en modo práctica
  this.letras=opts.letras!==false;
  this.flat=!!opts.flat;                      // desactiva el tablero 3D de sobremesa
  this.sel=null;                              // casilla seleccionada [r,c]
  this.legal=[];                              // jugadas legales de la selección
  this.lastMove=null;
  this.pendingPromo=null;
  this._build();
  this.render();
}

ChessBoard.prototype._build=function(){
  var self=this;
  this.box.classList.add('cb');
  this.box.classList.remove('cb3d');
  // tablero de sobremesa 3D por defecto (salvo que se pida plano con opts.flat
  // o la clase 'flat' en el contenedor)
  if(!this.flat && !this.box.classList.contains('flat')) this.box.classList.add('d3');
  if(this.flip) this.box.classList.add('flip');
  this.box.innerHTML='';
  var g=el('div','grid8'); this.grid=g;
  this.cells={};
  for(var r=0;r<8;r++)for(var c=0;c<8;c++){
    var sq=el('div','sq '+((r+c)%2===0?'lt':'dk'));
    sq.dataset.r=r; sq.dataset.c=c;
    (function(rr,cc){
      sq.addEventListener('click',function(){ self._click(rr,cc); });
    })(r,c);
    this.cells[r+'-'+c]=sq;
    g.appendChild(sq);
  }
  this.box.appendChild(g);
  // coordenadas
  if(this.letras) for(var i=0;i<8;i++){
    var f=el('div','coord'); f.textContent='abcdefgh'[i];
    f.style.cssText+=';left:calc(4.4% + '+((i+0.5)*11.4)+'%);bottom:.7%;transform:translateX(-50%)'+(this.flip?';rotate:180deg':'');
    this.box.appendChild(f);
    var n=el('div','coord'); n.textContent=(8-i);
    n.style.cssText+=';top:calc(4.4% + '+((i+0.5)*11.4)+'%);left:1.2%;transform:translateY(-50%)'+(this.flip?';rotate:180deg':'');
    this.box.appendChild(n);
  }
  // capa de coronación
  var promo=el('div','promo');
  var opts=el('div','opts');
  ['q','r','b','n'].forEach(function(p){
    var btn=el('button'); btn.type='button'; btn.textContent=OUTL[p];
    btn.addEventListener('click',function(){ self._doPromo(p); });
    opts.appendChild(btn);
  });
  promo.appendChild(opts); this.box.appendChild(promo); this.promoEl=promo;
  etiquetaPromo(promo);
  this.accesible=Accesible(this,g,this.cells);
};

ChessBoard.prototype._pieceEl=function(code){
  var e=el('div','pc'+(code===code.toLowerCase()?' blk':''));
  var t=code.toLowerCase();
  e.innerHTML='<span class="f">'+FILL[t]+'</span><span class="o">'+OUTL[t]+'</span>';
  return e;
};

ChessBoard.prototype.render=function(){
  // limpiar piezas y marcas
  Array.prototype.slice.call(this.grid.querySelectorAll('.pc')).forEach(function(p){p.remove();});
  for(var k in this.cells) this.cells[k].className='sq '+((+k.split('-')[0]+ +k.split('-')[1])%2===0?'lt':'dk');
  // piezas
  var b=this.state.board;
  this.pcEls={};
  for(var r=0;r<8;r++)for(var c=0;c<8;c++){
    var code=b[r][c]; if(!code) continue;
    var pc=this._pieceEl(code);
    pc.style.left=(c*12.5)+'%'; pc.style.top=(r*12.5)+'%';
    this.grid.appendChild(pc);
    this.pcEls[r+'-'+c]=pc;
  }
  // última jugada
  if(this.lastMove){
    this._mark(this.lastMove.from,'last'); this._mark(this.lastMove.to,'last');
  }
  // jaque
  var st=Chess.status(this.state);
  if(st.check || st.result==='checkmate'){
    var kColor=this.state.turn;
    var kr,kc,K=(kColor==='w')?'K':'k';
    for(r=0;r<8;r++)for(c=0;c<8;c++) if(b[r][c]===K){kr=r;kc=c;}
    if(kr!=null) this._mark([kr,kc],'chk');
  }
  // selección + pistas
  if(this.sel){
    this._mark(this.sel,'sel');
    var self=this;
    this.legal.forEach(function(m){
      var cell=self.cells[m.to[0]+'-'+m.to[1]];
      cell.classList.add('hint');
      if(m.capture||m.ep) cell.classList.add('cap');
    });
  }
  // casillas señaladas por la página (ver marca)
  var M=this.marcas||{};
  for(var cl in M) if(MARCAS[cl]) M[cl].forEach(function(x){ this._mark(rc(x),cl==='cap'?'hint':cl); if(cl==='cap') this._mark(rc(x),'cap'); },this);
  Array.prototype.forEach.call(this.grid.querySelectorAll('.rotulo,.flechas'),function(e){ e.remove(); });
  for(var q in M.texto||{}){ var z=rc(q), lb=el('div','rotulo'); lb.textContent=M.texto[q]; this.cells[z[0]+'-'+z[1]].appendChild(lb); }
  if(M.flecha) this._flechas(M.flecha);
  this.accesible.lee();
};

ChessBoard.prototype._mark=function(rc,cls){
  var cell=this.cells[rc[0]+'-'+rc[1]]; if(cell) cell.classList.add(cls);
};

ChessBoard.prototype._click=function(r,c){
  if(!this.interactive || this.pendingPromo || this._animating) return;
  this.marcas=null;
  var st=Chess.status(this.state);
  if(st.over) return;
  var b=this.state.board, p=b[r][c];
  // ¿es mi turno permitido?
  if(this.allowedSide && this.state.turn!==this.allowedSide) return;

  if(this.sel){
    var match=this.legal.filter(function(m){return m.to[0]===r&&m.to[1]===c;});
    if(match.length){
      if(match.length>1 && match[0].promotion){ // coronación: pedir pieza
        this.pendingPromo={r:r,c:c,options:match};
        this.promoEl.classList.add('on');
        return;
      }
      this._apply(match[0]);
      return;
    }
    // reseleccionar otra pieza propia
    if(p && Chess.colorOf(p)===this.state.turn){ this._select(r,c); return; }
    this.sel=null; this.legal=[]; this.render(); return;
  }
  if(p && Chess.colorOf(p)===this.state.turn) this._select(r,c);
};

ChessBoard.prototype._select=function(r,c){
  this.sel=[r,c];
  this.legal=Chess.legalMoves(this.state).filter(function(m){
    return m.from[0]===r&&m.from[1]===c;
  });
  this.render();
};

ChessBoard.prototype._doPromo=function(piece){
  if(!this.pendingPromo) return;
  var mv=this.pendingPromo.options.filter(function(m){return m.promotion===piece;})[0];
  this.promoEl.classList.remove('on');
  this.pendingPromo=null;
  if(mv) this._apply(mv);
};

ChessBoard.prototype._apply=function(mv){
  // modo práctica: validar antes de aplicar
  if(this.onDrop){
    var ok=this.onDrop(mv, this.state);
    if(ok===false){ this.sel=null; this.legal=[]; this.render(); return; }
  }
  var san=Chess.toSAN(this.state, mv);
  var self=this;
  this._animate(mv, function(){
    self.state=Chess.makeMove(self.state, mv);
    self.lastMove=mv; self.sel=null; self.legal=[];
    self.render(); self.accesible.anuncia(san,self.state);
    self.onMove(mv, san, self.state);
  });
};

/* Desliza la pieza que se mueve hacia su destino y desvanece la capturada,
   luego ejecuta commit() para fijar el estado y redibujar. Suave y rápido. */
var REDUCE = typeof matchMedia!=='undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
ChessBoard.prototype._animate=function(mv, commit){
  var self=this;
  var done=function(){ self._animating=false; commit(); };
  var fromKey=mv.from[0]+'-'+mv.from[1], toKey=mv.to[0]+'-'+mv.to[1];
  var el=this.pcEls && this.pcEls[fromKey];
  if(REDUCE || !el){ done(); return; }
  this._animating=true;
  // limpiar marcas de selección/pistas para que no distraigan durante el deslizamiento
  this.sel=null; this.legal=[];
  for(var k in this.cells) this.cells[k].className='sq '+((+k.split('-')[0]+ +k.split('-')[1])%2===0?'lt':'dk');
  // desvanecer la pieza capturada
  var victimKey = mv.ep ? (mv.from[0]+'-'+mv.to[1]) : toKey;
  var victim=this.pcEls[victimKey];
  if(victim && (mv.capture||mv.ep)) victim.classList.add('capd');
  // mover la torre del enroque también
  if(mv.castle){
    var rank=mv.to[0];
    var rookFrom = mv.castle==='K' ? (rank+'-7') : (rank+'-0');
    var rookTo   = mv.castle==='K' ? (rank+'-5') : (rank+'-3');
    var rook=this.pcEls[rookFrom];
    if(rook){ rook.style.left=((mv.castle==='K'?5:3)*12.5)+'%'; rook.style.top=(rank*12.5)+'%'; }
  }
  // deslizar la pieza principal
  el.style.left=(mv.to[1]*12.5)+'%';
  el.style.top=(mv.to[0]*12.5)+'%';
  el.style.zIndex=6;
  setTimeout(done, 190);
};

/* API para uso externo */
ChessBoard.prototype.setState=function(fen){
  this.state=Chess.parseFEN(fen);
  this.sel=null; this.legal=[]; this.lastMove=null; this.pendingPromo=null; this.marcas=null;
  this.promoEl.classList.remove('on');
  this.render();
};
ChessBoard.prototype.applyMove=function(mv, cb){ // aplica sin interacción (jugada de la IA)
  var self=this, san=this.interactive?Chess.toSAN(this.state,mv):'';
  this._animate(mv, function(){
    self.state=Chess.makeMove(self.state, mv);
    self.lastMove=mv; self.sel=null; self.legal=[];
    self.render(); if(san) self.accesible.anuncia(san,self.state);
    if(cb) cb();
  });
};
/* flechas de una casilla a otra, sobre las piezas */
ChessBoard.prototype._flechas=function(l){
  var h='<svg class="flechas" viewBox="0 0 80 80" aria-hidden="true">';
  l.forEach(function(a){
    var f=rc(a[0]), t=rc(a[1]), dx=t[1]-f[1], dy=t[0]-f[0], L=Math.sqrt(dx*dx+dy*dy), ux=dx/L, uy=dy/L;
    var x=t[1]*10+5, y=t[0]*10+5, bx=x-ux*4, by=y-uy*4;
    h+='<path d="M'+(f[1]*10+5)+' '+(f[0]*10+5)+'L'+bx+' '+by+'" stroke="#E9A73C" stroke-width="1.7" stroke-linecap="round"/>'+
       '<path d="M'+x+' '+y+'L'+(bx-uy*2.6)+' '+(by+ux*2.6)+'L'+(bx+uy*2.6)+' '+(by-ux*2.6)+'Z" fill="#E9A73C"/>';
  });
  this.grid.insertAdjacentHTML('beforeend',h+'</svg>');
};
/* señala casillas; sin nada, las quita.
   {sel:['e4'], hint:['e5'], cap:['d5'], amb:[…], mal:[…], info:[…], texto:{e4:'e4'}, flecha:[['c5','e3']]} */
ChessBoard.prototype.marca=function(m){ this.marcas=m||null; this.render(); };
ChessBoard.prototype.setFlip=function(v){
  this.flip=!!v;
  this.box.classList.toggle('flip',this.flip);
  // reorientar coordenadas
  Array.prototype.slice.call(this.box.querySelectorAll('.coord')).forEach(function(el){
    el.style.rotate=v?'180deg':'0deg';
  });
  this.render();
};
/* pistas: elige la pieza y muestra todas sus jugadas o solo la sugerida */
ChessBoard.prototype.senala=function(mv,conDestino){
  this._select(mv.from[0],mv.from[1]);
  if(conDestino){ this.legal=[mv]; this.render(); }
};
ChessBoard.prototype.lock=function(v){ this.interactive=!v; };

ChessBoard.Accesible=Accesible; ChessBoard.etiquetaPromo=etiquetaPromo; ChessBoard.casilla=rc;
global.ChessBoard=ChessBoard;

/* Confeti breve y ligero para celebrar aciertos y victorias. */
global.celebrate=function(origin){
  if(REDUCE) return;
  var rect = origin && origin.getBoundingClientRect ? origin.getBoundingClientRect()
           : {left:innerWidth/2, top:innerHeight/2, width:0, height:0};
  var cx=rect.left+rect.width/2, cy=rect.top+rect.height/2;
  var colors=['#E9A73C','#6FA37C','#6FA8C7','#C8503C','#8B6FA8','#FAF5E9'];
  for(var i=0;i<26;i++){
    var p=document.createElement('div'); p.className='confetti-pc';
    var ang=Math.random()*Math.PI*2, dist=60+Math.random()*150;
    p.style.left=cx+'px'; p.style.top=cy+'px';
    p.style.background=colors[i%colors.length];
    p.style.setProperty('--dx',(Math.cos(ang)*dist)+'px');
    p.style.setProperty('--dy',(Math.sin(ang)*dist - 40)+'px');
    p.style.setProperty('--rot',(Math.random()*540-270)+'deg');
    p.style.animationDelay=(Math.random()*0.08)+'s';
    document.body.appendChild(p);
    (function(el){ setTimeout(function(){el.remove();}, 1000); })(p);
  }
};
})(typeof window!=='undefined'?window:this);
