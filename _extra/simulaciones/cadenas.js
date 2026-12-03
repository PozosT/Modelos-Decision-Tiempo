// cadenas.js — cadenas de Markov finitas (módulo 1), sin dibujo, para las simulaciones y sus pruebas:
// matrices de los ejemplos, validación, π(n) = π(n−1)P, trayectorias sorteadas con U, conteo de pares,
// accesibilidad, clases de comunicación, clases cerradas, período y veredicto de ergodicidad.
// El sorteo de un paso es el de comun.js: el primer j con U < p_i0 + … + p_ij, que es también lo que
// hace np.random.choice(estados, p=P[i]) con el uniforme U.
import {sortear} from "./comun.js";

// ----------------------------------------------------------------------
// Matrices de los ejemplos
// ----------------------------------------------------------------------
export const MARKOV = {vocales: 8638, consonantes: 11362, paresVV: 1104, paresCC: 3827};
/** La matriz de Markov (orden V, C), como en el ejemplo 1 del capítulo 1. */
export function matrizMarkov() {
  const {vocales, consonantes, paresVV} = MARKOV;
  const pVV = paresVV / vocales, pCV = (vocales - paresVV) / consonantes;
  return [[pVV, 1 - pVV], [pCV, 1 - pCV]];
}

/** Ferretería del capítulo 1, ejemplo 2: «si al abrir quedan s o menos, pedir hasta 3». */
export function matrizFerreteria(s, demanda = [0.3, 0.5, 0.2], capacidad = 3) {
  const P = Array.from({length: capacidad + 1}, () => new Array(capacidad + 1).fill(0));
  for (let i = 0; i <= capacidad; i++) {
    const nivel = i <= s ? capacidad : i;
    demanda.forEach((p, d) => { P[i][Math.max(nivel - d, 0)] += p; });
  }
  return P;
}

/** Urna de los Ehrenfest con N bolas (capítulo 3, ejemplo 1). */
export function matrizEhrenfest(N) {
  const P = Array.from({length: N + 1}, () => new Array(N + 1).fill(0));
  for (let i = 0; i <= N; i++) { if (i > 0) P[i][i - 1] = i / N; if (i < N) P[i][i + 1] = (N - i) / N; }
  return P;
}

/** Ruina del jugador con capital entre 0 y la meta (capítulo 4, ejemplo 1). */
export function matrizRuina(meta, p) {
  const P = Array.from({length: meta + 1}, () => new Array(meta + 1).fill(0));
  P[0][0] = 1; P[meta][meta] = 1;
  for (let i = 1; i < meta; i++) { P[i][i + 1] = p; P[i][i - 1] = 1 - p; }
  return P;
}

/** Red de cuatro páginas del capítulo 2, ejemplo 1, con el salto aleatorio de PageRank (α = 1 es sin salto). */
export function matrizNavegante(alfa = 1) {
  const P = [[0, 1 / 2, 1 / 2, 0], [0, 0, 1, 0], [1, 0, 0, 0], [1 / 3, 1 / 3, 1 / 3, 0]];
  return P.map((f) => f.map((v) => alfa * v + (1 - alfa) / 4));
}

/** Taller del capítulo 2, ejemplo 3: número de máquinas dañadas, con a lo sumo un evento por hora. */
export function matrizTaller(nTecnicos = 1, {maquinas = 5, falla = 0.02, reparacion = 0.15} = {}) {
  const P = Array.from({length: maquinas + 1}, () => new Array(maquinas + 1).fill(0));
  for (let i = 0; i <= maquinas; i++) {
    if (i < maquinas) P[i][i + 1] = (maquinas - i) * falla;
    if (i > 0) P[i][i - 1] = reparacion * Math.min(i, nTecnicos);
    P[i][i] = 1 - P[i].reduce((a, b) => a + b, 0);
  }
  return P;
}

/** Como matriz_pagerank del capítulo 2: G = αP + (1 − α)/N en cada entrada. */
export function matrizPagerank(P, alfa) {
  const N = P.length;
  return P.map((f) => f.map((v) => alfa * v + (1 - alfa) / N));
}
/** Matriz del navegante a partir de los enlaces: cada página reparte la probabilidad por igual entre sus enlaces. */
export function matrizEnlaces(enlaces) {
  return enlaces.map((f) => { const k = f.filter(Boolean).length; return f.map((e) => (e && k ? 1 / k : 0)); });
}

/** Los casos para probar: matriz, nombres de los estados y de dónde salen. */
export const CASOS = {
  markov: {titulo: "Vocales y consonantes (cap. 1, ej. 1)", estados: ["V", "C"], matriz: () => matrizMarkov(), inicial: 0,
    nota: "Estimada con los pares de letras que contó Markov en Eugenio Oneguin."},
  ferreteria: {titulo: "Ferretería, s = 0 (cap. 1, ej. 2)", estados: ["0", "1", "2", "3"], matriz: () => matrizFerreteria(0), inicial: 3,
    nota: "Inventario al abrir. Si no queda nada, se piden 3; la demanda vale 0, 1 o 2 con probabilidades 0,3, 0,5 y 0,2."},
  ferreteria1: {titulo: "Ferretería, s = 1 (cap. 1, ej. 2)", estados: ["0", "1", "2", "3"], matriz: () => matrizFerreteria(1), inicial: 3,
    nota: "La otra política: se pide hasta 3 si al abrir queda una unidad o ninguna."},
  navegante: {titulo: "Navegante en cuatro páginas (cap. 2, ej. 1)", estados: ["A", "B", "C", "D"], matriz: () => matrizNavegante(1), inicial: 3,
    nota: "A enlaza a B y C; B a C; C a A; D a A, B y C. Ninguna página enlaza a D."},
  ciclo: {titulo: "Red periódica A → B → C → A (cap. 2)", estados: ["A", "B", "C"], matriz: () => [[0, 1, 0], [0, 0, 1], [1, 0, 0]], inicial: 0,
    nota: "El navegante recorre las páginas siempre en el mismo orden."},
  ehrenfest: {titulo: "Urna de los Ehrenfest, N = 4 (cap. 3, ej. 1)", estados: ["0", "1", "2", "3", "4"], matriz: () => matrizEhrenfest(4), inicial: 0,
    nota: "Bolas en la urna A. En cada paso una bola sorteada cambia de urna, así que el número sube o baja en uno."},
  ruina: {titulo: "Ruina del jugador, meta 4, p = 0,5 (cap. 4, ej. 1)", estados: ["0", "1", "2", "3", "4"], matriz: () => matrizRuina(4, 0.5), inicial: 2,
    nota: "Capital del jugador. Con 0 o con 4 deja de jugar."},
  taller: {titulo: "Taller con cinco máquinas y un técnico (cap. 2, ej. 3)", estados: ["0", "1", "2", "3", "4", "5"], matriz: () => matrizTaller(1), inicial: 0,
    nota: "Máquinas dañadas al comenzar la hora. Cada una que funciona falla con 0,02 y el técnico repara una con 0,15."},
  dosClases: {titulo: "Dos clases cerradas y una de paso", estados: ["1", "2", "3", "4", "5"],
    matriz: () => [[0.5, 0.5, 0, 0, 0], [0.3, 0.7, 0, 0, 0], [0.2, 0, 0.3, 0.3, 0.2], [0, 0, 0, 0.4, 0.6], [0, 0, 0, 0.8, 0.2]], inicial: 2,
    nota: "Un caso para clasificar: desde 3 se puede caer en {1, 2} o en {4, 5}, y de ninguna de las dos se sale."},
};

// ----------------------------------------------------------------------
// Validación y operaciones
// ----------------------------------------------------------------------
/** Revisa que cada fila sume 1 y no tenga negativos. Devuelve la lista de problemas por fila. */
export function validar(P, tol = 1e-9) {
  return P.map((fila, i) => {
    const suma = fila.reduce((a, b) => a + b, 0), negativos = fila.some((v) => v < 0 || !Number.isFinite(v));
    return {fila: i, suma, ok: !negativos && Math.abs(suma - 1) <= tol, negativos};
  });
}
export const esValida = (P) => validar(P).every((f) => f.ok);

/** π(n) = π(n−1) P, con cada término π_i(n−1) p_ij por si se quiere mostrar la suma. */
export function pasoDistribucion(pi, P) {
  const m = P.length, nuevo = new Array(m).fill(0), terminos = Array.from({length: m}, () => []);
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const t = pi[i] * P[i][j]; terminos[j].push(t); nuevo[j] += t; }
  return {pi: nuevo, terminos};
}
/** Como distribuciones del cuaderno: fila n = π(0) Pⁿ, para n = 0, …, nPasos. */
export function distribuciones(P, pi0, nPasos) {
  const r = [[...pi0]];
  for (let n = 1; n <= nPasos; n++) r.push(pasoDistribucion(r[n - 1], P).pi);
  return r;
}
export function multiplicar(A, B) {
  return A.map((f) => B[0].map((_, j) => f.reduce((s, v, k) => s + v * B[k][j], 0)));
}
export const identidad = (m) => Array.from({length: m}, (_, i) => Array.from({length: m}, (_, j) => (i === j ? 1 : 0)));

/** Distancia Σ_j |a_j − b_j| entre dos distribuciones. */
export const distancia = (a, b) => a.reduce((s, v, j) => s + Math.abs(v - b[j]), 0);

// ----------------------------------------------------------------------
// Distribución estacionaria, como estacionaria del capítulo 2
// ----------------------------------------------------------------------
/** El sistema de estacionaria: A = Pᵀ − I con la última fila cambiada por unos, y b = (0, …, 0, 1). */
export function sistemaEstacionaria(P) {
  const n = P.length;
  const A = Array.from({length: n}, (_, j) => Array.from({length: n}, (_, i) => P[i][j] - (i === j ? 1 : 0)));
  A[n - 1] = new Array(n).fill(1);
  const b = new Array(n).fill(0);
  b[n - 1] = 1;
  return {A, b};
}
/**
 * Resuelve A x = b con eliminación gaussiana y pivoteo parcial, como np.linalg.solve. Si un pivote se anula
 * (relativo al tamaño de A), la matriz es singular: np.linalg.solve lanza LinAlgError y aquí se devuelve singular = true.
 */
export function resolver(A, b, tolerancia = 1e-11) {
  const n = A.length, M = A.map((f, i) => [...f, b[i]]);
  const escala = Math.max(1, ...A.flat().map(Math.abs));
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) <= tolerancia * escala) return {x: null, singular: true};
    [M[c], M[p]] = [M[p], M[c]];
    for (let r = c + 1; r < n; r++) {
      const f = M[r][c] / M[c][c];
      if (f !== 0) for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k];
    }
  }
  const x = new Array(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = M[r][n];
    for (let k = r + 1; k < n; k++) s -= M[r][k] * x[k];
    x[r] = s / M[r][r];
  }
  return {x, singular: false};
}
/** π* de una cadena: {pi, singular, A, b}; pi es null si el sistema no tiene solución única. */
export function estacionaria(P) {
  const {A, b} = sistemaEstacionaria(P), r = resolver(A, b);
  return {pi: r.x, singular: r.singular, A, b};
}

/** Como simular_cadena: devuelve la trayectoria y, para cada paso, el uniforme usado. */
export function simularCadena(P, inicial, nPasos, azar) {
  const trayectoria = [inicial], us = [];
  for (let n = 0; n < nPasos; n++) {
    const actual = trayectoria[trayectoria.length - 1], u = azar();
    us.push(u);
    trayectoria.push(sortear(P[actual], u));
  }
  return {trayectoria, us};
}
/** Como contar_pares: conteo[i][j] = veces que aparece el par (i, j) consecutivo. */
export function contarPares(trayectoria, m) {
  const c = Array.from({length: m}, () => new Array(m).fill(0));
  for (let n = 0; n + 1 < trayectoria.length; n++) c[trayectoria[n]][trayectoria[n + 1]]++;
  return c;
}
/** Matriz estimada: cada fila del conteo dividida entre su suma (null si el estado no aparece). */
export const estimarMatriz = (conteo) => conteo.map((f) => { const s = f.reduce((a, b) => a + b, 0); return s > 0 ? f.map((v) => v / s) : null; });

// ----------------------------------------------------------------------
// Clasificación
// ----------------------------------------------------------------------
const positivo = (v) => v > 1e-12;
/**
 * Accesibilidad desde i por capas: capas[n] son los estados que se alcanzan por primera vez en n pasos
 * (capas[0] = [i], porque todo estado es accesible desde sí mismo con n = 0), y llegada[j] = [estado
 * desde el que se llegó, n].
 */
export function accesiblesDesde(P, i) {
  const m = P.length, n = new Array(m).fill(-1), llegada = new Array(m).fill(null), capas = [[i]];
  n[i] = 0;
  while (true) {
    const nueva = [];
    for (const a of capas[capas.length - 1]) for (let b = 0; b < m; b++)
      if (positivo(P[a][b]) && n[b] < 0) { n[b] = capas.length; llegada[b] = [a, capas.length]; nueva.push(b); }
    if (!nueva.length) break;
    capas.push(nueva);
  }
  return {capas, pasos: n, llegada, alcanzables: n.map((v) => v >= 0)};
}
/** Matriz de accesibilidad: A[i][j] = true si j es accesible desde i. */
export const matrizAccesibilidad = (P) => P.map((_, i) => accesiblesDesde(P, i).alcanzables);

/** Clases de comunicación, ordenadas por su primer estado, con su tipo y período. */
export function clasificar(P) {
  const m = P.length, A = matrizAccesibilidad(P), clase = new Array(m).fill(-1), clases = [];
  for (let i = 0; i < m; i++) {
    if (clase[i] >= 0) continue;
    const miembros = [];
    for (let j = 0; j < m; j++) if (A[i][j] && A[j][i]) { miembros.push(j); clase[j] = clases.length; }
    clases.push({miembros});
  }
  for (const c of clases) {
    c.salidas = [];
    for (const a of c.miembros) for (let b = 0; b < m; b++) if (positivo(P[a][b]) && !c.miembros.includes(b)) c.salidas.push([a, b]);
    c.cerrada = c.salidas.length === 0;
    c.recurrente = c.cerrada;                      // en una cadena finita
    c.absorbente = c.cerrada && c.miembros.length === 1;
    c.periodo = periodoClase(P, c.miembros);
  }
  const irreducible = clases.length === 1, aperiodica = irreducible && clases[0].periodo === 1;
  return {clases, claseDe: clase, accesibilidad: A, irreducible, aperiodica, ergodica: irreducible && aperiodica};
}

const mcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
export {mcd};
/**
 * Período de una clase con el recorrido por niveles: si nivel(b) es el número de pasos con que se llega a b
 * desde el primer estado de la clase, el período es el mcd de nivel(a) + 1 − nivel(b) en todos los arcos a → b
 * dentro de la clase. Una clase sin ningún arco interno (un estado de paso sin regreso) no tiene período: null.
 */
export function periodoClase(P, miembros) {
  const nivel = new Map([[miembros[0], 0]]), cola = [miembros[0]];
  let d = 0, arcos = 0;
  while (cola.length) {
    const a = cola.shift();
    for (const b of miembros) {
      if (!positivo(P[a][b])) continue;
      arcos++;
      if (!nivel.has(b)) { nivel.set(b, nivel.get(a) + 1); cola.push(b); }
      else d = mcd(d, nivel.get(a) + 1 - nivel.get(b));
    }
  }
  return arcos === 0 ? null : d;
}

/**
 * Como periodo del cuaderno: recorre n = 1, …, |S|, calcula Pⁿ y, si alguna entrada de la diagonal es positiva,
 * actualiza el mcd. Devuelve también la traza de cada n para dibujarla.
 */
export function periodoCuaderno(P) {
  const m = P.length, traza = [];
  let potencia = identidad(m), d = 0;
  for (let n = 1; n <= m; n++) {
    potencia = multiplicar(potencia, P);
    const diagonal = potencia.map((f, i) => f[i]), hay = diagonal.some(positivo), antes = d;
    if (hay) d = mcd(d, n);
    traza.push({n, diagonal, hay, mcdAntes: antes, mcd: d});
  }
  return {periodo: d, traza};
}
/** Para un estado i, los n ≤ nMax con p_ii^(n) > 0 y el mcd acumulado (la definición del período). */
export function regresos(P, i, nMax) {
  let potencia = identidad(P.length), d = 0;
  const lista = [];
  for (let n = 1; n <= nMax; n++) {
    potencia = multiplicar(potencia, P);
    const p = potencia[i][i];
    if (positivo(p)) d = mcd(d, n);
    lista.push({n, p, positivo: positivo(p), mcd: d});
  }
  return lista;
}

// ----------------------------------------------------------------------
// Tiempos de primera pasada (capítulo 3)
// ----------------------------------------------------------------------
/**
 * Quién llega a A. Para cada estado fuera de A: `alcanza` (A es accesible sin pasar por otro estado de A) y
 * `seguro` (llega a A con probabilidad 1: desde él, sin pasar por A, no se llega a ningún estado que no alcance A).
 * Los estados seguros forman un conjunto cerrado bajo Q, así que su sistema se puede resolver aparte.
 */
export function llegadaA(P, destino) {
  const m = P.length, enA = (k) => destino.includes(k), fuera = [...Array(m).keys()].filter((k) => !enA(k));
  const alcanza = new Array(m).fill(false);
  // Hacia atrás desde A: k alcanza A si tiene un arco a A o a un estado fuera de A que alcanza A
  let cambio = true;
  while (cambio) {
    cambio = false;
    for (const k of fuera) if (!alcanza[k] && P[k].some((v, l) => positivo(v) && (enA(l) || alcanza[l]))) { alcanza[k] = true; cambio = true; }
  }
  const trampa = fuera.filter((k) => !alcanza[k]), seguro = new Array(m).fill(false);
  for (const k of fuera) {
    // ¿Desde k, moviéndose fuera de A, se llega a una trampa?
    const visto = new Set([k]), cola = [k];
    let cae = trampa.includes(k);
    while (cola.length && !cae) {
      const a = cola.shift();
      for (const b of fuera) if (positivo(P[a][b]) && !visto.has(b)) { if (trampa.includes(b)) { cae = true; break; } visto.add(b); cola.push(b); }
    }
    seguro[k] = !cae;
  }
  return {fuera, alcanza, trampa, seguro};
}

/** El sistema de primera_pasada: Q = P sin las filas ni las columnas de A, y (I − Q) m = 1. */
export function sistemaPrimeraPasada(P, destino) {
  const fuera = [...P.keys()].filter((k) => !destino.includes(k));
  const Q = fuera.map((a) => fuera.map((b) => P[a][b]));
  const A = Q.map((f, r) => f.map((v, c) => (r === c ? 1 : 0) - v));
  return {fuera, Q, A, b: new Array(fuera.length).fill(1)};
}

/**
 * Como primera_pasada del cuaderno: m[i] = E[T_A | X_0 = i] para todo i, con el tiempo de regreso cuando i ∈ A.
 * Si algún estado fuera de A no llega a A con probabilidad 1, I − Q es singular (np.linalg.solve lanza
 * LinAlgError) y `singular` = true; aun así `m` trae el valor de cada estado, con Infinity donde la media no es finita.
 */
export function primeraPasada(P, destino) {
  const s = sistemaPrimeraPasada(P, destino), lleg = llegadaA(P, destino), m = new Array(P.length).fill(0);
  // La estructura dice si el sistema es singular; si no lo es, se resuelve sin umbral, como np.linalg.solve
  const singular = lleg.fuera.some((k) => !lleg.seguro[k]);
  let r = singular ? null : resolver(s.A, s.b, 0);
  if (!singular) s.fuera.forEach((k, q) => { m[k] = r.x[q]; });
  else {
    const seguros = s.fuera.filter((k) => lleg.seguro[k]);
    s.fuera.forEach((k) => { m[k] = Infinity; });
    if (seguros.length) {
      const A = seguros.map((a, r2) => seguros.map((b, c) => (r2 === c ? 1 : 0) - P[a][b]));
      r = resolver(A, new Array(seguros.length).fill(1), 0);
      if (r.x) seguros.forEach((k, q) => { m[k] = r.x[q]; });
    }
  }
  for (const i of destino) {
    let t = 1;
    for (const k of s.fuera) if (positivo(P[i][k])) t += P[i][k] * m[k];
    m[i] = t;
  }
  return {m, singular, ...s, llegada: lleg};
}

/**
 * P(T_A > n | X_0 = inicio) para n = 0, …, nMax. Si inicio está fuera de A es (Qⁿ 1)_inicio, como prob_no_llegar del
 * cuaderno; si está en A (tiempo de regreso), P(T_A > n) = Σ_{k ∉ A} p_inicio,k (Qⁿ⁻¹ 1)_k para n ≥ 1.
 */
export function probNoLlegar(P, destino, inicio, nMax) {
  const {fuera, Q} = sistemaPrimeraPasada(P, destino), pos = fuera.indexOf(inicio);
  let v = new Array(fuera.length).fill(1);
  const r = [1];
  for (let n = 1; n <= nMax; n++) {
    if (pos >= 0) { v = Q.map((f) => f.reduce((s, q, l) => s + q * v[l], 0)); r.push(v[pos]); }
    else { r.push(fuera.reduce((s, k, l) => s + P[inicio][k] * v[l], 0)); v = Q.map((f) => f.reduce((s, q, l) => s + q * v[l], 0)); }
  }
  return r;
}

/**
 * Como tiempo_hasta del cuaderno: un viaje desde inicio. Da el primer paso y, mientras no esté en A, sigue.
 * Devuelve {n, camino, us}. Si la cadena entra a un estado de `sinSalida` (desde el que no se llega a A) o pasan
 * maxPasos sin llegar, n = null. Con guardar = false no se guardan el camino ni los uniformes.
 */
export function tiempoHasta(P, inicio, destino, azar, {maxPasos = Infinity, sinSalida = [], guardar = true} = {}) {
  const us = [], camino = [inicio];
  let u = azar();
  let x = sortear(P[inicio], u), n = 1;
  if (guardar) { us.push(u); camino.push(x); }
  while (!destino.includes(x)) {
    if (n >= maxPasos || sinSalida.includes(x)) return {n: null, camino, us};
    u = azar();
    x = sortear(P[x], u);
    n += 1;
    if (guardar) { us.push(u); camino.push(x); }
  }
  return {n, camino, us};
}

/**
 * Tiempos de la urna de los Ehrenfest con N bolas (N par), exactos para N grande. El análisis del primer paso hacia
 * 0 se resuelve de arriba hacia abajo: si b_k es el tiempo medio para bajar de k a k − 1, la ecuación del estado k da
 * b_k = 1/p(k, k−1) + (p(k, k+1)/p(k, k−1)) b_{k+1}, con b_N = 1, y m(i, 0) = b_1 + … + b_i. Todos los términos son
 * positivos, así que no hay cancelaciones. Para «cualquiera de las dos urnas vacía» se usa la cadena plegada
 * y = min(X, N − X), que en N/2 baja con probabilidad 1.
 */
export function tiemposEhrenfest(N) {
  const bajada = (tope, abajo) => {
    const b = new Array(tope + 2).fill(0);
    for (let k = tope; k >= 1; k--) { const pa = abajo(k); b[k] = (1 + (1 - pa) * (k < tope ? b[k + 1] : 0)) / pa; }
    return b;
  };
  const suma = (b, i) => b.slice(1, i + 1).reduce((s, v) => s + v, 0);
  const h = N / 2, b0 = bajada(N, (k) => k / N), b1 = bajada(h, (k) => (k === h ? 1 : k / N));
  let comb = 1;
  for (let k = 1; k <= h; k++) comb = (comb * (N - h + k)) / k;
  return {N, vacia: 2 ** N, mitad: 2 ** N / comb, mitadHastaVacia: suma(b0, h), mitadHastaUna: suma(b1, h), desdeHastaVacia: (i) => suma(b0, i)};
}

// ----------------------------------------------------------------------
// Cadenas absorbentes (capítulo 4)
// ----------------------------------------------------------------------
/** Inversa por Gauss-Jordan con pivoteo parcial, como np.linalg.inv. Devuelve null si un pivote se anula. */
export function invertir(A, tolerancia = 1e-13) {
  const n = A.length, M = A.map((f, i) => [...f, ...identidad(n)[i]]);
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) <= tolerancia) return null;
    [M[c], M[p]] = [M[p], M[c]];
    const piv = M[c][c];
    for (let k = 0; k < 2 * n; k++) M[c][k] /= piv;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r][c];
      if (f !== 0) for (let k = 0; k < 2 * n; k++) M[r][k] -= f * M[c][k];
    }
  }
  return M.map((f) => f.slice(n));
}
const porVector = (A, v) => A.map((f) => f.reduce((s, a, j) => s + a * v[j], 0));

/** Estados absorbentes de P: los a con p_aa = 1. */
export const absorbentesDe = (P) => P.map((f, a) => a).filter((a) => Math.abs(P[a][a] - 1) < 1e-12);

/**
 * Forma canónica: los transitorios primero (en el orden del caso) y los absorbentes después.
 * `orden[q]` es el estado original que queda en la posición q. `absorbente` dice si la cadena es absorbente
 * (hay algún estado absorbente y desde todos se llega a uno con probabilidad 1); si no, I − Q es singular.
 */
export function formaCanonica(P) {
  const absorbentes = absorbentesDe(P), transitorios = P.map((f, i) => i).filter((i) => !absorbentes.includes(i));
  const orden = [...transitorios, ...absorbentes];
  const Pc = orden.map((a) => orden.map((b) => P[a][b]));
  const Q = transitorios.map((a) => transitorios.map((b) => P[a][b]));
  const R = transitorios.map((a) => absorbentes.map((b) => P[a][b]));
  const llegada = absorbentes.length ? llegadaA(P, absorbentes) : null;
  const absorbente = absorbentes.length > 0 && transitorios.every((k) => llegada.seguro[k]);
  return {transitorios, absorbentes, orden, Pc, Q, R, llegada, absorbente};
}

/** Une Q y R en la matriz canónica [[Q, R], [0, I]]. */
export function matrizCanonica(Q, R) {
  const k = Q.length, r = R[0] ? R[0].length : 0;
  return [...Q.map((f, i) => [...f, ...R[i]]), ...Array.from({length: r}, (_, a) => [...new Array(k).fill(0), ...identidad(r)[a]])];
}

/**
 * Como analisis_absorbente del cuaderno: N = (I − Q)⁻¹, B = N R, t = N 1, varianza = (2N − I) t − t² y, si hay
 * costos, g = N c. Si la cadena no es absorbente (algún transitorio no llega a un absorbente con probabilidad 1),
 * I − Q es singular, np.linalg.inv lanza LinAlgError y aquí se devuelve singular = true.
 */
export function analisisAbsorbente(Q, R, costos = null) {
  const k = Q.length, r = R[0] ? R[0].length : 0;
  const IQ = Q.map((f, i) => f.map((v, j) => (i === j ? 1 : 0) - v));
  // La singularidad se decide por la estructura, como en primeraPasada
  const P = matrizCanonica(Q, R), absorbentes = Array.from({length: r}, (_, a) => k + a);
  const lleg = r ? llegadaA(P, absorbentes) : null;
  const singular = !r || Array.from({length: k}, (_, i) => i).some((i) => !lleg.seguro[i]);
  if (singular) return {IQ, singular: true, llegada: lleg};
  const N = invertir(IQ, 0);
  const B = N.map((f) => R[0].map((_, a) => f.reduce((s, v, j) => s + v * R[j][a], 0)));
  const t = porVector(N, new Array(k).fill(1));
  const dosN = N.map((f, i) => f.map((v, j) => 2 * v - (i === j ? 1 : 0)));
  const varianza = porVector(dosN, t).map((v, i) => v - t[i] ** 2);
  const res = {IQ, N, B, t, var: varianza, singular: false, llegada: lleg};
  if (costos) res.g = porVector(N, costos);
  return res;
}

/** P(T > n | X_0 = i) = (Qⁿ 1)_i para n = 0, …, nMax (i es la posición entre los transitorios). */
export function sobrevivencia(Q, i, nMax) {
  let v = new Array(Q.length).fill(1);
  const r = [1];
  for (let n = 1; n <= nMax; n++) { v = porVector(Q, v); r.push(v[i]); }
  return r;
}

/** I + Q + … + Qⁿ, fila i, para n = 0, …, nMax: las sumas parciales que convergen a la fila i de N. */
export function sumasParciales(Q, i, nMax) {
  const k = Q.length;
  let fila = identidad(k)[i];
  const suma = [...fila], r = [[...suma]];
  for (let n = 1; n <= nMax; n++) {
    fila = Q[0].map((_, j) => fila.reduce((s, v, l) => s + v * Q[l][j], 0));
    for (let j = 0; j < k; j++) suma[j] += fila[j];
    r.push([...suma]);
  }
  return r;
}

/** Como ruina del cuaderno: Q y R de la ruina del jugador (transitorios 1, …, meta − 1; absorbentes 0 y meta). */
export function ruina(meta, p) {
  const k = meta - 1, Q = Array.from({length: k}, () => new Array(k).fill(0)), R = Array.from({length: k}, () => [0, 0]);
  for (let i = 1; i < meta; i++) {
    const fila = i - 1;
    if (i + 1 < meta) Q[fila][fila + 1] = p; else R[fila][1] = p;
    if (i - 1 > 0) Q[fila][fila - 1] = 1 - p; else R[fila][0] = 1 - p;
  }
  return {Q, R};
}

/**
 * Probabilidad de llegar a la meta G antes que a 0 desde i y número esperado de rondas, con las fórmulas cerradas
 * del ejemplo 1: h_i = (1 − ρ^i)/(1 − ρ^G) y t_i = i/(q − p) − (G/(q − p)) h_i, con ρ = q/p; si p = q, i/G e i(G − i).
 */
export function ruinaCerrada(i, G, p) {
  if (p <= 0) return {h: 0, t: i};
  if (p >= 1) return {h: 1, t: G - i};
  const q = 1 - p;
  if (Math.abs(p - q) < 1e-12) return {h: i / G, t: i * (G - i)};
  const rho = q / p;
  // Para ρ > 1 grande se divide por ρ^G para no desbordar
  const h = rho > 1 ? (rho ** (i - G) - rho ** -G) / (rho ** (i - G) - rho ** -G + 1 - rho ** (i - G)) : (1 - rho ** i) / (1 - rho ** G);
  return {h, t: i / (q - p) - (G / (q - p)) * h};
}

/**
 * Como jugar del cuaderno: apuesta una unidad por ronda mientras 0 < capital < meta; si U < p gana la ronda.
 * Devuelve {gano, rondas, camino, us}; con guardar = false no guarda el camino ni los uniformes. Con `visitas` (un arreglo
 * indexado por el capital) suma las visitas a cada capital antes de cada ronda, las que cuenta N.
 */
export function jugar(capital, meta, p, azar, {guardar = true, maxRondas = Infinity, visitas = null} = {}) {
  const camino = [capital], us = [];
  let rondas = 0;
  while (0 < capital && capital < meta) {
    if (visitas) visitas[capital] += 1;
    if (rondas >= maxRondas) return {gano: null, rondas, camino, us};
    const u = azar();
    if (u < p) capital += 1; else capital -= 1;
    rondas += 1;
    if (guardar) { camino.push(capital); us.push(u); }
  }
  return {gano: capital === meta, rondas, camino, us, capital};
}

/**
 * Como simular_pieza del cuaderno: desde la posición `inicio` (entre los transitorios), sortea con la fila de [Q R]
 * mientras el estado sea transitorio (estado < k). Devuelve {final (posición del absorbente), operaciones, camino, us}.
 * Con `visitas` (un arreglo de largo k) suma las visitas a cada transitorio; con `sinSalida` se corta si entra a un
 * estado desde el que no se llega a un absorbente (final = null).
 */
export function simularPieza(Q, R, inicio, azar, {guardar = true, maxPasos = Infinity, sinSalida = [], visitas = null} = {}) {
  const k = Q.length, camino = [inicio], us = [];
  let estado = inicio, operaciones = 0;
  while (estado < k) {
    if (visitas) visitas[estado] += 1;
    if (operaciones >= maxPasos || sinSalida.includes(estado)) return {final: null, operaciones, camino, us};
    const u = azar();
    estado = sortear([...Q[estado], ...R[estado]], u);
    operaciones += 1;
    if (guardar) { camino.push(estado); us.push(u); }
  }
  return {final: estado - k, operaciones, camino, us};
}

/** La línea del ejemplo 3 del capítulo 4: estados M, I, R; absorbentes aprobada y desecho. */
export const LINEA = {
  Q: [[0, 0.95, 0], [0, 0, 0.15], [0, 0.9, 0]],
  R: [[0, 0.05], [0.8, 0.05], [0, 0.1]],
  costos: [20, 5, 12], material: 50, precio: 120, piezasDia: 200,
};

/**
 * Como linea_con_limite del cuaderno: la línea con el estado ampliado (M, I0, R1, I1, …, I_max). Además de los
 * argumentos del cuaderno se pueden cambiar la probabilidad de que el reproceso dañe la pieza (0,10 en el cuaderno)
 * y el costo del reproceso (12).
 */
export function lineaConLimite(probReproceso = 0.15, maxReprocesos = 2, {dano = 0.1, costoReproceso = 12} = {}) {
  const nombres = ["M"];
  for (let r = 0; r <= maxReprocesos; r++) { nombres.push(`I${r}`); if (r < maxReprocesos) nombres.push(`R${r + 1}`); }
  const k = nombres.length, Q = Array.from({length: k}, () => new Array(k).fill(0)), R = Array.from({length: k}, () => [0, 0]);
  const costos = new Array(k).fill(0), pos = Object.fromEntries(nombres.map((n, i) => [n, i]));
  Q[0][pos.I0] = 0.95; R[0][1] = 0.05; costos[0] = 20;
  for (let r = 0; r <= maxReprocesos; r++) {
    const i = pos[`I${r}`];
    costos[i] = 5; R[i][0] = 0.8;
    if (r < maxReprocesos) {
      Q[i][pos[`R${r + 1}`]] = probReproceso;
      R[i][1] = 1 - 0.8 - probReproceso;
      const j = pos[`R${r + 1}`];
      costos[j] = costoReproceso;
      Q[j][pos[`I${r + 1}`]] = 1 - dano;
      R[j][1] = dano;
    } else R[i][1] = 1 - 0.8;
  }
  return {nombres, Q, R, costos};
}

/** La línea sin límite con los mismos datos que lineaConLimite. */
export function lineaSinLimite(probReproceso = 0.15, {dano = 0.1, costoReproceso = 12} = {}) {
  return {nombres: ["M", "I", "R"], Q: [[0, 0.95, 0], [0, 0, probReproceso], [0, 1 - dano, 0]],
    R: [[0, 0.05], [0.8, 1 - 0.8 - probReproceso], [0, dano]], costos: [20, 5, costoReproceso]};
}

/** Como resumen_linea: P(aprobada), costo por pieza que entra y por pieza aprobada, desde M; y el margen diario. */
export function resumenLinea(Q, R, costos) {
  const r = analisisAbsorbente(Q, R, costos), p = r.B[0][0], costo = LINEA.material + r.g[0];
  return {p, costo, costoAprobada: costo / p, margen: LINEA.piezasDia * (p * LINEA.precio - costo), N: r.N};
}
