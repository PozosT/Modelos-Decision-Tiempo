// prueba_mdp_finito.mjs — comprueba las funciones del capítulo 5 en mdp.js (induccionHaciaAtras, evaluarPolitica,
// modeloVenta, simularVenta, matricesEmbalse, modeloEmbalse, simularEmbalse, modeloVuelo, umbralVuelo) contra las del
// cuaderno (referencias_mdp_finito.json), las cifras del libro y varias invariantes.
// Uso: node prueba_mdp_finito.mjs <carpeta de las simulaciones> <referencias_mdp_finito.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_mdp_finito.json", "utf-8"));
const m = await import(pathToFileURL(resolve(carpeta, "mdp.js")).href);

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; if (fallas < 40) console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-9) => (a === null || b === null || Number.isNaN(a) ? (b === null || Number.isNaN(b)) && (a === null || Number.isNaN(a)) : Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)));
const plano = (x) => (Array.isArray(x) ? x.flatMap(plano) : [x]);
const igualCerca = (A, B, tol, msg) => {
  const a = plano(A), b = plano(B);
  comprobar(a.length === b.length, `${msg}: tamaño ${a.length} vs ${b.length}`);
  a.forEach((v, k) => comprobar(cerca(v, b[k], tol), `${msg} [${k}] ${v} vs ${b[k]}`));
};
const igual = (A, B, msg) => comprobar(JSON.stringify(A) === JSON.stringify(B), `${msg}: ${JSON.stringify(A)} vs ${JSON.stringify(B)}`);
const desdeLista = (us) => { let k = 0; const f = () => us[k++]; f.usados = () => k; return f; };
const sinNull = (R) => R.map((f) => f.map((g) => g.map((v) => (v === null ? NaN : v))));

// 1. Modelos al azar
for (const [k, x] of ref.azar.entries()) {
  const R = sinNull(x.retornos), r = m.induccionHaciaAtras(x.matrices, R, x.contorno, x.gamma);
  igualCerca(r.V, x.V, 1e-12, `azar ${k}: V`);
  igual(r.politica, x.pol, `azar ${k}: política`);
  igualCerca(r.Q, x.Q, 1e-12, `azar ${k}: Q`);
  igualCerca(m.evaluarPolitica(x.matrices, R, x.contorno, x.politica, x.gamma), x.V_pol, 1e-12, `azar ${k}: V de la política`);
  // La política óptima vale lo mismo que V, y ninguna política vale más
  igualCerca(m.evaluarPolitica(x.matrices, R, x.contorno, r.politica, x.gamma), r.V, 1e-10, `azar ${k}: V^π* = V`);
  const Vp = m.evaluarPolitica(x.matrices, R, x.contorno, x.politica, x.gamma);
  comprobar(Vp.every((f, t) => f.every((v, s) => v <= r.V[t][s] + 1e-9)), `azar ${k}: V^π ≤ V`);
  comprobar(m.matricesValidas(x.matrices), `azar ${k}: matrices válidas`);
}

// 2. La máquina usada
for (const [k, x] of ref.ventas.entries()) {
  const mod = m.modeloVenta({probs: x.probs, costo: x.costo, chatarra: x.chatarra, semanas: x.semanas});
  igual(mod.matrices[0][1], x.P_rechazar, `venta ${k}: P rechazar`);
  const r = m.induccionHaciaAtras(mod.matrices, mod.retornos, mod.contorno);
  igualCerca(r.V, x.V, 1e-12, `venta ${k}: V`);
  igual(r.politica, x.pol, `venta ${k}: política`);
  igualCerca(r.Q, x.Q, 1e-12, `venta ${k}: Q`);
  // El umbral no sube cuando falta más tiempo (con costo ≥ 0 y la chatarra por debajo de la mejor oferta)
  const u = m.umbralVenta(r.politica, mod.ofertas);
  if (x.chatarra <= 6) comprobar(u.every((v, t) => t === 0 || v === null || u[t - 1] === null || u[t - 1] >= v), `venta ${k}: umbral que baja con el tiempo ${u}`);
}
const reglaDe = (nombre, pol) => ({optima: (t, i) => pol[t - 1][i] === 0, primera: () => true, solo10: (t, i) => [6, 8, 10][i] === 10 || t === 4}[nombre]);
const venta = m.modeloVenta(), rv = m.induccionHaciaAtras(venta.matrices, venta.retornos, venta.contorno);
for (const [k, x] of ref.sim_venta.entries()) {
  const az = desdeLista(x.us), r = m.simularVenta(reglaDe(x.regla, rv.politica), az);
  comprobar(cerca(r.total, x.total, 1e-12) && az.usados() === x.us.length, `venta simulada ${k} (${x.regla}): ${r.total} vs ${x.total}`);
}

// 3. El embalse
for (const [k, x] of ref.embalses.entries()) {
  const mod = m.modeloEmbalse({lluvia: x.lluvia, seca: x.seca, precios: x.precios, valorFinal: x.valor_final});
  igualCerca(mod.matrices, x.matrices, 0, `embalse ${k}: matrices`);
  const r = m.induccionHaciaAtras(mod.matrices, mod.retornos, mod.contorno);
  igualCerca(r.V, x.V, 1e-12, `embalse ${k}: V`);
  igual(r.politica, x.pol, `embalse ${k}: política`);
  igualCerca(r.Q, x.Q, 1e-12, `embalse ${k}: Q`);
  const miope = m.politicaMiope(4);
  igualCerca(m.evaluarPolitica(mod.matrices, mod.retornos, mod.contorno, miope), x.V_miope, 1e-12, `embalse ${k}: V miope`);
  for (const s of x.simulaciones) {
    const az = desdeLista(s.us), sim = m.simularEmbalse(s.politica === "optima" ? r.politica : miope, s.inicio, az, mod);
    comprobar(cerca(sim.ingresos, s.ingresos, 1e-12) && sim.vertido === s.vertido && az.usados() === s.us.length, `embalse ${k}: simulación ${s.politica} desde ${s.inicio}`);
  }
  // La política nunca turbina más de lo que hay
  comprobar(r.politica.every((f) => f.every((a, s) => a <= s)), `embalse ${k}: decisiones factibles`);
}

// 4. El vuelo
for (const [k, x] of ref.vuelos.entries()) {
  const mod = m.modeloVuelo({cupos: x.cupos, periodos: x.periodos, llegada: x.llegada, acepta: x.acepta, precios: x.precios});
  igualCerca(mod.matrices[0], x.P, 0, `vuelo ${k}: matrices`);
  igualCerca(mod.retornos[0], x.r, 0, `vuelo ${k}: retornos`);
  const r = m.induccionHaciaAtras(mod.matrices, mod.retornos, mod.contorno);
  igualCerca(r.V, x.V, 1e-12, `vuelo ${k}: V`);
  igual(r.politica, x.pol, `vuelo ${k}: política`);
  // La regla del umbral: alto si Δ = V_{t+1}(c) − V_{t+1}(c − 1) ≥ Δ* (salvo empates por redondeo)
  const u = m.umbralVuelo(mod);
  if (u !== null && mod.q[1] > mod.q[0]) for (let t = 0; t < x.periodos; t++) for (let c = 1; c <= x.cupos; c++) {
    const d = r.V[t + 1][c] - r.V[t + 1][c - 1];
    if (Math.abs(d - u) > 1e-7) comprobar(r.politica[t][c] === (d > u ? 0 : 1), `vuelo ${k}: umbral en t = ${t + 1}, c = ${c}`);
  }
}

// 5. Las cifras del libro
igualCerca(rv.V, ref.libro.venta.V, 1e-12, "libro: V de la venta");
igual(rv.politica, ref.libro.venta.pol, "libro: política de la venta");
comprobar(cerca(m.valorInicialVenta(rv.V, venta.probs), 8.468, 1e-4), `libro: valor inicial ${m.valorInicialVenta(rv.V, venta.probs)} ≈ 8,468`);
comprobar(cerca(m.valorInicialVenta(rv.V, venta.probs), ref.libro.venta.inicial, 1e-12), "libro: valor inicial igual al cuaderno");
igual(m.umbralVenta(rv.politica, venta.ofertas), [10, 8, 8, 6], "libro: umbral de la venta en 4 semanas (solo 10 en la primera, 8 en la segunda y la tercera)");
const v20 = m.modeloVenta({semanas: 20}), r20 = m.induccionHaciaAtras(v20.matrices, v20.retornos, v20.contorno);
comprobar(cerca(m.valorInicialVenta(r20.V, v20.probs), 8.79, 1e-3), `libro: valor con 20 semanas ${m.valorInicialVenta(r20.V, v20.probs)}`);
igual(m.umbralVenta(r20.politica, v20.ofertas).slice(-4), [10, 8, 8, 6], "libro: con 20 semanas, las últimas cuatro como con 4");
comprobar(m.umbralVenta(r20.politica, v20.ofertas).slice(0, 16).every((v) => v === 10), "libro: con 20 semanas, solo 10 hasta que faltan cuatro");
const emb = m.modeloEmbalse(), re = m.induccionHaciaAtras(emb.matrices, emb.retornos, emb.contorno);
comprobar(cerca(re.V[0][3], 345.1, 1e-3), `libro: embalse óptima ${re.V[0][3]} ≈ 345,1`);
const vm = m.evaluarPolitica(emb.matrices, emb.retornos, emb.contorno, m.politicaMiope(4));
comprobar(cerca(vm[0][3], 296.0, 1e-3), `libro: embalse miope ${vm[0][3]} ≈ 296,0`);
const vu = m.modeloVuelo(), rvu = m.induccionHaciaAtras(vu.matrices, vu.retornos, vu.contorno);
comprobar(cerca(m.umbralVuelo(vu), 56, 1e-12), `libro: umbral del vuelo ${m.umbralVuelo(vu)} = 56`);
igual(rvu.politica, [[0, 0, 1], [0, 0, 1], [0, 1, 1]], "libro: política del vuelo (con un cupo, alto hasta el penúltimo período; con dos, bajo)");
const v10 = m.modeloVuelo({cupos: 10, periodos: 40}), r10 = m.induccionHaciaAtras(v10.matrices, v10.retornos, v10.contorno);
comprobar(cerca(r10.V[0][10], ref.libro.vuelo10.optima, 1e-12) && cerca(r10.V[0][10], 1790.7, 1e-4), `libro: vuelo 10 cupos ${r10.V[0][10]}`);
igual(r10.politica, ref.libro.vuelo10.pol, "libro: mapa del vuelo");
const alto = m.evaluarPolitica(v10.matrices, v10.retornos, v10.contorno, Array.from({length: 40}, () => new Array(11).fill(0)));
const bajo = m.evaluarPolitica(v10.matrices, v10.retornos, v10.contorno, Array.from({length: 40}, () => new Array(11).fill(1)));
comprobar(cerca(alto[0][10], ref.libro.vuelo10.alto, 1e-12) && cerca(alto[0][10], 1743.1, 1e-4), `libro: siempre alto ${alto[0][10]}`);
comprobar(cerca(bajo[0][10], ref.libro.vuelo10.bajo, 1e-12) && cerca(bajo[0][10], 1200, 1e-4), `libro: siempre bajo ${bajo[0][10]}`);

// 6. Las respuestas de las preguntas «Para explorar» del capítulo 5
const resolver = (md) => m.induccionHaciaAtras(md.matrices, md.retornos, md.contorno, md.gamma);
comprobar(cerca(rv.Q[3][1][1], 4.7, 1e-12) && cerca(rv.Q[2][1][1], 7.5, 1e-12), "explorar: Q4(8, rechazar) = 4,7 y Q3(8, rechazar) = 7,5");
for (const [probs, umbral, valor] of [[[0.1, 0.3, 0.6], [10, 10, 10, 6], 9.7488], [[0.6, 0.3, 0.1], [8, 8, 8, 6], 7.8232]]) {
  const md = m.modeloVenta({probs}), rr = resolver(md);
  igual(m.umbralVenta(rr.politica, md.ofertas), umbral, `explorar: umbral con ofertas ${probs}`);
  comprobar(cerca(m.valorInicialVenta(rr.V, probs), valor, 1e-6), `explorar: valor con ofertas ${probs}`);
}
for (const [costo, umbral, valor] of [[0, [10, 10, 8, 6], 8.9376], [1, [8, 8, 8, 6], 8.1336]]) {
  const md = m.modeloVenta({costo}), rr = resolver(md);
  igual(m.umbralVenta(rr.politica, md.ofertas), umbral, `explorar: umbral con costo ${costo}`);
  comprobar(cerca(m.valorInicialVenta(rr.V, md.probs), valor, 1e-6), `explorar: valor con costo ${costo}`);
}
comprobar(plano(re.Q).filter((x) => !Number.isNaN(x)).length === 40, "explorar: el embalse calcula 40 valores Q");
igual(re.politica, [[0, 0, 1, 2], [0, 0, 0, 1], [0, 0, 0, 1], [0, 1, 2, 3]], "explorar: política del embalse");
for (const [a, valor] of [[0, 303], [1, 335], [2, 345.12], [3, 333.82]]) {
  const p = re.politica.map((f) => [...f]); p[0][3] = a;
  comprobar(cerca(m.evaluarPolitica(emb.matrices, emb.retornos, emb.contorno, p)[0][3], valor, 1e-6), `explorar: embalse con π1(3) = ${a}`);
}
{
  const md = m.modeloEmbalse({precios: [40, 75, 70, 80]}), rr = resolver(md);
  igual(rr.politica[0], [0, 0, 0, 1], "explorar: con precio 75 en la semana 2 se guarda agua en la semana 1");
  comprobar(cerca(rr.V[0][3], 390.6, 1e-9), "explorar: embalse con precio 75 vale 390,6");
}
for (const [valorFinal, semana4, optima, miope] of [[0, [0, 1, 2, 3], 330.12, 281], [90, [0, 0, 0, 1], 386.096, 326]]) {
  const md = m.modeloEmbalse({valorFinal}), rr = resolver(md);
  igual(rr.politica[3], semana4, `explorar: semana 4 con valor final ${valorFinal}`);
  comprobar(cerca(rr.V[0][3], optima, 1e-9) && cerca(m.evaluarPolitica(md.matrices, md.retornos, md.contorno, m.politicaMiope(4))[0][3], miope, 1e-9), `explorar: valores con valor final ${valorFinal}`);
}
for (const [aceptaAlto, umbral, bajos] of [[0.6, -40, 0], [0.5, 20, 93]]) {
  const md = m.modeloVuelo({acepta: [aceptaAlto, 0.9], cupos: 10, periodos: 40}), rr = resolver(md);
  comprobar(cerca(m.umbralVuelo(md), umbral, 1e-9), `explorar: umbral del vuelo con ${aceptaAlto}`);
  comprobar(rr.politica.flat().filter((a) => a === 1).length === bajos, `explorar: casillas con precio bajo con ${aceptaAlto}`);
}
for (const [periodos, cupos] of [[20, 8], [40, 16], [60, 24]]) {
  let mejor = {g: -Infinity, c: 0};
  for (let c = 1; c <= 30; c++) {
    const md = m.modeloVuelo({cupos: c, periodos}), rr = resolver(md);
    const fijo = (a) => m.evaluarPolitica(md.matrices, md.retornos, md.contorno, Array.from({length: periodos}, () => new Array(c + 1).fill(a)))[0][c];
    const g = rr.V[0][c] / Math.max(fijo(0), fijo(1)) - 1;
    if (g > mejor.g) mejor = {g, c};
  }
  comprobar(mejor.c === cupos, `explorar: con ${periodos} períodos la mayor ganancia es con ${mejor.c} cupos`);
}

{
  const P = [[[0.6, 0.4, 0], [0.1, 0.6, 0.3], [0, 0.2, 0.8]], [[0.2, 0.3, 0.5], [0.5, 0.5, 0], [0.7, 0, 0.3]]];
  for (const [rB, pol] of [[5.5, [0, 0, 1]], [6, [1, 0, 1]]]) {
    const ret = [[5, rB], [1, 4], [0, 3]];
    const rr = m.induccionHaciaAtras([P, P, P], [ret, ret, ret], [0, 0, 0], 1);
    igual(rr.politica.map((f) => f[0]), pol, `explorar: modelo propio con B = ${rB} en el estado 1`);
  }
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
