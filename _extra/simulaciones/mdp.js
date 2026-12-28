// mdp.js — procesos de decisión de Markov del módulo 2, sin dibujo.
// Capítulo 5: la inducción hacia atrás y la evaluación de una política fija (como en el cuaderno), los modelos de
// los tres ejemplos (máquina usada, embalse y vuelo) con sus datos como parámetros, y las simulaciones con un
// uniforme U por sorteo.
// Convenciones, las del cuaderno: matrices[t][a][s][s'], retornos[t][s][a] (NaN si la decisión no es factible),
// contorno[s] = V_{T+1}(s); las épocas se cuentan desde 0 en los arreglos (la época 1 del libro es t = 0).
import {sortear} from "./comun.js";

/** induccion_hacia_atras del cuaderno: devuelve {V: (T+1) × S, politica: T × S, Q: T × S × A}. */
export function induccionHaciaAtras(matrices, retornos, contorno, gamma = 1) {
  const T = retornos.length, S = retornos[0].length, A = retornos[0][0].length;
  const V = Array.from({length: T + 1}, () => new Array(S).fill(0));
  const politica = Array.from({length: T}, () => new Array(S).fill(0));
  const Q = Array.from({length: T}, () => Array.from({length: S}, () => new Array(A).fill(NaN)));
  V[T] = [...contorno];
  for (let t = T - 1; t >= 0; t--) {
    for (let s = 0; s < S; s++) {
      for (let a = 0; a < A; a++) {
        if (Number.isNaN(retornos[t][s][a])) continue;
        let continuacion = 0;
        for (let j = 0; j < S; j++) continuacion = continuacion + matrices[t][a][s][j] * V[t + 1][j];
        Q[t][s][a] = retornos[t][s][a] + gamma * continuacion;
      }
      politica[t][s] = argmaxSinNaN(Q[t][s]);
      V[t][s] = Q[t][s][politica[t][s]];
    }
  }
  return {V, politica, Q};
}

/** np.nanargmax: el primer índice del máximo, sin contar los NaN. */
export function argmaxSinNaN(fila) {
  let mejor = -1;
  for (let a = 0; a < fila.length; a++) if (!Number.isNaN(fila[a]) && (mejor < 0 || fila[a] > fila[mejor])) mejor = a;
  return mejor;
}

/** evaluar_politica del cuaderno (capítulo 5): V^π con la recursión hacia atrás para politica[t][s]. */
export function evaluarPolitica(matrices, retornos, contorno, politica, gamma = 1) {
  const T = retornos.length, S = retornos[0].length;
  const V = Array.from({length: T + 1}, () => new Array(S).fill(0));
  V[T] = [...contorno];
  for (let t = T - 1; t >= 0; t--) {
    for (let s = 0; s < S; s++) {
      const a = politica[t][s];
      let continuacion = 0;
      for (let j = 0; j < S; j++) continuacion += matrices[t][a][s][j] * V[t + 1][j];
      V[t][s] = retornos[t][s][a] + gamma * continuacion;
    }
  }
  return V;
}

/** ¿Cada fila de cada matriz suma 1 y no tiene negativos? */
export function matricesValidas(matrices) {
  return matrices.every((porA) => porA.every((M) => M.every((f) => f.every((v) => v >= -1e-12) && Math.abs(f.reduce((x, y) => x + y, 0) - 1) < 1e-9)));
}
export const vectorValido = (p) => p.every((v) => v >= -1e-12) && Math.abs(p.reduce((x, y) => x + y, 0) - 1) < 1e-9;

// ----------------------------------------------------------------------
// Ejemplo 1: vender un equipo usado
// ----------------------------------------------------------------------
export const VENTA = {ofertas: [6, 8, 10], probs: [0.3, 0.5, 0.2], costo: 0.3, chatarra: 5, semanas: 4};

/** El modelo de la máquina usada: estados 6, 8, 10 y vendida; decisiones aceptar (0) y rechazar (1). */
export function modeloVenta({ofertas = VENTA.ofertas, probs = VENTA.probs, costo = VENTA.costo, chatarra = VENTA.chatarra, semanas = VENTA.semanas} = {}) {
  const n = ofertas.length;
  const retornos1 = [...ofertas.map((o) => [o, -costo]), [0, 0]];
  const vendida = new Array(n + 1).fill(0); vendida[n] = 1;
  const P_aceptar = Array.from({length: n + 1}, () => [...vendida]);
  const P_rechazar = [...ofertas.map(() => [...probs, 0]), [...vendida]];
  const matrices1 = [P_aceptar, P_rechazar];
  return {
    estados: [...ofertas.map(String), "vendida"], acciones: ["aceptar", "rechazar"], epocas: semanas,
    matrices: Array.from({length: semanas}, () => matrices1), retornos: Array.from({length: semanas}, () => retornos1.map((f) => [...f])),
    contorno: [...ofertas.map(() => chatarra), 0], gamma: 1, ofertas, probs, costo, chatarra,
  };
}
/** La oferta mínima aceptada en cada semana (null si no se acepta ninguna). */
export function umbralVenta(politica, ofertas) {
  return politica.map((fila) => {
    const aceptadas = ofertas.filter((_, i) => fila[i] === 0);
    return aceptadas.length ? Math.min(...aceptadas) : null;
  });
}
/** El valor esperado antes de ver la primera oferta: Σ_i p_i V_1(i). */
export const valorInicialVenta = (V, probs) => probs.reduce((s, p, i) => s + p * V[0][i], 0);
/**
 * simular_venta del cuaderno, una venta: regla(t, indice) con t = 1, ..., T. Devuelve el ingreso neto, la semana
 * de la venta (null si terminó en chatarra) y los sorteos {u, indice} de cada semana.
 */
export function simularVenta(regla, azar, {ofertas = VENTA.ofertas, probs = VENTA.probs, costo = VENTA.costo, chatarra = VENTA.chatarra, semanas = VENTA.semanas} = {}) {
  let total = 0, vendida = null;
  const sorteos = [];
  for (let t = 1; t <= semanas; t++) {
    const u = azar(), indice = sortear(probs, u);
    sorteos.push({u, indice});
    if (regla(t, indice)) { total += ofertas[indice]; vendida = t; break; }
    total -= costo;
  }
  if (vendida === null) total += chatarra;
  return {total, vendida, sorteos};
}

// ----------------------------------------------------------------------
// Ejemplo 2: un embalse en la transición a la temporada seca
// ----------------------------------------------------------------------
export const EMBALSE = {capacidad: 3, lluvia: [0.2, 0.5, 0.3], seca: [0.6, 0.3, 0.1], precios: [40, 40, 70, 80], valorFinal: 30, semanasLluvia: 2};

/** matrices_embalse del cuaderno: una matriz por decisión a; las filas con a > s se dejan con un 1 en la diagonal. */
export function matricesEmbalse(aporte, capacidad = EMBALSE.capacidad) {
  const matrices = [];
  for (let a = 0; a <= capacidad; a++) {
    const P = Array.from({length: capacidad + 1}, () => new Array(capacidad + 1).fill(0));
    for (let s = 0; s <= capacidad; s++) {
      if (a <= s) for (let i = 0; i < aporte.length; i++) P[s][Math.min(s - a + i, capacidad)] += aporte[i];
      else P[s][s] = 1;
    }
    matrices.push(P);
  }
  return matrices;
}
/** El modelo del embalse; `aportes` es la distribución del aporte de cada semana. */
export function modeloEmbalse({capacidad = EMBALSE.capacidad, aportes = null, lluvia = EMBALSE.lluvia, seca = EMBALSE.seca, precios = EMBALSE.precios, valorFinal = EMBALSE.valorFinal} = {}) {
  const semanas = precios.length;
  const ap = aportes || precios.map((_, t) => (t < EMBALSE.semanasLluvia ? lluvia : seca));
  const retornos = [];
  for (let t = 0; t < semanas; t++) {
    const r = Array.from({length: capacidad + 1}, () => new Array(capacidad + 1).fill(NaN));
    for (let s = 0; s <= capacidad; s++) for (let a = 0; a <= s; a++) r[s][a] = precios[t] * a;
    retornos.push(r);
  }
  const estados = Array.from({length: capacidad + 1}, (_, s) => String(s));
  return {
    estados, acciones: estados.map((s) => s), epocas: semanas, matrices: ap.map((p) => matricesEmbalse(p, capacidad)), retornos,
    contorno: estados.map((_, s) => valorFinal * s), gamma: 1, aportes: ap, precios, valorFinal, capacidad,
  };
}
/** La política miope: turbinar todo lo que hay. */
export const politicaMiope = (semanas, capacidad = EMBALSE.capacidad) => Array.from({length: semanas}, () => Array.from({length: capacidad + 1}, (_, s) => s));
/**
 * simular_embalse del cuaderno, una temporada: devuelve el ingreso (con el valor final del agua), el vertimiento y,
 * semana por semana, {s, a, u, aporte, vertido, siguiente}.
 */
export function simularEmbalse(politica, nivelInicial, azar, modelo) {
  const {precios, aportes, valorFinal, capacidad} = modelo;
  let s = nivelInicial, ingresos = 0, vertido = 0;
  const semanas = [];
  for (let t = 0; t < precios.length; t++) {
    const a = politica[t][s];
    ingresos += precios[t] * a;
    const u = azar(), i = sortear(aportes[t], u);
    const v = Math.max(s - a + i - capacidad, 0);
    vertido += v;
    const sig = Math.min(s - a + i, capacidad);
    semanas.push({s, a, u, aporte: i, vertido: v, siguiente: sig, ingreso: precios[t] * a});
    s = sig;
  }
  ingresos += valorFinal * s;
  return {ingresos, vertido, semanas, final: s};
}
/**
 * El valor del agua: W_t(y) − W_t(y − 1) para t = 1, ..., T y cada unidad guardada y = 1, ..., capacidad, con
 * W_t(y) el valor esperado de dejar y unidades. La fila y de la matriz de no turbinar es la del nivel que queda.
 * Con este valor se decide: conviene turbinar mientras el precio supera el de la última unidad guardada.
 */
export function valorDelAgua(V, matrices) {
  const W = matrices.map((porDecision, t) => porDecision[0].map((fila) => fila.reduce((x, p, j) => x + p * V[t + 1][j], 0)));
  return Array.from({length: W[0].length - 1}, (_, k) => W.map((w) => w[k + 1] - w[k]));
}

// ----------------------------------------------------------------------
// Ejemplo 3: precios dinámicos para los últimos cupos de un vuelo
// ----------------------------------------------------------------------
export const VUELO = {llegada: 0.6, acepta: [0.4, 0.9], precios: [200, 120], cupos: 2, periodos: 3};

/** modelo_vuelo del cuaderno, con la llegada, la aceptación y los precios como parámetros. */
export function modeloVuelo({cupos = VUELO.cupos, periodos = VUELO.periodos, llegada = VUELO.llegada, acepta = VUELO.acepta, precios = VUELO.precios} = {}) {
  const n = cupos + 1, q = acepta.map((x) => llegada * x);
  const matrices1 = [];
  for (let k = 0; k < 2; k++) {
    const P = Array.from({length: n}, () => new Array(n).fill(0));
    P[0][0] = 1;
    for (let c = 1; c < n; c++) { P[c][c - 1] = q[k]; P[c][c] = 1 - q[k]; }
    matrices1.push(P);
  }
  const r = Array.from({length: n}, () => [0, 0]);
  for (let c = 1; c < n; c++) r[c] = [q[0] * precios[0], q[1] * precios[1]];
  return {
    estados: Array.from({length: n}, (_, c) => String(c)), acciones: ["alto", "bajo"], epocas: periodos,
    matrices: Array.from({length: periodos}, () => matrices1), retornos: Array.from({length: periodos}, () => r.map((f) => [...f])),
    contorno: new Array(n).fill(0), gamma: 1, q, precios, llegada, acepta, cupos,
  };
}
/**
 * El umbral del valor marginal de un cupo: con Δ = V_{t+1}(c) − V_{t+1}(c − 1), el precio alto es mejor si
 * q_a (p_a − Δ) ≥ q_b (p_b − Δ), es decir, si Δ ≥ (q_b p_b − q_a p_a) / (q_b − q_a) cuando q_b > q_a.
 */
export function umbralVuelo({q, precios}) {
  if (Math.abs(q[1] - q[0]) < 1e-12) return null;
  return (q[1] * precios[1] - q[0] * precios[0]) / (q[1] - q[0]);
}
/** Una temporada de ventas con la política: en cada período se vende si U < q(precio). */
export function simularVuelo(politica, cupos, azar, modelo) {
  let c = cupos, ingreso = 0;
  const periodos = [];
  for (let t = 0; t < politica.length; t++) {
    if (c === 0) { periodos.push({c, a: null, u: null, vende: false}); continue; }
    const a = politica[t][c], u = azar(), vende = u < modelo.q[a];
    if (vende) ingreso += modelo.precios[a];
    periodos.push({c, a, u, vende});
    if (vende) c--;
  }
  return {ingreso, final: c, periodos};
}
