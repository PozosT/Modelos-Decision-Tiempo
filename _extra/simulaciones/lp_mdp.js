// lp_mdp.js — el motor del capítulo 7, sin dibujo: un simplex pequeño, las funciones lp_primal, lp_dual y
// ocupacion_politica del cuaderno, los vértices del programa de dos estados y la simulación de una política
// aleatorizada. El cuaderno resuelve los programas con PuLP (CBC); aquí los resuelve el simplex, y
// prueba_lp_mdp.mjs comprueba que los resultados coinciden.
import {resolver} from "./cadenas.js";
import {sortear} from "./comun.js";

const TOL = 1e-9;

// ----------------------------------------------------------------------
// El simplex
// ----------------------------------------------------------------------
/**
 * max cᵀx  s. a.  Aub x ≤ bub,  Aeq x = beq,  x ≥ 0, con el método de dos fases y la regla de Bland (no cicla).
 * Devuelve {estado: "Optimal" | "Infeasible" | "Unbounded", x, valor, duales, base}. `duales` tiene un precio por
 * restricción, primero las ≤ y después las =: la derivada del valor óptimo respecto de su lado derecho, como el
 * atributo `pi` de PuLP.
 */
export function simplex({c, Aub = [], bub = [], Aeq = [], beq = []}) {
  const n = c.length, mU = Aub.length, mE = Aeq.length, m = mU + mE;
  const filas = [...Aub.map((f) => [...f]), ...Aeq.map((f) => [...f])], b = [...bub, ...beq];
  const signo = b.map((v) => (v < 0 ? -1 : 1));
  // Columnas: las n originales, una holgura por fila ≤ y una artificial por cada fila que no tiene base inicial.
  const necesitaArt = filas.map((_, i) => i >= mU || signo[i] < 0);
  const nArt = necesitaArt.filter(Boolean).length, N = n + mU + nArt;
  const M = filas.map((f, i) => {
    const fila = new Array(N).fill(0);
    for (let j = 0; j < n; j++) fila[j] = signo[i] * f[j];
    if (i < mU) fila[n + i] = signo[i];
    return fila;
  });
  const base = new Array(m), esArt = new Array(N).fill(false);
  let k = n + mU;
  for (let i = 0; i < m; i++) {
    if (necesitaArt[i]) { M[i][k] = 1; esArt[k] = true; base[i] = k; k++; } else base[i] = n + i;
  }
  const M0 = M.map((f) => [...f]), b0 = b.map((v, i) => signo[i] * v);
  const T = M.map((f, i) => [...f, b0[i]]);

  function pivotar(r, col) {
    const p = T[r][col];
    for (let j = 0; j <= N; j++) T[r][j] /= p;
    for (let i = 0; i < m; i++) {
      if (i === r || Math.abs(T[i][col]) < 1e-15) continue;
      const f = T[i][col];
      for (let j = 0; j <= N; j++) T[i][j] -= f * T[r][j];
    }
    base[r] = col;
  }
  /** Maximiza costosᵀx sobre la tabla actual; `puede(j)` dice qué columnas pueden entrar. */
  function iterar(costos, puede) {
    for (let vuelta = 0; vuelta < 5000; vuelta++) {
      let entra = -1;
      for (let j = 0; j < N && entra < 0; j++) {
        if (!puede(j) || base.includes(j)) continue;
        let d = costos[j];
        for (let i = 0; i < m; i++) d -= costos[base[i]] * T[i][j];
        if (d > TOL) entra = j;
      }
      if (entra < 0) return "optimo";
      let sale = -1, mejor = Infinity;
      for (let i = 0; i < m; i++) {
        if (T[i][entra] <= TOL) continue;
        const razon = T[i][N] / T[i][entra];
        if (razon < mejor - 1e-12 || (Math.abs(razon - mejor) <= 1e-12 && base[i] < base[sale])) { mejor = razon; sale = i; }
      }
      if (sale < 0) return "no acotado";
      pivotar(sale, entra);
    }
    throw new Error("el simplex no terminó");
  }

  // Fase 1: llevar a cero las artificiales.
  if (nArt) {
    iterar(esArt.map((a) => (a ? -1 : 0)), () => true);
    const suma = base.reduce((t, j, i) => t + (esArt[j] ? T[i][N] : 0), 0);
    if (suma > 1e-7) return {estado: "Infeasible", x: null, valor: NaN, duales: null, base: null};
    // Sacar de la base las artificiales que quedaron en cero, si se puede.
    for (let i = 0; i < m; i++) {
      if (!esArt[base[i]]) continue;
      const col = T[i].findIndex((v, j) => j < N && !esArt[j] && Math.abs(v) > 1e-9);
      if (col >= 0) pivotar(i, col);
    }
  }
  // Fase 2
  const costos = new Array(N).fill(0);
  for (let j = 0; j < n; j++) costos[j] = c[j];
  if (iterar(costos, (j) => !esArt[j]) === "no acotado") return {estado: "Unbounded", x: null, valor: NaN, duales: null, base: null};
  const x = new Array(n).fill(0);
  base.forEach((j, i) => { if (j < n) x[j] = T[i][N]; });
  // Precios: y resuelve Bᵀy = c_B con las columnas originales de la base; se devuelve con la orientación del usuario.
  const Bt = base.map((_, i) => base.map((j) => M0[i][j]));
  const BT = Bt[0].map((_, j) => Bt.map((f) => f[j]));
  const y = resolver(BT, base.map((j) => costos[j])).x;
  const duales = y.map((v, i) => signo[i] * v + 0);
  return {estado: "Optimal", x, valor: x.reduce((t, v, j) => t + v * c[j], 0), duales, base: [...base]};
}

// ----------------------------------------------------------------------
// Las funciones del cuaderno
// ----------------------------------------------------------------------
const esFactible = (retornos, s, a) => !Number.isNaN(retornos[s][a]);
/** Los pares factibles en el orden del cuaderno: por estado y, dentro de cada uno, por decisión. */
export const paresFactibles = (retornos) => retornos.flatMap((f, s) => f.map((v, a) => (Number.isNaN(v) ? null : [s, a])).filter(Boolean));

/** Los coeficientes de la restricción (s, a) del primal: V(s) − γ Σ P(s′ | s, a) V(s′) ≥ r(s, a). */
export function filaPrimal(matrices, gamma, s, a) {
  const fila = matrices[a][s].map((p) => -gamma * p);
  fila[s] += 1;
  return fila;
}

/**
 * Como lp_dual: max Σ r x s. a. Σ_a x(j, a) − γ Σ_{s,a} P(j | s, a) x(s, a) = c(j) y las restricciones extra
 * Σ d(s, a) x(s, a) ≤ tope. Devuelve {X, valor, estado, precios, flujo}; `flujo` son los precios de las
 * ecuaciones de flujo, que son el V* del primal.
 */
export function lpDual(matrices, retornos, gamma, pesos, extras = []) {
  const S = retornos.length, A = retornos[0].length, pares = paresFactibles(retornos);
  const Aeq = Array.from({length: S}, (_, j) => pares.map(([s, a]) => (s === j ? 1 : 0) - gamma * matrices[a][s][j]));
  const Aub = extras.map(({d}) => pares.map(([s, a]) => d[s][a]));
  const res = simplex({c: pares.map(([s, a]) => retornos[s][a]), Aub, bub: extras.map((e) => e.tope), Aeq, beq: [...pesos]});
  const X = Array.from({length: S}, () => new Array(A).fill(0));
  if (res.estado !== "Optimal") return {X, valor: NaN, estado: res.estado, precios: extras.map(() => NaN), flujo: null};
  pares.forEach(([s, a], k) => { X[s][a] = Math.max(res.x[k], 0); });
  return {X, valor: res.valor, estado: res.estado, precios: res.duales.slice(0, extras.length), flujo: res.duales.slice(extras.length)};
}

/**
 * Como lp_primal: min Σ c(s) V(s) s. a. V(s) − γ Σ P V ≥ r(s, a). Devuelve {V, politica, duales, holguras}.
 * El simplex resuelve el dual (las variables V son libres de signo); V sale de los precios de sus ecuaciones de
 * flujo y los precios del primal son las x(s, a). La política es, en cada estado, la decisión de menor holgura,
 * la primera en un empate, como en el cuaderno.
 */
export function lpPrimal(matrices, retornos, gamma, pesos) {
  const S = retornos.length, A = retornos[0].length;
  const d = lpDual(matrices, retornos, gamma, pesos);
  const V = d.flujo;
  const holguras = retornos.map((f, s) => f.map((r, a) => (Number.isNaN(r) ? NaN : filaPrimal(matrices, gamma, s, a).reduce((t, c, j) => t + c * V[j], 0) - r)));
  const politica = holguras.map((f) => { let mejor = Infinity, p = 0; f.forEach((h, a) => { if (!Number.isNaN(h) && h < mejor) { mejor = h; p = a; } }); return p; });
  const duales = d.X.map((f, s) => f.map((x, a) => (esFactible(retornos, s, a) ? x : NaN)));
  return {V, politica, duales, holguras, valor: d.valor, S, A};
}

/** Como ocupacion_politica: resuelve y = c + γ yᵀP^π para una política determinista. */
export function ocupacionPolitica(matrices, gamma, politica, inicial) {
  const n = politica.length;
  const P = politica.map((a, s) => matrices[a][s]);
  const At = Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => (i === j ? 1 : 0) - gamma * P[j][i]));
  return resolver(At, [...inicial]).x;
}

/** La medida de ocupación de una política aleatorizada π(a | s): y como arriba con P^π = Σ_a π(a | s) P^a, y x(s, a) = y(s) π(a | s). */
export function ocupacionAleatoria(matrices, gamma, pi, inicial) {
  const n = pi.length;
  const P = pi.map((f, s) => matrices[0][s].map((_, j) => f.reduce((t, q, a) => t + q * matrices[a][s][j], 0)));
  const At = Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => (i === j ? 1 : 0) - gamma * P[j][i]));
  const y = resolver(At, [...inicial]).x;
  return {y, X: pi.map((f, s) => f.map((q) => y[s] * q))};
}

/** π(a | s) = x(s, a) / Σ_a x(s, a); null en los estados que no se visitan (el cuaderno da NaN). */
export const politicaDeX = (X) => X.map((f) => { const t = f.reduce((u, v) => u + v, 0); return t > 1e-12 ? f.map((v) => v / t) : null; });

// ----------------------------------------------------------------------
// La cafetería en el plano
// ----------------------------------------------------------------------
/**
 * Los cortes de cada par de rectas del primal de dos estados, como la tabla del libro: {pares: [k1, k2],
 * punto, politica (si las rectas son de estados distintos) o null, violadas, objetivo}.
 */
export function verticesPrimal(matrices, retornos, gamma, pesos = [1, 1]) {
  const pares = paresFactibles(retornos), filas = pares.map(([s, a]) => filaPrimal(matrices, gamma, s, a)), out = [];
  for (let i = 0; i < pares.length; i++) for (let j = i + 1; j < pares.length; j++) {
    const [a1, b1] = filas[i], [a2, b2] = filas[j], det = a1 * b2 - a2 * b1;
    if (Math.abs(det) < 1e-12) { out.push({pares: [i, j], punto: null, politica: null, violadas: [], objetivo: NaN, paralelas: true}); continue; }
    const r1 = retornos[pares[i][0]][pares[i][1]], r2 = retornos[pares[j][0]][pares[j][1]];
    const punto = [(r1 * b2 - r2 * b1) / det, (a1 * r2 - a2 * r1) / det];
    const violadas = pares.map((p, k) => k).filter((k) => filas[k][0] * punto[0] + filas[k][1] * punto[1] < retornos[pares[k][0]][pares[k][1]] - 1e-9);
    const distintos = pares[i][0] !== pares[j][0];
    const politica = distintos ? (pares[i][0] === 0 ? [pares[i][1], pares[j][1]] : [pares[j][1], pares[i][1]]) : null;
    out.push({pares: [i, j], punto, politica, violadas, objetivo: pesos[0] * punto[0] + pesos[1] * punto[1], paralelas: false});
  }
  return out;
}

// ----------------------------------------------------------------------
// Simulación de una política aleatorizada (simular_politica del cuaderno)
// ----------------------------------------------------------------------
/**
 * Como simular_politica, con un sorteo por intervalos igual al de np.random.choice: la decisión es la primera a
 * con U < π(0 | s) + … + π(a | s), y el estado siguiente igual con la fila de la matriz. `azar()` da los uniformes.
 * Devuelve {retornos, fallas} por transformador; `cuenta(s)` dice qué se acumula (por omisión, s = último estado).
 */
export function simularPolitica(pi, nSim, azar, {matrices, retornos, gamma}, meses = 200, cuenta = (s) => s === retornos.length - 1) {
  const R = new Array(nSim).fill(0), F = new Array(nSim).fill(0);
  for (let k = 0; k < nSim; k++) {
    let s = 0, desc = 1;
    for (let t = 0; t < meses; t++) {
      const a = sortear(pi[s], azar());
      R[k] += desc * retornos[s][a];
      if (cuenta(s)) F[k] += desc;
      s = sortear(matrices[a][s], azar());
      desc *= gamma;
    }
  }
  return {retornos: R, fallas: F};
}

/** La trayectoria de un episodio desde un estado sorteado con `inicial`, con el aporte γ^t de cada período (para contar visitas descontadas). */
export function visitasDescontadas(matrices, gamma, politica, inicial, azar, periodos) {
  let s = sortear(inicial, azar()), desc = 1;
  const pasos = [];
  for (let t = 0; t < periodos; t++) {
    pasos.push({t, s, a: politica[s], peso: desc});
    s = sortear(matrices[politica[s]][s], azar());
    desc *= gamma;
  }
  return pasos;
}
