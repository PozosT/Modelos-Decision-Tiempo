// prueba_mdp_infinito.mjs — comprueba mdp_infinito.js (valorDecision, evaluarPolitica, iteracionValor,
// iteracionPolitica, cadenaDePolitica y los modelos de la cafetería, la ferretería y el transformador) contra las
// funciones del cuaderno del capítulo 6 (referencias_mdp_infinito.json), las cifras del libro y varias invariantes.
// Uso: node prueba_mdp_infinito.mjs <carpeta de las simulaciones> <referencias_mdp_infinito.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_mdp_infinito.json", "utf-8"));
const m = await import(pathToFileURL(resolve(carpeta, "mdp_infinito.js")).href);
const cad = await import(pathToFileURL(resolve(carpeta, "cadenas.js")).href);

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; if (fallas < 40) console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const plano = (x) => (Array.isArray(x) ? x.flatMap(plano) : [x]);
const igualCerca = (A, B, tol, msg) => {
  const a = plano(A), b = plano(B);
  comprobar(a.length === b.length, `${msg}: tamaño ${a.length} vs ${b.length}`);
  a.forEach((v, k) => comprobar(cerca(v, b[k], tol), `${msg} [${k}] ${v} vs ${b[k]}`));
};
const igual = (A, B, msg) => comprobar(JSON.stringify(A) === JSON.stringify(B), `${msg}: ${JSON.stringify(A)} vs ${JSON.stringify(B)}`);
const sinNull = (R) => R.map((f) => f.map((v) => (v === null ? NaN : v)));
const normaInf = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));

/** Compara iteración de valor e iteración de política con el cuaderno, y comprueba la teoría. */
function revisar(x, R, msg, eps = 0.01) {
  const vi = m.iteracionValor(x.matrices, R, x.gamma, eps);
  comprobar(vi.historia.length === x.historia.length, `${msg}: iteraciones de valor ${vi.historia.length - 1} vs ${x.historia.length - 1}`);
  igualCerca(vi.historia, x.historia, 1e-11, `${msg}: historia de V_k`);
  igual(vi.politica, x.pol_vi, `${msg}: política de la iteración de valor`);
  const pi = m.iteracionPolitica(x.matrices, R, x.gamma, x.inicial);
  igual(pi.pasos.map((p) => p.politica), x.pasos.map((p) => p[0]), `${msg}: políticas de la iteración de política`);
  igualCerca(pi.pasos.map((p) => p.V), x.pasos.map((p) => p[1]), 1e-9, `${msg}: valores de la iteración de política`);
  // Teoría: el valor nunca baja, el criterio de parada da un error menor que ε/2, la cota de la contracción
  pi.pasos.forEach((p, k) => { if (k) comprobar(p.V.every((v, s) => v >= pi.pasos[k - 1].V[s] - 1e-8), `${msg}: mejora de la política ${k}`); });
  const Vs = pi.V;
  comprobar(normaInf(vi.V, Vs) < eps / 2 + 1e-9, `${msg}: ‖V − V*‖ = ${normaInf(vi.V, Vs)} < ε/2`);
  const e0 = normaInf(vi.historia[0], Vs);
  vi.historia.forEach((V, k) => comprobar(normaInf(V, Vs) <= x.gamma ** k * e0 * (1 + 1e-9) + 1e-9, `${msg}: cota γ^k en k = ${k}`));
  const Vcod = m.evaluarPolitica(x.matrices, R, x.gamma, vi.politica).V;
  comprobar(normaInf(Vcod, Vs) < eps + 1e-9, `${msg}: la política codiciosa está a menos de ε del óptimo`);
  return {vi, pi};
}

// 1. MDP al azar
for (const [k, x] of ref.azar.entries()) {
  const R = sinNull(x.retornos);
  revisar(x, R, `azar ${k}`, x.eps);
  const ev = m.evaluarPolitica(x.matrices, R, x.gamma, x.politica);
  igualCerca(ev.V, x.V_pol, 1e-9, `azar ${k}: evaluar_politica`);
  igualCerca(ev.P, x.P_pol, 0, `azar ${k}: cadena_de_politica`);
  comprobar(cerca(m.valorDecision(x.matrices, R, x.gamma, x.q.V, x.q.s, x.q.a), x.q.valor, 1e-12), `azar ${k}: valor_decision`);
  // Ninguna política vale más que la óptima en ningún estado (si son pocas, se revisan todas)
  const todas = m.todasLasPoliticas(R);
  if (todas.length <= 300) {
    const Vs = m.iteracionPolitica(x.matrices, R, x.gamma, x.inicial).V;
    comprobar(todas.every((p) => m.evaluarPolitica(x.matrices, R, x.gamma, p).V.every((v, s) => v <= Vs[s] + 1e-8)), `azar ${k}: la óptima domina a las ${todas.length} políticas`);
  }
}

// 2. La cafetería
for (const [k, x] of ref.cafes.entries()) {
  const mod = m.modeloCafe({retornos: x.retornos, matrices: x.matrices, gamma: x.gamma});
  revisar({...x, matrices: mod.matrices}, mod.retornos, `cafetería ${k}`);
}

// 3. La ferretería
for (const [k, x] of ref.ferreterias.entries()) {
  const [costoPedido, costoBodega, costoFaltante] = x.costos;
  const mod = m.modeloFerreteria({capacidad: x.capacidad, demanda: x.demanda, costoPedido, costoBodega, costoFaltante, gamma: x.gamma});
  igualCerca(mod.matrices, x.matrices, 1e-15, `ferretería ${k}: matrices`);
  const R = sinNull(x.retornos);
  comprobar(mod.retornos.every((f, s) => f.every((v, a) => (Number.isNaN(v) ? Number.isNaN(R[s][a]) : cerca(v, R[s][a], 1e-14)))), `ferretería ${k}: retornos`);
  revisar(x, mod.retornos, `ferretería ${k}`);
}

// 4. El transformador
for (const [k, x] of ref.transformadores.entries()) {
  const o = {costoMantenimiento: x.costoMantenimiento, costoReparacion: x.costoReparacion, gamma: x.gamma};
  if (x.deterioro) { o.deterioro = x.deterioro; o.utilidades = x.utilidades; }
  const mod = m.modeloTransformador(o);
  igualCerca(mod.matrices, x.matrices, 1e-15, `transformador ${k}: matrices`);
  const R = sinNull(x.retornos);
  comprobar(mod.retornos.every((f, s) => f.every((v, a) => (Number.isNaN(v) ? Number.isNaN(R[s][a]) : cerca(v, R[s][a], 1e-14)))), `transformador ${k}: retornos`);
  revisar(x, mod.retornos, `transformador ${k}`);
}

// 5. Las cifras del libro
const L = ref.libro;
const cafe = m.modeloCafe();
const viC = m.iteracionValor(cafe.matrices, cafe.retornos, cafe.gamma, 0.01);
comprobar(viC.historia.length - 1 === 88, `libro: la cafetería para en la iteración ${viC.historia.length - 1} (88)`);
igualCerca(viC.historia, L.cafe.historia, 1e-12, "libro: historia de la cafetería");
const piC = m.iteracionPolitica(cafe.matrices, cafe.retornos, cafe.gamma, [0, 0]);
igual(piC.pasos.map((p) => p.politica), [[0, 0], [0, 1]], "libro: políticas de la cafetería");
igualCerca(piC.pasos[0].V, [51.875, 44.0625], 1e-12, "libro: V^π0 de la cafetería");
igualCerca(piC.V, [5.84 / 0.109, 5.04 / 0.109], 1e-12, "libro: V* de la cafetería");
comprobar(normaInf(viC.V, piC.V) < 0.005 && cerca(normaInf(viC.V, piC.V), 0.0047, 0.02), `libro: error final de la cafetería ${normaInf(viC.V, piC.V)}`);
comprobar(cerca(viC.umbral, 0.01 * 0.1 / 1.8, 1e-12), "libro: umbral de parada de la cafetería");
const fer = m.modeloFerreteria();
const piF = m.iteracionPolitica(fer.matrices, fer.retornos, fer.gamma, [3, 0, 0, 0]);
igual(piF.pasos.map((p) => p.politica), L.ferreteria.pasos.map((p) => p[0]), "libro: políticas de la ferretería");
igual(piF.pasos.map((p) => p.politica), [[3, 0, 0, 0], [2, 1, 0, 0], [1, 0, 0, 0]], "libro: (3,0,0,0) → (2,1,0,0) → (1,0,0,0)");
igualCerca(piF.pasos.map((p) => p.V), L.ferreteria.pasos.map((p) => p[1]), 1e-10, "libro: valores de la ferretería");
igualCerca(piF.pasos[1].V, [-21.1, -20.1, -19.1, 14.313 / -0.73], 1e-10, "libro: V^π1 de la ferretería a mano");
const viF = m.iteracionValor(fer.matrices, fer.retornos, fer.gamma, 0.01);
comprobar(viF.historia.length - 1 === L.ferreteria.iter_vi, "libro: iteraciones de valor de la ferretería");
for (const fila of L.ferreteria.tabla) {
  const P = m.cadenaDePolitica(fer.matrices, fila.pol), pi = cad.estacionaria(P).pi, r = m.resumenFerreteria(fer, fila.pol, pi);
  igualCerca(pi, fila.pi, 1e-10, `libro: π* de ${fila.pol}`);
  comprobar(cerca(r.costo, fila.costo, 1e-10) && cerca(r.perdida, fila.perdida, 1e-10), `libro: costo y pérdida de ${fila.pol}`);
  comprobar(cerca(m.evaluarPolitica(fer.matrices, fer.retornos, 0.9, fila.pol).V[0], fila.V0, 1e-10), `libro: V(0) de ${fila.pol}`);
}
comprobar(cerca(L.ferreteria.tabla[0].costo, 2.335, 1e-3) && cerca(L.ferreteria.tabla[2].costo, 1.8, 1e-9) && cerca(L.ferreteria.tabla[1].costo, 2.0, 1e-9), "libro: costos 2,335, 2,00 y 1,80");
const tra = m.modeloTransformador();
const piT = m.iteracionPolitica(tra.matrices, tra.retornos, tra.gamma, [0, 0, 0, 1]);
igual(piT.pasos.map((p) => p.politica), [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0, 1, 1]], "libro: políticas del transformador");
igualCerca(piT.pasos.map((p) => p.V), L.transformador.pasos.map((p) => p[1]), 1e-10, "libro: valores del transformador");
comprobar(cerca(piT.pasos[1].V[0], 9.28 / 0.118, 1e-12), "libro: V^π1(0) = 9,28/0,118");
const umbrales = Array.from({length: 41}, (_, i) => {
  const md = m.modeloTransformador({costoMantenimiento: i * 0.5});
  return m.umbralTransformador(m.iteracionPolitica(md.matrices, md.retornos, md.gamma, [0, 0, 0, 1]).politica);
});
igual(umbrales, L.transformador.umbral_costos, "libro: umbral según el costo del mantenimiento");
comprobar(umbrales.indexOf(2) === 6 && umbrales.indexOf(3) === 30, "libro: la política cambia en 3 y en 15");
for (const x of L.transformador.gammas) {
  const p = m.iteracionPolitica(tra.matrices, tra.retornos, x.gamma, [0, 0, 0, 1]), v = m.iteracionValor(tra.matrices, tra.retornos, x.gamma, 0.01);
  igual(p.politica, x.pol, `libro: política con γ = ${x.gamma}`);
  comprobar(v.historia.length - 1 === x.iter_vi && p.pasos.length === x.iter_pi, `libro: iteraciones con γ = ${x.gamma}: ${v.historia.length - 1} y ${p.pasos.length}`);
}
comprobar(L.transformador.gammas[0].iter_vi === 12 && L.transformador.gammas[5].iter_vi === 1188, "libro: 12 y 1188 iteraciones de valor");

// Las respuestas de las preguntas «Para explorar» del capítulo 6
{
  const cafe = m.modeloCafe(), C = (o) => m.modeloCafe(o);
  const vi = m.iteracionValor(cafe.matrices, cafe.retornos, 0.9, 0.01);
  igual([0, 1, 2].map((k) => m.codiciosa(cafe.matrices, cafe.retornos, 0.9, vi.historia[k]).politica), [[0, 0], [0, 0], [0, 1]], "explorar VI 1: políticas de las iteraciones 1 a 3");
  const iters = [0.5, 0.95, 0.99].map((g) => { const x = C({gamma: g}); return m.iteracionValor(x.matrices, x.retornos, g, 0.01).historia.length - 1; });
  igual(iters, [11, 194, 1148], "explorar VI 2: iteraciones con γ = 0,5, 0,95 y 0,99");
  const c5 = C({gamma: 0.5});
  igual(m.iteracionPolitica(c5.matrices, c5.retornos, 0.5, [0, 0]).politica, [0, 0], "explorar VI 2: con γ = 0,5 no conviene publicitar");
  const Vstar = m.iteracionPolitica(cafe.matrices, cafe.retornos, 0.9, [0, 0]).V;
  const porEps = [0.1, 0.01, 0.001].map((e) => { const r = m.iteracionValor(cafe.matrices, cafe.retornos, 0.9, e); comprobar(normaInf(r.V, Vstar) < e / 2, `explorar VI 3: error < ε/2 con ε = ${e}`); return r.historia.length - 1; });
  igual(porEps, [66, 88, 110], "explorar VI 3: 66, 88 y 110 iteraciones");
  const cb = C({retornos: [[8, 5], [3, -1]]}), pb = m.iteracionPolitica(cb.matrices, cb.retornos, 0.9, [0, 0]);
  igual(pb.politica, [0, 0], "explorar VI 4: con −1 la política es (N, N)");
  igualCerca(pb.V, [51.875, 44.0625], 1e-10, "explorar VI 4: V* = (51,875; 44,0625)");
  const fer = m.modeloFerreteria(), viF = m.iteracionValor(fer.matrices, fer.retornos, 0.9, 0.01);
  comprobar(fer.retornos.flat().filter((v) => !Number.isNaN(v)).length === 10 && viF.historia.length - 1 === 78, "explorar VI 5: 10 llamadas por iteración y 78 iteraciones");

  const pasos = (x, ini) => m.iteracionPolitica(x.matrices, x.retornos, x.gamma, ini).pasos;
  const p0 = pasos(fer, [3, 0, 0, 0]);
  igualCerca(p0[0].Q[0], [-26.2998, -24.2737, -24.0728, -25.222], 1e-4, "explorar PI 1: Q(0, a)");
  comprobar(cerca(p0[0].Q[0][1] - p0[0].Q[1][0], -1, 1e-10), "explorar PI 1: Q(0, 1) = Q(1, 0) − 1");
  igual(p0[1].politica, [2, 1, 0, 0], "explorar PI 1: primera mejora (2, 1, 0, 0)");
  igual(pasos(fer, [0, 0, 0, 0]).map((p) => p.politica), [[0, 0, 0, 0], [2, 1, 0, 0], [1, 0, 0, 0]], "explorar PI 2: desde (0, 0, 0, 0)");
  igual(pasos(fer, [3, 2, 1, 0]).map((p) => p.politica), [[3, 2, 1, 0], [1, 0, 0, 0]], "explorar PI 2: desde (3, 2, 1, 0)");
  comprobar(m.cadenaDePolitica(fer.matrices, [0, 0, 0, 0])[0][0] === 1, "explorar PI 2: el estado 0 es absorbente sin pedidos");
  const pc = pasos(cafe, [1, 1]);
  igual(pc.map((p) => p.politica), [[1, 1], [0, 0], [0, 1]], "explorar PI 3: (P, P) → (N, N) → (N, P)");
  comprobar(cerca(pc[0].V[0] - pc[0].V[1], 6.097561, 1e-6) && cerca(pc[1].V[0] - pc[1].V[1], 7.8125, 1e-10), "explorar PI 3: V(A) − V(B)");
  igual(pasos(m.modeloTransformador(), [1, 1, 1, 1]).map((p) => p.politica), [[1, 1, 1, 1], [0, 0, 0, 1], [0, 1, 1, 1], [0, 0, 1, 1]], "explorar PI 4: desde (M, M, M, M)");
  igual(m.iteracionPolitica(...(() => { const x = m.modeloFerreteria({demanda: [0.1, 0.5, 0.4]}); return [x.matrices, x.retornos, 0.9, [3, 0, 0, 0]]; })()).politica, [2, 1, 0, 0], "explorar PI 5: demanda 0,1, 0,5, 0,4");

  const cambios = (opc, g) => { const out = []; let prev = null; for (let i = 0; i <= 40; i++) { const x = m.modeloTransformador({...opc, costoMantenimiento: i / 2, gamma: g}); const u = m.umbralTransformador(m.iteracionPolitica(x.matrices, x.retornos, g, [0, 0, 0, 1]).politica); if (u !== prev) out.push([i / 2, u]); prev = u; } return out; };
  igual(cambios({}, 0.9), [[0, 1], [3, 2], [15, 3]], "explorar S 1: γ = 0,9");
  igual(cambios({}, 0.5), [[0, 2], [5, 3]], "explorar S 1: γ = 0,5");
  igual(cambios({}, 0.99), [[0, 1], [6.5, 2], [17.5, 3]], "explorar S 1: γ = 0,99");
  const media = (x, p) => { const pi = cad.estacionaria(m.cadenaDePolitica(x.matrices, p)).pi; return {pi, prom: pi.reduce((t, v, s) => t + v * x.retornos[s][p[s]], 0)}; };
  const opt = media(tra, [0, 0, 1, 1]), ref = media(tra, [0, 0, 0, 1]);
  comprobar(cerca(opt.pi[3], 1 / 34, 1e-10) && cerca(ref.pi[3], 0.1, 1e-10) && cerca(opt.prom, 7.441176, 1e-6) && cerca(ref.prom, 6.25, 1e-10), "explorar S 2: fallas 2,94 % y 10 %, 7,441 y 6,25");
  const t99 = m.modeloTransformador({gamma: 0.99}), p99 = m.iteracionPolitica(t99.matrices, t99.retornos, 0.99, [0, 0, 0, 1]).politica;
  igual(p99, [0, 1, 1, 1], "explorar S 3: con γ = 0,99 la política es (O, M, M, M)");
  comprobar(cerca(media(tra, p99).prom, 23 / 3, 1e-10) && media(tra, p99).prom > opt.prom, "explorar S 3: 7,667 por mes, más que 7,441");
  igual(cambios({costoReparacion: 30}, 0.9), [[0, 1], [7.5, 2]], "explorar S 4: reparación 30");
  const fc = []; let prev = null;
  for (let i = 0; i <= 48; i++) { const x = m.modeloFerreteria({costoFaltante: i / 4}); const p = m.iteracionPolitica(x.matrices, x.retornos, 0.9, [3, 0, 0, 0]).politica.join(""); if (p !== prev) fc.push([i / 4, p]); prev = p; }
  igual(fc, [[0, "0000"], [1.5, "1000"], [5.5, "2100"]], "explorar S 5: cambios en 1,5 y 5,5");
  const f6 = m.modeloFerreteria({costoFaltante: 6}), q6 = m.iteracionPolitica(f6.matrices, f6.retornos, 0.9, [3, 0, 0, 0]).politica;
  const r6 = m.resumenFerreteria(f6, q6, cad.estacionaria(m.cadenaDePolitica(f6.matrices, q6)).pi), s6 = m.resumenFerreteria(f6, [3, 0, 0, 0], cad.estacionaria(m.cadenaDePolitica(f6.matrices, [3, 0, 0, 0])).pi);
  comprobar(cerca(r6.perdida, 0, 1e-12) && cerca(r6.costo, 2, 1e-10) && cerca(s6.perdida, 0.063415, 1e-5) && cerca(s6.costo, 2.461789, 1e-6), "explorar S 5: con costo 6, 0 % y 2,00 frente a 6,34 % y 2,462");
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
