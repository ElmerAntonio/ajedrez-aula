/* ============================================================
   Ajedrez en el Aula · Música para jugar (musica.js)
   El navegador toca las notas: no hay archivos de audio que descargar.
   Obras de dominio público: Preludio en do mayor, BWV 846 (J. S. Bach)
   y Canon en re (J. Pachelbel), en un arreglo sencillo de este proyecto.
   Apagada hasta que la persona la enciende.
   ============================================================ */
(function(global){
'use strict';
var AC=global.AudioContext||global.webkitAudioContext;
var ctx=null, sal=null, reloj=0, cola=[], t0=0, obra=0, sonando=false;

/* nota "C#4" a frecuencia */
function hz(n){
  var m=n.match(/^([A-G])([#b]?)(\d)$/), s={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0);
  return 440*Math.pow(2,(s+12*(+m[3]+1)-69)/12);
}
/* cada obra es una lista de [inicio, duración, nota, fuerza] en segundos */
function preludio(){
  var c=('C4 E4 G4 C5 E5|C4 D4 A4 D5 F5|B3 D4 G4 D5 F5|C4 E4 G4 C5 E5|C4 E4 A4 E5 A5|C4 D4 F#4 A4 D5|B3 D4 G4 D5 G5|'+
   'B3 C4 E4 G4 C5|A3 C4 E4 G4 C5|D3 A3 D4 F#4 C5|G3 B3 D4 G4 B4|G3 Bb3 E4 G4 C#5|F3 A3 D4 A4 D5|F3 Ab3 D4 F4 B4|'+
   'E3 G3 C4 G4 C5|E3 F3 A3 C4 F4|D3 F3 A3 C4 F4|G2 D3 G3 B3 F4|C3 E3 G3 C4 E4|C3 G3 Bb3 C4 E4|F2 F3 A3 C4 E4|'+
   'F#2 C3 A3 C4 Eb4|Ab2 F3 B3 C4 D4|G2 F3 G3 B3 D4|G2 E3 G3 C4 E4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|G2 Eb3 A3 C4 F#4|'+
   'G2 E3 G3 C4 G4|G2 D3 G3 C4 F4|G2 D3 G3 B3 F4|C2 C3 G3 Bb3 E4').split('|'), u=.25, l=[], t=0;
  c.forEach(function(x){ var n=x.split(' ');
    for(var v=0;v<2;v++){ [0,1,2,3,4,2,3,4].forEach(function(k,i){
      l.push([t+i*u, k===0?8*u:k===1?7*u:2.2*u, n[k], k===0?.9:k===4?.75:.6]); }); t+=8*u; } });
  ['C2 C3 F3 A3 C4 F4 C4 A3 C4 A3 F3 A3 F3 D3 F3 D3','C2 B2 G4 B4 D5 F5 D5 B4 D5 B4 G4 B4 D4 F4 E4 D4'].forEach(function(x){
    x.split(' ').forEach(function(n,i){ l.push([t+i*u,i<2?(16-i)*u:2.2*u,n,i?.6:.9]); }); t+=16*u*1.05; });
  ['C2','C3','E4','G4','C5'].forEach(function(n){ l.push([t,5,n,.7]); });
  return {n:l,fin:t+6};
}
function canon(){
  var bajo=['D3','A2','B2','F#2','G2','D2','G2','A2'],
   acorde=['F#3 A3 D4','E3 A3 C#4','F#3 B3 D4','F#3 A3 C#4','G3 B3 D4','F#3 A3 D4','G3 B3 D4','E3 A3 C#4'],
   voz=['F#5','E5','D5','C#5','B4','A4','B4','C#5'], voz2=['D5','C#5','B4','A4','G4','F#4','G4','E4'],
   corre=['D4 F#4 A4 D5','C#5 A4 E4 A4','B4 F#4 D4 F#4','A4 F#4 C#4 F#4','G4 B4 D5 B4','A4 F#4 D4 F#4','G4 B4 D5 G5','E5 C#5 A4 C#5'],
   p=2, l=[], t=0;
  for(var v=0;v<6;v++) for(var i=0;i<8;i++){
    l.push([t,p*1.1,bajo[i],.85]);
    acorde[i].split(' ').forEach(function(n,k){ l.push([t+(k+1)*p/4,p*.7,n,.35]); });
    if(v>=1&&v!==3) l.push([t,p*1.05,voz[i],.6]);
    if(v===2||v===5) l.push([t,p*1.05,voz2[i],.5]);
    if(v===3||v===4) corre[i].split(' ').forEach(function(n,k){ l.push([t+k*p/4,p*.4,n,.5]); });
    t+=p;
  }
  ['D2','D3','F#4','A4','D5'].forEach(function(n){ l.push([t,5,n,.6]); });
  return {n:l,fin:t+6};
}
var OBRAS=[preludio,canon];

/* un toque suave, parecido a una marimba o un piano apagado */
function toca(ac,destino,cuando,dur,nota,fuerza){
  var f=hz(nota), g=ac.createGain(), largo=Math.min(5,dur+.9);
  g.gain.setValueAtTime(0.0001,cuando);
  g.gain.exponentialRampToValueAtTime(.16*fuerza,cuando+.012);
  g.gain.exponentialRampToValueAtTime(.05*fuerza,cuando+Math.min(.5,dur));
  g.gain.exponentialRampToValueAtTime(0.0001,cuando+largo);
  g.connect(destino);
  [[1,'triangle',1],[2,'sine',.22]].forEach(function(x){
    var o=ac.createOscillator(), a=ac.createGain();
    o.type=x[1]; o.frequency.value=f*x[0]; a.gain.value=x[2];
    o.connect(a); a.connect(g); o.start(cuando); o.stop(cuando+largo+.05);
  });
}
function mesa(ac){                                   // filtro cálido y freno para los acordes
  var v=ac.createGain(), f=ac.createBiquadFilter(), c=ac.createDynamicsCompressor();
  f.type='lowpass'; f.frequency.value=2200; v.connect(f); f.connect(c); c.connect(ac.destination);
  return v;
}
function carga(){ var o=OBRAS[obra++%OBRAS.length](); o.n.sort(function(a,b){return a[0]-b[0];});
  cola=o.n; cola.fin=o.fin; t0=ctx.currentTime+.15; }
function sirve(){                                    // programa solo lo que viene en el próximo segundo y medio
  if(!sonando || ctx.state!=='running') return;
  var ahora=ctx.currentTime;
  while(cola.length && t0+cola[0][0]<ahora+1.5){ var n=cola.shift(); toca(ctx,sal,Math.max(ahora,t0+n[0]),n[1],n[2],n[3]); }
  if(!cola.length && ahora>t0+cola.fin-1) carga();
}
global.Musica={
  hay:!!AC,
  suena:function(){ return sonando; },
  /* llámese desde un toque o clic: los navegadores lo exigen */
  toca:function(){
    if(!AC || sonando) return;
    if(!ctx){ try{ ctx=new AC(); }catch(e){ return; } sal=mesa(ctx); }
    sonando=true; ctx.resume();
    sal.gain.cancelScheduledValues(ctx.currentTime); sal.gain.setTargetAtTime(.55,ctx.currentTime,.4);
    if(!cola.length) carga();
    clearInterval(reloj); reloj=setInterval(sirve,300); sirve();
  },
  para:function(){
    if(!ctx || !sonando) return;
    sonando=false; clearInterval(reloj);
    sal.gain.cancelScheduledValues(ctx.currentTime); sal.gain.setTargetAtTime(0.0001,ctx.currentTime,.25);
    setTimeout(function(){ if(!sonando) ctx.suspend(); },1200);
  },
  _prueba:{OBRAS:OBRAS,toca:toca,mesa:mesa}
};
/* con la pantalla apagada o en otra pestaña, silencio */
document.addEventListener('visibilitychange',function(){
  if(!ctx || !sonando) return;
  if(document.hidden) ctx.suspend(); else ctx.resume();
});
})(typeof window!=='undefined'?window:this);
