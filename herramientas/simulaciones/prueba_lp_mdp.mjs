// prueba_lp_mdp.mjs — comprueba lp_mdp.js (el simplex, lpPrimal, lpDual, ocupacionPolitica, verticesPrimal y
// simularPolitica) contra las funciones del cuaderno del capítulo 7 resueltas con PuLP (referencias_lp_mdp.json),
// las cifras del libro y varias invariantes de la teoría.
// Uso: node prueba_lp_mdp.mjs <carpeta de las simulaciones> <referencias_lp_mdp.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_lp_mdp.json", "utf-8"));
const L = await import(pathToFileURL(resolve(carpeta, "lp_mdp.js")).href);
const M = await import(pathToFileURL(resolve(carpeta, "mdp_infinito.js")).href);

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; if (fallas < 40) console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const plano = (x) => (Array.isArray(x) ? x.flatMap(plano) : [x]);
const igualCerca = (A, B, tol, msg) => {
  const a = plano(A), b = plano(B);
  comprobar(a.length === b.length, `${msg}: tamaño ${a.length} vs ${b.length}`);
  a.forEach((v, k) => comprobar((Number.isNaN(v) && b[k] === null) || cerca(v, b[k], tol), `${msg} [${k}] ${v} vs ${b[k]}`));
};
const igual = (A, B, msg) => comprobar(JSON.stringify(A) === JSON.stringify(B), `${msg}: ${JSON.stringify(A)} vs ${JSON.stringify(B)}`);
const sinNull = (R) => R.map((f) => f.map((v) => (v === null ? NaN : v)));
const suma = (X) => plano(X).reduce((t, v) => t + (Number.isNaN(v) ? 0 : v), 0);

/** ¿Cumple X las ecuaciones de flujo, las restricciones extra y x ≥ 0? */
function factibleDual(X, matrices, retornos, gamma, pesos, extras = []) {
  const S = retornos.length;
  for (let j = 0; j < S; j++) {
    let sale = 0, entra = 0;
    retornos.forEach((f, s) => f.forEach((r, a) => { if (Number.isNaN(r)) return; if (s === j) sale += X[s][a]; entra += matrices[a][s][j] * X[s][a]; }));
    if (Math.abs(sale - gamma * entra - pesos[j]) > 1e-8) return false;
  }
  for (const {d, tope} of extras) if (d.reduce((t, f, s) => t + f.reduce((u, v, a) => u + v * X[s][a], 0), 0) > tope + 1e-8) return false;
  return plano(X).every((v) => v >= -1e-10);
}

// 1. El simplex con programas pequeños conocidos
{
  let r = L.simplex({c: [3, 5], Aub: [[1, 0], [0, 2], [3, 2]], bub: [4, 12, 18]});
  comprobar(r.estado === "Optimal" && cerca(r.valor, 36) && cerca(r.x[0], 2) && cerca(r.x[1], 6), "simplex: el ejemplo de Wyndor (36 en (2, 6))");
  igualCerca(r.duales, [0, 1.5, 1], 1e-12, "simplex: precios de Wyndor");
  r = L.simplex({c: [1, 1], Aub: [[1, -1]], bub: [1]});
  comprobar(r.estado === "Unbounded", "simplex: no acotado");
  r = L.simplex({c: [1, 1], Aub: [[1, 1]], bub: [1], Aeq: [[1, 0]], beq: [2]});
  comprobar(r.estado === "Infeasible", "simplex: no factible");
  r = L.simplex({c: [-1, -1], Aub: [[-1, -2]], bub: [-4]});
  comprobar(r.estado === "Optimal" && cerca(r.valor, -2) && cerca(r.duales[0], 0.5), "simplex: fila ≥ escrita como ≤ con lado derecho negativo");
}

// 2. MDP al azar: primal y dual contra PuLP
let unicos = 0;
for (const [i, x] of ref.azar.entries()) {
  const R = sinNull(x.retornos), p = L.lpPrimal(x.matrices, R, x.gamma, x.pesos), d = L.lpDual(x.matrices, R, x.gamma, x.pesos);
  igualCerca(p.V, x.V, 1e-6, `azar ${i}: V*`);
  comprobar(cerca(p.valor, x.dual.valor, 1e-5), `azar ${i}: valor del dual ${p.valor} vs ${x.dual.valor}`);
  comprobar(cerca(p.V.reduce((t, v, s) => t + v * x.pesos[s], 0), d.valor, 1e-9), `azar ${i}: dualidad fuerte`);
  comprobar(cerca(suma(d.X), x.pesos.reduce((t, v) => t + v, 0) / (1 - x.gamma), 1e-9), `azar ${i}: Σ x = Σ c / (1 − γ)`);
  comprobar(factibleDual(d.X, x.matrices, R, x.gamma, x.pesos), `azar ${i}: X factible`);
  // Holgura complementaria: x(s, a) > 0 solo en restricciones activas
  comprobar(p.holguras.every((f, s) => f.every((h, a) => Number.isNaN(h) || h > -1e-8 && (d.X[s][a] < 1e-9 || h < 1e-7))), `azar ${i}: holgura complementaria`);
  if (x.margen > 1e-6) {
    unicos++;
    igual(p.politica, x.politica, `azar ${i}: política`);
    igualCerca(p.duales, x.duales, 1e-5, `azar ${i}: precios del primal = x`);
    igualCerca(d.X, x.dual.X, 1e-5, `azar ${i}: X del dual`);
  }
}
comprobar(unicos > 150, `azar: ${unicos} casos con política única`);

// 3. Restricciones extra (algunos no factibles)
let factibles = 0, preciosIguales = 0;
for (const [i, x] of ref.restringidos.entries()) {
  const R = sinNull(x.retornos), d = L.lpDual(x.matrices, R, x.gamma, x.pesos, x.extras);
  comprobar(d.estado === x.res.estado, `restringido ${i}: estado ${d.estado} vs ${x.res.estado}`);
  if (x.res.estado !== "Optimal" || d.estado !== "Optimal") continue;
  factibles++;
  comprobar(cerca(d.valor, x.res.valor, 1e-5), `restringido ${i}: valor ${d.valor} vs ${x.res.valor}`);
  comprobar(factibleDual(d.X, x.matrices, R, x.gamma, x.pesos, x.extras), `restringido ${i}: X factible`);
  // Altman: con K restricciones extra, la solución básica aleatoriza en a lo sumo K estados
  const aleatorios = d.X.filter((f) => f.filter((v) => v > 1e-9).length > 1).length;
  comprobar(aleatorios <= x.extras.length, `restringido ${i}: aleatoriza en ${aleatorios} estados con ${x.extras.length} restricciones`);
  // Precios: iguales a los de PuLP, salvo en programas degenerados; siempre la derivada del valor respecto del tope
  if (d.precios.every((v, k) => cerca(v, x.res.precios[k], 1e-6))) preciosIguales++;
  d.precios.forEach((pr, k) => {
    comprobar(pr >= -1e-9, `restringido ${i}: precio ${k} no negativo`);
    const h = 1e-5, mas = x.extras.map((e, j) => ({...e, tope: e.tope + (j === k ? h : 0)}));
    const dm = L.lpDual(x.matrices, R, x.gamma, x.pesos, mas);
    comprobar(dm.estado === "Optimal" && Math.abs((dm.valor - d.valor) / h - pr) < 1e-3 * Math.max(1, pr), `restringido ${i}: precio ${k} = derivada (${pr} vs ${(dm.valor - d.valor) / h})`);
  });
}
comprobar(factibles > 100 && preciosIguales >= factibles - 3, `restringidos: ${factibles} factibles, ${preciosIguales} con los precios de PuLP`);

// 4. Cafeterías: los seis cortes y la solución
for (const [i, x] of ref.cafes.entries()) {
  const v = L.verticesPrimal(x.matrices, x.retornos, x.gamma, x.pesos);
  x.cortes.forEach((c, k) => {
    if (c === null) { comprobar(v[k].paralelas, `café ${i}: corte ${k} paralelas`); return; }
    igualCerca(v[k].punto, c.punto, 1e-9, `café ${i}: corte ${k}`);
    igual(v[k].violadas, c.violadas, `café ${i}: violadas del corte ${k}`);
    comprobar(cerca(v[k].objetivo, c.objetivo, 1e-9), `café ${i}: objetivo del corte ${k}`);
  });
  const p = L.lpPrimal(x.matrices, x.retornos, x.gamma, x.pesos);
  igualCerca(p.V, x.V, 1e-6, `café ${i}: V*`);
  // El único corte factible con rectas de estados distintos es el valor de la política óptima
  const factiblesPol = v.filter((c) => c.politica && !c.violadas.length);
  if (x.margen > 1e-6) {
    igual(p.politica, x.politica, `café ${i}: política`);
    igualCerca(p.duales, x.duales, 1e-5, `café ${i}: x(s, a)`);
    comprobar(factiblesPol.length === 1 && JSON.stringify(factiblesPol[0].politica) === JSON.stringify(x.politica), `café ${i}: un solo vértice factible, el de la política óptima`);
  }
}

// 5. Transformadores con un tope a las fallas
const FALLAS = [[0, 0], [0, 0], [0, 0], [1, 1]];
for (const [i, x] of ref.trafos.entries()) {
  const mod = M.modeloTransformador(x), d = L.lpDual(mod.matrices, mod.retornos, x.gamma, [1, 0, 0, 0], [{d: FALLAS, tope: x.tope}]);
  comprobar(d.estado === x.res.estado, `trafo ${i}: estado`);
  comprobar(cerca(d.valor, x.res.valor, 1e-6), `trafo ${i}: valor ${d.valor} vs ${x.res.valor}`);
  comprobar(cerca(d.precios[0], x.res.precios[0], 1e-5), `trafo ${i}: precio ${d.precios[0]} vs ${x.res.precios[0]}`);
  igualCerca(d.X, x.res.X, 1e-5, `trafo ${i}: X`);
}

// 6. Medidas de ocupación
for (const [i, x] of ref.ocupaciones.entries()) {
  const y = L.ocupacionPolitica(x.matrices, x.gamma, x.politica, x.inicial);
  igualCerca(y, x.y, 1e-9, `ocupación ${i}`);
  comprobar(cerca(y.reduce((t, v) => t + v, 0), 1 / (1 - x.gamma), 1e-9), `ocupación ${i}: Σ y = 1/(1 − γ)`);
  const pi = x.politica.map((a) => x.matrices[0].map((_, b) => (b === a ? 1 : 0)));
  igualCerca(L.ocupacionAleatoria(x.matrices, x.gamma, pi.map((f, s) => x.matrices.map((_, b) => (b === x.politica[s] ? 1 : 0))), x.inicial).y, x.y, 1e-9, `ocupación ${i}: aleatorizada degenerada`);
}

// 7. simular_politica con uniformes fijos
const tra = M.modeloTransformador();
for (const [i, x] of ref.simulaciones.entries()) {
  let k = 0;
  const s = L.simularPolitica(x.politica, x.n_sim, () => x.uniformes[k++], {matrices: tra.matrices, retornos: tra.retornos, gamma: 0.9}, x.meses);
  igualCerca(s.retornos, x.retornos, 1e-9, `simulación ${i}: retornos`);
  igualCerca(s.fallas, x.fallas, 1e-9, `simulación ${i}: fallas`);
}

// 8. Las cifras del libro
{
  const B = ref.libro, cafe = M.modeloCafe(), pc = L.lpPrimal(cafe.matrices, cafe.retornos, 0.9, [1, 1]);
  igualCerca(pc.V, B.cafe.V, 1e-6, "libro: V* de la cafetería");
  igualCerca(pc.duales, B.cafe.duales, 1e-6, "libro: precios de la cafetería");
  comprobar(cerca(pc.V[0], 53.578, 1e-4) && cerca(pc.V[1], 46.2385, 1e-4) && cerca(pc.valor, 99.8165, 1e-6), "libro: 53,578, 46,2385 y 99,8165");
  comprobar(cerca(pc.duales[0][0], 12.4771, 1e-5) && cerca(pc.duales[1][1], 7.5229, 1e-5), "libro: x(A, N) = 12,4771 y x(B, P) = 7,5229");
  const v = L.verticesPrimal(cafe.matrices, cafe.retornos, 0.9);
  comprobar(v.filter((c) => !c.violadas.length).length === 1 && cerca(v[1].punto[0], 51.875) && cerca(v[1].punto[1], 44.0625), "libro: un vértice factible; (N, N) en (51,875; 44,0625)");
  const fer = M.modeloFerreteria(), pf = L.lpPrimal(fer.matrices, fer.retornos, 0.9, [1, 1, 1, 1]);
  igualCerca(pf.V, B.ferreteria.V, 1e-6, "libro: V* de la ferretería");
  igual(pf.politica, B.ferreteria.politica, "libro: política de la ferretería");
  igualCerca(L.lpDual(fer.matrices, fer.retornos, 0.9, [1, 1, 1, 1]).X, B.ferreteria.X, 1e-6, "libro: X de la ferretería");
  for (const [nombre, pol] of [["optima", [1, 0, 0, 0]], ["capitulos", [3, 0, 0, 0]]]) {
    const y = L.ocupacionPolitica(fer.matrices, 0.9, pol, [0, 0, 0, 1]);
    igualCerca(y, B.ferreteria.barras[nombre].y, 1e-10, `libro: barras de ${nombre}`);
    comprobar(cerca(-pol.reduce((t, a, s) => t + fer.retornos[s][a] * y[s], 0), B.ferreteria.barras[nombre].costo, 1e-10), `libro: costo descontado de ${nombre}`);
  }
  comprobar(cerca(B.ferreteria.barras.optima.costo, 17.4269, 1e-4) && cerca(B.ferreteria.barras.capitulos.costo, 22.222, 1e-4), "libro: 17,43 y 22,22");
  const T = B.transformador, d = L.lpDual(tra.matrices, tra.retornos, 0.9, [1, 0, 0, 0], [{d: FALLAS, tope: 0.1}]);
  comprobar(cerca(d.valor, T.v_con, 1e-6) && cerca(d.valor, 79.013, 1e-5) && cerca(d.precios[0], T.precio, 1e-5) && cerca(d.precios[0], 3.689, 1e-4), "libro: 79,013 y 3,689");
  igualCerca(d.X, T.X_con, 1e-6, "libro: X con el tope");
  const pi = L.politicaDeX(d.X);
  igualCerca(pi, T.politica_aleatoria, 1e-6, "libro: π(a | s)");
  comprobar(cerca(pi[1][1], 0.4368, 1e-4), "libro: P(M | 1) = 0,4368");
  const sin = L.lpDual(tra.matrices, tra.retornos, 0.9, [1, 0, 0, 0]);
  comprobar(cerca(sin.valor, T.v_sin, 1e-6), "libro: valor sin el tope");
  M.todasLasPoliticas(tra.retornos).forEach((pol) => {
    const fila = T.deterministas.find((x) => JSON.stringify(x.politica) === JSON.stringify(pol));
    const y = L.ocupacionPolitica(tra.matrices, 0.9, pol, [1, 0, 0, 0]);
    comprobar(fila && cerca(y[3], fila.fallas, 1e-10) && cerca(pol.reduce((t, a, s) => t + tra.retornos[s][a] * y[s], 0), fila.valor, 1e-10), `libro: determinista ${pol}`);
  });
  comprobar(cerca(T.mejor_determinista, 78.644, 1e-5), "libro: mejor determinista 78,644");
  T.topes.forEach((tope, k) => {
    const r = L.lpDual(tra.matrices, tra.retornos, 0.9, [1, 0, 0, 0], [{d: FALLAS, tope}]);
    comprobar(cerca(r.valor, T.valores[k], 1e-6), `libro: valor con tope ${tope}`);
    comprobar(cerca(r.X[1][1] / (r.X[1][0] + r.X[1][1]), T.prob_mantenimiento[k], 1e-5), `libro: P(M | 1) con tope ${tope}`);
  });
  const yA = L.ocupacionPolitica(tra.matrices, 0.9, [0, 0, 1, 1], [1, 0, 0, 0]);
  comprobar(cerca(yA[3], 0.2299, 1e-4), "libro: la restricción deja de estar activa en 0,2299");
}

// Las páginas: la frontera de la envolvente de las deterministas da el valor del programa con tope (laboratorio)
{
  const variantes = [{}, {costoMantenimiento: 6}, {costoMantenimiento: 12}, {costoReparacion: 30}, {gamma: 0.95}, {gamma: 0.8}, {utilidades: [12, 6, 2]},
    {deterioro: [[0.7, 0.3, 0, 0], [0, 0.5, 0.3, 0.2], [0, 0, 0.4, 0.6]]}, {costoMantenimiento: 8, gamma: 0.95, costoReparacion: 10}];
  for (const o of variantes) {
    const m = M.modeloTransformador(o);
    const pts = M.todasLasPoliticas(m.retornos).map((pol) => { const y = L.ocupacionPolitica(m.matrices, m.gamma, pol, [1, 0, 0, 0]); return {v: pol.reduce((t, a, s) => t + m.retornos[s][a] * y[s], 0), f: y[3]}; });
    for (const D of [0, 0.03, 0.1, 0.2, 0.35, 0.7, 1.5]) {
      let mejor = -Infinity;
      for (const p of pts) if (p.f <= D + 1e-12) mejor = Math.max(mejor, p.v);
      for (const p of pts) for (const q of pts) if (p.f <= D && q.f > D) mejor = Math.max(mejor, p.v + ((D - p.f) * (q.v - p.v)) / (q.f - p.f));
      const r = L.lpDual(m.matrices, m.retornos, m.gamma, [1, 0, 0, 0], [{d: FALLAS, tope: D}]);
      comprobar(r.estado === "Optimal" && cerca(r.valor, mejor, 1e-8), `laboratorio: frontera = programa (${JSON.stringify(o)}, D = ${D}): ${r.valor} vs ${mejor}`);
    }
  }
}

// Las respuestas de las preguntas «Para explorar» del capítulo 7
{
  const caf = M.modeloCafe(), fer = M.modeloFerreteria(), r4 = (v) => Math.round(v * 1e4) / 1e4;
  // El programa lineal en el plano
  const p = L.lpPrimal(caf.matrices, caf.retornos, 0.9, [1, 1]);
  igualCerca(L.filaPrimal(caf.matrices, 0.9, 1, 1), [-0.63, 0.73], 1e-12, "explorar plano 1: −0,63 V(A) + 0,73 V(B) ≥ 0");
  igual(p.politica, [0, 1], "explorar plano 1: activas (A, N) y (B, P), política (N, P)");
  comprobar(cerca(p.holguras[0][1], 1.0183, 1e-4) && Math.abs(p.holguras[0][0]) < 1e-9 && Math.abs(p.holguras[1][1]) < 1e-9, "explorar plano 1: holgura de (A, P) = 1,0183");
  const vs = L.verticesPrimal(caf.matrices, caf.retornos, 0.9, [1, 1]);
  igual(vs.filter((v) => v.punto && !v.violadas.length).map((v) => v.pares), [[0, 3]], "explorar plano 2: solo el corte de (A, N) y (B, P) es factible");
  comprobar(vs[0].politica === null && vs[0].violadas.length > 0, "explorar plano 2: (A, N) con (A, P) no es política");
  for (const [c, x, tot] of [[[2, 1], [19.1743, 10.8257], 30], [[1, 0.1], [7.2752, 3.7248], 11]]) {
    const q = L.lpPrimal(caf.matrices, caf.retornos, 0.9, c);
    igualCerca(q.V, p.V, 1e-9, `explorar plano 3: V* no cambia con c = ${c}`);
    comprobar(cerca(q.duales[0][0], x[0], 1e-4) && cerca(q.duales[1][1], x[1], 1e-4) && cerca(q.duales[0][0] + q.duales[1][1], tot, 1e-9), `explorar plano 3: x con c = ${c}`);
  }
  const c5 = M.modeloCafe({gamma: 0.5}), q5 = L.lpPrimal(c5.matrices, c5.retornos, 0.5, [1, 1]);
  igual(q5.politica, [0, 0], "explorar plano 4: con γ = 0,5, (N, N)");
  igualCerca(q5.V, [13.5, 7.25], 1e-9, "explorar plano 4: V* = (13,5; 7,25)");
  const rm = caf.retornos.map((f) => [...f]); rm[1][1] = -1;
  const q6 = L.lpPrimal(caf.matrices, rm, 0.9, [1, 1]);
  igual(q6.politica, [0, 0], "explorar plano 5: con −1, (N, N)");
  igualCerca(q6.V, vs[1].punto, 1e-9, "explorar plano 5: el nuevo óptimo es el corte de (A, N) y (B, N)");
  igual(vs[1].violadas, [3], "explorar plano 5: ese corte violaba la restricción de (B, P)");
  // Medidas de ocupación
  const y1 = L.ocupacionPolitica(fer.matrices, 0.9, [3, 0, 0, 0], [0, 0, 0, 1]);
  igualCerca(y1.map(r4), [2.2546, 2.7934, 2.7483, 2.2037], 0, "explorar ocupación 1: y de (3, 0, 0, 0)");
  comprobar(cerca(y1[3], 1 + 0.9 * (0.3 * y1[0] + 0.3 * y1[3]), 1e-12) && cerca(suma(y1), 10, 1e-12), "explorar ocupación 1: ecuación de 3 y suma 10");
  const y2 = L.ocupacionPolitica(fer.matrices, 0.9, [1, 0, 0, 0], [0, 0, 0, 1]);
  comprobar(cerca(y2[3], 1 / (1 - 0.27), 1e-12) && y2.indexOf(Math.max(...y2)) === 0 && cerca(0.1 * y2[0], 0.5057, 1e-4), "explorar ocupación 2: 50,6 % en 0 e y(3) = 1/0,73");
  const y3 = L.ocupacionPolitica(fer.matrices, 0.9, [1, 0, 0, 0], [1, 0, 0, 0]);
  igualCerca(y3, [7.3, 2.7, 0, 0], 1e-12, "explorar ocupación 3: y = (7,3; 2,7; 0; 0)");
  comprobar(cerca(-[1, 0, 0, 0].reduce((t, a, s) => t + fer.retornos[s][a] * y3[s], 0), 18.3, 1e-12), "explorar ocupación 3: costo 18,3");
  comprobar(cerca((1 - 0.9 ** 132) / 0.1, 10, 1e-5) && Math.ceil(Math.log(1e-6) / Math.log(0.9)) === 132, "explorar ocupación 4: 132 períodos que suman 10");
  for (const [pol, f, v] of [[[0, 0, 0, 1], 0.7135, 71.9389], [[0, 0, 1, 1], 0.2299, 79.4921]]) {
    const y = L.ocupacionPolitica(tra.matrices, 0.9, pol, [1, 0, 0, 0]);
    comprobar(cerca(r4(y[3]), f, 0) && cerca(r4(pol.reduce((t, a, s) => t + tra.retornos[s][a] * y[s], 0)), v, 0), `explorar ocupación 5: ${pol}`);
  }
  // Laboratorio del tope
  const con = (m, D) => L.lpDual(m.matrices, m.retornos, m.gamma, [1, 0, 0, 0], [{d: FALLAS, tope: D}]);
  for (const D of [0.05, 0.1, 0.2]) comprobar(cerca(con(tra, D).precios[0], 3.6893, 1e-4), `explorar tope 1: precio 3,6893 con D = ${D}`);
  comprobar(Math.abs(con(tra, 0.25).precios[0]) < 1e-9, "explorar tope 1: inactiva desde 0,2299");
  const pM = (r) => r.X[1][1] / (r.X[1][0] + r.X[1][1]);
  comprobar(cerca(pM(con(tra, 0.05)), 0.6824, 1e-4) && cerca(pM(con(tra, 0.2)), 0.0819, 1e-4), "explorar tope 2: 0,6824 y 0,0819");
  for (const [cm, v, pr] of [[6, 76.6895, 10.9623], [12, 69.7188, 32.7815]]) {
    const r = con(M.modeloTransformador({costoMantenimiento: cm}), 0.1);
    comprobar(cerca(r.valor, v, 1e-6) && cerca(r.precios[0], pr, 1e-5) && cerca(pM(r), 0.4368, 1e-4), `explorar tope 3: mantenimiento ${cm}`);
  }
  const m30 = M.modeloTransformador({costoReparacion: 30}), r30 = con(m30, 0.1), s30 = L.lpDual(m30.matrices, m30.retornos, 0.9, [1, 0, 0, 0]);
  comprobar(Math.abs(r30.precios[0]) < 1e-9 && cerca(r30.valor, 78.6441, 1e-4) && s30.X[3][1] < 1e-12, "explorar tope 4: con reparación 30 el tope no cuesta");
  const { generador } = await import(pathToFileURL(resolve(carpeta, "comun.js")).href);
  const sim = L.simularPolitica(L.politicaDeX(con(tra, 0.1).X), 10000, generador(2026), tra, 200);
  const media = (v) => v.reduce((t, x) => t + x, 0) / v.length, ee = (v) => Math.sqrt((media(v.map((x) => x * x)) - media(v) ** 2) / (v.length - 1));
  comprobar(cerca(r4(media(sim.retornos)), 79.0674, 0) && cerca(r4(media(sim.fallas)), 0.0983, 0), `explorar tope 5: promedios ${media(sim.retornos)} y ${media(sim.fallas)}`);
  comprobar(Math.abs(media(sim.retornos) - 79.013) < 2 * ee(sim.retornos) && Math.abs(media(sim.fallas) - 0.1) < 2 * ee(sim.fallas), "explorar tope 5: dentro de dos errores estándar");
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
