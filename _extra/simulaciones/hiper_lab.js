// hiper_lab.js — motor del laboratorio de hiperparámetros del módulo 3.
// Problema 1: los dos productos con flete común (capítulo 10, ejemplo 3), con SARSA, SARSA esperado,
// Q-learning y Double Q-learning. Reproduce la función aprender del cuaderno: con los mismos uniformes
// (np.random.random y np.random.randint) da la misma tabla.
// Problema 2: la calibración del capítulo 11, ejemplo 3, con Q-learning y moldeado Φ(s) = κ·s.
import {generador, sortear} from "./comun.js";
import {qLearningCalibracion} from "./dq_moldeado.js";

// ----------------------------------------------------------------------
// Dos productos
// ----------------------------------------------------------------------
export const GAMMA_DOS = 0.9;
export const DEMANDA = [0.3, 0.5, 0.2];
export const FLETE = 3;
export const ESTADOS_DOS = [], DECISIONES_DOS = [];
for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { ESTADOS_DOS.push([a, b]); DECISIONES_DOS.push([a, b]); }
export const FACTIBLES = ESTADOS_DOS.map(([s1, s2]) => DECISIONES_DOS.map((d, k) => k).filter((k) => s1 + DECISIONES_DOS[k][0] <= 3 && s2 + DECISIONES_DOS[k][1] <= 3));
export const indiceEstado = (s1, s2) => 4 * s1 + s2;

export function costoDia(y1, y2, d1, d2, a1, a2) {
  let c = a1 + a2;
  if (a1 + a2 > 0) c += FLETE;
  c += Math.max(y1 - d1, 0) + 4 * Math.max(d1 - y1, 0);
  c += Math.max(y2 - d2, 0) + 4 * Math.max(d2 - y2, 0);
  return c;
}

// Modelo completo, solo para juzgar lo aprendido
export const R_DOS = [], P_DOS = [];
for (let s = 0; s < 16; s++) {
  R_DOS.push(new Array(16).fill(-1e6)); P_DOS.push([]);
  const [s1, s2] = ESTADOS_DOS[s];
  for (let a = 0; a < 16; a++) {
    const fila = new Array(16).fill(0);
    P_DOS[s].push(fila);
    if (!FACTIBLES[s].includes(a)) continue;
    const [a1, a2] = DECISIONES_DOS[a], y1 = s1 + a1, y2 = s2 + a2;
    let esperado = 0;
    for (let d1 = 0; d1 < 3; d1++) for (let d2 = 0; d2 < 3; d2++) {
      const p = DEMANDA[d1] * DEMANDA[d2];
      esperado += p * costoDia(y1, y2, d1, d2, a1, a2);
      fila[indiceEstado(Math.max(y1 - d1, 0), Math.max(y2 - d2, 0))] += p;
    }
    R_DOS[s][a] = -esperado;
  }
}

/** Resuelve A x = b con eliminación gaussiana y pivoteo parcial. */
function resolver(A, b) {
  const n = b.length, M = A.map((f, i) => [...f, b[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let i = c + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    [M[c], M[p]] = [M[p], M[c]];
    for (let i = c + 1; i < n; i++) { const f = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j]; }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
}
/** Valor exacto de una política determinista (como valor_politica del cuaderno). */
export function valorPolitica(politica) {
  const A = [], b = [];
  for (let s = 0; s < 16; s++) { A.push(P_DOS[s][politica[s]].map((p, j) => (j === s ? 1 : 0) - GAMMA_DOS * p)); b.push(R_DOS[s][politica[s]]); }
  return resolver(A, b);
}
/** Política óptima por iteración de políticas. */
export const OPTIMO_DOS = (() => {
  let pol = new Array(16).fill(0), V;
  for (let it = 0; it < 100; it++) {
    V = valorPolitica(pol);
    const nueva = pol.map((a0, s) => {
      let mejor = a0, vm = -Infinity;
      for (const a of FACTIBLES[s]) { let q = R_DOS[s][a]; for (let j = 0; j < 16; j++) q += GAMMA_DOS * P_DOS[s][a][j] * V[j]; if (q > vm + 1e-12) { vm = q; mejor = a; } }
      return mejor;
    });
    if (nueva.every((a, s) => a === pol[s])) break;
    pol = nueva;
  }
  return {politica: pol, V, media: V.reduce((x, y) => x + y, 0) / 16};
})();

/** Primer máximo entre las decisiones factibles, como np.argmax. */
function vorazDe(fila, lista) {
  let mejor = lista[0];
  for (const a of lista) if (fila[a] > fila[mejor]) mejor = a;
  return mejor;
}
export function politicaVoraz(Q) { return FACTIBLES.map((lista, s) => vorazDe(Q[s], lista)); }

/** Pérdida media frente al óptimo: promedio sobre los 16 estados de V*(s) − V^π(s). */
export function perdida(politica) {
  const V = valorPolitica(politica);
  return OPTIMO_DOS.V.reduce((acc, v, s) => acc + v - V[s], 0) / 16;
}

/** Los pasos α: «w» es 1/N^w; un número es α fijo. */
export function pasoDe(regla) {
  if (typeof regla === "number") return () => regla;
  const w = Number(regla.slice(1));
  return (n) => 1 / n ** w;
}

/**
 * Aprende en los dos productos. Reproduce aprender(metodo, dias, semilla, dias_decaimiento, epsilon_final, w)
 * del cuaderno del capítulo 10 cuando metodo es "sarsa", "esperado" o "q", alfa = "w0.7", Q0 = 0 y eps0 = 1.
 * - epsilon(t) = max(epsFinal, eps0·(1 − t/decaimiento)), como en el cuaderno; con decaimiento 0, ε = epsFinal siempre.
 * - "doble": Double Q-learning; la moneda decide qué tabla se actualiza y la política usa Q_A + Q_B.
 * Devuelve Q (para "doble", la suma), la pérdida cada `cada` días y el costo medio por día.
 */
export function aprenderDos({metodo = "q", dias, azar, eps0 = 1, epsFinal = 0.05, decaimiento = 150000, alfa = "w0.7", Q0 = 0, cada = 0}) {
  const paso = pasoDe(alfa), entero = (n) => Math.floor(azar() * n);
  const nuevo = () => Array.from({length: 16}, () => new Array(16).fill(Q0));
  const QA = nuevo(), QB = metodo === "doble" ? nuevo() : null;
  const NA = Array.from({length: 16}, () => new Array(16).fill(0)), NB = QB ? Array.from({length: 16}, () => new Array(16).fill(0)) : null;
  const filaPol = QB ? (s) => QA[s].map((v, a) => v + QB[s][a]) : (s) => QA[s];
  const elegir = (s, eps) => {
    const lista = FACTIBLES[s];
    if (azar() < eps) return lista[entero(lista.length)];
    return vorazDe(filaPol(s), lista);
  };
  const demanda = () => sortear(DEMANDA, azar());
  const historia = [];
  let estado = indiceEstado(3, 3), eps = eps0, costo = 0;
  let decision = elegir(estado, eps);
  for (let t = 0; t < dias; t++) {
    eps = decaimiento > 0 ? Math.max(epsFinal, eps0 * (1 - t / decaimiento)) : epsFinal;
    const [s1, s2] = ESTADOS_DOS[estado], [a1, a2] = DECISIONES_DOS[decision], y1 = s1 + a1, y2 = s2 + a2;
    const d1 = demanda(), d2 = demanda(), c = costoDia(y1, y2, d1, d2, a1, a2), retorno = -c;
    const sig = indiceEstado(Math.max(y1 - d1, 0), Math.max(y2 - d2, 0)), lista = FACTIBLES[sig];
    costo += c;
    let decisionSig = null;
    if (metodo === "doble") {
      const actualizaA = azar() < 0.5, [Qu, Qo, Nu] = actualizaA ? [QA, QB, NA] : [QB, QA, NB];
      const aEstrella = vorazDe(Qu[sig], lista);
      const objetivo = retorno + GAMMA_DOS * Qo[sig][aEstrella];
      Nu[estado][decision]++;
      Qu[estado][decision] += paso(Nu[estado][decision]) * (objetivo - Qu[estado][decision]);
    } else {
      let objetivo;
      if (metodo === "sarsa") { decisionSig = elegir(sig, eps); objetivo = retorno + GAMMA_DOS * QA[sig][decisionSig]; }
      else if (metodo === "esperado") {
        let mx = -Infinity, suma = 0;
        for (const a of lista) { mx = Math.max(mx, QA[sig][a]); suma += QA[sig][a]; }
        objetivo = retorno + GAMMA_DOS * ((1 - eps) * mx + eps * suma / lista.length);
      } else {
        let mx = -Infinity;
        for (const a of lista) mx = Math.max(mx, QA[sig][a]);
        objetivo = retorno + GAMMA_DOS * mx;
      }
      NA[estado][decision]++;
      QA[estado][decision] += paso(NA[estado][decision]) * (objetivo - QA[estado][decision]);
    }
    if (decisionSig === null) decisionSig = elegir(sig, eps);
    estado = sig; decision = decisionSig;
    if (cada && (t + 1) % cada === 0) historia.push(perdida(politicaVoraz(QB ? QA.map((f, s) => f.map((v, a) => v + QB[s][a])) : QA)));
  }
  const Q = QB ? QA.map((f, s) => f.map((v, a) => v + QB[s][a])) : QA;
  const politica = politicaVoraz(Q);
  return {Q, N: NA, politica, perdida: perdida(politica), optima: politica.every((a, s) => a === OPTIMO_DOS.politica[s]), costoMedio: costo / dias, historia};
}

// ----------------------------------------------------------------------
// Calibración
// ----------------------------------------------------------------------
/** Combinación correcta sorteada con la semilla (la misma para todas las configuraciones). */
export function claveSorteada(N, k, semilla) {
  const az = generador(semilla + 7777);
  return Array.from({length: N}, () => Math.floor(az() * k));
}
/**
 * Q-learning en la calibración con Φ(s) = κ·s, valor inicial Q0 en toda la tabla y bono por prueba aprobada.
 * Devuelve los intentos hasta que la parte voraz aprende la combinación (−1 si no aprende) y las calibraciones terminadas.
 */
export function aprenderCalibracion({N = 4, k = 3, kappa = 1, Q0 = 0, bono = 0, epsilon = 0.1, alfa = 0.5, intentos = 20000, semilla = 1}) {
  const clave = claveSorteada(N, k, semilla), phi = Array.from({length: N}, (_, s) => kappa * s);
  const Qini = Array.from({length: N}, () => new Array(k).fill(Q0));
  const r = qLearningCalibracion({clave, k, phi, bono, pasos: intentos, azar: generador(semilla), Q0: Qini, alfa, epsilon, parar: true});
  return {aprendido: r.aprendido, completadas: r.completadas, clave};
}
