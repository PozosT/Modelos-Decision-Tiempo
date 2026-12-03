// prueba_absorcion.mjs — comprueba las funciones del capítulo 4 en cadenas.js (formaCanonica, analisisAbsorbente,
// sobrevivencia, sumasParciales, ruina, ruinaCerrada, jugar, simularPieza, lineaConLimite, lineaSinLimite, resumenLinea)
// contra las del cuaderno (referencias_absorcion.json) y las cifras del libro.
// Uso: node prueba_absorcion.mjs <carpeta de las simulaciones> <referencias_absorcion.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_absorcion.json", "utf-8"));
const c = await import(pathToFileURL(resolve(carpeta, "cadenas.js")).href);

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-8) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const matCerca = (A, B, tol, msg) => A.forEach((f, i) => (Array.isArray(f) ? f : [f]).forEach((v, j) => comprobar(cerca(v, Array.isArray(B[i]) ? B[i][j] : B[i], tol), `${msg} [${i}${Array.isArray(f) ? ", " + j : ""}] ${v} vs ${Array.isArray(B[i]) ? B[i][j] : B[i]}`)));
const desdeLista = (us) => { let k = 0; const f = () => us[k++]; f.usados = () => k; return f; };

// 1. Cadenas al azar: forma canónica, si es absorbente y todo lo que sale de N
let numpySinError = 0;
for (const [k, x] of ref.cadenas.entries()) {
  const fc = c.formaCanonica(x.P);
  comprobar(JSON.stringify(fc.absorbentes) === JSON.stringify(x.A) && JSON.stringify(fc.transitorios) === JSON.stringify(x.T), `cadena ${k}: absorbentes y transitorios`);
  comprobar(fc.absorbente === x.absorbente, `cadena ${k}: absorbente = ${fc.absorbente} vs ${x.absorbente}`);
  // La forma canónica es una permutación de P: P_c[q][s] = P[orden[q]][orden[s]], con el bloque 0 | I abajo
  comprobar(fc.Pc.every((f, q) => f.every((v, s) => v === x.P[fc.orden[q]][fc.orden[s]])), `cadena ${k}: P en forma canónica`);
  const kk = x.T.length;
  comprobar(fc.Pc.slice(kk).every((f, a) => f.every((v, s) => v === (s === kk + a ? 1 : 0))), `cadena ${k}: bloques 0 e I`);
  if (!x.A.length || !x.T.length) continue;
  const costos = x.costos, an = c.analisisAbsorbente(fc.Q, fc.R, costos);
  comprobar(an.singular === !x.absorbente, `cadena ${k}: singular = ${an.singular}`);
  if (x.absorbente) {
    matCerca(an.N, x.res.N, 1e-8, `cadena ${k}: N`);
    matCerca(an.B, x.res.B, 1e-8, `cadena ${k}: B`);
    matCerca(an.t, x.res.t, 1e-8, `cadena ${k}: t`);
    matCerca(an.var, x.res.var, 1e-7, `cadena ${k}: varianza`);
    matCerca(an.g, x.res.g, 1e-8, `cadena ${k}: g`);
    comprobar(an.B.every((f) => cerca(f.reduce((a, b) => a + b, 0), 1, 1e-9)), `cadena ${k}: las filas de B suman 1`);
    // N = I + Q + Q² + …: las sumas parciales se acercan a N
    for (let i = 0; i < kk; i++) {
      const s = c.sumasParciales(fc.Q, i, 30), cola = c.sobrevivencia(fc.Q, i, 30);
      x.colas.forEach((v, n) => comprobar(cerca(cola[n], v[i], 1e-10), `cadena ${k}: P(T > ${n}) desde ${i}`));
      // Σ_j (I + … + Qⁿ)_ij = Σ_{m ≤ n} P(T > m)
      let acum = 0;
      for (let n = 0; n <= 30; n++) { acum += cola[n]; comprobar(cerca(s[n].reduce((a, b) => a + b, 0), acum, 1e-10), `cadena ${k}: suma parcial ${n} desde ${i}`); }
      comprobar(s[30].every((v, j) => v <= an.N[i][j] + 1e-9), `cadena ${k}: las sumas parciales no pasan de N`);
    }
    // Recorridos con los mismos uniformes que simular_pieza
    for (const pz of x.piezas) {
      const az = desdeLista(pz.us), r = c.simularPieza(fc.Q, fc.R, pz.inicio, az);
      comprobar(r.final === pz.final && r.operaciones === pz.ops, `cadena ${k}: pieza desde ${pz.inicio}: (${r.final}, ${r.operaciones}) vs (${pz.final}, ${pz.ops})`);
      comprobar(az.usados() === pz.us.length && r.camino.length === pz.ops + 1 && r.camino.slice(0, -1).every((q) => q < kk) && r.camino[pz.ops] >= kk, `cadena ${k}: camino de la pieza`);
      // Las visitas suman T
      const vis = new Array(kk).fill(0);
      c.simularPieza(fc.Q, fc.R, pz.inicio, desdeLista(pz.us), {visitas: vis, guardar: false});
      comprobar(vis.reduce((a, b) => a + b, 0) === pz.ops, `cadena ${k}: las visitas suman T`);
    }
  } else if (x.numpy_error === false) numpySinError++;
}

// 2. La ruina del jugador
for (const [k, x] of ref.ruinas.entries()) {
  const {Q, R} = c.ruina(x.G, x.p);
  comprobar(JSON.stringify(Q) === JSON.stringify(x.Q) && JSON.stringify(R) === JSON.stringify(x.R), `ruina ${k}: Q y R de ruina(${x.G}, ${x.p})`);
  // matrizRuina en forma canónica da las mismas Q y R
  const fc = c.formaCanonica(c.matrizRuina(x.G, x.p));
  comprobar(JSON.stringify(fc.Q) === JSON.stringify(x.Q) && JSON.stringify(fc.R) === JSON.stringify(x.R), `ruina ${k}: forma canónica de matrizRuina`);
  const an = c.analisisAbsorbente(Q, R);
  x.h.forEach((h, q) => {
    comprobar(cerca(an.B[q][1], h, 1e-8), `ruina ${k}: h_${q + 1}`);
    const cf = c.ruinaCerrada(q + 1, x.G, x.p);
    comprobar(cerca(cf.h, h, 1e-7) && cerca(cf.t, x.t[q], 1e-7), `ruina ${k}: fórmula cerrada en ${q + 1}: ${cf.h}, ${cf.t} vs ${h}, ${x.t[q]}`);
  });
  matCerca(an.t, x.t, 1e-8, `ruina ${k}: t`);
  matCerca(an.var, x.var, 1e-6, `ruina ${k}: varianza`);
  for (const pt of x.partidas) {
    const az = desdeLista(pt.us), vis = new Array(x.G + 1).fill(0), r = c.jugar(pt.capital, x.G, x.p, az, {visitas: vis});
    comprobar(r.gano === pt.gano && r.rondas === pt.rondas, `ruina ${k}: jugar(${pt.capital}): (${r.gano}, ${r.rondas}) vs (${pt.gano}, ${pt.rondas})`);
    comprobar(az.usados() === pt.us.length && r.camino.length === pt.rondas + 1, `ruina ${k}: un uniforme por ronda`);
    comprobar(vis.reduce((a, b) => a + b, 0) === pt.rondas && vis[0] === 0 && vis[x.G] === 0, `ruina ${k}: las visitas suman las rondas`);
  }
}

// 3. La línea con límite de reprocesos
for (const x of ref.lineas) {
  const l = c.lineaConLimite(x.prob, x.max, {dano: x.dano, costoReproceso: x.costo_r});
  const nombre = `línea (prob ${x.prob}, máximo ${x.max}, daño ${x.dano}, costo ${x.costo_r})`;
  comprobar(JSON.stringify(l.nombres) === JSON.stringify(x.nombres), `${nombre}: nombres`);
  matCerca(l.Q, x.Q, 1e-12, `${nombre}: Q`);
  matCerca(l.R, x.R, 1e-12, `${nombre}: R`);
  matCerca(l.costos, x.costos, 1e-12, `${nombre}: costos`);
  const r = c.resumenLinea(l.Q, l.R, l.costos);
  comprobar(cerca(r.p, x.p) && cerca(r.costo, x.costo) && cerca(r.costoAprobada, x.costo_ap) && cerca(r.margen, x.margen), `${nombre}: resumen ${r.margen} vs ${x.margen}`);
}
// Sin límite: el límite de la cadena ampliada, y con los datos del cuaderno, la línea del ejemplo 3
const sin = c.lineaSinLimite(0.15);
matCerca(sin.Q, c.LINEA.Q, 1e-12, "lineaSinLimite(0.15) es la línea del ejemplo 3: Q");
matCerca(sin.R, c.LINEA.R, 1e-12, "lineaSinLimite(0.15) es la línea del ejemplo 3: R");
matCerca(sin.costos, c.LINEA.costos, 1e-12, "lineaSinLimite(0.15) es la línea del ejemplo 3: costos");
for (const [dano, costo] of [[0.1, 12], [0.3, 12], [0.1, 40], [0.5, 90]]) {
  const s = c.lineaSinLimite(0.15, {dano, costoReproceso: costo}), l = c.lineaConLimite(0.15, 40, {dano, costoReproceso: costo});
  comprobar(cerca(c.resumenLinea(s.Q, s.R, s.costos).margen, c.resumenLinea(l.Q, l.R, l.costos).margen, 1e-9), `con daño ${dano} y costo ${costo}, un límite de 40 reprocesos es como no tener límite`);
}

// 4. Las cifras del libro
const L = ref.libro;
L.ruleta.forEach((f) => {
  const {Q, R} = c.ruina(100 / f.b, 18 / 38), an = c.analisisAbsorbente(Q, R);
  comprobar(cerca(an.B[50 / f.b - 1][1], f.prob, 1e-9) && cerca(an.t[50 / f.b - 1], f.rondas, 1e-9), `ruleta, apuesta de ${f.b}`);
});
const pas = c.analisisAbsorbente(c.ruina(24, 9 / 14).Q, c.ruina(24, 9 / 14).R);
comprobar(cerca(pas.B[11][1], L.pascal.h, 1e-12) && cerca(pas.t[11], L.pascal.t, 1e-10), "problema de Pascal");
comprobar(cerca(pas.B[11][1] / (1 - pas.B[11][1]), (9 / 5) ** 12, 1e-8), "Pascal: la razón es (9/5)^12");
comprobar(Math.round(1e4 * L.pascal.h) === 9991 && Math.round(10 * L.pascal.t) === 419, "Pascal: 0,9991 y 41,9 intercambios");
const jug = c.analisisAbsorbente(c.ruina(4, 0.4).Q, c.ruina(4, 0.4).R);
matCerca(jug.N, L.jugadora.N, 1e-12, "jugadora: N");
comprobar(jug.N.every((f, i) => f.every((v, j) => cerca(13 * v, [[19, 10, 4], [15, 25, 10], [9, 15, 19]][i][j], 1e-12))), "jugadora: 13 N");
comprobar(cerca(jug.var[1], 1200 / 169, 1e-12), "jugadora: Var(T | 2) = 1200/169 = 7,10");
const lin = c.analisisAbsorbente(c.LINEA.Q, c.LINEA.R, c.LINEA.costos);
matCerca(lin.N, L.linea.N, 1e-12, "línea: N");
matCerca(lin.g, L.linea.g, 1e-12, "línea: g");
const lr = c.resumenLinea(c.LINEA.Q, c.LINEA.R, c.LINEA.costos);
comprobar(Math.round(1e4 * lr.p) === 8786 && Math.round(100 * lr.costo) === 7747 && Math.round(100 * lr.costoAprobada) === 8817 && Math.round(10 * lr.margen) === 55931, "línea: 0,8786, 77,47, 88,17 y 5593,1");
const lim = c.lineaConLimite(0.15, 2), rl = c.resumenLinea(lim.Q, lim.R, lim.costos);
comprobar(Math.round(1e4 * rl.p) === 8765 && Math.round(10 * rl.margen) === 55511, "línea con límite: 0,8765 y 5551,1");
const fcx = c.formaCanonica([[0, 0.4, 0, 0.6, 0], [0, 0.1, 0.5, 0.4, 0], [0, 0, 0.3, 0.3, 0.4], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]]);
const cx = c.analisisAbsorbente(fcx.Q, fcx.R);
matCerca(cx.N, L.cxc.N, 1e-12, "cuentas por cobrar: N");
matCerca(cx.B, L.cxc.B, 1e-12, "cuentas por cobrar: B");

// 5. Lo que dicen los laboratorios
// Costo del reproceso desde el que conviene el límite: 81,9 con daño 0,1 (el mismo para cualquier máximo) y 45,5 con daño 0,5
const margen = (m, dano, costo) => { const l = m === null ? c.lineaSinLimite(0.15, {dano, costoReproceso: costo}) : c.lineaConLimite(0.15, m, {dano, costoReproceso: costo}); return c.resumenLinea(l.Q, l.R, l.costos).margen; };
const critico = (m, dano) => { const d0 = margen(m, dano, 0) - margen(null, dano, 0), d1 = margen(m, dano, 100) - margen(null, dano, 100); return -d0 / ((d1 - d0) / 100); };
for (const m of [0, 1, 2, 3, 4]) comprobar(Math.round(10 * critico(m, 0.1)) === 819, `costo crítico con máximo ${m}: ${critico(m, 0.1)}`);
comprobar(Math.round(10 * critico(2, 0.5)) === 455, `costo crítico con daño 0,5: ${critico(2, 0.5)}`);
comprobar(margen(null, 0.1, 12) - margen(3, 0.1, 12) > 1 && margen(null, 0.1, 12) - margen(4, 0.1, 12) < 1, "el margen queda a menos de 1 desde un máximo de 4");
comprobar(Math.round(1e4 * c.resumenLinea(c.lineaConLimite(0.15, 0).Q, c.lineaConLimite(0.15, 0).R, c.lineaConLimite(0.15, 0).costos).p) === 7600, "máximo 0: P(aprobada) = 0,95 · 0,8");
// Pascal con 2 y 3 fichas por jugada; la ruleta con p = 0,55
comprobar(Math.round(1e4 * c.ruinaCerrada(6, 12, 9 / 14).h) === 9714 && Math.round(1e4 * c.ruinaCerrada(4, 8, 9 / 14).h) === 9130, "Pascal con 2 y 3 fichas: 0,9714 y 0,913");
// Juego justo: h = i/G y t = i(G − i) con analisisAbsorbente
for (const G of [4, 10, 100]) { const a = c.analisisAbsorbente(c.ruina(G, 0.5).Q, c.ruina(G, 0.5).R); a.B.forEach((f, q) => comprobar(cerca(f[1], (q + 1) / G, 1e-9) && cerca(a.t[q], (q + 1) * (G - q - 1), 1e-8), `juego justo, G = ${G}, i = ${q + 1}`)); }
// Cuentas por cobrar desde 61-90: 0,5714 castigado en 1,43 meses, sin visitas a los tramos anteriores
comprobar(cerca(cx.B[2][1], 4 / 7, 1e-12) && cerca(cx.t[2], 10 / 7, 1e-12) && cx.N[2][0] === 0 && cx.N[2][1] === 0, "cuentas por cobrar desde 61-90");
// Una cadena que no es absorbente, como la de la pregunta 4 de la página
const trampa = c.formaCanonica([[0.5, 0, 0.5, 0], [0, 1, 0, 0], [0.5, 0, 0.5, 0], [0, 0, 0, 1]]);
comprobar(!trampa.absorbente && c.analisisAbsorbente(trampa.Q, trampa.R).singular && JSON.stringify(trampa.llegada.trampa) === "[0,2]", "la cadena de la pregunta 4 no es absorbente");

console.log(`${pruebas} comprobaciones, ${fallas} fallas (numpy no lanzó el error en ${numpySinError} cadenas no absorbentes)`);
process.exit(fallas ? 1 : 0);
