/* ============================================================
   Ajedrez en el Aula · Piezas 3D (estilo Staunton)
   ------------------------------------------------------------
   Modelos propios, creados por código: no hay archivos externos
   que descargar ni licencias de terceros.
   - Peón, torre, alfil, dama y rey: torneados a partir de un perfil
     con molduras, como en un torno de madera.
   - Caballo y mitra del alfil: esculpidos con volúmenes que se funden
     entre sí (campo de distancias) y convertidos en malla al abrir.
   Cada tipo se construye UNA vez y se comparte entre todas las piezas
   iguales, para que el celular trabaje lo menos posible.

   Uso:  Pieces3D.geometry('n')  ->  THREE.BufferGeometry
   Medidas: 1 = lado de una casilla. Base en y=0. El caballo mira a +x.
   ============================================================ */
(function(global){
'use strict';
var THREE = global.THREE;
var SEG = 40;                      // lados del torneado

/* ================= utilidades de malla ================= */

/* une varias geometrías en una sola (una pieza = un solo dibujo en la GPU) */
function merge(list){
  var nv=0, ni=0;
  list.forEach(function(g){
    nv+=g.attributes.position.count;
    ni+=g.index ? g.index.count : g.attributes.position.count;
  });
  var pos=new Float32Array(nv*3), nor=new Float32Array(nv*3), idx=new Uint32Array(ni), v=0, k=0;
  list.forEach(function(g){
    var n=g.attributes.position.count, i;
    pos.set(g.attributes.position.array, v*3);
    nor.set(g.attributes.normal.array, v*3);
    if(g.index){ for(i=0;i<g.index.count;i++) idx[k++]=g.index.array[i]+v; }
    else { for(i=0;i<n;i++) idx[k++]=i+v; }
    v+=n; g.dispose();
  });
  var out=new THREE.BufferGeometry();
  out.setAttribute('position',new THREE.BufferAttribute(pos,3));
  out.setAttribute('normal',new THREE.BufferAttribute(nor,3));
  out.setIndex(new THREE.BufferAttribute(idx,1));
  return out;
}

/* ================= torno: molduras reutilizables ================= */

/* pie de la pieza: canto, toro y garganta. R = radio; termina en (r,y) */
function foot(R, r, y){
  var p=new THREE.Path();
  p.moveTo(0.0001,0); p.lineTo(R-0.014,0);
  p.quadraticCurveTo(R,0,R,0.014); p.lineTo(R,0.050);
  p.quadraticCurveTo(R,0.062,R-0.012,0.064); p.lineTo(R-0.034,0.066);
  p.lineTo(R-0.036,0.072);
  p.bezierCurveTo(R+0.006,0.074,R+0.006,0.140,R-0.046,0.146);
  p.lineTo(R-0.062,0.148); p.lineTo(R-0.064,0.160);
  p.bezierCurveTo(R-0.090,0.215,r+0.012,0.205,r,y);
  return p;
}
/* anillo que sobresale del fuste: de y a y+h con radio r, y vuelve a r2 */
function ring(p, r, y, h, r2){
  p.lineTo(r-h*0.5,y); p.bezierCurveTo(r+h*0.18,y,r+h*0.18,y+h,r-h*0.5,y+h);
  p.lineTo(r2,y+h+0.004);
}
function turn(path, seg){ return new THREE.LatheGeometry(path.getPoints(6), seg||SEG); }

/* ================= escultura: distancias y malla ================= */

function smin(a,b,k){ var h=Math.max(k-Math.abs(a-b),0)/k; return Math.min(a,b)-h*h*k*0.25; }
function smax(a,b,k){ return -smin(-a,-b,k); }
/* cápsula cónica entre a y b (radios ra, rb) */
function cone(x,y,z, ax,ay,az,ra, bx,by,bz,rb){
  var dx=bx-ax, dy=by-ay, dz=bz-az, px=x-ax, py=y-ay, pz=z-az;
  var t=(px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz); t=t<0?0:t>1?1:t;
  px-=dx*t; py-=dy*t; pz-=dz*t;
  return Math.sqrt(px*px+py*py+pz*pz)-(ra+(rb-ra)*t);
}
function ball(x,y,z, cx,cy,cz,r){ x-=cx; y-=cy; z-=cz; return Math.sqrt(x*x+y*y+z*z)-r; }
function ellip(x,y,z, cx,cy,cz, rx,ry,rz){
  x=(x-cx)/rx; y=(y-cy)/ry; z=(z-cz)/rz;
  return (Math.sqrt(x*x+y*y+z*z)-1)*Math.min(rx,ry,rz);
}

/* convierte un campo f(x,y,z)<0 en malla suave ("surface nets") */
function sculpt(f, lo, hi, s){
  var nx=Math.ceil((hi[0]-lo[0])/s)+1, ny=Math.ceil((hi[1]-lo[1])/s)+1, nz=Math.ceil((hi[2]-lo[2])/s)+1;
  var F=new Float32Array(nx*ny*nz), id=new Int32Array(nx*ny*nz).fill(-1);
  var X=1, Y=nx, Z=nx*ny, i,j,k,o;
  for(k=0,o=0;k<nz;k++)for(j=0;j<ny;j++)for(i=0;i<nx;i++,o++)
    F[o]=f(lo[0]+i*s, lo[1]+j*s, lo[2]+k*s);
  var pos=[], nor=[], idx=[], e=s*0.5;
  var C=[0,X,Y,X+Y,Z,X+Z,Y+Z,X+Y+Z];
  var ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(k=0;k<nz-1;k++)for(j=0;j<ny-1;j++)for(i=0;i<nx-1;i++){
    o=i+j*Y+k*Z; var m=0,q;
    for(q=0;q<8;q++) if(F[o+C[q]]<0) m|=1<<q;
    if(m===0||m===255) continue;
    var sx=0,sy=0,sz=0,n=0;
    for(q=0;q<12;q++){
      var a=ED[q][0], b=ED[q][1];
      if(((m>>a)&1)===((m>>b)&1)) continue;
      var va=F[o+C[a]], t=va/(va-F[o+C[b]]);
      sx+=(a&1)+((b&1)-(a&1))*t;
      sy+=((a>>1)&1)+(((b>>1)&1)-((a>>1)&1))*t;
      sz+=(a>>2)+((b>>2)-(a>>2))*t; n++;
    }
    var x=lo[0]+(i+sx/n)*s, y=lo[1]+(j+sy/n)*s, z=lo[2]+(k+sz/n)*s;
    var gx=f(x+e,y,z)-f(x-e,y,z), gy=f(x,y+e,z)-f(x,y-e,z), gz=f(x,y,z+e)-f(x,y,z-e);
    var L=Math.sqrt(gx*gx+gy*gy+gz*gz)||1;
    id[o]=pos.length/3; pos.push(x,y,z); nor.push(gx/L,gy/L,gz/L);
  }
  function quad(a,b,c,d,rev){ if(rev) idx.push(a,c,b,a,d,c); else idx.push(a,b,c,a,c,d); }
  for(k=1;k<nz-1;k++)for(j=1;j<ny-1;j++)for(i=1;i<nx-1;i++){
    o=i+j*Y+k*Z; var v0=F[o]<0;
    if(v0!==(F[o+X]<0)) quad(id[o-Y-Z],id[o-Z],id[o],id[o-Y],!v0);
    if(v0!==(F[o+Y]<0)) quad(id[o-X-Z],id[o-X],id[o],id[o-Z],!v0);
    if(v0!==(F[o+Z]<0)) quad(id[o-X-Y],id[o-Y],id[o],id[o-X],!v0);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));
  g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(nor),3));
  g.setIndex(idx);
  return g;
}

/* ================= las seis piezas ================= */
var BUILD={};

BUILD.p=function(){
  var p=foot(0.285,0.108,0.27);
  p.bezierCurveTo(0.092,0.33,0.080,0.38,0.080,0.43);
  ring(p,0.150,0.435,0.034,0.085);
  p.lineTo(0.078,0.482);
  // cabeza esférica (r=0.128, centro y=0.583)
  p.absarc(0,0.583,0.128,-0.92,-0.1,false); p.absarc(0,0.583,0.128,0.1,Math.PI/2,false);
  return turn(p);
};

BUILD.r=function(){
  var p=foot(0.335,0.190,0.27);
  p.bezierCurveTo(0.165,0.36,0.158,0.44,0.160,0.55);
  ring(p,0.205,0.555,0.032,0.180);
  p.bezierCurveTo(0.182,0.625,0.225,0.625,0.228,0.655);
  p.lineTo(0.230,0.735); p.lineTo(0.226,0.740);
  p.lineTo(0.150,0.740); p.lineTo(0.146,0.736); p.lineTo(0.146,0.705); p.lineTo(0.0001,0.700);
  var parts=[turn(p)], n=6, half=Math.PI/n*0.64, i;
  for(i=0;i<n;i++){                                   // almenas curvas
    var a=i/n*Math.PI*2+Math.PI/n, s=new THREE.Shape();
    s.absarc(0,0,0.222,a-half,a+half,false);
    s.absarc(0,0,0.154,a+half*0.95,a-half*0.95,true);
    s.closePath();
    var g=new THREE.ExtrudeGeometry(s,{depth:0.082,curveSegments:8,bevelEnabled:true,
      bevelThickness:0.008,bevelSize:0.008,bevelSegments:2});
    g.rotateX(-Math.PI/2); g.translate(0,0.738,0); parts.push(g);
  }
  return merge(parts);
};

BUILD.b=function(){
  var p=foot(0.315,0.122,0.28);
  p.bezierCurveTo(0.092,0.38,0.078,0.48,0.078,0.585);
  ring(p,0.158,0.590,0.032,0.098);
  ring(p,0.118,0.630,0.024,0.072);
  p.lineTo(0.070,0.680); p.lineTo(0.0001,0.682);
  // mitra: gota con el corte diagonal característico
  var tilt=-0.95, cs=Math.cos(tilt), sn=Math.sin(tilt);
  var mitre=sculpt(function(x,y,z){
    var d=smin(ball(x,y,z,0,0.775,0,0.120), cone(x,y,z,0,0.80,0,0.108,0,0.955,0,0.020),0.09);
    d=smax(d,0.668-y,0.01);
    // ranura recta: entra desde el costado y se detiene en el centro
    var u=(x-0.010)*cs+(y-0.800)*sn, w=-(x-0.010)*sn+(y-0.800)*cs;
    d=smax(d,-Math.max(Math.abs(u)-0.0150,-w),0.012);
    return smin(d,ball(x,y,z,0,0.992,0,0.036),0.012);          // remate
  },[-0.15,0.64,-0.15],[0.15,1.05,0.15],0.0110);
  return merge([turn(p),mitre]);
};

BUILD.q=function(){
  var p=foot(0.350,0.140,0.30);
  p.bezierCurveTo(0.108,0.42,0.092,0.56,0.092,0.740);
  ring(p,0.182,0.745,0.034,0.120);
  ring(p,0.140,0.788,0.026,0.096);
  p.bezierCurveTo(0.100,0.900,0.130,0.960,0.196,1.045);   // copa de la corona
  p.lineTo(0.198,1.054); p.lineTo(0.190,1.058);
  p.lineTo(0.166,1.050); p.lineTo(0.150,1.020); p.lineTo(0.138,1.014);
  p.bezierCurveTo(0.120,1.070,0.070,1.098,0.036,1.102);   // casquete
  p.lineTo(0.0001,1.103);
  var g=turn(p,64), P=g.attributes.position, i;
  for(i=0;i<P.count;i++){                                  // puntas de la corona
    var x=P.getX(i), y=P.getY(i), z=P.getZ(i), r=Math.sqrt(x*x+z*z);
    if(r<0.147||y<0.985||y>1.07) continue;
    var w=Math.min(1,(r-0.147)/0.03), a=Math.atan2(z,x);
    P.setY(i, y - w*0.052*Math.pow(Math.abs(Math.sin(a*4.5)),1.6) + w*0.014);
  }
  g.computeVertexNormals(); seam(g,64);
  var orb=new THREE.SphereGeometry(0.046,20,14); orb.translate(0,1.135,0);
  return merge([g,orb]);
};

BUILD.k=function(){
  var p=foot(0.365,0.150,0.31);
  p.bezierCurveTo(0.118,0.44,0.104,0.62,0.104,0.820);
  ring(p,0.196,0.825,0.036,0.132);
  ring(p,0.152,0.870,0.028,0.108);
  p.bezierCurveTo(0.112,0.980,0.140,1.060,0.190,1.130);
  p.quadraticCurveTo(0.198,1.146,0.186,1.152); p.lineTo(0.172,1.156);
  p.bezierCurveTo(0.150,1.205,0.070,1.222,0.046,1.232);
  p.quadraticCurveTo(0.052,1.252,0.034,1.262); p.lineTo(0.0001,1.264);
  // cruz de brazos ensanchados
  var s=new THREE.Shape(), a=0.017, b=0.040, L=0.084, c=0.100;
  s.moveTo(-b,-0.10); s.lineTo(b,-0.10); s.lineTo(a,-a); s.lineTo(L,-b); s.lineTo(L,b);
  s.lineTo(a,a); s.lineTo(b,c); s.lineTo(-b,c); s.lineTo(-a,a); s.lineTo(-L,b);
  s.lineTo(-L,-b); s.lineTo(-a,-a); s.closePath();
  var x=new THREE.ExtrudeGeometry(s,{depth:0.036,bevelEnabled:true,bevelThickness:0.010,
    bevelSize:0.008,bevelSegments:2});
  x.translate(0,1.352,-0.018);
  return merge([turn(p),x]);
};

/* línea de la crin, de la frente a la base del cuello */
var MANE=[[0.055,0.905],[-0.045,0.900],[-0.130,0.835],[-0.178,0.735],[-0.196,0.620],[-0.202,0.490],[-0.222,0.350],[-0.235,0.245]];
function knightField(x,y,z){
  var az=Math.abs(z), i;
  // cuello y pecho (algo más angostos que altos)
  var zn=z*1.22;
  var d=cone(x,y,zn,-0.005,0.230,0,0.212,-0.040,0.450,0,0.168);
  d=smin(d,cone(x,y,zn,-0.045,0.480,0,0.158,-0.020,0.740,0,0.122),0.14);
  d=smin(d,ellip(x,y,zn,0.085,0.345,0,0.135,0.150,0.135),0.10);
  // cabeza
  var zh=z*1.22;
  var h=cone(x,y,zh,0.010,0.785,0,0.114,0.120,0.735,0,0.102);
  h=smin(h,cone(x,y,zh,0.120,0.735,0,0.096,0.268,0.590,0,0.074),0.05);
  h=smin(h,ellip(x,y,z,0.070,0.690,0,0.112,0.104,0.092),0.03);       // quijada
  h=smin(h,ellip(x,y,z,0.292,0.580,0,0.066,0.062,0.064),0.03);       // belfos
  h=smin(h,ball(x,y,z,0.248,0.530,0,0.038),0.030);                   // barbilla
  h=smin(h,cone(x,y,az,0.085,0.826,0.054,0.022,0.165,0.772,0.060,0.014),0.025); // ceja
  d=smin(d,h,0.035);
  // crin con mechones
  var m=9, run=0;
  for(i=0;i<MANE.length-1;i++){
    var A=MANE[i],B=MANE[i+1],dx=B[0]-A[0],dy=B[1]-A[1],l2=dx*dx+dy*dy,l=Math.sqrt(l2);
    var t=((x-A[0])*dx+(y-A[1])*dy)/l2; t=t<0?0:t>1?1:t;
    var qx=x-A[0]-dx*t, qy=y-A[1]-dy*t;
    var q=Math.sqrt(qx*qx+qy*qy+z*z*1.15);
    if(q<m){ m=q; run=i*0.115+l*t; }
  }
  var wave=Math.sin((run+az*0.9)*52);
  d=smin(d,m-(0.052+0.0085*wave),0.014);
  // orejas
  d=smin(d,cone(x,y,az,0.030,0.865,0.050,0.040,0.072,0.995,0.060,0.009),0.018);
  d=smax(d,-cone(x,y,az,0.078,0.905,0.066,0.016,0.094,0.965,0.070,0.006),0.010);
  // ojo, ollar y boca
  d=smax(d,-ball(x,y,az,0.148,0.752,0.104,0.032),0.024);
  d=smin(d,ball(x,y,az,0.146,0.752,0.072,0.0210),0.010);
  d=smax(d,-ball(x,y,az,0.328,0.602,0.052,0.0150),0.020);
  d=smax(d,-cone(x,y,az,0.225,0.562,0.076,0.0090,0.350,0.546,0.036,0.0090),0.022);
  return smax(d,0.150-y,0.008);
}
BUILD.n=function(){
  var p=foot(0.325,0.215,0.215); p.lineTo(0.0001,0.220);
  return merge([turn(p),
    sculpt(knightField,[-0.30,0.12,-0.24],[0.38,1.02,0.24],0.0155)]);
};

/* cierra la costura del torneado cuando se recalculan las normales */
function seam(g,seg){
  var N=g.attributes.normal, row=N.count/(seg+1), last=seg*row, i;
  for(i=0;i<row;i++){
    var x=N.getX(i)+N.getX(last+i), y=N.getY(i)+N.getY(last+i), z=N.getZ(i)+N.getZ(last+i);
    var L=Math.sqrt(x*x+y*y+z*z)||1;
    N.setXYZ(i,x/L,y/L,z/L); N.setXYZ(last+i,x/L,y/L,z/L);
  }
}

var cache={};
global.Pieces3D={
  geometry:function(type){ return cache[type]||(cache[type]=BUILD[type]()); },
  /* libera la memoria de la GPU (la malla se conserva por si se vuelve al 3D) */
  release:function(){ Object.keys(cache).forEach(function(k){ cache[k].dispose(); }); }
};
})(typeof window!=='undefined'?window:this);
