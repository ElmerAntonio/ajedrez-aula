/* ============================================================
   Ajedrez en el Aula · Tablero 3D real (WebGL con Three.js)
   ------------------------------------------------------------
   Componente OPCIONAL, intercambiable con ChessBoard (board.js):
   expone la misma superficie (state, render, applyMove, setFlip,
   onMove...) para que el explorador lo use igual que el plano.
   Se carga SOLO en equipos capaces (ver detección en la página);
   si WebGL falla, la página vuelve al tablero plano.
   Sin modelos externos: las piezas se tornean con LatheGeometry
   y el caballo se extruye de una silueta. Fondo transparente para
   dejar ver el foco de lámpara del CSS. Piezas marfil/nogal.
   ============================================================ */
(function(global){
'use strict';
var THREE = global.THREE;

/* ---- paleta (misma que el tablero plano "walnut") ---- */
var COL = {
  light:0xefe3c9, dark:0xa9774a,
  frame:0x4a3120, frameDark:0x2a1c12,
  white:0xf4ead2, black:0x3a2a1d,
  sel:0xff5b35, hint:0x6fa37c, last:0xe9c98f, check:0xc8503c
};

/* ---- perfiles de torneado (radio, altura) por tipo ---- */
function V(x,y){ return new THREE.Vector2(x,y); }
function baseProfile(top){            // base torneada común
  return [V(0.001,0),V(0.40,0),V(0.40,0.05),V(0.33,0.08),V(0.30,0.11),
          V(0.31,0.15),V(0.24,0.20),V(0.18,0.25)].concat(top);
}
var PROFILE = {
  p:function(){ return baseProfile([V(0.15,0.30),V(0.12,0.34),V(0.17,0.40),
        V(0.165,0.46),V(0.12,0.50),V(0.001,0.50)]); },               // peón (bola arriba via esfera)
  r:function(){ return baseProfile([V(0.17,0.32),V(0.165,0.52),V(0.20,0.56),
        V(0.225,0.58),V(0.225,0.66),V(0.001,0.66)]); },              // torre (almenas aparte)
  b:function(){ return baseProfile([V(0.145,0.34),V(0.135,0.52),V(0.175,0.58),
        V(0.155,0.64),V(0.10,0.72),V(0.055,0.78),V(0.001,0.80)]); }, // alfil (finial aparte)
  q:function(){ return baseProfile([V(0.165,0.34),V(0.145,0.58),V(0.185,0.66),
        V(0.225,0.74),V(0.20,0.82),V(0.14,0.88),V(0.001,0.90)]); },  // dama (corona aparte)
  k:function(){ return baseProfile([V(0.175,0.34),V(0.15,0.60),V(0.195,0.70),
        V(0.235,0.80),V(0.20,0.90),V(0.15,0.96),V(0.10,1.00),V(0.001,1.02)]); } // rey (cruz aparte)
};

/* ---- silueta del caballo, vista de perfil (x=frente, y=altura) ----
   Traza la cabeza de caballo sobre un pedestal: pecho, mandíbula, hocico,
   frente, orejas, nuca y crin bajando por detrás. */
var KNIGHT_PTS = [
  [-0.28,0.00],[0.32,0.00],[0.32,0.08],[0.12,0.12],   // pedestal + pecho
  [0.18,0.26],[0.26,0.40],[0.40,0.48],[0.48,0.55],    // cuello, mandíbula, hocico
  [0.45,0.62],[0.33,0.63],[0.30,0.74],                // nariz, cara, frente
  [0.36,0.90],[0.22,0.80],[0.18,0.92],[0.08,0.82],    // orejas
  [-0.04,0.78],[-0.16,0.66],[-0.24,0.48],             // nuca + crin (suave)
  [-0.22,0.30],[-0.26,0.14]                           // cuello trasero al pedestal
];

function lathe(points, seg){
  return new THREE.LatheGeometry(points, seg||40);
}

/* construye el grupo-pieza (geometría + accesorios) para un tipo */
function buildPiece(type, material){
  var g = new THREE.Group();
  if(type==='n'){                                   // caballo extruido (mira a la cámara)
    var shape=new THREE.Shape();
    KNIGHT_PTS.forEach(function(p,i){ i?shape.lineTo(p[0],p[1]):shape.moveTo(p[0],p[1]); });
    shape.closePath();
    var geo=new THREE.ExtrudeGeometry(shape,{depth:0.30,bevelEnabled:true,
      bevelThickness:0.04,bevelSize:0.04,bevelSegments:2,steps:1});
    geo.center(); geo.computeBoundingBox();
    var h=geo.boundingBox.max.y-geo.boundingBox.min.y;
    var m=new THREE.Mesh(geo,material); m.position.y=h/2;  // base apoyada en el tablero
    meshShadow(m); g.add(m);
    return g;
  }
  var body=new THREE.Mesh(lathe(PROFILE[type]()),material); meshShadow(body); g.add(body);
  if(type==='p'){ var ball=new THREE.Mesh(new THREE.SphereGeometry(0.135,20,16),material);
    ball.position.y=0.60; meshShadow(ball); g.add(ball); }
  if(type==='b'){ var fin=new THREE.Mesh(new THREE.SphereGeometry(0.06,16,12),material);
    fin.position.y=0.83; meshShadow(fin); g.add(fin); }
  if(type==='r'){ for(var i=0;i<6;i++){ var a=i/6*Math.PI*2;
      var mer=new THREE.Mesh(new THREE.BoxGeometry(0.07,0.09,0.07),material);
      mer.position.set(Math.cos(a)*0.175,0.70,Math.sin(a)*0.175); meshShadow(mer); g.add(mer);} }
  if(type==='q'){ for(var j=0;j<7;j++){ var aj=j/7*Math.PI*2;
      var pt=new THREE.Mesh(new THREE.SphereGeometry(0.045,12,10),material);
      pt.position.set(Math.cos(aj)*0.17,0.93,Math.sin(aj)*0.17); meshShadow(pt); g.add(pt);}
      var orb=new THREE.Mesh(new THREE.SphereGeometry(0.055,14,12),material); orb.position.y=0.95; meshShadow(orb); g.add(orb); }
  if(type==='k'){ var v=new THREE.Mesh(new THREE.BoxGeometry(0.06,0.20,0.06),material); v.position.y=1.12; meshShadow(v); g.add(v);
      var h=new THREE.Mesh(new THREE.BoxGeometry(0.15,0.06,0.06),material); h.position.y=1.14; meshShadow(h); g.add(h); }
  return g;
}
function meshShadow(m){ m.castShadow=true; m.receiveShadow=false; }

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
  this.promoEl={classList:{add:function(){},remove:function(){}}}; // compat con el explorador
  this.pieceMeshes={}; this.marks=[];
  this._raf=0; this._animating=false;
  this._buildScene();
  this.render();
  this._loop();
}

Board3D.prototype._buildScene=function(){
  var self=this, box=this.box;
  box.classList.add('cb','cb3d');
  box.innerHTML='';
  var cv=document.createElement('canvas'); cv.className='cb3d-canvas';
  cv.setAttribute('role','img');
  cv.setAttribute('aria-label','Tablero de ajedrez en 3D');
  box.appendChild(cv); this.canvas=cv;

  var W=box.clientWidth||480, H=W;
  var renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(global.devicePixelRatio||1,2));
  renderer.setSize(W,H,false);
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  if('outputColorSpace' in renderer) renderer.outputColorSpace=THREE.SRGBColorSpace;
  this.renderer=renderer;

  var scene=new THREE.Scene(); this.scene=scene;
  var cam=new THREE.PerspectiveCamera(40,1,0.1,100); this.cam=cam;
  this._placeCam();

  // luces cálidas (lámpara)
  scene.add(new THREE.HemisphereLight(0xfff0d8,0x2a1c12,0.55));
  var amb=new THREE.AmbientLight(0xffffff,0.25); scene.add(amb);
  var key=new THREE.DirectionalLight(0xfff1dc,1.5);
  key.position.set(-4,8,5); key.castShadow=true;
  key.shadow.mapSize.set(1024,1024);
  key.shadow.camera.left=-7; key.shadow.camera.right=7;
  key.shadow.camera.top=7; key.shadow.camera.bottom=-7;
  key.shadow.camera.near=1; key.shadow.camera.far=30; key.shadow.bias=-0.0015;
  scene.add(key);
  var fill=new THREE.DirectionalLight(0xffd9a8,0.35); fill.position.set(5,4,-3); scene.add(fill);

  this._buildBoard();

  // materiales de pieza (reutilizados)
  this.matWhite=new THREE.MeshStandardMaterial({color:COL.white,roughness:0.42,metalness:0.02});
  this.matBlack=new THREE.MeshStandardMaterial({color:COL.black,roughness:0.40,metalness:0.04});
  this.pieceGroup=new THREE.Group(); scene.add(this.pieceGroup);
  this.markGroup=new THREE.Group(); scene.add(this.markGroup);

  // interacción
  this.ray=new THREE.Raycaster(); this.ptr=new THREE.Vector2();
  if(this.interactive) cv.addEventListener('pointerdown',function(e){ self._onPointer(e); });

  // redimensionar
  this._ro=new ResizeObserver(function(){ self._resize(); });
  this._ro.observe(box);
};

Board3D.prototype._placeCam=function(){
  // cámara del lado que mira (blancas por defecto; al voltear, del otro lado)
  var s=this.flip?-1:1;
  this.cam.position.set(0,7.6,7.4*s);
  this.cam.up.set(0,1,0);
  this.cam.lookAt(0,0.2,0);
};

Board3D.prototype._buildBoard=function(){
  var g=new THREE.Group();
  // marco/base de nogal
  var frameMat=new THREE.MeshStandardMaterial({color:COL.frame,roughness:0.6,metalness:0.05});
  var base=new THREE.Mesh(new THREE.BoxGeometry(9.2,0.5,9.2),frameMat);
  base.position.y=-0.25; base.receiveShadow=true; g.add(base);
  var lip=new THREE.Mesh(new THREE.BoxGeometry(8.5,0.18,8.5),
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
  // piezas: reconstruir
  var pg=this.pieceGroup;
  while(pg.children.length){ var ch=pg.children.pop(); disposeGroup(ch); }
  this.pieceMeshes={};
  var b=this.state.board;
  for(var r=0;r<8;r++)for(var c=0;c<8;c++){
    var code=b[r][c]; if(!code) continue;
    var white=(code===code.toUpperCase());
    var grp=buildPiece(code.toLowerCase(), white?this.matWhite:this.matBlack);
    var p=this._pos(r,c); grp.position.set(p.x,0.18,p.z);
    grp.scale.setScalar(0.86);              // deja aire entre piezas vecinas
    // el caballo (silueta plana) se orienta de cara a la cámara fija (~45°)
    // para que la silueta del perfil se vea nítida y no escorzada
    if(code.toLowerCase()==='n') grp.rotation.x=(this.flip?1:-1)*(Math.PI/4);
    pg.add(grp); this.pieceMeshes[r+'-'+c]=grp;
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
};

/* ---------- interacción (misma lógica que board.js) ---------- */
Board3D.prototype._onPointer=function(e){
  if(!this.interactive || this.pendingPromo || this._animating) return;
  var rect=this.canvas.getBoundingClientRect();
  this.ptr.x=((e.clientX-rect.left)/rect.width)*2-1;
  this.ptr.y=-((e.clientY-rect.top)/rect.height)*2+1;
  this.ray.setFromCamera(this.ptr,this.cam);
  var hit=this.ray.intersectObjects(this.tileMeshes,false);
  if(!hit.length) return;
  var ud=hit[0].object.userData;
  this._click(ud.r,ud.c);
};
Board3D.prototype._click=function(r,c){
  var st=Chess.status(this.state); if(st.over) return;
  var b=this.state.board, p=b[r][c];
  if(this.allowedSide && this.state.turn!==this.allowedSide) return;
  if(this.sel){
    var match=this.legal.filter(function(m){return m.to[0]===r&&m.to[1]===c;});
    if(match.length){
      if(match.length>1 && match[0].promotion){ this._apply(match.filter(function(m){return m.promotion==='q';})[0]||match[0]); return; }
      this._apply(match[0]); return;
    }
    if(p && Chess.colorOf(p)===this.state.turn){ this._select(r,c); return; }
    this.sel=null; this.legal=[]; this.render(); return;
  }
  if(p && Chess.colorOf(p)===this.state.turn) this._select(r,c);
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
  var t0=performance.now(), dur=200;
  (function step(now){
    var k=Math.min(1,(now-t0)/dur), e=k<0.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
    mesh.position.x=from.x+(to.x-from.x)*e;
    mesh.position.z=from.z+(to.z-from.z)*e;
    mesh.position.y=0.18+Math.sin(k*Math.PI)*0.35;       // pequeño salto
    if(k<1){ requestAnimationFrame(step); }
    else { self._animating=false; commit(); }
  })(t0);
};

/* ---------- API compatible con ChessBoard ---------- */
Board3D.prototype.setState=function(fen){
  this.state=Chess.parseFEN(fen); this.sel=null; this.legal=[]; this.lastMove=null;
  this.pendingPromo=null; this.render();
};
Board3D.prototype.applyMove=function(mv,cb){
  var self=this;
  this._animate(mv,function(){
    self.state=Chess.makeMove(self.state,mv); self.lastMove=mv; self.sel=null; self.legal=[];
    self.render(); if(cb) cb();
  });
};
Board3D.prototype.setFlip=function(v){ this.flip=!!v; this._placeCam(); this.render(); };
Board3D.prototype.lock=function(v){ this.interactive=!v; };

Board3D.prototype._resize=function(){
  var W=this.box.clientWidth||480; if(!W) return;
  this.renderer.setSize(W,W,false);
  this.cam.aspect=1; this.cam.updateProjectionMatrix();
};
Board3D.prototype._loop=function(){
  var self=this;
  (function frame(){ self._raf=requestAnimationFrame(frame); self.renderer.render(self.scene,self.cam); })();
};
Board3D.prototype.destroy=function(){
  cancelAnimationFrame(this._raf);
  if(this._ro) this._ro.disconnect();
  try{ this.renderer.dispose(); }catch(e){}
  this.box.classList.remove('cb3d');
  this.box.innerHTML='';
};

function disposeGroup(g){ g.traverse(function(o){ if(o.geometry)o.geometry.dispose(); }); }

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
