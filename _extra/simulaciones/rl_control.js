// rl_control.js — los problemas del capítulo 10, sin dibujo, para las simulaciones y sus pruebas.
// Herramienta de corte con Q-learning o SARSA (réplica de aprender_herramienta) y línea de empaque
// con SARSA y Q-learning (réplica de sarsa_linea y q_learning_linea). La decisión ε-voraz se sortea
// con un solo uniforme, como en los cálculos a mano del libro: la decisión voraz ocupa el primer
// tramo, de largo 1 − ε + ε/m, y las demás siguen en su orden, con ε/m cada una.

import {sortear} from "./comun.js";
import {resolver} from "./mc_td.js";

// ----------------------------------------------------------------------
// Decisión ε-voraz con un uniforme
// ----------------------------------------------------------------------
/** Primera decisión de mayor valor entre las factibles (np.argmax sobre la lista). */
export function voraz(fila, factibles) {
  let mejor = factibles[0];
  for (const a of factibles) if (fila[a] > fila[mejor]) mejor = a;
  return mejor;
}
/** Tramos de la política ε-voraz: [{accion, desde, hasta}], la voraz primero. */
export function tramosEpsilon(fila, factibles, epsilon) {
  const g = voraz(fila, factibles), m = factibles.length;
  const orden = [g, ...factibles.filter((a) => a !== g)];
  const probs = orden.map((a) => (a === g ? 1 - epsilon + epsilon / m : epsilon / m));
  let desde = 0;
  return orden.map((a, k) => { const t = {accion: a, desde, hasta: desde + probs[k], voraz: a === g}; desde += probs[k]; return t; });
}
export function elegirEpsilon(fila, factibles, epsilon, u) {
  const tramos = tramosEpsilon(fila, factibles, epsilon);
  const k = sortear(tramos.map((t) => t.hasta - t.desde), u);
  return {accion: tramos[k].accion, explora: !tramos[k].voraz, tramos};
}

// ----------------------------------------------------------------------
// Herramienta de corte (ejemplo 1)
// ----------------------------------------------------------------------
export const GAMMA_H = 0.9;
export const ESTADOS_H = ["N", "U", "G", "R"];
export const DECISIONES_H = ["usar", "retirar"];
export const TERMINAL_H = 3;
export const UTILIDAD_H = [10, 8, 3];
export const P_USO_H = [[0.5, 0.5, 0, 0], [0, 0.5, 0.4, 0.1], [0, 0, 0.4, 0.6]];
/** Uniformes del cálculo a mano del ejemplo 1: (U, U′) de cada día de las dos herramientas; retirar no usa U′. */
export const U_LIBRO_H = [0.35, 0.62, 0.71, 0.55, 0.12, 0.83, 0.48, 0.27, 0.66, 0.91, 0.20, 0.31, 0.57, 0.64, 0.75];
const VU = 6 / 0.55, VN = (10 + 0.45 * VU) / 0.55;
export const Q_ESTRELLA_H = [[VN, 0], [VU, 0], [-9, 0]];

function pasoHerramienta(estado, decision, u) {
  if (decision === 1) return {retorno: 0, siguiente: TERMINAL_H};
  const siguiente = sortear(P_USO_H[estado], u);
  return {retorno: UTILIDAD_H[estado] - (siguiente === TERMINAL_H ? 20 : 0), siguiente};
}

/**
 * Aprende con `metodo` ("q" o "sarsa") durante `episodios` herramientas. Paso α = 1/N^w o fijo.
 * `uniforme()` entrega los números en el orden en que se usan: U para decidir y U′ para la
 * transición. En el estado terminal no se sortea nada. Devuelve {Q, N, historia, traza}, con la
 * traza día por día de las primeras `trazar` herramientas.
 */
export function aprenderHerramienta({metodo = "q", episodios = 100, epsilon = 0.2, w = 1, alfaFijo = null, uniforme, Q0 = null, trazar = 0}) {
  const Q = Q0 ? Q0.map((f) => [...f]) : [[0, 0], [0, 0], [0, 0], [0, 0]];
  const N = [[0, 0], [0, 0], [0, 0]], historia = [], traza = [];
  const decidir = (s) => {
    if (s === TERMINAL_H) return {accion: 0, u: null, explora: false, tramos: null};
    const u = uniforme(), r = elegirEpsilon(Q[s], [0, 1], epsilon, u);
    return {...r, u};
  };
  for (let e = 0; e < episodios; e++) {
    let s = 0, dec = decidir(s);
    const dias = [];
    while (s !== TERMINAL_H) {
      const a = dec.accion, uT = a === 0 ? uniforme() : null;
      const {retorno, siguiente} = pasoHerramienta(s, a, uT);
      let sig = null, objetivo, valorSig;
      const filaSig = [...Q[siguiente]];
      if (metodo === "sarsa") {
        sig = decidir(siguiente);
        valorSig = Q[siguiente][sig.accion];
      } else {
        valorSig = Math.max(...Q[siguiente]);
      }
      objetivo = retorno + GAMMA_H * valorSig;
      N[s][a] += 1;
      const alfa = alfaFijo === null ? 1 / N[s][a] ** w : alfaFijo;
      const antes = Q[s][a];
      Q[s][a] = antes + alfa * (objetivo - antes);
      if (metodo === "q") sig = decidir(siguiente);
      if (e < trazar) dias.push({estado: s, decision: a, u: dec.u, explora: dec.explora, tramos: dec.tramos, uT, retorno, siguiente,
        valorSig, filaSig, decisionSig: metodo === "sarsa" ? sig.accion : null, uSig: metodo === "sarsa" ? sig.u : null, tramosSig: metodo === "sarsa" ? sig.tramos : null,
        objetivo, alfa, n: N[s][a], antes, despues: Q[s][a], Q: Q.map((f) => [...f])});
      s = siguiente;
      dec = sig;
    }
    historia.push(Q.slice(0, 3).map((f) => [...f]));
    if (e < trazar) traza.push(dias);
  }
  return {Q, N, historia, traza};
}

// ----------------------------------------------------------------------
// Línea de empaque (ejemplo 2)
// ----------------------------------------------------------------------
export const GAMMA_L = 0.9;
export const NIVELES = ["1", "2", "3"];
export const ACCIONES_L = ["bajar", "mant", "subir"];
export const UTILIDAD_L = [2, 5, 6];
export const PERDIDA_ATASCO = 20;
export const factiblesLinea = (s) => (s === 0 ? [1, 2] : [0, 1, 2]);
export function pasoLinea(s, a) {
  const nuevo = s + a - 1;
  if (nuevo > 2) return {retorno: -PERDIDA_ATASCO, siguiente: 0};
  return {retorno: UTILIDAD_L[nuevo], siguiente: nuevo};
}
/** Tabla del cálculo a mano del ejemplo 2 (null en bajar desde el ritmo bajo). */
export const Q_LIBRO_L = [[null, 40, 45], [41, 44, 46], [44, 46, 15]];
export const U_LIBRO_L = [0.93, 0.40];

/**
 * Corre SARSA o Q-learning en la línea con la lista de uniformes `us`: la decisión de la hora t se
 * sortea con us[t]. Si se da `a0`, la decisión de la hora 0 es esa y no se sortea.
 * `epsilonDe(t)` permite reducir ε con el tiempo. Devuelve {Q, horas}, con el detalle de cada hora;
 * con guardar = "sumas" solo guarda la utilidad acumulada de cada hora, y con false, nada.
 */
export function correrLinea({metodo, horas, epsilon = 0.3, epsilonDe = null, alfa = 0.1, us, Q0 = null, s0 = 0, a0 = null, guardar = true}) {
  const Q = Q0 ? Q0.map((f) => f.map((v) => (v === null ? 0 : v))) : [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const eps = (t) => (epsilonDe ? epsilonDe(t) : epsilon);
  const registro = [], sumas = guardar === "sumas" ? new Float64Array(horas) : null;
  let s = s0, dec = a0 !== null ? {accion: a0, u: null, explora: false, tramos: null} : {...elegirEpsilon(Q[s], factiblesLinea(s), eps(0), us[0]), u: us[0]};
  let suma = 0, atascos = 0;
  for (let t = 0; t < horas; t++) {
    const a = dec.accion, {retorno, siguiente} = pasoLinea(s, a);
    suma += retorno; if (retorno === -PERDIDA_ATASCO) atascos++;
    let sig = null, valorSig, decisionSig = null;
    const antesFila = [...Q[siguiente]];
    if (metodo === "sarsa") {
      sig = {...elegirEpsilon(Q[siguiente], factiblesLinea(siguiente), eps(t + 1), us[t + 1]), u: us[t + 1]};
      valorSig = Q[siguiente][sig.accion];
      decisionSig = sig.accion;
    } else {
      valorSig = Q[siguiente][voraz(Q[siguiente], factiblesLinea(siguiente))];
    }
    const antes = Q[s][a], delta = retorno + GAMMA_L * valorSig - antes;
    Q[s][a] = antes + alfa * delta;
    if (metodo === "q") sig = {...elegirEpsilon(Q[siguiente], factiblesLinea(siguiente), eps(t + 1), us[t + 1]), u: us[t + 1]};
    if (sumas) sumas[t] = suma;
    else if (guardar) registro.push({t, estado: s, accion: a, u: dec.u, explora: dec.explora, tramos: dec.tramos, retorno, siguiente,
      filaSig: antesFila, decisionSig, valorSig, delta, antes, despues: Q[s][a], Q: Q.map((f) => [...f]), suma, atascos});
    s = siguiente;
    dec = sig;
  }
  return {Q, horas: registro, sumas, suma, atascos};
}

/** Valor y utilidad por hora de una política ε-voraz en la línea (con el modelo). */
export function evaluarLinea(vorazPol, epsilon, gamma = GAMMA_L) {
  const P = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], r = [0, 0, 0];
  for (let s = 0; s < 3; s++) {
    const f = factiblesLinea(s);
    for (const a of f) {
      const p = epsilon / f.length + (a === vorazPol[s] ? 1 - epsilon : 0), {retorno, siguiente} = pasoLinea(s, a);
      P[s][siguiente] += p; r[s] += p * retorno;
    }
  }
  const V = resolver([0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? 1 : 0) - gamma * P[i][j])), r);
  // Distribución estacionaria: π (P − I) = 0, con la suma igual a 1
  const A = [0, 1, 2].map((i) => [0, 1, 2].map((j) => P[j][i] - (i === j ? 1 : 0)));
  A[2] = [1, 1, 1];
  const pi = resolver(A, [0, 0, 1]);
  return {V, porHora: pi.reduce((t, p, i) => t + p * r[i], 0), Q: [0, 1, 2].map((s) => [0, 1, 2].map((a) => (factiblesLinea(s).includes(a) ? pasoLinea(s, a).retorno + gamma * V[pasoLinea(s, a).siguiente] : null)))};
}
/** Punto fijo de SARSA con ε fijo: iteración de política entre políticas ε-voraces, desde la óptima. */
export function puntoFijoSarsa(epsilon) {
  let pol = [2, 2, 1];
  for (let k = 0; k < 20; k++) {
    const {Q} = evaluarLinea(pol, epsilon);
    const nueva = [0, 1, 2].map((s) => voraz(Q[s], factiblesLinea(s)));
    if (nueva.every((a, s) => a === pol[s])) return {politica: pol, ...evaluarLinea(pol, epsilon)};
    pol = nueva;
  }
  return {politica: pol, ...evaluarLinea(pol, epsilon)};
}
export const Q_ESTRELLA_L = evaluarLinea([2, 2, 1], 0).Q;

/** Nombre corto de la parte voraz de una tabla de la línea. */
export function nombrePolitica(Q) {
  const p = [0, 1, 2].map((s) => voraz(Q[s], factiblesLinea(s)));
  if (p[0] === 2 && p[1] === 2 && p[2] === 1) return "opera en 3";
  if (p[0] === 2 && p[1] === 1 && p[2] === 0) return "opera en 2";
  return p.map((a) => ACCIONES_L[a]).join(", ");
}
