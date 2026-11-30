// mc_td.js — los dos problemas del capítulo 9, sin dibujo, para las simulaciones y sus pruebas.
// Herramienta de corte (Monte Carlo de primera visita y de cada visita) y ferretería con la
// política (3, 0, 0, 0) (TD(0) y Monte Carlo con retornos truncados). Réplica de las funciones
// paso_herramienta, generar_episodio, retornos_acumulados, evaluar_mc, valor_exacto_herramienta,
// paso_ferreteria, td0 y mc_truncado del cuaderno, con el sorteo por intervalos de comun.js.

import {sortear, generador} from "./comun.js";

export const GAMMA = 0.9;

// ----------------------------------------------------------------------
// Herramienta de corte
// ----------------------------------------------------------------------
export const ESTADOS_H = ["N", "U", "G", "R"];
export const TERMINAL = 3;
export const UTILIDAD = [10, 8, 3];
export const P_USO = [
  [0.5, 0.5, 0.0, 0.0],
  [0.0, 0.5, 0.4, 0.1],
  [0.0, 0.0, 0.4, 0.6],
];
export const POLITICAS_H = [
  {nombre: "Usar hasta que se rompa", decisiones: [0, 0, 0]},
  {nombre: "Retirar al llegar a gastada", decisiones: [0, 0, 1]},
  {nombre: "Retirar al llegar a usada", decisiones: [0, 1, 1]},
];
/** Uniformes que reproducen los tres episodios del cálculo a mano del capítulo 9 (N N U U G, N U G G y N N N U U U). */
export const U_LIBRO_H = [
  [0.21, 0.64, 0.37, 0.72, 0.85],
  [0.58, 0.66, 0.15, 0.77],
  [0.12, 0.44, 0.91, 0.30, 0.08, 0.96],
];

/** Un día de la herramienta: con el uniforme u devuelve {retorno, siguiente}. Retirar no usa u. */
export function pasoHerramienta(estado, decision, u) {
  if (decision === 1) return {retorno: 0, siguiente: TERMINAL};
  const siguiente = sortear(P_USO[estado], u);
  return {retorno: UTILIDAD[estado] - (siguiente === TERMINAL ? 20 : 0), siguiente};
}

/** Episodio desde una herramienta nueva. `uniforme()` entrega el siguiente U. */
export function generarEpisodio(decisiones, uniforme, estadoInicial = 0) {
  const pasos = [];
  let estado = estadoInicial;
  while (estado !== TERMINAL) {
    const decision = decisiones[estado];
    const u = decision === 0 ? uniforme() : null;
    const {retorno, siguiente} = pasoHerramienta(estado, decision, u);
    pasos.push({t: pasos.length, estado, decision, u, siguiente, retorno});
    estado = siguiente;
    if (pasos.length > 10000) break;
  }
  return pasos;
}

/** G_t = r_{t+1} + γ G_{t+1}, desde el final. */
export function retornosAcumulados(retornos, gamma = GAMMA) {
  const G = new Array(retornos.length + 1).fill(0);
  for (let t = retornos.length - 1; t >= 0; t--) G[t] = retornos[t] + gamma * G[t + 1];
  return G.slice(0, retornos.length);
}

/**
 * Actualización de Monte Carlo con un episodio (promedio incremental). Modifica V y N y devuelve
 * el detalle de cada visita: {t, estado, G, usada, n, antes, despues}.
 */
export function actualizarMC(V, N, pasos, primeraVisita) {
  const G = retornosAcumulados(pasos.map((p) => p.retorno));
  const visto = new Set(), detalle = [];
  pasos.forEach((p, t) => {
    const s = p.estado;
    if (primeraVisita && visto.has(s)) { detalle.push({t, estado: s, G: G[t], usada: false}); return; }
    visto.add(s);
    const antes = V[s];
    N[s] += 1;
    V[s] = V[s] + (G[t] - V[s]) / N[s];
    detalle.push({t, estado: s, G: G[t], usada: true, n: N[s], antes, despues: V[s]});
  });
  return {G, detalle};
}

/** Igual que evaluar_mc del cuaderno: devuelve {V, N, historia}. */
export function evaluarMC(episodios, primeraVisita = true) {
  const V = [0, 0, 0], N = [0, 0, 0], historia = [];
  for (const pasos of episodios) { actualizarMC(V, N, pasos, primeraVisita); historia.push([...V]); }
  return {V, N, historia};
}

/** Resuelve A x = b (eliminación de Gauss con pivoteo parcial). */
export function resolver(A, b) {
  const n = b.length, M = A.map((fila, i) => [...fila, b[i]]);
  for (let k = 0; k < n; k++) {
    let p = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[p][k])) p = i;
    [M[k], M[p]] = [M[p], M[k]];
    for (let i = k + 1; i < n; i++) {
      const f = M[i][k] / M[k][k];
      for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = s / M[i][i];
  }
  return x;
}

/** Valor exacto de una política de la herramienta (con el modelo), como valor_exacto_herramienta. */
export function valorExactoHerramienta(decisiones, gamma = GAMMA) {
  const A = [], b = [];
  for (let s = 0; s < 3; s++) {
    const fila = [0, 0, 0];
    fila[s] = 1;
    let r = 0;
    if (decisiones[s] === 0) {
      for (let j = 0; j < 3; j++) fila[j] -= gamma * P_USO[s][j];
      r = UTILIDAD[s] - 20 * P_USO[s][TERMINAL];
    }
    A.push(fila); b.push(r);
  }
  return resolver(A, b);
}

// ----------------------------------------------------------------------
// Ferretería con la política (3, 0, 0, 0)
// ----------------------------------------------------------------------
export const PROB_DEMANDA = [0.3, 0.5, 0.2];
export const POLITICA_F = [3, 0, 0, 0];
/** Uniformes que dan las demandas 1, 2, 0, 1, 1, 2 del cálculo a mano del capítulo 9. */
export const U_LIBRO_F = [0.55, 0.91, 0.12, 0.47, 0.63, 0.86];

export const demandaDe = (u) => sortear(PROB_DEMANDA, u);

/** Un día de la ferretería con la demanda d: {pedido, disponible, retorno, siguiente}. */
export function pasoFerreteria(estado, demanda) {
  const pedido = POLITICA_F[estado], y = estado + pedido;
  const sobrante = Math.max(y - demanda, 0), faltante = Math.max(demanda - y, 0);
  return {pedido, disponible: y, sobrante, faltante, retorno: -(pedido + sobrante + 4 * faltante), siguiente: sobrante};
}

/** Un paso de TD(0): modifica V y devuelve el detalle. */
export function pasoTD(V, estado, demanda, alfa, gamma = GAMMA) {
  const dia = pasoFerreteria(estado, demanda);
  const antes = V[estado], vSig = V[dia.siguiente];
  const delta = dia.retorno + gamma * vSig - antes;
  V[estado] = antes + alfa * delta;
  return {...dia, estado, demanda, vSig, antes, delta, despues: V[estado]};
}

/** Como td0 del cuaderno: devuelve {V, historia} con V cada `cada` días. */
export function td0(demandas, alfa, {Vinicial = -20, estadoInicial = 0, cada = 200} = {}) {
  const V = [Vinicial, Vinicial, Vinicial, Vinicial], historia = [];
  let estado = estadoInicial;
  for (let t = 0; t < demandas.length; t++) {
    estado = pasoTD(V, estado, demandas[t], alfa).siguiente;
    if ((t + 1) % cada === 0) historia.push([...V]);
  }
  return {V, historia};
}

/**
 * Como mc_truncado del cuaderno: episodios de H días que empiezan por turnos en 0, 1, 2 y 3,
 * con las demandas en orden. Devuelve {V, N, historia, episodios}, con V cada `cada` días.
 */
export function mcTruncado(demandas, {H = 40, cada = 200} = {}) {
  const V = [0, 0, 0, 0], N = [0, 0, 0, 0], historia = [], episodios = [];
  let t = 0, inicial = 0;
  while (t + H <= demandas.length) {
    let estado = inicial, G = 0;
    for (let k = 0; k < H; k++) {
      const dia = pasoFerreteria(estado, demandas[t]);
      G += GAMMA ** k * dia.retorno;
      estado = dia.siguiente;
      t++;
      if (t % cada === 0) historia.push([...V]);
    }
    N[inicial] += 1;
    V[inicial] += (G - V[inicial]) / N[inicial];
    episodios.push({inicial, G, fin: t});
    inicial = (inicial + 1) % 4;
  }
  return {V, N, historia, episodios};
}

/** Valor exacto de la política (3, 0, 0, 0) con el modelo. */
export function valorExactoFerreteria(gamma = GAMMA) {
  const A = [], b = [];
  for (let s = 0; s < 4; s++) {
    const fila = [0, 0, 0, 0];
    fila[s] = 1;
    let r = 0;
    for (let d = 0; d < 3; d++) {
      const dia = pasoFerreteria(s, d);
      r += PROB_DEMANDA[d] * dia.retorno;
      fila[dia.siguiente] -= gamma * PROB_DEMANDA[d];
    }
    A.push(fila); b.push(r);
  }
  return resolver(A, b);
}

/** Raíz del error cuadrático medio entre una estimación y el valor exacto. */
export function errorRMS(V, exacto) {
  let s = 0;
  for (let i = 0; i < exacto.length; i++) s += (V[i] - exacto[i]) ** 2;
  return Math.sqrt(s / exacto.length);
}

/**
 * Traza día por día de mcTruncado, para dibujarla: en cada día, el episodio de Monte Carlo en
 * curso, su estado, el retorno truncado acumulado y, si el episodio termina, la actualización.
 */
export function trazaMCTruncado(demandas, H = 40) {
  const V = [0, 0, 0, 0], N = [0, 0, 0, 0], dias = [];
  let inicial = 0, estado = 0, G = 0, k = 0, episodio = 0;
  for (let t = 0; t + (H - k) <= demandas.length || k > 0; t++) {
    if (t >= demandas.length) break;
    if (k === 0) { estado = inicial; G = 0; }
    const dia = pasoFerreteria(estado, demandas[t]);
    G += GAMMA ** k * dia.retorno;
    const registro = {t, episodio, k, inicial, estado, demanda: demandas[t], retorno: dia.retorno, siguiente: dia.siguiente, G, termina: k === H - 1};
    estado = dia.siguiente;
    k++;
    if (k === H) {
      N[inicial] += 1;
      registro.antes = V[inicial];
      V[inicial] += (G - V[inicial]) / N[inicial];
      registro.despues = V[inicial];
      registro.n = N[inicial];
      inicial = (inicial + 1) % 4;
      k = 0;
      episodio++;
    }
    registro.V = [...V];
    registro.N = [...N];
    dias.push(registro);
  }
  return dias;
}

/**
 * Laboratorio: repite el experimento del capítulo con `repeticiones` secuencias de demanda
 * (semillas semilla, semilla + 1, ...). En cada repetición, todos los métodos usan la misma
 * secuencia. Devuelve, por método, el error cada `cada` días y la estimación final de cada repetición.
 */
export function laboratorioTDMC({alfas = [0.02, 0.1, 0.3], conMC = true, H = 40, dias = 20000, repeticiones = 30, semilla = 1, V0 = -20, cada = 100} = {}) {
  const exacto = valorExactoFerreteria();
  const metodos = alfas.map((alfa) => ({tipo: "td", alfa, nombre: `TD(0), α = ${String(alfa).replace(".", ",")}`, errores: [], finales: [], trayectoriasV0: []}));
  if (conMC) metodos.push({tipo: "mc", H, nombre: `Monte Carlo, H = ${H}`, errores: [], finales: [], trayectoriasV0: []});
  for (let r = 0; r < repeticiones; r++) {
    const az = generador(semilla + r);
    const demandas = Array.from({length: dias}, () => demandaDe(az()));
    for (const m of metodos) {
      const res = m.tipo === "td" ? td0(demandas, m.alfa, {Vinicial: V0, cada}) : mcTruncado(demandas, {H: m.H, cada});
      const errores = res.historia.map((V) => errorRMS(V, exacto));
      m.errores.push(errores);
      m.finales.push(res.V);
      m.trayectoriasV0.push(res.historia.map((V) => V[0]));
    }
  }
  return {exacto, metodos, cada};
}
