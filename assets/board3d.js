/* ============================================================
   Ajedrez en el Aula · Tablero 3D real (WebGL con Three.js)
   ------------------------------------------------------------
   Componente OPCIONAL, intercambiable con ChessBoard (board.js):
   expone la misma superficie (state, render, applyMove, setFlip,
   onMove...) para que el explorador lo use igual que el plano.
   Se carga SOLO en equipos capaces (ver detección en la página);
   si WebGL falla, la página vuelve al tablero plano.
   Los modelos de las piezas están en pieces3d.js (cárgalo antes).
   Fondo transparente para dejar ver el foco de lámpara del CSS.
   Piezas de marfil y de ébano (negro pleno, sin contornos claros).
   Solo se dibuja cuando algo cambia: en reposo no gasta batería.
   Todos los tableros de una página comparten un solo motor gráfico
   (los navegadores permiten muy pocos): cada uno se dibuja en él y se
   copia a su propio lienzo.
   ============================================================ */
(function(global){
'use strict';
var THREE = global.THREE;

/* ---- paleta (misma que el tablero plano "walnut") ---- */
var COL = {
  light:0xefe3c9, dark:0xa9774a,
  frame:0x4a3120, frameDark:0x2a1c12,
  white:0xf6ecd6, black:0x14110f,
  sel:0xff5b35, hint:0x6fa37c, last:0xe9c98f, check:0xc8503c
};

/* ---- motor gráfico y materiales, uno para toda la página ---- */
var G=null, vivos=[];
function motor(){
  if(G) return G;
  var r=new THREE.WebGLRenderer({antialias:true,alpha:true});
  r.setPixelRatio(1); r.shadowMap.enabled=true; r.shadowMap.type=THREE.PCFSoftShadowMap;
  if('outputColorSpace' in r) r.outputColorSpace=THREE.SRGBColorSpace;
  r.domElement.addEventListener('webglcontextrestored',function(){ vivos.forEach(function(b){ b._draw(); }); });
  // el reflejo del «cuarto» da volumen a las negras sin aclararlas
  var env=studio(r).texture;
  function std(color,rough,i){ var o={color:color,roughness:rough}; if(i){ o.envMap=env; o.envMapIntensity=i; } return new THREE.MeshStandardMaterial(o); }
  G={r:r,lado:0, white:std(COL.white,0.38,0.35), black:std(COL.black,0.30,0.55),
     frame:std(COL.frame,0.6), lip:std(COL.frameDark,0.55), light:std(COL.light,0.5), dark:std(COL.dark,0.5),
     gTile:new THREE.BoxGeometry(0.98,0.12,0.98), gBase:new THREE.BoxGeometry(9.1,0.5,9.1), gLip:new THREE.BoxGeometry(8.16,0.18,8.16),
     gDisc:new THREE.CylinderGeometry(0.16,0.16,0.04,24), gRing:new THREE.RingGeometry(0.37,0.47,40).rotateX(-Math.PI/2),
     gCaja:new THREE.BoxGeometry(1,1,1), gCono:new THREE.ConeGeometry(0.28,0.5,3).rotateX(Math.PI/2).scale(1,0.15,1),
     gPlano:new THREE.PlaneGeometry(9.1,9.1).rotateX(-Math.PI/2), letras:{}};
  return G;
}
/* letras y números en el marco, derechos para quien mira */
function letras(flip){
  var k=flip?'n':'b'; if(G.letras[k]) return G.letras[k];
  var N=1024, c=document.createElement('canvas'), x=c.getContext('2d'), u=N/9.1, i;
  c.width=c.height=N; x.fillStyle='#f4ecdc'; x.textAlign='center'; x.textBaseline='middle';
  x.font='600 '+Math.round(u*0.37)+'px "Atkinson Hyperlegible Next",system-ui,sans-serif';
  for(i=0;i<8;i++){
    x.fillText('abcdefgh'[flip?7-i:i],(1.05+i)*u,8.87*u);
    x.fillText(flip?i+1:8-i,0.23*u,(1.05+i)*u);
  }
  var t=new THREE.CanvasTexture(c); if('colorSpace' in t) t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4;
  return G.letras[k]=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});
}

/* texto corto escrito sobre una casilla */
var gTexto=null;
function rotulo(txt,pos,flip){
  var c=document.createElement('canvas'), x=c.getContext('2d'); c.width=c.height=128;
  x.fillStyle='#2A1606'; x.textAlign='center'; x.textBaseline='middle'; x.font='700 70px "Atkinson Hyperlegible Next",system-ui,sans-serif'; x.fillText(txt,64,66);
  var t=new THREE.CanvasTexture(c); if('colorSpace' in t) t.colorSpace=THREE.SRGBColorSpace;
  gTexto=gTexto||new THREE.PlaneGeometry(0.98,0.98).rotateX(-Math.PI/2);
  var m=new THREE.Mesh(gTexto,new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));
  m.position.set(pos.x,0.262,pos.z); m.rotation.y=flip?Math.PI:0; return m;
}

/* =================== el componente =================== */
function Board3D(container, opts){
  opts=opts||{};
  this.box=container;
  this.state=Chess.parseFEN(opts.fen);
  this.flip=!!opts.flip;
  this.interactive=opts.interactive!==false;
  this.allowedSide=opts.allowedSide||null;
  this.onMove=opts.onMove||function(){};
  this.onDrop=opts.onDrop||null;
  this.marcas=null; this.foco=null; this.conLetras=opts.letras!==false;
  this.sel=null; this.legal=[]; this.lastMove=null;
  this.pendingPromo=null;
  this.pieceMeshes={}; this.marks=[];
  this._raf=0; this._animating=false; this._dead=false;
  this._buildScene();
  vivos.push(this);
  this.render();
}

Board3D.prototype._buildScene=function(){
  var self=this, box=this.box;
  box.classList.add('cb','cb3d');
  box.innerHTML='';
  var cv=document.createElement('canvas'); cv.className='cb3d-canvas';
  cv.setAttribute('aria-hidden','true');
  box.appendChild(cv); this.canvas=cv; this.ctx=cv.getContext('2d');
  // las mismas 64 casillas del tablero plano, invisibles: para el teclado y el lector de pantalla
  var g=document.createElement('div'), cells={}; g.className='lector3d';
  for(var r=0;r<8;r++){
    var fila=document.createElement('div'); fila.setAttribute('role',this.interactive?'row':'presentation');
    for(var c=0;c<8;c++){ var q=document.createElement('div'); q.dataset.r=r; q.dataset.c=c; cells[r+'-'+c]=q; fila.appendChild(q); }
    g.appendChild(fila);
  }
  box.appendChild(g);
  // capa de coronación, igual que en el tablero plano
  var promo=document.createElement('div'), opts=document.createElement('div');
  promo.className='promo'; opts.className='opts';
  [['q','\u265b'],['r','\u265c'],['b','\u265d'],['n','\u265e']].forEach(function(p){
    var b=document.createElement('button'); b.type='button'; b.textContent=p[1];
    b.addEventListener('click',function(){ self._doPromo(p[0]); });
    opts.appendChild(b);
  });
  promo.appendChild(opts); box.appendChild(promo); this.promoEl=promo;
  ChessBoard.etiquetaPromo(promo);
  this.accesible=ChessBoard.Accesible(this,g,cells);
  this.enFoco=function(){ self._renderMarks(); };

  this.renderer=motor().r;

  var scene=new THREE.Scene(); this.scene=scene;
  var cam=new THREE.PerspectiveCamera(26,1,1,60); this.cam=cam;
  this._placeCam();

  // luces cálidas (lámpara)
  scene.add(new THREE.HemisphereLight(0xfff0d8,0x2a1c12,0.55));
  var amb=new THREE.AmbientLight(0xffffff,0.25); scene.add(amb);
  var key=new THREE.DirectionalLight(0xfff1dc,1.5);
  this.key=key; key.castShadow=true;
  var sm=box.clientWidth<340?512:1024; key.shadow.mapSize.set(sm,sm);
  key.shadow.camera.left=-7; key.shadow.camera.right=7;
  key.shadow.camera.top=7; key.shadow.camera.bottom=-7;
  key.shadow.camera.near=1; key.shadow.camera.far=30; key.shadow.bias=-0.0015;
  scene.add(key); this._placeKey();
  var fill=new THREE.DirectionalLight(0xffd9a8,0.35); fill.position.set(5,4,-3); scene.add(fill);

  this._buildBoard();

  this.pieceGroup=new THREE.Group(); scene.add(this.pieceGroup);
  this.markGroup=new THREE.Group(); scene.add(this.markGroup);

  // interacción
  this.ray=new THREE.Raycaster(); this.ptr=new THREE.Vector2();
  if(this.interactive) cv.addEventListener('pointerdown',function(e){ self._onPointer(e); });

  // redimensionar
  this._ro=new ResizeObserver(function(){ self._resize(); });
  this._ro.observe(box);
  this._mide();
};

/* la lámpara acompaña a quien mira: las piezas se ven igual al voltear */
Board3D.prototype._placeKey=function(){
  var s=this.flip?-1:1; this.key.position.set(-4*s,8,5*s);
};
/* coloca la cámara del lado que mira y la acerca hasta que el tablero
   entero (marco y piezas del fondo) quepa justo en el cuadro */
Board3D.prototype._placeCam=function(){
  var s=this.flip?-1:1, cam=this.cam, EL=0.94;             // EL: altura del ojo (~54°)
  var pts=[[-4.57,-0.3,4.57],[4.57,-0.3,4.57],[-4.57,0,-4.57],[4.57,0,-4.57],
           [-3.9,1.2,-3.5],[3.9,1.2,-3.5],[0,1.65,-3.5]];
  var v=new THREE.Vector3(), d=17, tz=0, i, k;
  for(i=0;i<14;i++){
    cam.position.set(0,Math.sin(EL)*d,(tz+Math.cos(EL)*d)*s);
    cam.up.set(0,1,0); cam.lookAt(0,0,tz*s); cam.updateMatrixWorld();
    var mx=0, hi=-9, lo=9;
    for(k=0;k<pts.length;k++){
      v.set(pts[k][0],pts[k][1],pts[k][2]*s).project(cam);
      mx=Math.max(mx,Math.abs(v.x)); hi=Math.max(hi,v.y); lo=Math.min(lo,v.y);
    }
    tz-=(hi+lo)/2*d*0.25;                                   // centra en vertical
    d*=1+(Math.max(mx,(hi-lo)/2)/0.985-1)*0.9;              // ajusta la distancia
  }
};

Board3D.prototype._buildBoard=function(){
  var g=new THREE.Group();
  // marco/base de nogal, con las coordenadas
  var base=new THREE.Mesh(G.gBase,G.frame);
  base.position.y=-0.25; base.receiveShadow=true; g.add(base);
  var lip=new THREE.Mesh(G.gLip,G.lip);
  lip.position.y=0.02; lip.receiveShadow=true; g.add(lip);
  this.coord=new THREE.Mesh(G.gPlano,letras(this.flip)); this.coord.position.y=0.012; this.coord.visible=this.conLetras; g.add(this.coord);
  this._ponCoord();
  // 64 casillas
  this.tiles={}; this.tileMeshes=[];
  for(var r=0;r<8;r++)for(var c=0;c<8;c++){
    var mat=((r+c)%2===0)?G.light:G.dark;
    var t=new THREE.Mesh(G.gTile,mat);
    t.position.set(c-3.5,0.12,r-3.5); t.receiveShadow=true;
    t.userData={r:r,c:c};
    g.add(t); this.tiles[r+'-'+c]=t; this.tileMeshes.push(t);
  }
  this.scene.add(g); this.boardGroup=g;
};

Board3D.prototype._ponCoord=function(){ this.coord.material=letras(this.flip); this.coord.rotation.y=this.flip?Math.PI:0; };

/* posición 3D del centro de una casilla (sobre la superficie) */
Board3D.prototype._pos=function(r,c){ return new THREE.Vector3(c-3.5,0.18,r-3.5); };

Board3D.prototype.render=function(){
  // piezas: se recolocan; las mallas son compartidas (ver pieces3d.js)
  var pg=this.pieceGroup; pg.clear();
  this.pieceMeshes={};
  var b=this.state.board;
  for(var r=0;r<8;r++)for(var c=0;c<8;c++){
    var code=b[r][c]; if(!code) continue;
    var type=code.toLowerCase();
    var m=new THREE.Mesh(Pieces3D.geometry(type), code===type?G.black:G.white);
    var p=this._pos(r,c); m.position.set(p.x,0.18,p.z);
    m.scale.setScalar(1.12);
    m.castShadow=m.receiveShadow=true;
    m.userData={r:r,c:c};
    // giro respecto a quien mira: caballo de tres cuartos, corte del alfil a la vista
    m.rotation.y=(this.flip?Math.PI:0)+(type==='n'?Math.PI+0.50:type==='b'?-0.75:0);
    pg.add(m); this.pieceMeshes[r+'-'+c]=m;
  }
  this.accesible.lee();
  this._renderMarks();
};

Board3D.prototype._renderMarks=function(){
  var mg=this.markGroup;
  mg.children.forEach(function(ch){ if(ch.material.map) ch.material.map.dispose(); ch.material.dispose(); }); mg.clear();
  var self=this;
  function pon(geo,r,c,y,color,a){
    var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:a,depthWrite:false}));
    var p=self._pos(r,c); m.position.set(p.x,y,p.z); mg.add(m);
  }
  function tint(r,c,color,a){ pon(G.gTile,r,c,0.19,color,a); }
  function disc(r,c){ pon(G.gDisc,r,c,0.27,0x2f6b45,0.95); }
  function aro(r,c){ pon(G.gRing,r,c,0.262,COL.check,0.95); }      // rodea a la pieza que se puede capturar
  if(this.lastMove){ tint(this.lastMove.from[0],this.lastMove.from[1],COL.last,0.42);
    tint(this.lastMove.to[0],this.lastMove.to[1],COL.last,0.42); }
  var st=Chess.status(this.state);
  if(st.check||st.result==='checkmate'){
    var K=(this.state.turn==='w')?'K':'k', b=this.state.board;
    for(var r=0;r<8;r++)for(var c=0;c<8;c++) if(b[r][c]===K) tint(r,c,COL.check,0.55);
  }
  if(this.sel){ tint(this.sel[0],this.sel[1],COL.sel,0.55);
    this.legal.forEach(function(m){ (m.capture||m.ep?aro:disc)(m.to[0],m.to[1]); }); }
  var M=this.marcas||{}, pinta={sel:function(r,c){ tint(r,c,COL.sel,0.55); },hint:disc,cap:aro,
    amb:function(r,c){ tint(r,c,0xE9A73C,0.78); },mal:function(r,c){ tint(r,c,0xC8392B,0.72); },info:function(r,c){ tint(r,c,0x2f7fc4,0.66); }};
  Object.keys(M).forEach(function(k){ if(pinta[k]) M[k].forEach(function(x){ x=ChessBoard.casilla(x); pinta[k](x[0],x[1]); }); });
  Object.keys(M.texto||{}).forEach(function(q){ var x=ChessBoard.casilla(q); mg.add(rotulo(M.texto[q],this._pos(x[0],x[1]),this.flip)); },this);
  (M.flecha||[]).forEach(function(a){
    var f=ChessBoard.casilla(a[0]), t=ChessBoard.casilla(a[1]); f=this._pos(f[0],f[1]); t=this._pos(t[0],t[1]);
    var L=f.distanceTo(t), mat=new THREE.MeshBasicMaterial({color:0xE9A73C}), g=new THREE.Group();
    var p=new THREE.Mesh(G.gCaja,mat), c=new THREE.Mesh(G.gCono,mat);
    p.scale.set(0.15,0.05,L-0.5); p.position.z=(L-0.5)/2; c.position.z=L-0.3; g.add(p,c);
    g.position.set(f.x,0.34,f.z); g.rotation.y=Math.atan2(t.x-f.x,t.z-f.z); g.material=mat; mg.add(g);
  },this);
  if(this.foco) tint(this.foco[0],this.foco[1],0x2f7fc4,0.6);
  this._draw();
};

/* ---------- interacción (misma lógica que board.js) ---------- */
Board3D.prototype._onPointer=function(e){
  if(!this.interactive || this.pendingPromo || this._animating) return;
  var rect=this.canvas.getBoundingClientRect();
  this.ptr.x=((e.clientX-rect.left)/rect.width)*2-1;
  this.ptr.y=-((e.clientY-rect.top)/rect.height)*2+1;
  this.ray.setFromCamera(this.ptr,this.cam);
  // Se puede tocar la casilla o la pieza misma (que tapa casillas de atrás).
  // Si la casilla tocada es un destino válido, esa manda.
  var tile=this.ray.intersectObjects(this.tileMeshes,false)[0];
  var piece=this.ray.intersectObjects(this.pieceGroup.children,false)[0];
  var t=tile&&tile.object.userData, ok=t && this.sel &&
    this.legal.some(function(m){ return m.to[0]===t.r&&m.to[1]===t.c; });
  var ud=ok ? t : (piece ? piece.object.userData : t);
  if(ud) this._click(ud.r,ud.c);
};
Board3D.prototype._click=function(r,c){
  if(!this.interactive || this.pendingPromo || this._animating) return;
  this.marcas=null;
  var st=Chess.status(this.state); if(st.over){ this.render(); return; }
  var b=this.state.board, p=b[r][c];
  if(this.allowedSide && this.state.turn!==this.allowedSide) return;
  if(this.sel){
    var match=this.legal.filter(function(m){return m.to[0]===r&&m.to[1]===c;});
    if(match.length){
      if(match.length>1 && match[0].promotion){ this.pendingPromo={options:match}; this.promoEl.classList.add('on'); return; }
      this._apply(match[0]); return;
    }
    if(p && Chess.colorOf(p)===this.state.turn){ this._select(r,c); return; }
    this.sel=null; this.legal=[]; this.render(); return;
  }
  if(p && Chess.colorOf(p)===this.state.turn) this._select(r,c);
};
Board3D.prototype._doPromo=function(piece){
  if(!this.pendingPromo) return;
  var mv=this.pendingPromo.options.filter(function(m){return m.promotion===piece;})[0];
  this.pendingPromo=null; this.promoEl.classList.remove('on');
  if(mv) this._apply(mv);
};
Board3D.prototype._select=function(r,c){
  this.sel=[r,c];
  this.legal=Chess.legalMoves(this.state).filter(function(m){return m.from[0]===r&&m.from[1]===c;});
  this.render();
};
Board3D.prototype._apply=function(mv){
  if(this.onDrop && this.onDrop(mv,this.state)===false){ this.sel=null; this.legal=[]; this.render(); return; }
  var san=Chess.toSAN(this.state,mv), self=this;
  this._animate(mv,function(){
    self.state=Chess.makeMove(self.state,mv);
    self.lastMove=mv; self.sel=null; self.legal=[];
    self.render(); self.accesible.anuncia(san,self.state); self.onMove(mv,san,self.state);
  });
};

var REDUCE = typeof matchMedia!=='undefined' && matchMedia('(prefers-reduced-motion:reduce)').matches;
Board3D.prototype._animate=function(mv,commit){
  var mesh=this.pieceMeshes[mv.from[0]+'-'+mv.from[1]];
  if(REDUCE || !mesh){ commit(); return; }
  this._animating=true; this.sel=null; this.legal=[]; this._renderMarks();
  var self=this, from=this._pos(mv.from[0],mv.from[1]), to=this._pos(mv.to[0],mv.to[1]);
  // la pieza capturada sale y, en el enroque, la torre acompaña al rey
  var fila=mv.to[0], K=mv.castle==='K', quita=(mv.capture||mv.ep) && this.pieceMeshes[(mv.ep?mv.from[0]:fila)+'-'+mv.to[1]],
      torre=mv.castle && this.pieceMeshes[fila+'-'+(K?7:0)], x0=torre&&torre.position.x, x1=torre&&this._pos(fila,K?5:3).x;
  var t0=performance.now(), dur=220;
  (function step(now){
    if(self._dead) return;
    var k=Math.min(1,(now-t0)/dur), e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    mesh.position.x=from.x+(to.x-from.x)*e;
    mesh.position.z=from.z+(to.z-from.z)*e;
    mesh.position.y=0.18+Math.sin(k*Math.PI)*0.35;       // pequeño salto
    if(quita) quita.scale.setScalar(1.12*Math.max(.01,1-k*1.3));
    if(torre) torre.position.x=x0+(x1-x0)*e;
    self._draw();
    if(k<1){ requestAnimationFrame(step); }
    else { self._animating=false; commit(); }
  })(t0);
};

/* ---------- API compatible con ChessBoard ---------- */
Board3D.prototype.setState=function(fen){
  this.state=Chess.parseFEN(fen); this.sel=null; this.legal=[]; this.lastMove=null; this.marcas=null;
  this.pendingPromo=null; this.promoEl.classList.remove('on'); this.render();
};
Board3D.prototype.applyMove=function(mv,cb){
  var self=this, san=this.interactive?Chess.toSAN(this.state,mv):'';
  this._animate(mv,function(){
    self.state=Chess.makeMove(self.state,mv); self.lastMove=mv; self.sel=null; self.legal=[];
    self.render(); if(san) self.accesible.anuncia(san,self.state); if(cb) cb();
  });
};
Board3D.prototype.setFlip=function(v){ this.flip=!!v; this._placeCam(); this._placeKey(); this._ponCoord(); this.render(); };
Board3D.prototype.marca=function(m){ this.marcas=m||null; this.render(); };
/* pistas: elige la pieza y muestra todas sus jugadas o solo la sugerida */
Board3D.prototype.senala=function(mv,conDestino){
  this._select(mv.from[0],mv.from[1]);
  if(conDestino){ this.legal=[mv]; this.render(); }
};
Board3D.prototype.lock=function(v){ this.interactive=!v; };

/* ajusta el lienzo al tamaño en pantalla; dice si cambió */
Board3D.prototype._mide=function(){
  var W=this.box.clientWidth; if(!W) return false;
  var px=Math.round(W*Math.min(global.devicePixelRatio||1,2));
  if(px===this.canvas.width) return false;
  this.canvas.width=this.canvas.height=px; return true;
};
Board3D.prototype._resize=function(){ if(this._mide()) this._pinta(); };
/* dibuja en el motor común y copia el resultado a este tablero */
Board3D.prototype._pinta=function(){
  var n=this.canvas.width, r=G.r;
  if(n>G.lado){ G.lado=n; r.setSize(n,n,false); }
  r.setViewport(0,0,n,n); r.setScissor(0,0,n,n); r.setScissorTest(true);
  r.render(this.scene,this.cam);
  this.ctx.clearRect(0,0,n,n);
  this.ctx.drawImage(r.domElement,0,G.lado-n,n,n,0,0,n,n);
};
/* pide un dibujo para el próximo cuadro (uno solo, aunque se pida varias veces) */
Board3D.prototype._draw=function(){
  var self=this;
  if(this._raf||this._dead) return;
  this._raf=requestAnimationFrame(function(){ self._raf=0; if(!self._dead) self._pinta(); });
};
Board3D.prototype.destroy=function(){
  this._dead=true; cancelAnimationFrame(this._raf);
  if(this._ro) this._ro.disconnect();
  var i=vivos.indexOf(this); if(i>=0) vivos.splice(i,1);
  if(this.key.shadow.map) this.key.shadow.map.dispose();
  if(!vivos.length) Pieces3D.release();
  this.box.classList.remove('cb3d');
  this.box.innerHTML='';
};
/* milisegundos que tarda un dibujo, medidos de verdad en este equipo */
Board3D.prototype.tarda=function(){
  var gl=G.r.getContext(), px=new Uint8Array(4), t=0, i;
  for(i=0;i<4;i++){
    if(i===1) t=performance.now();         // el primero prepara los materiales: no cuenta
    this._pinta(); gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
  }
  return (performance.now()-t)/3;
};

/* «cuarto» sencillo con una ventana y una lámpara, solo para los reflejos */
function studio(renderer){
  var sc=new THREE.Scene(), box=new THREE.BoxGeometry(1,1,1);
  function add(color,x,y,z,w,h,d,side){
    var m=new THREE.Mesh(box,new THREE.MeshBasicMaterial({color:color,side:side||THREE.FrontSide}));
    m.position.set(x,y,z); m.scale.set(w,h,d); sc.add(m);
  }
  add(0x3a2f26,0,0,0,20,20,20,THREE.BackSide);
  add(new THREE.Color(9,8,6.6),-7,7,3,0.4,5,6);
  add(new THREE.Color(5,4.2,3.2),5,8,-5,5,0.4,3);
  var pm=new THREE.PMREMGenerator(renderer), rt=pm.fromScene(sc,0.03);
  pm.dispose(); box.dispose();
  return rt;
}

/* ¿puede este equipo con WebGL? (prueba real de contexto) */
Board3D.canRun=function(){
  try{
    var c=document.createElement('canvas');
    var gl=c.getContext('webgl2')||c.getContext('webgl');
    return !!gl;
  }catch(e){ return false; }
};

global.Board3D=Board3D;
})(typeof window!=='undefined'?window:this);
