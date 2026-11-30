// hr_rollout.js — los problemas del capítulo 8, sin dibujo, para las simulaciones y sus pruebas.
// Batería con horizonte rodante (réplica de codiciosa, evaluar_politica, iteracion_valor y
// horizonte_rodante del cuaderno) y dos productos con flete común con rollout por simulación
// (réplica de costo_dia, simular_retorno y rollout_simulado, con el sorteo por intervalos).

import {generador} from "./comun.js";
import {resolver, demandaDe, PROB_DEMANDA} from "./mc_td.js";

export const GAMMA = 0.9;

// ----------------------------------------------------------------------
// Herramientas generales de MDP (capítulos 6 a 8)
// ----------------------------------------------------------------------
/** Política codiciosa respecto a V y tabla Q (null en decisiones no factibles); en empate, la primera. */
export function codiciosa(matrices, retornos, gamma, V) {
  const n = retornos.length, m = retornos[0].length, Q = [], politica = [];
  for (let s = 0; s < n; s++) {
    const fila = [];
    let mejor = -1;
    for (let a = 0; a < m; a++) {
      if (retornos[s][a] === null) { fila.push(null); continue; }
      let cont = 0;
      for (let j = 0; j < n; j++) cont += matrices[a][s][j] * V[j];
      const q = retornos[s][a] + gamma * cont;
      fila.push(q);
      if (mejor < 0 || q > fila[mejor]) mejor = a;
    }
    Q.push(fila); politica.push(mejor);
  }
  return {politica, Q};
}
export const maximos = (Q) => Q.map((fila) => Math.max(...fila.filter((q) => q !== null)));

export function evaluarPolitica(matrices, retornos, gamma, politica) {
  const n = politica.length, A = [], b = [];
  for (let s = 0; s < n; s++) {
    const fila = new Array(n).fill(0);
    fila[s] = 1;
    for (let j = 0; j < n; j++) fila[j] -= gamma * matrices[politica[s]][s][j];
    A.push(fila); b.push(retornos[s][politica[s]]);
  }
  return resolver(A, b);
}

export function iteracionValor(matrices, retornos, gamma, epsilon = 1e-8, maxIter = 100000) {
  let V = new Array(retornos.length).fill(0), politica = [];
  const umbral = epsilon * (1 - gamma) / (2 * gamma);
  for (let k = 0; k < maxIter; k++) {
    const res = codiciosa(matrices, retornos, gamma, V);
    politica = res.politica;
    const Vn = maximos(res.Q);
    if (Math.max(...Vn.map((v, i) => Math.abs(v - V[i]))) < umbral) return {V: Vn, politica};
    V = Vn;
  }
  return {V, politica};
}

// ----------------------------------------------------------------------
// Batería
// ----------------------------------------------------------------------
export const PRECIOS = [20, 50];
export const P_PRECIO = [[0.7, 0.3], [0.4, 0.6]];
export const EFICIENCIA = 0.9;
export const ESTADOS_B = [];
for (let c = 0; c < 3; c++) for (let p = 0; p < 2; p++) ESTADOS_B.push([c, p]);
export const NOMBRES_B = ESTADOS_B.map(([c, p]) => `(${c},${p === 0 ? "B" : "A"})`);
export const ACCIONES_B = ["desc", "esp", "carg"];
export const MOVIMIENTOS = [-1, 0, 1];
export const indiceB = (c, p) => 2 * c + p;

export const RETORNOS_B = ESTADOS_B.map(([c, p]) => MOVIMIENTOS.map((mov) => {
  const c2 = c + mov;
  if (c2 < 0 || c2 > 2) return null;
  return mov === 1 ? -PRECIOS[p] : mov === -1 ? EFICIENCIA * PRECIOS[p] : 0;
}));
export const MATRICES_B = MOVIMIENTOS.map((mov) => ESTADOS_B.map(([c, p], i) => {
  const fila = new Array(6).fill(0), c2 = c + mov;
  if (c2 < 0 || c2 > 2) { fila[i] = 1; return fila; }
  for (let p2 = 0; p2 < 2; p2++) fila[indiceB(c2, p2)] = P_PRECIO[p][p2];
  return fila;
}));

/**
 * Ventana de H horas con valor terminal ĝ: W_H = ĝ, W_k = T W_{k+1} para k = H−1, …, 1, y la
 * política es codiciosa respecto a W_1 (como horizonte_rodante del cuaderno).
 * Devuelve {W, politica, Q}: W[k] es W_k (k = 1, …, H) y Q la tabla con la que se decide.
 */
export function ventanaRodante(terminal, H, gamma = GAMMA) {
  const W = new Array(H + 1);
  W[H] = [...terminal];
  for (let k = H - 1; k >= 1; k--) W[k] = maximos(codiciosa(MATRICES_B, RETORNOS_B, gamma, W[k + 1]).Q);
  const {politica, Q} = codiciosa(MATRICES_B, RETORNOS_B, gamma, W[1]);
  return {W, politica, Q};
}
export const terminalKappa = (kappa) => ESTADOS_B.map(([c]) => kappa * c);

/** Hora de la batería: con el uniforme u se sortea el precio de la hora siguiente. */
export function pasoBateria(estado, accion, u) {
  const [c, p] = ESTADOS_B[estado];
  const p2 = u < P_PRECIO[p][0] ? 0 : 1;
  return {retorno: RETORNOS_B[estado][accion], siguiente: indiceB(c + MOVIMIENTOS[accion], p2), precioSiguiente: p2};
}

/** Camino de N horas con una política y una lista de uniformes (la misma para comparar políticas). */
export function caminoBateria(politica, estadoInicial, uniformes, gamma = GAMMA) {
  const horas = [];
  let s = estadoInicial, acumulado = 0;
  for (let t = 0; t < uniformes.length; t++) {
    const a = politica[s], paso = pasoBateria(s, a, uniformes[t]);
    acumulado += gamma ** t * paso.retorno;
    horas.push({t, estado: s, accion: a, u: uniformes[t], ...paso, acumulado});
    s = paso.siguiente;
  }
  return horas;
}

// ----------------------------------------------------------------------
// Dos productos con flete común
// ----------------------------------------------------------------------
export const FLETE = 3;
export const CAP = 3;
export const ESTADOS_2 = [];
for (let s1 = 0; s1 <= CAP; s1++) for (let s2 = 0; s2 <= CAP; s2++) ESTADOS_2.push([s1, s2]);
export const ACCIONES_2 = [];
for (let a1 = 0; a1 <= CAP; a1++) for (let a2 = 0; a2 <= CAP; a2++) ACCIONES_2.push([a1, a2]);
export const indice2 = (x1, x2) => 4 * x1 + x2;
export const factible2 = (s, a) => ESTADOS_2[s][0] + ACCIONES_2[a][0] <= CAP && ESTADOS_2[s][1] + ACCIONES_2[a][1] <= CAP;
export const texto2 = ([x1, x2]) => `(${x1}, ${x2})`;

function costoEsperado(y) {
  let total = 0;
  for (let d = 0; d < 3; d++) total += PROB_DEMANDA[d] * (Math.max(y - d, 0) + 4 * Math.max(d - y, 0));
  return total;
}
export const RETORNOS_2 = ESTADOS_2.map(([s1, s2], s) => ACCIONES_2.map(([a1, a2], a) => {
  if (!factible2(s, a)) return null;
  return -(a1 + a2 + (a1 + a2 > 0 ? FLETE : 0) + costoEsperado(s1 + a1) + costoEsperado(s2 + a2));
}));
export const MATRICES_2 = ACCIONES_2.map(([a1, a2], a) => ESTADOS_2.map(([s1, s2], s) => {
  const fila = new Array(16).fill(0);
  if (!factible2(s, a)) { fila[s] = 1; return fila; }
  for (let d1 = 0; d1 < 3; d1++) for (let d2 = 0; d2 < 3; d2++)
    fila[indice2(Math.max(s1 + a1 - d1, 0), Math.max(s2 + a2 - d2, 0))] += PROB_DEMANDA[d1] * PROB_DEMANDA[d2];
  return fila;
}));
/** Política base: pedir hasta 3 del producto que se agotó. */
export const baseDe = ([s1, s2]) => [s1 === 0 ? CAP : 0, s2 === 0 ? CAP : 0];
export const POLITICA_BASE_2 = ESTADOS_2.map((s) => indice2(...baseDe(s)));

/** Costo realizado de un día. */
export function costoDia(y1, y2, pedido, d1, d2) {
  return pedido + (pedido > 0 ? FLETE : 0) + Math.max(y1 - d1, 0) + 4 * Math.max(d1 - y1, 0) + Math.max(y2 - d2, 0) + 4 * Math.max(d2 - y2, 0);
}

/** Una trayectoria: decisión `accion` el primer día y política base después. `demandas[k] = [d1, d2]`. */
export function simularTrayectoria(estado, accion, demandas, gamma = GAMMA) {
  let [s1, s2] = ESTADOS_2[estado], [a1, a2] = ACCIONES_2[accion], G = 0;
  const dias = [];
  for (let k = 0; k < demandas.length; k++) {
    if (k > 0) [a1, a2] = baseDe([s1, s2]);
    const y1 = s1 + a1, y2 = s2 + a2, [d1, d2] = demandas[k];
    const costo = costoDia(y1, y2, a1 + a2, d1, d2);
    G -= gamma ** k * costo;
    dias.push({s1, s2, a1, a2, y1, y2, d1, d2, costo, G});
    s1 = Math.max(y1 - d1, 0); s2 = Math.max(y2 - d2, 0);
  }
  return {G, dias};
}

/** Demandas de H días para una trayectoria: dos uniformes por día, primero el producto 1. */
export function sortearDemandas(H, uniforme) {
  const dem = [], us = [];
  for (let k = 0; k < H; k++) {
    const u1 = uniforme(), u2 = uniforme();
    dem.push([demandaDe(u1), demandaDe(u2)]);
    us.push([u1, u2]);
  }
  return {demandas: dem, uniformes: us};
}

/**
 * Rollout por simulación en un estado: M trayectorias de H días por decisión factible.
 * Con números comunes, la trayectoria m usa las mismas demandas para todas las decisiones.
 * Devuelve {decisiones: [a], trayectorias: [{demandas, uniformes, G: {a: retorno}}], medias, mejor}.
 */
export function rolloutSimulado(estado, M, H, comunes, uniforme) {
  const decisiones = ACCIONES_2.map((_, a) => a).filter((a) => factible2(estado, a));
  const trayectorias = [];
  for (let m = 0; m < M; m++) {
    const tr = {G: {}, propias: {}};
    if (comunes) Object.assign(tr, sortearDemandas(H, uniforme));
    trayectorias.push(tr);
  }
  // Sin números comunes, cada decisión sortea sus propias M trayectorias, una decisión tras otra
  for (const a of decisiones) for (let m = 0; m < M; m++) {
    const tr = trayectorias[m];
    const sorteo = comunes ? tr : sortearDemandas(H, uniforme);
    if (!comunes) tr.propias[a] = sorteo;
    tr.G[a] = simularTrayectoria(estado, a, sorteo.demandas).G;
  }
  const medias = {};
  let mejor = null;
  for (const a of decisiones) {
    medias[a] = trayectorias.reduce((t, tr) => t + tr.G[a], 0) / M;
    if (mejor === null || medias[a] > medias[mejor]) mejor = a;
  }
  return {decisiones, trayectorias, medias, mejor};
}

/** Política de rollout por simulación en los 16 estados. */
export function politicaRolloutSimulado(M, H, comunes, uniforme) {
  return ESTADOS_2.map((_, s) => rolloutSimulado(s, M, H, comunes, uniforme).mejor);
}

/** Valores exactos de referencia para el rollout: V^{π_b}, Q^{π_b}, rollout exacto y óptimo. */
export function referencias2(gamma = GAMMA) {
  const Vbase = evaluarPolitica(MATRICES_2, RETORNOS_2, gamma, POLITICA_BASE_2);
  const {politica: rollout, Q: Qbase} = codiciosa(MATRICES_2, RETORNOS_2, gamma, Vbase);
  const Vrollout = evaluarPolitica(MATRICES_2, RETORNOS_2, gamma, rollout);
  const {V: Vopt, politica: optima} = iteracionValor(MATRICES_2, RETORNOS_2, gamma);
  return {Vbase, Qbase, rollout, Vrollout, Vopt, optima};
}

/** Valor esperado exacto de la ventana de H días (decisión hoy, base después, ĝ = 0) en un estado. */
export function qVentana(estado, H, gamma = GAMMA) {
  let V = new Array(16).fill(0);
  for (let k = 1; k < H; k++) {
    const Vn = new Array(16).fill(0);
    for (let s = 0; s < 16; s++) {
      const b = POLITICA_BASE_2[s];
      let cont = 0;
      for (let j = 0; j < 16; j++) cont += MATRICES_2[b][s][j] * V[j];
      Vn[s] = RETORNOS_2[s][b] + gamma * cont;
    }
    V = Vn;
  }
  const q = {};
  for (let a = 0; a < 16; a++) {
    if (!factible2(estado, a)) continue;
    let cont = 0;
    for (let j = 0; j < 16; j++) cont += MATRICES_2[a][estado][j] * V[j];
    q[a] = RETORNOS_2[estado][a] + gamma * cont;
  }
  return q;
}

/** Laboratorio: repeticiones de la política de rollout simulado, evaluadas de forma exacta. */
export function laboratorioRollout({M = 20, H = 30, comunes = true, repeticiones = 5, semilla = 1} = {}) {
  const ref = referencias2();
  const res = [];
  for (let r = 0; r < repeticiones; r++) {
    const politica = politicaRolloutSimulado(M, H, comunes, generador(semilla + r));
    const V = evaluarPolitica(MATRICES_2, RETORNOS_2, GAMMA, politica);
    res.push({politica, valor: V.reduce((a, b) => a + b, 0) / 16, aciertos: politica.filter((a, s) => a === ref.rollout[s]).length / 16});
  }
  return {ref, res};
}
