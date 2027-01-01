/* ============================================================
   Ajedrez en el Aula · Torneos
   Arma las rondas y calcula la tabla. No dibuja nada ni guarda nada:
   de eso se ocupa torneos.html. Se prueba con tests/torneo.mjs.

   Un torneo es un objeto sencillo que se puede guardar como texto:
     { nombre, sistema:'liga'|'suizo', vueltas:1|2, rondas:total,
       jug:[{n:'Ana', baja:false}],
       ron:[{ m:[[blancas, negras, resultado]], d:quien descansa o -1, rep:true si repite rival }] }
   Resultado: '1' ganan blancas, 'x' tablas, '0' ganan negras,
              'n' no se jugó (cero para ambos), '' pendiente.

   Basado en la FIDE: tablas de Berger (C.05, anexo 1), reglas básicas del
   suizo (C.04.1) y desempates (C.07). Los emparejamientos siguen esas reglas
   básicas, pero no reproducen paso a paso el sistema holandés oficial:
   sirve para la escuela, no para torneos con valoración.
   ============================================================ */
(function(global){
'use strict';
var MIN=3, MAX=64;

/* ---------- resultados ---------- */
/* quien se retira pierde lo que le quede pendiente */
function resultado(t,g){
  if(g[2]) return g[2];
  var a=t.jug[g[0]].baja, b=t.jug[g[1]].baja;
  return a&&b ? 'n' : a ? '0' : b ? '1' : '';
}
function puntosDe(r,blancas){ return r==='x' ? .5 : r===(blancas?'1':'0') ? 1 : 0; }
function pendientes(t,i){
  return t.ron[i].m.filter(function(g){ return !resultado(t,g); }).length;
}
function terminado(t){
  return t.ron.length>=t.rondas && t.ron.every(function(r,i){ return !pendientes(t,i); });
}

/* ---------- historial de cada participante ---------- */
function historial(t){
  var h=t.jug.map(function(){ return {pts:0, gan:0, jugadas:[], color:[], rivales:{}, descansos:0}; });
  t.ron.forEach(function(ronda){
    var visto={};
    ronda.m.forEach(function(g){
      var r=resultado(t,g);
      [0,1].forEach(function(k){
        var yo=h[g[k]], p=puntosDe(r,k===0);
        visto[g[k]]=1;
        yo.color.push(k===0?1:-1);
        yo.rivales[g[1-k]]=(yo.rivales[g[1-k]]||0)+1;
        yo.jugadas.push(r ? {riv:g[1-k], p:p} : {espera:true});
        if(r){ yo.pts+=p; if(p===1) yo.gan++; }
      });
    });
    if(ronda.d>=0){
      visto[ronda.d]=1;
      var d=h[ronda.d]; d.descansos++;
      // en el suizo el descanso vale un punto; en la liga todos descansan una vez y no suma
      if(t.sistema==='suizo'){ d.pts+=1; d.jugadas.push({descanso:true, p:1}); }
    }
    if(t.sistema==='suizo') h.forEach(function(x,i){ if(!visto[i]) x.jugadas.push({falta:true, p:0}); });
  });
  return h;
}

/* ---------- tabla de posiciones ---------- */
function suma(a){ return a.reduce(function(x,y){ return x+y; },0); }
function desempates(t,h){
  var suizo=t.sistema==='suizo', tope=t.ron.length/2;
  // puntos de cada quien vistos por sus rivales: las ausencias del final cuentan como tablas (FIDE C.07, 16.3)
  var aj=h.map(function(x){
    var n=0; for(var i=x.jugadas.length-1;i>=0&&x.jugadas[i].falta;i--) n++;
    return x.pts+n/2;
  });
  return h.map(function(x){
    var ap=[], faltas=[], sb=0;
    x.jugadas.forEach(function(j){
      if(j.espera) return;
      var v = j.riv==null ? Math.min(x.pts,tope) : aj[j.riv];   // sin rival: uno imaginario con sus mismos puntos (16.4)
      ap.push(v); if(j.falta) faltas.push(v);
      sb+=v*j.p;
    });
    var bh=suma(ap), quita=Math.min.apply(null, faltas.length?faltas:ap.length?ap:[0]);
    return suizo ? [bh, bh-quita, sb] : [sb];
  });
}
/* resultado directo: solo si todos los empatados jugaron entre sí */
function directo(grupo,h){
  if(grupo.length<2) return [grupo];
  var todos=grupo.every(function(a){ return grupo.every(function(b){
    return a===b || h[a].jugadas.some(function(j){ return j.riv===b; }); }); });
  if(!todos) return [grupo];
  var p={};
  grupo.forEach(function(a){ p[a]=suma(h[a].jugadas.map(function(j){ return grupo.indexOf(j.riv)>=0 ? j.p : 0; })); });
  var partes=partir(grupo, function(a){ return p[a]; });
  if(partes.length===1) return partes;
  return partes.reduce(function(s,g){ return s.concat(directo(g,h)); },[]);
}
/* separa un grupo en subgrupos con el mismo valor, de mayor a menor */
function partir(grupo,valor){
  var o=grupo.slice().sort(function(a,b){ return valor(b)-valor(a) || a-b; }), s=[];
  o.forEach(function(x){
    var u=s[s.length-1];
    if(u && valor(u[0])===valor(x)) u.push(x); else s.push([x]);
  });
  return s;
}
function tabla(t){
  var h=historial(t), d=desempates(t,h);
  var grupos=partir(t.jug.map(function(_,i){ return i; }), function(i){ return h[i].pts; });
  for(var k=0;k<(t.sistema==='suizo'?3:1);k++){
    grupos=grupos.reduce(function(s,g){ return s.concat(partir(g,function(i){ return d[i][k]; })); },[]);
  }
  grupos=grupos.reduce(function(s,g){ return s.concat(directo(g,h)); },[]);
  var puesto=1, filas=[];
  grupos.forEach(function(g){
    g.forEach(function(i){
      filas.push({i:i, puesto:puesto, pts:h[i].pts, des:d[i], gan:h[i].gan,
        jug:h[i].jugadas.filter(function(j){ return j.riv!=null; }).length});
    });
    puesto+=g.length;
  });
  return filas;
}

/* ---------- todos contra todos (tablas de Berger) ---------- */
function liga(n,vueltas){
  var N=n+n%2, M=N-1, rondas=[];
  for(var r=0;r<M;r++){
    var a=r*(N/2)%M, m=[], d=-1;
    if(N===n) m.push(r%2 ? [N-1,a,''] : [a,N-1,'']); else d=a;
    for(var k=1;k<N/2;k++) m.push([(a+k)%M,(a-k+M)%M,'']);
    rondas.push({m:m,d:d});
  }
  if(vueltas===2){
    var ida=rondas.slice();
    // se invierten las dos últimas de la ida para que nadie lleve tres veces seguidas el mismo color
    if(M>1){ var u=ida[M-1]; ida[M-1]=ida[M-2]; ida[M-2]=u; }
    rondas=ida.concat(rondas.map(function(x){
      return {d:x.d, m:x.m.map(function(g){ return [g[1],g[0],'']; })};
    }));
  }
  return rondas;
}

/* ---------- emparejamiento máximo (algoritmo de Edmonds) ----------
   Dice si un grupo se puede repartir entero en parejas permitidas. Evita que
   la última pareja de la ronda quede obligada a repetir rival. */
function parejas(n,ok){
  var match=[], p, base, q, usado, flor, i;
  for(i=0;i<n;i++) match[i]=-1;
  function lca(a,b){
    var v=[];
    for(;;){ a=base[a]; v[a]=1; if(match[a]<0) break; a=p[match[a]]; }
    for(;;){ b=base[b]; if(v[b]) return b; b=p[match[b]]; }
  }
  function marcar(v,b,hijo){
    while(base[v]!==b){ flor[base[v]]=flor[base[match[v]]]=1; p[v]=hijo; hijo=match[v]; v=p[match[v]]; }
  }
  function camino(raiz){
    usado=[]; p=[]; base=[];
    for(var i=0;i<n;i++){ p[i]=-1; base[i]=i; }
    usado[raiz]=1; q=[raiz];
    for(var c=0;c<q.length;c++){
      var v=q[c];
      for(var a=0;a<n;a++){
        if(a===v || !ok(v,a) || base[v]===base[a] || match[v]===a) continue;
        if(a===raiz || (match[a]>=0 && p[match[a]]>=0)){
          var b=lca(v,a); flor=[];
          marcar(v,b,a); marcar(a,b,v);
          for(i=0;i<n;i++) if(flor[base[i]]){ base[i]=b; if(!usado[i]){ usado[i]=1; q.push(i); } }
        } else if(p[a]<0){
          p[a]=v;
          if(match[a]<0) return a;
          usado[match[a]]=1; q.push(match[a]);
        }
      }
    }
    return -1;
  }
  for(i=0;i<n;i++) if(match[i]<0){
    var v=camino(i);
    while(v>=0){ var pv=p[v], sig=match[pv]; match[v]=pv; match[pv]=v; v=sig; }
  }
  return match;
}
function completo(lista,ok){
  if(lista.length%2) return false;
  return parejas(lista.length,function(a,b){ return ok(lista[a],lista[b]); }).every(function(x){ return x>=0; });
}

/* ---------- suizo ---------- */
/* color que le toca a alguien y con cuánta fuerza (2 = obligado) */
function colorDebido(h){
  var c=h.color, n=c.length;
  if(!n) return {c:0,f:0,dif:0};
  var dif=suma(c), dos=n>1 && c[n-1]===c[n-2];
  if(Math.abs(dif)>1) return {c:dif>0?-1:1, f:2, dif:Math.abs(dif)};
  if(dos) return {c:-c[n-1], f:2, dif:Math.abs(dif)};
  return {c:dif?(dif>0?-1:1):-c[n-1], f:dif?1:.5, dif:Math.abs(dif)};
}
function suizo(t){
  var h=historial(t), col=h.map(colorDebido);
  var act=t.jug.map(function(_,i){ return i; }).filter(function(i){ return !t.jug[i].baja; })
    .sort(function(a,b){ return h[b].pts-h[a].pts || a-b; });
  if(act.length<2) return null;
  var nuevos=function(a,b){ return !h[a].rivales[b]; };
  var limpio=function(a,b){ return nuevos(a,b) && !(col[a].f===2 && col[b].f===2 && col[a].c===col[b].c); };
  var todos=function(){ return true; };

  // 1. quién descansa: el de menos puntos que no haya descansado
  var d=-1, ok=null, lista=act;
  var sin=function(x){ return act.filter(function(i){ return i!==x; }); };
  if(act.length%2){
    var cand=act.slice().reverse().filter(function(i){ return !h[i].descansos; });
    if(!cand.length) cand=act.slice().reverse().sort(function(a,b){ return h[a].descansos-h[b].descansos; });
    var ultimos=cand.filter(function(i){ return h[i].pts===h[cand[0]].pts; });
    [[ultimos,limpio],[cand,nuevos],[cand,todos]].some(function(par){
      return par[0].some(function(i){ if(!completo(sin(i),par[1])) return false; d=i; ok=par[1]; return true; });
    });
    lista=sin(d);
  } else {
    [limpio,nuevos,todos].some(function(f){ if(!completo(act,f)) return false; ok=f; return true; });
  }

  // 2. parejas: de arriba abajo, la mitad alta de cada grupo de puntos contra la mitad baja
  var par=[], resto=lista.slice();
  while(resto.length){
    var a=resto.shift(), grupo=resto.filter(function(x){ return h[x].pts===h[a].pts; }).length;
    var ideal=grupo ? Math.floor((grupo+1)/2)-1 : 0, orden=[], i;
    for(i=ideal;i<grupo;i++) orden.push(i);
    for(i=ideal-1;i>=0;i--) orden.push(i);
    for(i=grupo;i<resto.length;i++) orden.push(i);
    orden=orden.filter(function(j){ return ok(a,resto[j]); });
    if(ok===todos) orden=orden.filter(function(j){ return nuevos(a,resto[j]); }).concat(orden);   // repetir, lo último
    for(i=0;i<orden.length;i++){
      var queda=resto.slice(); queda.splice(orden[i],1);
      if(completo(queda,ok)){ par.push([a,resto[orden[i]]]); resto=queda; break; }
    }
  }

  // 3. retoques: cambia parejas de dos en dos si así quedan puntos o colores más parejos
  var costo=function(a,b){
    if(!ok(a,b)) return 1e9;
    var dp=(h[a].pts-h[b].pts)*2;
    return dp*dp*100 + (nuevos(a,b)?0:1e6) + (col[a].c && col[a].c===col[b].c ? 10*Math.min(col[a].f,col[b].f) : 0);
  };
  for(var mejora=true, vez=0; mejora && vez<50; vez++){
    mejora=false;
    for(var x=0;x<par.length;x++) for(var y=x+1;y<par.length;y++){
      var P=par[x], Q=par[y], hoy=costo(P[0],P[1])+costo(Q[0],Q[1]);
      var c1=costo(P[0],Q[1])+costo(Q[0],P[1]), c2=costo(P[0],Q[0])+costo(P[1],Q[1]);
      if(Math.min(c1,c2)<hoy){
        if(c1<=c2){ par[x]=[P[0],Q[1]]; par[y]=[Q[0],P[1]]; } else { par[x]=[P[0],Q[0]]; par[y]=[P[1],Q[1]]; }
        mejora=true;
      }
    }
  }

  // 4. orden de mesas y colores
  var lugar={}; act.forEach(function(i,k){ lugar[i]=k; });
  par.forEach(function(g){ g.sort(function(a,b){ return lugar[a]-lugar[b]; }); });
  par.sort(function(a,b){ return lugar[a[0]]-lugar[b[0]]; });
  var rep=false;
  var m=par.map(function(g,k){
    var a=g[0], b=g[1], A=col[a], B=col[b], blanca;
    if(!nuevos(a,b)) rep=true;
    if(!A.c && !B.c) blanca=k%2 ? b : a;                       // primera ronda: se alternan las mesas
    else if(!B.c || (A.c && (A.c!==B.c || A.f>B.f || (A.f===B.f && A.dif>=B.dif)))) blanca=A.c>0 ? a : b;
    else blanca=B.c>0 ? b : a;
    return blanca===a ? [a,b,''] : [b,a,''];
  });
  return {m:m, d:d, rep:rep};
}

/* ---------- crear, avanzar y corregir ---------- */
function sugerir(n){
  return {sistema:n<8?'liga':'suizo', rondas:n<8?Math.min(3,maxRondas(n)):n<33?5:6};
}
function maxRondas(n){ return Math.max(1,Math.min(11, n%2 ? n : n-1)); }
function barajar(a){
  a=a.slice();
  for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), x=a[i]; a[i]=a[j]; a[j]=x; }
  return a;
}
function crear(o){
  var t={nombre:o.nombre, sistema:o.sistema, vueltas:o.vueltas===2?2:1, rondas:o.rondas,
    jug:o.nombres.map(function(n){ return {n:n,baja:false}; }), ron:[]};
  if(t.sistema==='liga') armarLiga(t); else avanzar(t);
  return t;
}
function armarLiga(t){ t.ron=liga(t.jug.length,t.vueltas); t.rondas=t.ron.length; }
function hayResultados(t){ return t.ron.some(function(r){ return r.m.some(function(g){ return g[2]; }); }); }
function puedeAvanzar(t){
  var u=t.ron.length-1;
  return t.sistema==='suizo' && t.ron.length<t.rondas && (u<0 || !pendientes(t,u)) &&
    t.jug.filter(function(j){ return !j.baja; }).length>1;
}
function avanzar(t){
  if(!puedeAvanzar(t)) return false;
  // deja escritas las derrotas de quien se retiró, por si luego vuelve
  t.ron.forEach(function(r){ r.m.forEach(function(g){ g[2]=resultado(t,g); }); });
  t.ron.push(suizo(t));
  return true;
}
/* en la liga solo se agrega gente antes del primer resultado, porque cambia todo el calendario */
function puedeAgregar(t){
  return t.jug.length<MAX && (t.sistema==='suizo' ? t.ron.length<t.rondas : !hayResultados(t));
}
function agregar(t,n){
  if(!puedeAgregar(t)) return false;
  t.jug.push({n:n,baja:false});
  if(t.sistema==='liga') armarLiga(t);
  return true;
}

/* ---------- lectura de copias: solo entra lo que tiene la forma correcta ---------- */
function validar(x){
  try{
    var n=x.jug.length, ent=function(v){ return typeof v==='number' && v%1===0 && v>=0 && v<n; };
    if(typeof x.nombre!=='string' || ['liga','suizo'].indexOf(x.sistema)<0 || n<MIN || n>MAX) return null;
    if(!(x.rondas%1===0 && x.rondas>=1 && x.rondas<=2*MAX) || x.ron.length>x.rondas) return null;
    var t={nombre:x.nombre.slice(0,60), sistema:x.sistema, vueltas:x.vueltas===2?2:1, rondas:x.rondas,
      jug:x.jug.map(function(j){ if(typeof j.n!=='string' || !j.n.trim()) throw 0; return {n:j.n.slice(0,40), baja:j.baja===true}; }),
      ron:x.ron.map(function(r){
        var visto={}, una=function(v){ if(!ent(v) || visto[v]) throw 0; visto[v]=1; return v; };
        return {m:r.m.map(function(g){
            if(['','1','x','0','n'].indexOf(g[2])<0) throw 0;
            return [una(g[0]),una(g[1]),g[2]];
          }), d:r.d===-1?-1:una(r.d), rep:r.rep===true};
      })};
    if(t.sistema==='liga' && t.ron.length!==t.rondas) return null;
    return t;
  }catch(e){ return null; }
}

global.Torneo={ MIN:MIN, MAX:MAX, crear:crear, avanzar:avanzar, puedeAvanzar:puedeAvanzar, agregar:agregar,
  puedeAgregar:puedeAgregar, tabla:tabla, resultado:resultado, pendientes:pendientes, terminado:terminado,
  hayResultados:hayResultados, sugerir:sugerir, maxRondas:maxRondas, barajar:barajar, validar:validar, liga:liga };
})(typeof window!=='undefined'?window:this);
