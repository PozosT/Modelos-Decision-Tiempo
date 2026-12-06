// mdp_infinito.js — MDP de horizonte infinito con descuento (capítulo 6), sin dibujo.
// Las funciones del cuaderno (valor_decision, evaluar_politica, iteracion_valor, iteracion_politica y
// cadena_de_politica) y los tres ejemplos (cafetería, ferretería y transformador) con sus datos como parámetros.
// Convenciones, las del cuaderno: matrices[a][s][s'], retornos[s][a] (NaN si la decisión no es factible).
import {resolver} from "./cadenas.js";

/** valor_decision: r(s, a) + γ Σ_s' P(s' | s, a) V(s'). */
export function valorDecision(matrices, retornos, gamma, V, s, a) {
  let continuacion = 0;
  for (let j = 0; j < V.length; j++) continuacion = continuacion + matrices[a][s][j] * V[j];
  return retornos[s][a] + gamma * continuacion;
}

/** cadena_de_politica: la matriz P^π, cuya fila s es la fila s de P^{π(s)}. */
export const cadenaDePolitica = (matrices, politica) => politica.map((a, s) => [...matrices[a][s]]);

/**
 * evaluar_politica: resuelve (I − γ P^π) V = r^π. Devuelve {V, P, r, A}; V es null si el sistema es singular
 * (solo puede pasar con γ = 1).
 */
export function evaluarPolitica(matrices, retornos, gamma, politica) {
  const n = politica.length, P = cadenaDePolitica(matrices, politica), r = politica.map((a, s) => retornos[s][a]);
  const A = P.map((f, i) => f.map((v, j) => (i === j ? 1 : 0) - gamma * v));
  return {V: resolver(A, r).x, P, r, A};
}

/** La política codiciosa respecto a V, como en iteracion_valor: la primera decisión con el mayor valor. */
export function codiciosa(matrices, retornos, gamma, V) {
  const n = retornos.length, nA = retornos[0].length, politica = new Array(n).fill(0), TV = new Array(n).fill(0), Q = [];
  for (let s = 0; s < n; s++) {
    let mejor = -Infinity;
    Q.push(new Array(nA).fill(NaN));
    for (let a = 0; a < nA; a++) {
      if (Number.isNaN(retornos[s][a])) continue;
      const q = valorDecision(matrices, retornos, gamma, V, s, a);
      Q[s][a] = q;
      if (q > mejor) { mejor = q; politica[s] = a; }
    }
    TV[s] = mejor;
  }
  return {politica, TV, Q};
}

/**
 * iteracion_valor: desde V_0 = 0, V_{k+1} = T V_k hasta que ‖V_{k+1} − V_k‖∞ < ε (1 − γ) / (2γ).
 * Devuelve {V, politica, historia, diferencias, politicas, umbral}: historia[k] = V_k, diferencias[k] = ‖V_{k+1} − V_k‖∞
 * y politicas[k] la codiciosa que calcula la iteración k + 1.
 */
export function iteracionValor(matrices, retornos, gamma, epsilon, maxIter = 10000) {
  const n = retornos.length;
  let V = new Array(n).fill(0), politica = new Array(n).fill(0);
  const historia = [[...V]], diferencias = [], politicas = [], umbral = (epsilon * (1 - gamma)) / (2 * gamma);
  for (let k = 0; k < maxIter; k++) {
    const c = codiciosa(matrices, retornos, gamma, V);
    let diferencia = 0;
    for (let s = 0; s < n; s++) diferencia = Math.max(diferencia, Math.abs(c.TV[s] - V[s]));
    V = c.TV; politica = c.politica;
    historia.push([...V]); diferencias.push(diferencia); politicas.push([...politica]);
    if (diferencia < umbral) break;
  }
  return {V, politica, historia, diferencias, politicas, umbral};
}

/**
 * iteracion_politica: evaluación y mejora hasta que la política no cambia; en la mejora se conserva la decisión
 * actual salvo que otra la supere en más de 1e-10. Devuelve {politica, V, pasos: [{politica, V, Q}]}.
 */
export function iteracionPolitica(matrices, retornos, gamma, inicial, maxIter = 1000) {
  const n = retornos.length, nA = retornos[0].length, pasos = [];
  let politica = [...inicial];
  for (let it = 0; it < maxIter; it++) {
    const V = evaluarPolitica(matrices, retornos, gamma, politica).V;
    const nueva = [...politica], Q = [];
    for (let s = 0; s < n; s++) {
      let mejor = valorDecision(matrices, retornos, gamma, V, s, politica[s]);
      Q.push(new Array(nA).fill(NaN));
      for (let a = 0; a < nA; a++) {
        if (Number.isNaN(retornos[s][a])) continue;
        const q = valorDecision(matrices, retornos, gamma, V, s, a);
        Q[s][a] = q;
        if (q > mejor + 1e-10) { mejor = q; nueva[s] = a; }
      }
    }
    pasos.push({politica: [...politica], V: [...V], Q});
    if (nueva.every((a, s) => a === politica[s])) return {politica, V, pasos};
    politica = nueva;
  }
  return {politica, V: pasos[pasos.length - 1].V, pasos};
}

/** Todas las políticas deterministas factibles (para comparar con la óptima cuando son pocas). */
export function todasLasPoliticas(retornos) {
  const factibles = retornos.map((f) => f.map((v, a) => (Number.isNaN(v) ? null : a)).filter((a) => a !== null));
  let lista = [[]];
  for (const opciones of factibles) lista = lista.flatMap((p) => opciones.map((a) => [...p, a]));
  return lista;
}

// ----------------------------------------------------------------------
// Ejemplo 1. Publicidad en una cafetería
// ----------------------------------------------------------------------
export const CAFE = {
  estados: ["A", "B"], acciones: ["N", "P"], gamma: 0.9,
  retornos: [[8, 5], [3, 0]],
  matrices: [[[0.6, 0.4], [0.2, 0.8]], [[0.9, 0.1], [0.7, 0.3]]],
};
export function modeloCafe({retornos = CAFE.retornos, matrices = CAFE.matrices, gamma = CAFE.gamma} = {}) {
  return {estados: CAFE.estados, acciones: CAFE.acciones, gamma, retornos: retornos.map((f) => [...f]), matrices: matrices.map((M) => M.map((f) => [...f]))};
}

// ----------------------------------------------------------------------
// Ejemplo 2. La ferretería
// ----------------------------------------------------------------------
export const FERRETERIA = {capacidad: 3, demanda: [0.3, 0.5, 0.2], costoPedido: 1, costoBodega: 1, costoFaltante: 4, gamma: 0.9};
/** L(y) = E[c_b (y − D)^+ + c_f (D − y)^+], como costo_bodega_faltante. */
export function costoBodegaFaltante(y, {demanda = FERRETERIA.demanda, costoBodega = FERRETERIA.costoBodega, costoFaltante = FERRETERIA.costoFaltante} = {}) {
  let total = 0;
  for (let d = 0; d < demanda.length; d++) total += demanda[d] * (costoBodega * Math.max(y - d, 0) + costoFaltante * Math.max(d - y, 0));
  return total;
}
/** Armada como en el cuaderno: r(s, a) = −(c_p a + L(s + a)); P^a lleva a (s + a − D)^+; fila con 1 en la diagonal si no es factible. */
export function modeloFerreteria(opciones = {}) {
  const o = {...FERRETERIA, ...opciones}, n = o.capacidad + 1;
  const retornos = Array.from({length: n}, () => new Array(n).fill(NaN));
  const matrices = Array.from({length: n}, () => Array.from({length: n}, () => new Array(n).fill(0)));
  for (let s = 0; s < n; s++) {
    for (let a = 0; a < n; a++) {
      if (s + a <= o.capacidad) {
        retornos[s][a] = -(o.costoPedido * a + costoBodegaFaltante(s + a, o));
        for (let d = 0; d < o.demanda.length; d++) matrices[a][s][Math.max(s + a - d, 0)] += o.demanda[d];
      } else matrices[a][s][s] = 1;
    }
  }
  return {estados: Array.from({length: n}, (_, s) => String(s)), acciones: Array.from({length: n}, (_, a) => String(a)), gamma: o.gamma, retornos, matrices, datos: o};
}
/** Costo medio por día y probabilidad de perder una venta con la distribución estacionaria de la cadena de la política. */
export function resumenFerreteria(mod, politica, pi) {
  const o = mod.datos;
  const costo = -pi.reduce((t, p, s) => t + p * mod.retornos[s][politica[s]], 0);
  let perdida = 0;
  pi.forEach((p, s) => o.demanda.forEach((q, d) => { if (d > s + politica[s]) perdida += p * q; }));
  return {costo, perdida};
}

// ----------------------------------------------------------------------
// Ejemplo 3. Mantenimiento de un transformador
// ----------------------------------------------------------------------
export const TRANSFORMADOR = {
  utilidades: [10, 8, 5], costoMantenimiento: 4, costoReparacion: 15, gamma: 0.9,
  deterioro: [[0.8, 0.2, 0, 0], [0, 0.6, 0.3, 0.1], [0, 0, 0.5, 0.5]],
};
/** Como modelo_transformador, con las utilidades y el deterioro también como parámetros. */
export function modeloTransformador(opciones = {}) {
  const o = {...TRANSFORMADOR, ...opciones};
  const retornos = [...o.utilidades.map((u) => [u, -o.costoMantenimiento]), [NaN, -o.costoReparacion]];
  const PO = [...o.deterioro.map((f) => [...f]), [0, 0, 0, 1]];
  const PM = Array.from({length: 4}, () => [1, 0, 0, 0]);
  return {estados: ["0", "1", "2", "3"], acciones: ["O", "M"], gamma: o.gamma, retornos, matrices: [PO, PM], datos: o};
}
/** El primer estado con mantenimiento preventivo (3 si solo se repara). */
export const umbralTransformador = (politica) => { const s = [0, 1, 2].find((e) => politica[e] === 1); return s === undefined ? 3 : s; };
