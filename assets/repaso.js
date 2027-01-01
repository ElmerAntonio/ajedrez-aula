/* ============================================================
   Ajedrez en el Aula · Repaso de lo que se falló (repaso.js)
   Un ejercicio fallado, o resuelto mirando la solución, entra a la
   caja de repaso. Vuelve a salir en la misma tanda y, si se acierta a
   la primera, regresa al día siguiente, a los 3 días y a los 7. Con
   esos aciertos sale de la caja. Un fallo lo devuelve al principio.
   Se guarda solo en este equipo, sin nombres (clave aa_repaso).
   ============================================================ */
(function(global){
'use strict';
var CLAVE='aa_repaso', DIAS=[0,1,3,7], DIA=864e5;
function lee(){ try{ return JSON.parse(localStorage.getItem(CLAVE))||{}; }catch(e){ return {}; } }
function pon(o){ try{ localStorage.setItem(CLAVE,JSON.stringify(o)); }catch(e){} }
function id(p){ return p.fen.split(' ')[0]+'|'+p.sol[0].join(''); }
function hoy(){ var d=new Date(); d.setHours(0,0,0,0); return d.getTime(); }
global.Repaso={
  falla:function(p){ var o=lee(); o[id(p)]={c:0,t:hoy()}; pon(o); },
  /* devuelve 'sale' si ya quedó aprendido, 'sube' si volverá otro día, '' si no estaba */
  acierta:function(p){
    var o=lee(), k=id(p), x=o[k]; if(!x) return '';
    if(x.t>hoy()) return '';                       // adelantado: no cuenta dos veces el mismo día
    if(++x.c>=DIAS.length){ delete o[k]; pon(o); return 'sale'; }
    x.t=hoy()+DIAS[x.c]*DIA; pon(o); return 'sube';
  },
  esta:function(p){ return !!lee()[id(p)]; },
  /* los que tocan hoy y cuántos esperan otro día */
  toca:function(banco){ var o=lee(), h=hoy(); return banco.filter(function(p){ var x=o[id(p)]; return x && x.t<=h; }); },
  esperan:function(banco){ var o=lee(), h=hoy(); return banco.filter(function(p){ var x=o[id(p)]; return x && x.t>h; }).length; }
};
})(typeof window!=='undefined'?window:this);
