// prueba_hr_rollout.mjs — comprueba hr_rollout.js contra las funciones del capítulo 8
// (referencias_hr_rollout.json), contra las cifras del libro y por invariantes.
// Uso: node prueba_hr_rollout.mjs <carpeta de las simulaciones> <referencias_hr_rollout.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_hr_rollout.json", "utf-8"));
const cargar = (f) => import(pathToFileURL(resolve(carpeta, f)).href);
const m = await cargar("hr_rollout.js");
const {generador, fuenteUniformes} = await cargar("comun.js");

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-8) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const vectorCerca = (a, b, msg, tol) => { comprobar(a.length === b.length, `${msg}: largo`); a.forEach((x, i) => comprobar(cerca(x, b[i], tol), `${msg}[${i}]: ${x} vs ${b[i]}`)); };
const iguales = (a, b, msg) => comprobar(JSON.stringify(a) === JSON.stringify(b), `${msg}: ${JSON.stringify(a)} vs ${JSON.stringify(b)}`);

// 1. Batería: óptimo y políticas de horizonte rodante
const opt = m.iteracionValor(m.MATRICES_B, m.RETORNOS_B, m.GAMMA);
vectorCerca(opt.V, ref.V_opt_bat, "V* de la batería", 1e-7);
iguales(opt.politica, ref.pol_opt_bat, "política óptima de la batería");
for (const caso of ref.bateria) {
  const v = m.ventanaRodante(m.terminalKappa(caso.kappa), caso.H);
  iguales(v.politica, caso.politica, `horizonte rodante κ = ${caso.kappa}, H = ${caso.H}`);
  vectorCerca(m.evaluarPolitica(m.MATRICES_B, m.RETORNOS_B, m.GAMMA, v.politica), caso.V, `valor κ = ${caso.kappa}, H = ${caso.H}`);
}

// 2. Dos productos: base, rollout exacto y óptimo
const r = m.referencias2();
vectorCerca(r.Vbase, ref.V_base_2, "V de la base");
iguales(m.POLITICA_BASE_2, ref.base_2, "política base");
iguales(r.rollout, ref.rollout_2, "rollout exacto");
r.Qbase.forEach((fila, s) => fila.forEach((q, a) => comprobar((q === null) === (ref.Q_base_2[s][a] === null) && (q === null || cerca(q, ref.Q_base_2[s][a])), `Q^πb(${s}, ${a})`)));
vectorCerca(r.Vopt, ref.V_opt_2, "V* de los dos productos", 1e-7);
iguales(r.optima, ref.opt_2, "política óptima de los dos productos");

// 3. simular_retorno con las mismas demandas
for (const c of ref.simulaciones) {
  const media = c.demandas.reduce((t, dem) => t + m.simularTrayectoria(c.estado, c.accion, dem).G, 0) / c.demandas.length;
  comprobar(cerca(media, c.media), `simular_retorno estado ${c.estado}, acción ${c.accion}: ${media} vs ${c.media}`);
}

// 4. Valor exacto de la ventana: qVentana frente a la enumeración de todas las demandas
for (const c of ref.ventanas) {
  const q = m.qVentana(c.estado, c.H);
  for (const [a, v] of Object.entries(c.valores)) comprobar(cerca(q[a], v), `ventana estado ${c.estado}, H = ${c.H}, acción ${a}: ${q[a]} vs ${v}`);
}

// 5. Cifras del libro
vectorCerca([0, 1, 2, 3].map((H) => Math.max(0, ...opt.V.map((v, i) => v - m.evaluarPolitica(m.MATRICES_B, m.RETORNOS_B, m.GAMMA, m.ventanaRodante(m.terminalKappa(0), H + 1).politica)[i]))),
  [38.0136, 8.0832, 6.0832, 0], "pérdidas con ĝ = 0 y H = 1 a 4", 1e-4);
const dLibro = [[[1, 0], [2, 1]], [[0, 1], [1, 2]]];
for (const [a, q] of [[[3, 0], -13.05], [[2, 1], -13.5], [[0, 0], -11.05]]) {
  const ai = m.indice2(...a), media = (m.simularTrayectoria(1, ai, dLibro[0]).G + m.simularTrayectoria(1, ai, dLibro[1]).G) / 2;
  comprobar(cerca(media, q), `cálculo a mano ${a}: ${media}`);
}
// Los uniformes del libro dan esas demandas en rolloutSimulado
const roLibro = m.rolloutSimulado(1, 2, 2, true, fuenteUniformes([0.55, 0.12, 0.88, 0.47, 0.21, 0.64, 0.36, 0.93], 1));
iguales(roLibro.trayectorias.map((t) => t.demandas), dLibro, "demandas del libro en el rollout");
comprobar(cerca(roLibro.medias[m.indice2(0, 0)], -11.05) && roLibro.mejor === m.indice2(0, 0), "el rollout del libro escoge (0, 0)");

// 6. Invariantes
// 6a. Con números comunes, todas las decisiones de una trayectoria ven las mismas demandas
{
  const ro = m.rolloutSimulado(5, 6, 4, true, generador(3));
  for (const tr of ro.trayectorias) for (const a of ro.decisiones) {
    const dias = m.simularTrayectoria(5, a, tr.demandas).dias;
    comprobar(dias.every((d, k) => d.d1 === tr.demandas[k][0] && d.d2 === tr.demandas[k][1]), "demandas comunes");
  }
}
// 6b. Sin números comunes, decisiones distintas reciben demandas distintas (casi siempre)
{
  const ro = m.rolloutSimulado(0, 5, 10, false, generador(4));
  const a0 = ro.decisiones[0], a1 = ro.decisiones[1];
  comprobar(JSON.stringify(ro.trayectorias[0].propias[a0].demandas) !== JSON.stringify(ro.trayectorias[0].propias[a1].demandas), "demandas independientes");
}
// 6c. La política base está en las decisiones factibles y la ventana de 1 día es r(s, a)
for (let s = 0; s < 16; s++) {
  comprobar(m.factible2(s, m.POLITICA_BASE_2[s]), `base factible en ${s}`);
  const q1 = m.qVentana(s, 1);
  for (const [a, v] of Object.entries(q1)) comprobar(cerca(v, m.RETORNOS_2[s][a]), `ventana de 1 día en ${s}, ${a}`);
}
// 6d. Con muchas trayectorias, Q̂ se acerca al valor exacto de la ventana
{
  const ro = m.rolloutSimulado(1, 4000, 5, true, generador(9)), q = m.qVentana(1, 5);
  for (const a of ro.decisiones) comprobar(Math.abs(ro.medias[a] - q[a]) < 0.5, `Q̂ con 4000 trayectorias, acción ${a}: ${ro.medias[a]} vs ${q[a]}`);
}
// 6e. El camino de la batería: los precios no dependen de la política
{
  const az = generador(5), us = Array.from({length: 200}, () => az());
  const c1 = m.caminoBateria(opt.politica, 0, us), c2 = m.caminoBateria(m.ventanaRodante(m.terminalKappa(0), 1).politica, 0, us);
  comprobar(c1.every((h, k) => h.precioSiguiente === c2[k].precioSiguiente), "mismos precios con políticas distintas");
  comprobar(c1.every((h) => m.RETORNOS_B[h.estado][h.accion] !== null), "decisiones factibles en el camino");
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
