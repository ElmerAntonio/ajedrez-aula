// Comprueba los torneos: calendario, emparejamientos y tabla. Lo llama tests/comprobar.mjs.
export default function probarTorneos(Torneo) {
  const fallos = [];
  const comprobar = (bien, mensaje) => { if (!bien) fallos.push(`Torneos: ${mensaje}`); };
  const nombres = (n) => Array.from({ length: n }, (_, i) => `J${i + 1}`);
  // azar repetible, para que un fallo se pueda volver a ver
  let semilla = 7;
  const azar = () => (semilla = (semilla * 48271) % 2147483647) / 2147483647;
  const jugar = (ronda) => ronda.m.forEach((g) => { const a = azar(); g[2] = a < 0.42 ? '1' : a < 0.84 ? '0' : 'x'; });

  // 1. La liga coincide con la tabla de Berger de la FIDE para 7 u 8 jugadores.
  const berger = '1-8 2-7 3-6 4-5|8-5 6-4 7-3 1-2|2-8 3-1 4-7 5-6|8-6 7-5 1-4 2-3|3-8 4-2 5-1 6-7|8-7 1-6 2-5 3-4|4-8 5-3 6-2 7-1';
  const nuestra = Torneo.liga(8, 1).map((r) => r.m.map((g) => `${g[0] + 1}-${g[1] + 1}`).join(' ')).join('|');
  comprobar(nuestra === berger, 'la liga de 8 no coincide con la tabla de Berger');

  // 2. En la liga, cada pareja se enfrenta una vez por vuelta.
  for (let n = 3; n <= 20; n++) for (const vueltas of [1, 2]) {
    const veces = {};
    for (const r of Torneo.liga(n, vueltas)) for (const [a, b] of r.m) { const k = [a, b].sort((x, y) => x - y).join(); veces[k] = (veces[k] || 0) + 1; }
    comprobar(Object.keys(veces).length === n * (n - 1) / 2 && Object.values(veces).every((v) => v === vueltas), `liga de ${n} a ${vueltas} vuelta(s): faltan o sobran partidas`);
  }

  // 3. En el suizo nadie repite rival ni descanso, y los colores quedan parejos.
  let tercerColor = 0;
  let partidas = 0;
  for (let n = 8; n <= 64; n++) for (let vez = 0; vez < (n < 33 ? 6 : 1); vez++) {
    const t = Torneo.crear({ nombre: 'P', sistema: 'suizo', rondas: Torneo.sugerir(n).rondas, nombres: nombres(n) });
    while (true) { jugar(t.ron.at(-1)); if (!Torneo.avanzar(t)) break; }
    const rivales = new Set(); const descansos = new Set(); const color = nombres(n).map(() => []);
    for (const r of t.ron) {
      comprobar(r.m.length === Math.floor(n / 2) && (r.d >= 0) === (n % 2 === 1), `suizo de ${n}: alguien quedó sin mesa`);
      if (r.d >= 0) { comprobar(!descansos.has(r.d), `suizo de ${n}: alguien descansa dos veces`); descansos.add(r.d); }
      for (const [a, b] of r.m) {
        const k = [a, b].sort((x, y) => x - y).join();
        comprobar(!rivales.has(k), `suizo de ${n}: se repite una pareja`); rivales.add(k);
        color[a].push('B'); color[b].push('N'); partidas++;
      }
    }
    comprobar(t.ron.length === t.rondas && Torneo.terminado(t), `suizo de ${n}: no llega al final`);
    comprobar(!t.ron.some((r) => r.rep), `suizo de ${n}: avisa de una repetición que no hubo`);
    for (const c of color) {
      if (/BBB|NNN/.test(c.join(''))) tercerColor++;
      const blancas = c.filter((x) => x === 'B').length;
      comprobar(Math.abs(2 * blancas - c.length) <= 3, `suizo de ${n}: colores muy desparejos`);
    }
  }
  comprobar(tercerColor / partidas < 0.005, `demasiados jugadores con el mismo color tres veces seguidas (${tercerColor})`);

  // 4. Con pocos jugadores y muchas rondas, se repite rival antes que dejar a alguien sin jugar.
  for (let n = 3; n <= 7; n++) for (let vez = 0; vez < 30; vez++) {
    const t = Torneo.crear({ nombre: 'P', sistema: 'suizo', rondas: Torneo.maxRondas(n), nombres: nombres(n) });
    while (true) { jugar(t.ron.at(-1)); if (!Torneo.avanzar(t)) break; }
    comprobar(t.ron.length === t.rondas && t.ron.every((r) => r.m.length === Math.floor(n / 2)), `suizo de ${n} al máximo de rondas: queda incompleto`);
  }

  // 5. Tabla calculada a mano: suizo de 4 a 2 rondas.
  const s = { nombre: 'P', sistema: 'suizo', vueltas: 1, rondas: 2, jug: ['A', 'B', 'C', 'D'].map((n) => ({ n, baja: false })),
    ron: [{ m: [[0, 2, '1'], [3, 1, '0']], d: -1 }, { m: [[1, 0, 'x'], [2, 3, '1']], d: -1 }] };
  // A 1½ (rivales C 1 y B 1½), B 1½ (D 0 y A 1½), C 1 (A 1½ y D 0), D 0 (B 1½ y C 1)
  const fila = Torneo.tabla(s).map((f) => `${f.puesto}${s.jug[f.i].n}:${f.pts}/${f.des.join('/')}`).join(' ');
  comprobar(fila === '1A:1.5/2.5/1.5/1.75 2B:1.5/1.5/1.5/0.75 3C:1/1.5/1.5/0 4D:0/2.5/1.5/0', `la tabla del suizo no cuadra: ${fila}`);

  // 6. Liga: empate triple en todo comparte puesto; quien se retira pierde lo pendiente y puede volver.
  const l = Torneo.crear({ nombre: 'P', sistema: 'liga', nombres: ['A', 'B', 'C'] });
  const gana = { '0,1': 0, '1,2': 1, '0,2': 2 };
  for (const r of l.ron) for (const g of r.m) g[2] = gana[[g[0], g[1]].sort().join()] === g[0] ? '1' : '0';
  comprobar(Torneo.tabla(l).every((f) => f.puesto === 1 && f.pts === 1), 'el triple empate no comparte el primer puesto');
  const q = Torneo.crear({ nombre: 'P', sistema: 'liga', nombres: nombres(4) });
  q.jug[3].baja = true;
  comprobar(Torneo.tabla(q).filter((f) => f.pts === 1).length === 3, 'retirarse no da el punto a los rivales');
  q.jug[3].baja = false;
  comprobar(Torneo.tabla(q).every((f) => f.pts === 0), 'volver no deja las partidas pendientes otra vez');

  // 7. Suizo con un retiro y una llegada tardía: la ronda siguiente los respeta.
  const e = Torneo.crear({ nombre: 'P', sistema: 'suizo', rondas: 5, nombres: nombres(9) });
  jugar(e.ron[0]); e.jug[2].baja = true; Torneo.agregar(e, 'Nueva'); Torneo.avanzar(e);
  const en = e.ron[1].m.flatMap((g) => [g[0], g[1]]).concat(e.ron[1].d);
  comprobar(!en.includes(2) && en.includes(9), 'el retiro o la llegada tardía no se respetan');

  // 8. Las copias se leen igual, y las dañadas se rechazan.
  comprobar(JSON.stringify(Torneo.validar(JSON.parse(JSON.stringify(e)))) === JSON.stringify(e), 'una copia no se recupera igual');
  for (const malo of [null, {}, { ...e, jug: [] }, { ...e, ron: [{ m: [[0, 0, '1']], d: -1 }] }, { ...e, ron: [{ m: [[0, 99, '1']], d: -1 }] }, { ...e, ron: [{ m: [[0, 1, '<b>']], d: -1 }] }]) {
    comprobar(Torneo.validar(malo) === null, 'se acepta una copia dañada');
  }
  return fallos;
}
