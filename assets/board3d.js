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
  this.sel=null; this.legal=[]; this.lastMove=null;
  this.pendingPromo=null;
  this.pieceMeshes={}; this.marks=[];
  this._raf=0; this._animating=false; this._dead=false;
  this._buildScene();
  this.render();
}

Board3D.prototype._buildScene=function(){
  var self=this, box=this.box;
  box.classList.add('cb','cb3d');
  box.innerHTML='';
  var cv=document.createElement('canvas'); cv.className='cb3d-canvas';
  cv.setAttribute('role','img');
  cv.setAttribute('aria-label',global.AA&&AA.t?AA.t('Tablero de ajedrez en 3D'):'Tablero de ajedrez en 3D');
  box.appendChild(cv); this.canvas=cv;
  // capa de coronación, igual que en el tablero plano
  var promo=document.createElement('div'), opts=document.createElement('div');
  promo.className='promo'; opts.className='opts';
  [['q','\u265b'],['r','\u265c'],['b','\u265d'],['n','\u265e']].forEach(function(p){
    var b=document.createElement('button'); b.type='button'; b.textContent=p[1];
    b.addEventListener('click',function(){ self._doPromo(p[0]); });
    opts.appendChild(b);
  });
  promo.appendChild(opts); box.appendChild(promo); this.promoEl=promo;

  var W=box.clientWidth||480, H=W;
  var renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));
  renderer.setSize(W,H,false);
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  if('outputColorSpace' in renderer) renderer.outputColorSpace=THREE.SRGBColorSpace;
  this.renderer=renderer;

  var scene=new THREE.Scene(); this.scene=scene;
  var cam=new THREE.PerspectiveCamera(26,1,1,60); this.cam=cam;
  this._placeCam();

  // luces cálidas (lámpara)
  scene.add(new THREE.HemisphereLight(0xfff0d8,0x2a1c12,0.55));
  var amb=new THREE.AmbientLight(0xffffff,0.25); scene.add(amb);
  var key=new THREE.DirectionalLight(0xfff1dc,1.5);
  this.key=key; key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.left=-7; key.shadow.camera.right=7;
  key.shadow.camera.top=7; key.shadow.camera.bottom=-7;
  key.shadow.camera.near=1; key.shadow.camera.far=30; key.shadow.bias=-0.0015;
  scene.add(key); this._placeKey();
  var fill=new THREE.DirectionalLight(0xffd9a8,0.35); fill.position.set(5,4,-3); scene.add(fill);

  this._buildBoard();

  // materiales de pieza (reutilizados)
  // el reflejo del «cuarto» da volumen a las negras sin aclararlas
  this._env=studio(renderer);
  this.matWhite=new THREE.MeshStandardMaterial({color:COL.white,roughness:0.38,envMap:this._env.texture,envMapIntensity:0.35});
  this.matBlack=new THREE.MeshStandardMaterial({color:COL.black,roughness:0.30,envMap:this._env.texture,envMapIntensity:0.55});
  this.pieceGroup=new THREE.Group(); scene.add(this.pieceGroup);
  this.markGroup=new THREE.Group(); scene.add(this.markGroup);

  // interacción
  this.ray=new THREE.Raycaster(); this.ptr=new THREE.Vector2();
  if(this.interactive) cv.addEventListener('pointerdown',function(e){ self._onPointer(e); });

  // redimensionar
  this._ro=new ResizeObserver(function(){ self._resize(); });
  this._ro.observe(box);
};

/* la lámpara acompaña a quien mira: las piezas se ven igual al voltear */
Board3D.prototype._placeKey=function(){
  var s=this.flip?-1:1; this.key.position.set(-4*s,8,5*s);
};
/* coloca la cámara del lado que mira y la acerca hasta que el tablero
   entero (marco y piezas del fondo) quepa justo en el cuadro */
Board3D.prototype._placeCam=function(){
  var s=this.flip?-1:1, cam=this.cam, EL=0.94;             // EL: altura del ojo (~54°)
  var pts=[[-4.42,-0.3,4.42],[4.42,-0.3,4.42],[-4.42,0,-4.42],[4.42,0,-4.42],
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
  // marco/base de nogal
  var frameMat=new THREE.MeshStandardMaterial({color:COL.frame,roughness:0.6,metalness:0.05});
  var base=new THREE.Mesh(new THREE.BoxGeometry(8.8,0.5,8.8),frameMat);
  base.position.y=-0.25; base.receiveShadow=true; g.add(base);
  var lip=new THREE.Mesh(new THREE.BoxGeometry(8.3,0.18,8.3),
      new THREE.MeshStandardMaterial({color:COL.frameDark,roughness:0.55}));
  lip.position.y=0.02; lip.receiveShadow=true; g.add(lip);
  // 64 casillas
  var lm=new THREE.MeshStandardMaterial({color:COL.light,roughness:0.5});
  var dm=new THREE.MeshStandardMaterial({color:COL.dark,roughness:0.5});
  this.tileGeo=new THREE.BoxGeometry(0.98,0.12,0.98);
  this.tiles={}; this.tileMeshes=[];
  for(var r=0;r<8;r++)for(var c=0;c<8;c++){
    var mat=((r+c)%2===0)?lm:dm;
    var t=new THREE.Mesh(this.tileGeo,mat);
    t.position.set(c-3.5,0.12,r-3.5); t.receiveShadow=true;
    t.userData={r:r,c:c};
    g.add(t); this.tiles[r+'-'+c]=t; this.tileMeshes.push(t);
  }
  this.scene.add(g); this.boardGroup=g;
};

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
    var m=new THREE.Mesh(Pieces3D.geometry(type), code===type?this.matBlack:this.matWhite);
    var p=this._pos(r,c); m.position.set(p.x,0.18,p.z);
    m.scale.setScalar(1.12);
    m.castShadow=m.receiveShadow=true;
    m.userData={r:r,c:c};
    // giro respecto a quien mira: caballo de tres cuartos, corte del alfil a la vista
    m.rotation.y=(this.flip?Math.PI:0)+(type==='n'?Math.PI+0.50:type==='b'?-0.75:0);
    pg.add(m); this.pieceMeshes[r+'-'+c]=m;
  }
  this._renderMarks();
};

Board3D.prototype._renderMarks=function(){
  var mg=this.markGroup;
  while(mg.children.length){ var ch=mg.children.pop(); if(ch.geometry)ch.geometry.dispose(); }
  var self=this;
  function tint(r,c,color,a){
    var m=new THREE.Mesh(self.tileGeo.clone(),
      new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:a}));
    var p=self._pos(r,c); m.position.set(p.x,0.19,p.z); mg.add(m);
  }
  function disc(r,c,color){
    var m=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.16,0.04,24),
      new THREE.MeshBasicMaterial({color:color,transparent:true,opacity:0.85}));
    var p=self._pos(r,c); m.position.set(p.x,0.22,p.z); mg.add(m);
  }
  if(this.lastMove){ tint(this.lastMove.from[0],this.lastMove.from[1],COL.last,0.42);
    tint(this.lastMove.to[0],this.lastMove.to[1],COL.last,0.42); }
  var st=Chess.status(this.state);
  if(st.check||st.result==='checkmate'){
    var K=(this.state.turn==='w')?'K':'k', b=this.state.board;
    for(var r=0;r<8;r++)for(var c=0;c<8;c++) if(b[r][c]===K) tint(r,c,COL.check,0.55);
  }
  if(this.sel){ tint(this.sel[0],this.sel[1],COL.sel,0.55);
    this.legal.forEach(function(m){ disc(m.to[0],m.to[1], (m.capture||m.ep)?COL.sel:COL.hint); }); }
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
  var st=Chess.status(this.state); if(st.over) return;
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
    self.render(); self.onMove(mv,san,self.state);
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
  this.state=Chess.parseFEN(fen); this.sel=null; this.legal=[]; this.lastMove=null;
  this.pendingPromo=null; this.promoEl.classList.remove('on'); this.render();
};
Board3D.prototype.applyMove=function(mv,cb){
  var self=this;
  this._animate(mv,function(){
    self.state=Chess.makeMove(self.state,mv); self.lastMove=mv; self.sel=null; self.legal=[];
    self.render(); if(cb) cb();
  });
};
Board3D.prototype.setFlip=function(v){ this.flip=!!v; this._placeCam(); this._placeKey(); this.render(); };
/* pistas: elige la pieza y muestra todas sus jugadas o solo la sugerida */
Board3D.prototype.senala=function(mv,conDestino){
  this._select(mv.from[0],mv.from[1]);
  if(conDestino){ this.legal=[mv]; this.render(); }
};
Board3D.prototype.lock=function(v){ this.interactive=!v; };

Board3D.prototype._resize=function(){
  var W=this.box.clientWidth||480; if(!W) return;
  this.renderer.setSize(W,W,false);
  this._draw();
};
/* pide un dibujo para el próximo cuadro (uno solo, aunque se pida varias veces) */
Board3D.prototype._draw=function(){
  var self=this;
  if(this._raf||this._dead) return;
  this._raf=requestAnimationFrame(function(){
    self._raf=0; if(!self._dead) self.renderer.render(self.scene,self.cam);
  });
};
Board3D.prototype.destroy=function(){
  this._dead=true; cancelAnimationFrame(this._raf);
  if(this._ro) this._ro.disconnect();
  try{ Pieces3D.release(); this._env.dispose(); this.renderer.dispose(); }catch(e){}
  this.box.classList.remove('cb3d');
  this.box.innerHTML='';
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
