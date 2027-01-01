/* ============================================================
   Ajedrez en el Aula · Música para jugar (musica.js)
   El navegador toca las notas: no hay archivos de audio que descargar.
   Diez piezas: siete obras de dominio público en arreglos sencillos de este
   proyecto y tres compuestas para él. Cada persona arma su lista.
   Apagada hasta que la persona la enciende.
   ============================================================ */
(function(global){
'use strict';
var AC=global.AudioContext||global.webkitAudioContext;
var ctx=null, sal=null, reloj=0, cola=[], t0=0, sonando=false;
var lista=[], actual='', volumen=.6, avisa=null, vivas=[];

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
/* ---- ayudas para escribir las demás piezas ---- */
/* «E4 1 F4 .5 - 1»: nota y cuántos tiempos dura (el guion es silencio) */
function canta(l,t,p,txt,fuerza,ins,ligado){
  var x=txt.replace(/\|/g,' ').trim().split(/\s+/);
  for(var i=0;i<x.length;i+=2){ var d=+x[i+1]*p; if(x[i]!=='-') l.push([t,d*(ligado||.95),x[i],fuerza,ins]); t+=d; }
  return t;
}
var AC_={Am:'A2 E3 A3 C4',E:'E2 E3 G#3 B3',G:'G2 D3 G3 B3',C:'C3 G3 C4 E4',D:'D3 A3 D4 F#4',A:'A2 E3 A3 C#4',Dm:'D3 A3 D4 F4',F:'F2 C3 F3 A3',Bb:'Bb2 F3 Bb3 D4',E7:'E2 D3 G#3 B3'};
/* acompañamiento arpegiado: un acorde cada «largo» tiempos */
function arpegia(l,t,p,acordes,largo,orden,fuerza,ins){
  acordes.split(/[ |]+/).forEach(function(a){
    var n=AC_[a].split(' '), paso=largo/orden.length;
    orden.forEach(function(k,i){ l.push([t+i*paso*p,(k===0?largo:paso*1.6)*p,n[k],k===0?fuerza*1.25:fuerza,ins]); });
    t+=largo*p;
  });
  return t;
}
function alegria(){
  var l=[], p=.52, t=0,
    a='F#4 1 F#4 1 G4 1 A4 1|A4 1 G4 1 F#4 1 E4 1|D4 1 D4 1 E4 1 F#4 1|', b='E4 1 E4 1 F#4 1 D4 1|E4 1 F#4 .5 G4 .5 F#4 1 D4 1|E4 1 F#4 .5 G4 .5 F#4 1 E4 1|D4 1 E4 1 A3 2|',
    f1='F#4 1.5 E4 .5 E4 2|', f2='E4 1.5 D4 .5 D4 2|', todo=a+f1+a+f2+b+a+f2, ac='D D D A D A A A D D D A D A A D A D A D A A D A D D D A D A A D';
  for(var v=0;v<2;v++){
    canta(l,t,p,todo,v?.5:.75,v?'cuerda':'piano');
    if(v) canta(l,t,p,todo.replace(/([A-G]#?)(\d)/g,function(m,n,o){ return n+(+o+1); }),.5,'caja');
    t=arpegia(l,t,p,ac,2,[0,2,3,2],.3,'piano');
  }
  ['D2','D3','F#4','A4','D5'].forEach(function(n){ l.push([t,4,n,.6,'piano']); });
  return {n:l,fin:t+5};
}
function elisa(){
  var l=[], p=.205, t=0,
    a='E5 1 D#5 1|E5 1 D#5 1 E5 1 B4 1 D5 1 C5 1|A4 2 - 1 C4 1 E4 1 A4 1|B4 2 - 1 E4 1 G#4 1 B4 1|C5 2 - 1 E4 1 E5 1 D#5 1|E5 1 D#5 1 E5 1 B4 1 D5 1 C5 1|A4 2 - 1 C4 1 E4 1 A4 1|B4 2 - 1 E4 1 C5 1 B4 1|',
    iz='- 2|- 6|A2 1 E3 1 A3 1 - 3|E2 1 E3 1 G#3 1 - 3|A2 1 E3 1 A3 1 - 3|- 6|A2 1 E3 1 A3 1 - 3|E2 1 E3 1 G#3 1 - 3|',
    b='A4 2 - 1 B4 1 C5 1 D5 1|E5 3 G4 1 F5 1 E5 1|D5 3 F4 1 E5 1 D5 1|C5 3 E4 1 D5 1 C5 1|B4 2 - 1 E4 1 E5 2|- 1 E5 1 E6 2 D#5 1 E5 2 D#5 1|',
    ib='A2 1 E3 1 A3 1 - 3|C3 1 G3 1 C4 1 - 3|G2 1 G3 1 B3 1 - 3|A2 1 E3 1 A3 1 - 3|E2 1 E3 1 E4 1 - 3|- 8|',
    a2=a.slice(a.indexOf('|')+1), i2=iz.slice(iz.indexOf('|')+1);
  function trozo(m,i){ canta(l,t,p,i,.5,'piano',2.2); t=canta(l,t,p,m,.72,'piano',1.3); }
  trozo(a+'A4 2 - 2 ',iz+'A2 1 E3 1 A3 1 - 1 '); trozo(a,iz); trozo(b,ib); trozo(a2,i2); trozo(b,ib); trozo(a2,i2);
  ['A2','E3','A3','A4'].forEach(function(n,i){ l.push([t+i*p,4,n,.6,'piano']); });
  return {n:l,fin:t+5};
}
function minueto(){
  var l=[], p=.46, t=0,
    a='D5 1 G4 .5 A4 .5 B4 .5 C5 .5|D5 1 G4 1 G4 1|E5 1 C5 .5 D5 .5 E5 .5 F#5 .5|G5 1 G4 1 G4 1|C5 1 D5 .5 C5 .5 B4 .5 A4 .5|B4 1 C5 .5 B4 .5 A4 .5 G4 .5|',
    A=a+'F#4 1 G4 .5 A4 .5 B4 .5 G4 .5|A4 3|'+a+'A4 1 B4 .5 A4 .5 G4 .5 F#4 .5|G4 3|',
    Ab='G3 2 A3 1|B3 3|C4 3|B3 3|A3 3|G3 3|D4 1 B3 1 G3 1|D4 1 D3 .5 C4 .5 B3 .5 A3 .5|B3 2 A3 1|G3 1 B3 1 G3 1|C4 3|B3 1 C4 .5 B3 .5 A3 .5 G3 .5|A3 2 F#3 1|G3 2 B3 1|C4 1 D4 1 D3 1|G3 2 G2 1|',
    B='B5 1 G5 .5 A5 .5 B5 .5 G5 .5|A5 1 D5 .5 E5 .5 F#5 .5 D5 .5|G5 1 E5 .5 F#5 .5 G5 .5 D5 .5|C#5 1 B4 .5 C#5 .5 A4 1|A4 .5 B4 .5 C#5 .5 D5 .5 E5 .5 F#5 .5|G5 1 F#5 1 E5 1|F#5 1 A4 1 C#5 1|D5 3|'+
      'D5 1 G4 .5 F#4 .5 G4 1|E5 1 G4 .5 F#4 .5 G4 1|D5 1 C5 1 B4 1|A4 .5 G4 .5 F#4 .5 G4 .5 A4 1|D4 .5 E4 .5 F#4 .5 G4 .5 A4 .5 B4 .5|C5 1 B4 1 A4 1|B4 .5 D5 .5 G4 1 F#4 1|G4 3|',
    Bb='G3 3|F#3 3|E3 1 G3 1 E3 1|A3 2 A2 1|A3 3|B3 1 D4 1 C#4 1|D4 1 F#3 1 A3 1|D4 1 D3 1 C4 1|B3 3|C4 3|B3 1 A3 1 G3 1|D4 2 D3 1|D3 2 F#3 1|E3 1 G3 1 F#3 1|G3 1 B2 1 D3 1|G3 1 D3 1 G2 1|';
  [[A,Ab],[A,Ab],[B,Bb],[B,Bb],[A,Ab]].forEach(function(x){ canta(l,t,p,x[1],.55,'clave'); t=canta(l,t,p,x[0],.7,'clave'); });
  return {n:l,fin:t+2};
}
function gimnopedia(){
  var l=[], p=.82, t=0, frase='- 1 F#5 1 A5 1|G5 1 F#5 1 C#5 1|B4 1 C#5 1 D5 1|A4 3|';
  function base(n,bajos){ for(var i=0;i<n;i++){ var x=(bajos||['G2 B3 D4 F#4','D2 A3 C#4 F#4'])[i%(bajos?bajos.length:2)].split(' ');
    l.push([t,3*p,x[0],.6,'piano']); [1,2,3].forEach(function(k){ l.push([t+p,2*p,x[k],.32,'piano']); }); t+=3*p; } }
  base(4);
  for(var v=0;v<2;v++){
    canta(l,t,p,frase+'F#4 12',.62,'cuerda'); base(8);
    canta(l,t,p,frase+'C#5 3|F#5 3|E4 6',.62,'cuerda'); base(4); base(4,['F#2 A3 C#4 F#4','B2 A3 D4 F#4','E2 G3 B3 E4','A2 G3 B3 E4']);
  }
  base(4); ['D2','A3','D4','F#4'].forEach(function(n){ l.push([t,5,n,.5,'piano']); });
  return {n:l,fin:t+6};
}
function mangas(){
  var l=[], p=.27, t=p,
    a='C5 2 D5 1 E5 1.5 F5 .5 E5 1|D5 2 B4 1 G4 1.5 A4 .5 B4 1|', f='C5 1.5 B4 .5 A4 1 G#4 1.5 F#4 .5 G#4 1|',
    e=a+'C5 2 A4 1 A4 1.5 G#4 .5 A4 1|B4 2 G#4 1 E4 2 A4 1|'+a+f+'A4 6|',
    c='G5 3 G5 1.5 F#5 .5 E5 1|D5 2 B4 1 G4 1.5 A4 .5 B4 1|', k=c+'C5 2 A4 1 A4 1.5 G#4 .5 A4 1|B4 2 G#4 1 E4 3|'+c+f+'A4 6|',
    o=[0,1,2,3,2,1];
  l.push([0,p,'A4',.6,'guitarra']);
  for(var v=0;v<2;v++){
    canta(l,t,p,e,.7,v?'caja':'guitarra',1.2); t=arpegia(l,t,p,'Am G Am E Am G E Am',6,o,.38,'guitarra');
    canta(l,t,p,k,.7,v?'cuerda':'guitarra',1.2); t=arpegia(l,t,p,'C G Am E C G E Am',6,o,.38,'guitarra');
  }
  return {n:l,fin:t+3};
}
/* --- compuestas para este proyecto --- */
function patio(){                                    // marimba con tambor y maraca, aire de cumbia
  var l=[], p=.31, t=0,
    a='A4 1 C5 .5 E5 .5 - .5 E5 .5 D5 .5 C5 .5|E5 1.5 C5 .5 A4 1 - 1|B4 1 D5 .5 F5 .5 - .5 E5 .5 D5 .5 B4 .5|E5 2 - 1 E4 1|'+
      'G#4 1 B4 .5 D5 .5 - .5 D5 .5 C5 .5 B4 .5|D5 1.5 B4 .5 G#4 1 - 1|C5 .5 B4 .5 A4 .5 G#4 .5 A4 1 C5 1|A4 2 - 2|',
    b='C5 .5 C5 .5 - .5 C5 .5 E5 1 G5 1|F5 .5 E5 .5 D5 .5 C5 .5 D5 2|B4 .5 B4 .5 - .5 B4 .5 D5 1 F5 1|E5 .5 D5 .5 C5 .5 B4 .5 C5 2|'+
      'A4 .5 A4 .5 - .5 A4 .5 C5 1 E5 1|D5 .5 C5 .5 B4 .5 A4 .5 B4 2|E5 .5 D5 .5 C5 .5 B4 .5 A4 .5 G#4 .5 B4 1|A4 2 - 2|';
  [['',"Am Am"],[a,'Am Am E7 E7 E7 E7 E7 Am'],[a,'Am Am E7 E7 E7 E7 E7 Am'],[b,'C G G C Am E7 E7 Am'],[a,'Am Am E7 E7 E7 E7 E7 Am'],[b,'C G G C Am E7 E7 Am']].forEach(function(x,vez){
    canta(l,t,p,x[0]||'- 1',.7,'marimba');
    if(vez===2||vez===4) canta(l,t+p*.02,p,x[0].replace(/([A-G]#?)(\d)/g,function(m,n,o){ return n+(+o-1); }),.35,'marimba');
    x[1].split(' ').forEach(function(ac){
      var n=AC_[ac].split(' ');
      l.push([t,p*1.4,n[0],.9,'bajo'],[t+2*p,p*.9,n[1],.7,'bajo'],[t+3*p,p*.9,n[0],.7,'bajo']);
      [1,3].forEach(function(k){ n.slice(2).forEach(function(q){ l.push([t+k*p,p*.4,q,.35,'guitarra']); }); });
      for(var k=0;k<4;k++){ l.push([t+k*p,.05,'C4',.35,'maraca'],[t+(k+.5)*p,.05,'C4',.6,'maraca'],[t+(k+.75)*p,.05,'C4',.3,'maraca']); }
      l.push([t,.2,'C2',.8,'tambor'],[t+1.5*p,.1,'G2',.45,'tambor'],[t+2*p,.2,'C2',.65,'tambor'],[t+3.5*p,.1,'G2',.5,'tambor']);
      t+=4*p;
    });
  });
  ['A2','E3','A4','C5'].forEach(function(n){ l.push([t,2,n,.6,'marimba']); });
  return {n:l,fin:t+3};
}
function lluvia(){                                   // acordes largos y gotas sueltas
  var l=[], t=0, azar=7, gotas='C5 D5 E5 G5 A5 C6 D6 E6'.split(' ');
  function al(){ azar=(azar*16807)%2147483647; return azar/2147483647; }
  for(var v=0;v<3;v++) ['C3 G3 B3 E4','A2 E3 G3 C4','F2 C3 E3 A3','G2 D3 G3 A3','E3 G3 B3 D4','A2 E3 G3 C4','D3 F3 A3 C4','G2 D3 F3 B3'].forEach(function(c){
    c.split(' ').forEach(function(n){ l.push([t,6.2,n,.34,'cuerda']); });
    for(var i=0;i<12;i++) if(al()<.5) l.push([t+i*.5+al()*.06,2,gotas[Math.floor(al()*(v===1?8:6))],.25+al()*.4,'caja']);
    t+=6;
  });
  ['C3','G3','C4','E4'].forEach(function(n){ l.push([t,6,n,.34,'cuerda']); });
  return {n:l,fin:t+8};
}
function reloj_(){                                   // pulso electrónico, como un reloj de torneo
  var l=[], q=.27, t=0, ac='Dm Dm Bb Bb F F C A'.split(' ');
  for(var v=0;v<4;v++) ac.forEach(function(a,ci){
    var n=AC_[a].split(' ');
    for(var i=0;i<8;i++){
      l.push([t+i*q,q*.8,n[0],i%4===0?.85:.55,'bajo']);
      if(v) l.push([t+i*q,q*.9,n[[1,2,3,2,1,3,2,3][i]].replace(/\d/,function(o){ return +o+1; }),.34,'pulso']);
      l.push([t+i*q,.03,'C4',i%2?.5:.25,'maraca']);
    }
    if(v>1) l.push([t,.2,'C2',.7,'tambor'],[t+4*q,.2,'C2',.7,'tambor']);
    if(v===1||v===3) canta(l,t,q,['A4 3 D5 3 C5 2','D5 6 E5 2','F5 3 E5 3 D5 2','D5 4 C5 4','C5 3 A4 3 F4 2','A4 6 G4 2','G4 3 C5 3 E5 2','C#5 4 A4 4'][ci],.5,'cuerda');
    t+=8*q;
  });
  ['D2','D3','A3','D4','F4'].forEach(function(n){ l.push([t,4,n,.5,'piano']); });
  return {n:l,fin:t+5};
}
var OBRAS=[
  {id:'preludio',nivel:0.8,es:'Preludio en do',en:'Prelude in C',de:'J. S. Bach',tipoEs:'Clásica serena',tipoEn:'Calm classical',hace:preludio},
  {id:'canon',nivel:1.1,es:'Canon en re',en:'Canon in D',de:'J. Pachelbel',tipoEs:'Barroca',tipoEn:'Baroque',hace:canon},
  {id:'alegria',nivel:1.05,es:'Himno a la alegría',en:'Ode to Joy',de:'L. van Beethoven',tipoEs:'Coral y alegre',tipoEn:'Bright chorale',hace:alegria},
  {id:'elisa',nivel:0.9,es:'Para Elisa',en:'Für Elise',de:'L. van Beethoven',tipoEs:'Piano romántico',tipoEn:'Romantic piano',hace:elisa},
  {id:'minueto',nivel:3.2,es:'Minueto en sol',en:'Minuet in G',de:'C. Petzold',tipoEs:'Baile antiguo, clavecín',tipoEn:'Old dance, harpsichord',hace:minueto},
  {id:'gimnopedia',nivel:1.5,es:'Gymnopédie n.º 1',en:'Gymnopédie No. 1',de:'E. Satie',tipoEs:'Lenta, para pensar',tipoEn:'Slow, for thinking',hace:gimnopedia},
  {id:'mangas',nivel:1.15,es:'Mangas verdes',en:'Greensleeves',deEs:'Tradicional inglesa',deEn:'English traditional',tipoEs:'Popular, guitarra',tipoEn:'Folk, guitar',hace:mangas},
  {id:'patio',nivel:0.5,es:'Patio con tambores',en:'Drums in the yard',propia:1,tipoEs:'Tropical, con marimba',tipoEn:'Tropical, with marimba',hace:patio},
  {id:'lluvia',nivel:2,es:'Lluvia en el techo',en:'Rain on the roof',propia:1,tipoEs:'Ambiente, muy suave',tipoEn:'Ambient, very soft',hace:lluvia},
  {id:'reloj',nivel:0.65,es:'Reloj de torneo',en:'Tournament clock',propia:1,tipoEs:'Electrónica, con pulso',tipoEn:'Electronic, with a beat',hace:reloj_}
];

/* ---- instrumentos: [armónicos [múltiplo, forma, nivel]], ataque, cuánto se sostiene, cola, volumen */
var INS={
  piano:   {o:[[1,'triangle',1],[2,'sine',.22]],a:.012,s:.31,c:.9,v:.16},
  marimba: {o:[[1,'sine',1],[4,'sine',.28]],a:.004,s:.06,c:.35,v:.24},
  caja:    {o:[[1,'sine',1],[3,'sine',.18]],a:.004,s:.12,c:1.2,v:.12},
  guitarra:{o:[[1,'triangle',1],[2,'sawtooth',.10],[3,'sine',.1]],a:.006,s:.18,c:.5,v:.16},
  clave:   {o:[[1,'sawtooth',.34],[2,'square',.14],[4,'sine',.1]],a:.003,s:.25,c:.25,v:.17},
  cuerda:  {o:[[1,'triangle',.8],[1.004,'sawtooth',.16],[.997,'sawtooth',.12]],a:.14,s:.85,c:.5,v:.12},
  bajo:    {o:[[1,'triangle',1],[1,'sine',.6]],a:.008,s:.4,c:.15,v:.2},
  pulso:   {o:[[1,'square',.35],[1,'triangle',.5]],a:.004,s:.2,c:.12,v:.13}
};
var ruido=null;
/* maraca y tambor: un soplo de ruido y un golpe grave */
function golpea(ac,destino,cuando,nota,fuerza,ins){
  var g=ac.createGain(), d=ins==='maraca'?.06:.22, o;
  g.connect(destino); g.gain.setValueAtTime((ins==='maraca'?.10:.34)*fuerza,cuando); g.gain.exponentialRampToValueAtTime(.0001,cuando+d);
  if(ins==='maraca'){
    if(!ruido || ruido.sampleRate!==ac.sampleRate){ ruido=ac.createBuffer(1,ac.sampleRate*.1|0,ac.sampleRate); var x=ruido.getChannelData(0); for(var i=0;i<x.length;i++) x[i]=Math.random()*2-1; }
    o=ac.createBufferSource(); o.buffer=ruido;
  } else { o=ac.createOscillator(); var f=hz(nota); o.frequency.setValueAtTime(f*2.2,cuando); o.frequency.exponentialRampToValueAtTime(f,cuando+.06); }
  o.connect(g); o.start(cuando); o.stop(cuando+d+.02);
}
function toca(ac,destino,cuando,dur,nota,fuerza,ins){
  if(ins==='maraca'||ins==='tambor'){ golpea(ac,destino,cuando,nota,fuerza,ins); return; }
  var I=INS[ins]||INS.piano, f=hz(nota), g=ac.createGain(), largo=Math.min(7,dur+I.c), pico=I.v*fuerza;
  g.gain.setValueAtTime(0.0001,cuando);
  g.gain.exponentialRampToValueAtTime(pico,cuando+I.a);
  g.gain.exponentialRampToValueAtTime(pico*I.s,cuando+I.a+Math.max(.05,Math.min(.5,dur)));
  g.gain.exponentialRampToValueAtTime(0.0001,cuando+Math.max(largo,I.a+.6));
  g.connect(destino);
  I.o.forEach(function(x){
    var o=ac.createOscillator(), a=ac.createGain();
    o.type=x[1]; o.frequency.value=f*x[0]; a.gain.value=x[2];
    o.connect(a); a.connect(g); o.start(cuando); o.stop(cuando+Math.max(largo,I.a+.6)+.05);
  });
}
function mesa(ac){                                   // filtro cálido y freno para los acordes
  var v=ac.createGain(), f=ac.createBiquadFilter(), c=ac.createDynamicsCompressor();
  f.type='lowpass'; f.frequency.value=2200; v.connect(f); f.connect(c); c.connect(ac.destination);
  return v;
}
function obra(id){ return OBRAS.filter(function(o){ return o.id===id; })[0]; }
function enLista(){ return lista.length?lista:OBRAS.map(function(o){ return o.id; }); }
function pon(id){                                    // empieza una pieza y calla la anterior
  var x=obra(id), o=x.hace(), g=ctx.createGain(), v=vivas.pop();
  if(v){ v.gain.setTargetAtTime(0.0001,ctx.currentTime,.12); setTimeout(function(){ v.disconnect(); },1500); }
  g.gain.value=x.nivel; g.connect(sal); vivas.push(g);
  o.n.sort(function(a,b){return a[0]-b[0];});
  actual=id; cola=o.n; cola.fin=o.fin; t0=ctx.currentTime+.15; if(avisa) avisa(id);
}
function carga(){ var l=enLista(); pon(l[(l.indexOf(actual)+1)%l.length]); }
function sube(){ sal.gain.cancelScheduledValues(ctx.currentTime); sal.gain.setTargetAtTime(Math.max(.0001,volumen*.95),ctx.currentTime,.3); }
function sirve(){                                    // programa solo lo que viene en el próximo segundo y medio
  if(!sonando || ctx.state!=='running') return;
  var ahora=ctx.currentTime;
  while(cola.length && t0+cola[0][0]<ahora+1.5){ var n=cola.shift(); toca(ctx,vivas[0],Math.max(ahora,t0+n[0]),n[1],n[2],n[3],n[4]); }
  if(!cola.length && ahora>t0+cola.fin-1) carga();
}
global.Musica={
  hay:!!AC,
  suena:function(){ return sonando; },
  obras:OBRAS,
  actual:function(){ return sonando?actual:''; },
  /* la lista de la persona (vacía = todas), el volumen de 0 a 1 y el aviso de qué suena */
  lista:function(l){ lista=l.filter(obra); },
  volumen:function(v){ volumen=v; if(sonando) sube(); },
  alCambiar:function(f){ avisa=f; },
  /* llámense desde un toque o clic: los navegadores lo exigen */
  toca:function(id){
    if(!AC) return;
    if(!ctx){ try{ ctx=new AC(); }catch(e){ return; } sal=mesa(ctx); }
    var estaba=sonando; sonando=true; ctx.resume(); sube();
    if(id) pon(id); else if(!cola.length || enLista().indexOf(actual)<0) carga(); else if(!estaba && avisa) avisa(actual);
    clearInterval(reloj); reloj=setInterval(sirve,300); sirve();
  },
  siguiente:function(){ if(sonando){ carga(); sirve(); } },
  para:function(){
    if(!ctx || !sonando) return;
    sonando=false; clearInterval(reloj); if(avisa) avisa('');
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
