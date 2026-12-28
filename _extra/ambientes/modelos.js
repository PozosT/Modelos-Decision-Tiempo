// modelos.js — los ambientes de los laboratorios de decisión, sin dibujo.
// Cada ambiente ofrece las mismas funciones, que usan la página del estudiante y el tablero del docente:
//   crear(version)            → el modelo con los datos de esa versión del caso
//   valor(m, politica)        → la medida de desempeño exacta de una política (nunca simulada)
//   simples(m)                → reglas sencillas de comparación [{nombre, politica}]; la primera es la referencia
//   optimo(m)                 → {politica, valor}
//   celdas(m, politica)       → la decisión de la política en cada estado, para comparar entre estudiantes
//   valida(m, politica)       → ¿la política tiene la forma esperada? (el tablero no confía en el archivo)
// Las matrices van como en el libro: matrices[a][s][s'], retornos[s][a], con NaN en las decisiones no factibles.
import {sortear, num, generador} from "../simulaciones/comun.js";
import {resolver} from "../simulaciones/cadenas.js";
import {evaluarPolitica, iteracionPolitica, valorDecision} from "../simulaciones/mdp_infinito.js";
import {modeloEmbalse, induccionHaciaAtras, evaluarPolitica as evaluarFinito} from "../simulaciones/mdp.js";
import {ocupacionAleatoria, lpDual, politicaDeX} from "../simulaciones/lp_mdp.js";

const rango = (n) => Array.from({length: n}, (_, i) => i);
const esEntero = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;

/**
 * Promedio por período de largo plazo de una cadena P con retorno r desde el estado `inicio`. Funciona con varias
 * clases cerradas y con cadenas periódicas: usa la cadena perezosa (I + P)/2, que tiene los mismos promedios de
 * largo plazo y converge, elevada a 2^40 por cuadrados sucesivos.
 */
export function promedioLargoPlazo(P, r, inicio) {
  const n = P.length;
  let M = P.map((f, i) => f.map((v, j) => 0.5 * v + (i === j ? 0.5 : 0)));
  for (let k = 0; k < 40; k++) {
    M = M.map((f) => rango(n).map((j) => f.reduce((s, v, l) => s + v * M[l][j], 0)));
    M = M.map((f) => { const s = f.reduce((a, b) => a + b, 0); return f.map((v) => v / s); });
  }
  return {pi: M[inicio], valor: M[inicio].reduce((s, p, i) => s + p * r[i], 0)};
}

// ----------------------------------------------------------------------
// 1. Apuestas para llegar a una meta (capítulo 4)
// ----------------------------------------------------------------------
export const apuestas = {
  id: "apuestas", titulo: "Apuestas para llegar a una meta", capitulos: "4", mayorEsMejor: true,
  medida: "Probabilidad de llegar a la meta", unidad: "%", formato: (v, d = 1) => num(100 * v, d) + " %",
  escala: 100, decimales: 1,
  versiones: {
    A: {meta: 10, inicial: 3, p: 0.4}, B: {meta: 10, inicial: 4, p: 0.55},
    C: {meta: 12, inicial: 4, p: 0.45}, D: {meta: 12, inicial: 3, p: 0.6},
  },
  crear(version) { return {...this.versiones[version], version}; },
  /** Las apuestas posibles con capital s: ni más de lo que se tiene ni más de lo que falta. */
  maximo: (m, s) => Math.min(s, m.meta - s),
  valida(m, pol) { return Array.isArray(pol) && pol.length === m.meta + 1 && rango(m.meta - 1).every((k) => esEntero(pol[k + 1], 1, this.maximo(m, k + 1))); },
  /** h(s): probabilidad de llegar a la meta desde s; t(s): rondas esperadas. Análisis del primer paso. */
  analisis(m, pol) {
    const k = m.meta - 1, A = [], b = [];
    for (let s = 1; s < m.meta; s++) {
      const fila = new Array(k).fill(0), a = pol[s];
      fila[s - 1] = 1;
      let rhs = 0;
      if (s + a === m.meta) rhs += m.p; else fila[s + a - 1] -= m.p;
      if (s - a > 0) fila[s - a - 1] -= 1 - m.p;
      A.push(fila); b.push(rhs);
    }
    const h = [0, ...resolver(A, b).x, 1], t = [0, ...resolver(A, new Array(k).fill(1)).x, 0];
    return {h, t};
  },
  valor(m, pol) { return this.analisis(m, pol).h[m.inicial]; },
  /** Q(s, a) = p h(s + a) + (1 − p) h(s − a) para cada apuesta posible. */
  tablaQ(m, h) { return rango(m.meta + 1).map((s) => rango(this.maximo(m, s) + 1).map((a) => (a === 0 ? NaN : m.p * h[s + a] + (1 - m.p) * h[s - a]))); },
  simples(m) {
    const con = (f) => rango(m.meta + 1).map((s) => (s === 0 || s === m.meta ? 0 : f(s)));
    return [{nombre: "Apostar siempre 1", politica: con(() => 1)}, {nombre: "Apostar siempre lo máximo", politica: con((s) => this.maximo(m, s))},
      {nombre: "Apostar la mitad del capital", politica: con((s) => Math.min(Math.max(1, Math.round(s / 2)), this.maximo(m, s)))}];
  },
  optimo(m) {
    let pol = this.simples(m)[1].politica;
    for (let k = 0; k < 200; k++) {
      const {h} = this.analisis(m, pol), Q = this.tablaQ(m, h);
      const nueva = pol.map((a, s) => { if (s === 0 || s === m.meta) return 0; let mejor = a; Q[s].forEach((q, b) => { if (q > Q[s][mejor] + 1e-11) mejor = b; }); return mejor; });
      if (nueva.every((a, s) => a === pol[s])) break;
      pol = nueva;
    }
    return {politica: pol, valor: this.valor(m, pol)};
  },
  celdas(m, pol) { return rango(m.meta - 1).map((k) => ({clave: `capital ${k + 1}`, decision: String(pol[k + 1])})); },
};

// ----------------------------------------------------------------------
// 2. Pedidos de una ferretería con flete (capítulos 1, 2 y 6)
// ----------------------------------------------------------------------
export const ferreteria = {
  id: "ferreteria", titulo: "Pedidos de una ferretería con flete", capitulos: "1, 2 y 6", mayorEsMejor: false,
  medida: "Costo promedio por día", unidad: "", formato: (v, d = 2) => num(v, d), escala: 1, decimales: 2,
  versiones: {
    A: {capacidad: 5, demanda: [0.2, 0.4, 0.3, 0.1], flete: 1.5, compra: 1, bodega: 0.5, faltante: 10, inicial: 3, gamma: 0.99},
    B: {capacidad: 5, demanda: [0.1, 0.3, 0.4, 0.2], flete: 1.5, compra: 1, bodega: 1, faltante: 10, inicial: 3, gamma: 0.99},
    C: {capacidad: 5, demanda: [0.3, 0.3, 0.2, 0.2], flete: 1, compra: 1, bodega: 0.5, faltante: 10, inicial: 3, gamma: 0.99},
    D: {capacidad: 5, demanda: [0.1, 0.4, 0.3, 0.2], flete: 2, compra: 1, bodega: 0.5, faltante: 10, inicial: 3, gamma: 0.99},
  },
  crear(version) {
    const o = this.versiones[version], n = o.capacidad + 1;
    const retornos = rango(n).map(() => new Array(n).fill(NaN));
    const matrices = rango(n).map(() => rango(n).map(() => new Array(n).fill(0)));
    for (let s = 0; s < n; s++) for (let a = 0; a < n; a++) {
      const y = s + a;
      if (y > o.capacidad) { matrices[a][s][s] = 1; continue; }
      retornos[s][a] = -o.demanda.reduce((t, q, d) => t + q * this.costoDia(o, a, y, d), 0);
      o.demanda.forEach((q, d) => { matrices[a][s][Math.max(y - d, 0)] += q; });
    }
    return {...o, version, n, retornos, matrices};
  },
  /** Costo de un día: compra y flete si se pide, bodega por lo que sobra y faltante por cada venta perdida. */
  costoDia: (o, a, y, d) => o.compra * a + (a > 0 ? o.flete : 0) + o.bodega * Math.max(y - d, 0) + o.faltante * Math.max(d - y, 0),
  valida(m, pol) { return Array.isArray(pol) && pol.length === m.n && pol.every((a, s) => esEntero(a, 0, m.capacidad - s)); },
  analisis(m, pol) {
    const P = pol.map((a, s) => m.matrices[a][s]), r = pol.map((a, s) => -m.retornos[s][a]);
    const {pi, valor} = promedioLargoPlazo(P, r, m.inicial);
    let perdidas = 0, pedidos = 0;
    pi.forEach((q, s) => { if (pol[s] > 0) pedidos += q; m.demanda.forEach((pd, d) => { perdidas += q * pd * Math.max(d - s - pol[s], 0); }); });
    return {P, pi, costo: valor, perdidas, pedidos};
  },
  valor(m, pol) { return this.analisis(m, pol).costo; },
  /** Q^π(s, a) − V^π(s) con descuento γ: lo que se gana hoy al cambiar una sola decisión y seguir después con π. */
  ventajas(m, pol) {
    const V = evaluarPolitica(m.matrices, m.retornos, m.gamma, pol).V;
    return {V, D: m.retornos.map((f, s) => f.map((r, a) => (Number.isNaN(r) ? NaN : valorDecision(m.matrices, m.retornos, m.gamma, V, s, a) - V[s])))};
  },
  simples(m) {
    return [{nombre: "Llenar la bodega cada día", politica: rango(m.n).map((s) => m.capacidad - s)},
      {nombre: "Llenar solo cuando se agota", politica: rango(m.n).map((s) => (s === 0 ? m.capacidad : 0))},
      {nombre: "Pedir lo que falta para 2", politica: rango(m.n).map((s) => Math.max(2 - s, 0))}];
  },
  /** La mejor entre todas las políticas deterministas, por enumeración (720 con capacidad 5). */
  optimo(m) {
    let lista = [[]];
    for (let s = 0; s < m.n; s++) lista = lista.flatMap((p) => rango(m.capacidad - s + 1).map((a) => [...p, a]));
    let mejor = null;
    for (const p of lista) { const v = this.valor(m, p); if (!mejor || v < mejor.valor - 1e-9) mejor = {politica: p, valor: v}; }
    // Los estados que la óptima no visita no cambian el promedio: se completan con la iteración de política
    const ip = iteracionPolitica(m.matrices, m.retornos, m.gamma, mejor.politica).politica;
    return this.valor(m, ip) <= mejor.valor + 1e-9 ? {politica: ip, valor: this.valor(m, ip)} : mejor;
  },
  celdas(m, pol) { return pol.map((a, s) => ({clave: `inventario ${s}`, decision: String(a)})); },
};

// ----------------------------------------------------------------------
// 3. Operación de un embalse (capítulo 5)
// ----------------------------------------------------------------------
export const embalse = {
  id: "embalse", titulo: "Operación de un embalse", capitulos: "5", mayorEsMejor: true,
  medida: "Ingreso esperado de la temporada", unidad: "", formato: (v, d = 1) => num(v, d), escala: 1, decimales: 1,
  versiones: {
    A: {capacidad: 4, precios: [40, 45, 40, 70, 90, 110], semanasLluvia: 3, lluvia: [0.2, 0.4, 0.3, 0.1], seca: [0.6, 0.3, 0.1, 0], valorFinal: 30, inicial: 2},
    B: {capacidad: 4, precios: [90, 60, 40, 40, 80, 100], semanasLluvia: 4, lluvia: [0.3, 0.4, 0.2, 0.1], seca: [0.7, 0.2, 0.1, 0], valorFinal: 50, inicial: 3},
    C: {capacidad: 4, precios: [50, 70, 50, 70, 60, 120], semanasLluvia: 2, lluvia: [0.1, 0.4, 0.3, 0.2], seca: [0.5, 0.4, 0.1, 0], valorFinal: 20, inicial: 2},
    D: {capacidad: 4, precios: [60, 50, 45, 60, 85, 75], semanasLluvia: 3, lluvia: [0.2, 0.3, 0.3, 0.2], seca: [0.7, 0.3, 0, 0], valorFinal: 65, inicial: 2},
  },
  crear(version) {
    const o = this.versiones[version];
    const aportes = o.precios.map((_, t) => (t < o.semanasLluvia ? o.lluvia : o.seca));
    return {...modeloEmbalse({...o, aportes}), ...o, aportes, version, semanas: o.precios.length};
  },
  valida(m, pol) { return Array.isArray(pol) && pol.length === m.semanas && pol.every((f) => Array.isArray(f) && f.length === m.capacidad + 1 && f.every((a, s) => esEntero(a, 0, s))); },
  valores(m, pol) { return evaluarFinito(m.matrices, m.retornos, m.contorno, pol); },
  valor(m, pol) { return this.valores(m, pol)[0][m.inicial]; },
  simples(m) {
    const con = (f) => rango(m.semanas).map((t) => rango(m.capacidad + 1).map((s) => f(t, s)));
    return [{nombre: "Turbinar todo cada semana", politica: con((t, s) => s)}, {nombre: "Turbinar una unidad por semana", politica: con((t, s) => Math.min(s, 1))},
      {nombre: "Guardar todo hasta la última semana", politica: con((t, s) => (t === m.semanas - 1 ? s : 0))}];
  },
  optimo(m) { const r = induccionHaciaAtras(m.matrices, m.retornos, m.contorno); return {politica: r.politica, valor: r.V[0][m.inicial], V: r.V}; },
  celdas(m, pol) { return pol.flatMap((f, t) => f.slice(1).map((a, k) => ({clave: `semana ${t + 1}, nivel ${k + 1}`, decision: String(a)}))); },
};

// ----------------------------------------------------------------------
// 4. Mantenimiento con un tope a las fallas (capítulo 7)
// ----------------------------------------------------------------------
export const transformador = {
  id: "transformador", titulo: "Mantenimiento con un tope a las fallas", capitulos: "7", mayorEsMejor: true,
  medida: "Retorno descontado, si cumple el tope", unidad: "", formato: (v, d = 2) => num(v, d), escala: 1, decimales: 2,
  versiones: {
    A: {utilidades: [11, 9, 6], mantenimiento: 6, reparacion: 12, deterioro: [[0.75, 0.25, 0, 0], [0, 0.65, 0.25, 0.1], [0, 0, 0.55, 0.45]], tope: 0.16, gamma: 0.9},
    B: {utilidades: [10, 9, 6], mantenimiento: 5, reparacion: 12, deterioro: [[0.7, 0.25, 0.05, 0], [0, 0.6, 0.35, 0.05], [0, 0, 0.6, 0.4]], tope: 0.07, gamma: 0.9},
    C: {utilidades: [11, 9, 8], mantenimiento: 9, reparacion: 8, deterioro: [[0.8, 0.2, 0, 0], [0, 0.7, 0.25, 0.05], [0, 0, 0.7, 0.3]], tope: 0.25, gamma: 0.9},
    D: {utilidades: [8, 7, 6], mantenimiento: 3, reparacion: 10, deterioro: [[0.7, 0.3, 0, 0], [0, 0.7, 0.2, 0.1], [0, 0, 0.7, 0.3]], tope: 0.12, gamma: 0.9},
  },
  crear(version) {
    const o = this.versiones[version];
    return {...o, version, retornos: [...o.utilidades.map((u) => [u, -o.mantenimiento]), [NaN, -o.reparacion]],
      matrices: [[...o.deterioro.map((f) => [...f]), [0, 0, 0, 1]], rango(4).map(() => [1, 0, 0, 0])], inicio: [1, 0, 0, 0], fallas: [[0, 0], [0, 0], [0, 0], [1, 1]]};
  },
  valida(m, pol) { return Array.isArray(pol) && pol.length === 3 && pol.every((q) => typeof q === "number" && q >= 0 && q <= 1); },
  /** La medida de ocupación, el retorno y los meses de falla descontados de «mantenimiento con probabilidad q(s)». */
  analisis(m, q) {
    const pi = [...q.map((v) => [1 - v, v]), [0, 1]], {y, X} = ocupacionAleatoria(m.matrices, m.gamma, pi, m.inicio);
    let retorno = 0;
    X.forEach((f, s) => f.forEach((x, a) => { if (x > 0) retorno += x * m.retornos[s][a]; }));
    return {y, X, retorno, fallas: y[3], cumple: y[3] <= m.tope + 1e-9};
  },
  /** NaN si la política no cumple el tope: no es una respuesta admisible. */
  valor(m, q) { const r = this.analisis(m, q); return r.cumple ? r.retorno : NaN; },
  simples() {
    return [{nombre: "Mantenimiento cada mes", politica: [1, 1, 1]}, {nombre: "Mantenimiento con desgaste alto", politica: [0, 0, 1]}, {nombre: "Operar hasta que falle", politica: [0, 0, 0]}];
  },
  optimo(m, tope = m.tope) {
    const {X, valor, precios} = lpDual(m.matrices, m.retornos, m.gamma, m.inicio, [{d: m.fallas, tope}]);
    const pi = politicaDeX(X);
    return {politica: rango(3).map((s) => (pi[s] ? Math.min(Math.max(pi[s][1], 0), 1) : 1)), valor, precio: precios[0], X};
  },
  /** La mejor política determinista si cada mes en falla costara además `precio`; en un empate, la que más mantiene. */
  conPrecio(m, precio) {
    let mejor = null;
    for (const q of rango(8).reverse().map((k) => [k & 4 ? 1 : 0, k & 2 ? 1 : 0, k & 1 ? 1 : 0])) {
      const r = this.analisis(m, q), v = r.retorno - precio * r.fallas;
      if (!mejor || v > mejor.v + 1e-9) mejor = {v, politica: q, retorno: r.retorno, fallas: r.fallas};
    }
    return mejor;
  },
  celdas(m, q) { return ["nuevo", "desgaste leve", "desgaste alto"].map((n, s) => ({clave: n, decision: q[s] <= 0.005 ? "opera" : q[s] >= 0.995 ? "mantenimiento" : "a veces"})); },
};

// ----------------------------------------------------------------------
// 5. Compra y venta de energía con una batería (capítulo 8)
// ----------------------------------------------------------------------
const PERFILES = {
  A: [30, 28, 26, 25, 27, 35, 50, 62, 58, 50, 45, 44, 46, 45, 44, 48, 58, 75, 90, 95, 80, 62, 45, 35],
  B: [48, 46, 45, 45, 47, 55, 65, 60, 45, 30, 20, 15, 14, 15, 20, 32, 50, 75, 98, 105, 92, 75, 60, 52],
  C: [40, 38, 37, 36, 38, 45, 60, 80, 85, 70, 60, 55, 50, 48, 50, 55, 62, 70, 75, 72, 65, 55, 48, 42],
  D: [35, 34, 33, 33, 34, 38, 44, 50, 54, 58, 64, 70, 76, 80, 82, 80, 74, 66, 60, 56, 50, 45, 40, 36],
};
export const FRANJAS = ["0 a 7 h", "8 a 15 h", "16 a 23 h"];
export const bateria = {
  ventanaMaxima: 6, id: "bateria", titulo: "Compra y venta de energía con una batería", capitulos: "8", mayorEsMejor: true,
  medida: "Utilidad esperada del día", unidad: "", formato: (v, d = 1) => num(v, d), escala: 1, decimales: 1,
  versiones: {
    A: {capacidad: 4, eficiencia: 0.85, amplitud: 15, persistencia: 0.6, inicial: 0},
    B: {capacidad: 4, eficiencia: 0.85, amplitud: 12, persistencia: 0.6, inicial: 1},
    C: {capacidad: 4, eficiencia: 0.9, amplitud: 20, persistencia: 0.5, inicial: 0},
    D: {capacidad: 4, eficiencia: 0.8, amplitud: 15, persistencia: 0.7, inicial: 1},
  },
  /** Precio = perfil de la hora + desvío; el desvío (bajo, normal, alto) es una cadena de Markov. */
  crear(version) {
    const o = this.versiones[version], q = o.persistencia, perfil = PERFILES[version];
    const P = [[q, 1 - q, 0], [(1 - q) / 2, q, (1 - q) / 2], [0, 1 - q, q]];
    return {...o, version, perfil, P, horas: 24, nC: o.capacidad + 1, precio: (t, k) => perfil[t] + (k - 1) * o.amplitud, k0: 1};
  },
  /** Movimientos posibles de la carga: −1 vender, 0 esperar, +1 comprar. */
  movimientos: (m, c) => [0, ...(c > 0 ? [-1] : []), ...(c < m.capacidad ? [1] : [])],
  retorno: (m, t, k, mov) => (mov === 1 ? -m.precio(t, k) : mov === -1 ? m.eficiencia * m.precio(t, k) : 0),
  /** Tabla de decisiones t × c × k de una regla de umbrales por franja {compra: [x3], venta: [x3]}. */
  tablaUmbrales(m, {compra, venta}) {
    return rango(m.horas).map((t) => { const f = Math.min(2, Math.floor(t / 8)); return rango(m.nC).map((c) => rango(3).map((k) => {
      const p = m.precio(t, k);
      if (c > 0 && p >= venta[f]) return -1;
      if (c < m.capacidad && p <= compra[f]) return 1;
      return 0;
    })); });
  },
  /** V[t][c][k] de una tabla de decisiones; al final del día la energía que sobra no vale nada. */
  evaluar(m, tabla) {
    const V = rango(m.horas + 1).map(() => rango(m.nC).map(() => [0, 0, 0]));
    for (let t = m.horas - 1; t >= 0; t--) for (let c = 0; c < m.nC; c++) for (let k = 0; k < 3; k++) {
      const mov = tabla[t][c][k];
      V[t][c][k] = this.retorno(m, t, k, mov) + m.P[k].reduce((s, q, j) => s + q * V[t + 1][c + mov][j], 0);
    }
    return V;
  },
  exacta(m) {
    const V = rango(m.horas + 1).map(() => rango(m.nC).map(() => [0, 0, 0])), tabla = rango(m.horas).map(() => rango(m.nC).map(() => [0, 0, 0]));
    for (let t = m.horas - 1; t >= 0; t--) for (let c = 0; c < m.nC; c++) for (let k = 0; k < 3; k++) {
      let mejor = -Infinity;
      for (const mov of this.movimientos(m, c)) {
        const v = this.retorno(m, t, k, mov) + m.P[k].reduce((s, q, j) => s + q * V[t + 1][c + mov][j], 0);
        if (v > mejor + 1e-9) { mejor = v; tabla[t][c][k] = mov; }
      }
      V[t][c][k] = mejor;
    }
    return {V, tabla};
  },
  /** Pronóstico en la hora t con desvío k: el precio esperado de las horas t, t + 1, …, t + H − 1. */
  pronostico(m, t, k, H) {
    let pi = [0, 0, 0]; pi[k] = 1;
    const p = [];
    for (let h = 0; h < H && t + h < m.horas; h++) {
      p.push(pi.reduce((s, q, j) => s + q * m.precio(t + h, j), 0));
      pi = [0, 1, 2].map((j) => pi.reduce((s, q, i) => s + q * m.P[i][j], 0));
    }
    return p;
  },
  /** Plan de la ventana: con los precios del pronóstico como si fueran ciertos y κ por unidad que quede al final. */
  plan(m, t, c, k, H, kappa) {
    const p = this.pronostico(m, t, k, H), n = p.length, llegaAlFinal = t + n >= m.horas;
    const W = rango(n + 1).map(() => new Array(m.nC).fill(0)), dec = rango(n).map(() => new Array(m.nC).fill(0));
    W[n] = rango(m.nC).map((x) => (llegaAlFinal ? 0 : kappa * x));
    for (let h = n - 1; h >= 0; h--) for (let x = 0; x < m.nC; x++) {
      let mejor = -Infinity;
      for (const mov of this.movimientos(m, x)) {
        const v = (mov === 1 ? -p[h] : mov === -1 ? m.eficiencia * p[h] : 0) + W[h + 1][x + mov];
        if (v > mejor + 1e-9) { mejor = v; dec[h][x] = mov; }
      }
      W[h][x] = mejor;
    }
    const camino = []; let x = c;
    for (let h = 0; h < n; h++) { camino.push({hora: t + h, precio: p[h], carga: x, mov: dec[h][x]}); x += dec[h][x]; }
    return camino;
  },
  tablaRodante(m, {H, kappa}) { return rango(m.horas).map((t) => rango(m.nC).map((c) => rango(3).map((k) => this.plan(m, t, c, k, H, kappa)[0].mov))); },
  /** Rollout de una regla base: en cada estado, M trayectorias por decisión con la base después, y números comunes. */
  tablaRollout(m, {base, M, semilla}) {
    const tb = this.tablaUmbrales(m, base), azar = generador(semilla);
    return rango(m.horas).map((t) => rango(m.nC).map((c) => rango(3).map((k) => {
      const movs = this.movimientos(m, c), suma = movs.map(() => 0);
      for (let j = 0; j < M; j++) {
        const us = rango(m.horas - t).map(() => azar());
        movs.forEach((mov, i) => {
          let x = c + mov, kk = k, g = this.retorno(m, t, k, mov);
          for (let h = t + 1; h < m.horas; h++) { kk = sortear(m.P[kk], us[h - t - 1]); const a = tb[h][x][kk]; g += this.retorno(m, h, kk, a); x += a; }
          suma[i] += g;
        });
      }
      let mejor = 0;
      suma.forEach((v, i) => { if (v > suma[mejor] + 1e-9) mejor = i; });
      return movs[mejor];
    })));
  },
  /** Una política es {tipo: "umbrales" | "rodante" | "rollout", …}; el tablero vuelve a armar la tabla con sus parámetros. */
  tabla(m, pol) { return pol.tipo === "rodante" ? this.tablaRodante(m, pol) : pol.tipo === "rollout" ? this.tablaRollout(m, pol) : this.tablaUmbrales(m, pol); },
  valida(m, pol) {
    const lista = (x) => Array.isArray(x) && x.length === 3 && x.every((v) => typeof v === "number" && Number.isFinite(v));
    if (!pol || typeof pol !== "object") return false;
    if (pol.tipo === "umbrales") return lista(pol.compra) && lista(pol.venta);
    if (pol.tipo === "rodante") return esEntero(pol.H, 1, this.ventanaMaxima) && typeof pol.kappa === "number" && Number.isFinite(pol.kappa);
    if (pol.tipo === "rollout") return !!pol.base && lista(pol.base.compra) && lista(pol.base.venta) && esEntero(pol.M, 1, 200) && Number.isInteger(pol.semilla);
    return false;
  },
  valor(m, pol) { return this.evaluar(m, this.tabla(m, pol))[0][m.inicial][m.k0]; },
  simples(m) {
    const media = Math.round(m.perfil.reduce((a, b) => a + b, 0) / 24);
    return [{nombre: `Comprar a menos de ${media - 15} y vender a más de ${media + 15}`, politica: {tipo: "umbrales", compra: [0, 0, 0].map(() => media - 15), venta: [0, 0, 0].map(() => media + 15)}},
      {nombre: `Comprar a menos de ${media} y vender a más de ${media}`, politica: {tipo: "umbrales", compra: [0, 0, 0].map(() => media - 1), venta: [0, 0, 0].map(() => media + 1)}},
      {nombre: "No usar la batería", politica: {tipo: "umbrales", compra: [-999, -999, -999], venta: [999, 999, 999]}}];
  },
  optimo(m) { const {V, tabla} = this.exacta(m); return {politica: {tipo: "exacta"}, tabla, valor: V[0][m.inicial][m.k0], V}; },
  celdas(m, pol) {
    if (pol.tipo === "umbrales") return FRANJAS.flatMap((f, i) => [{clave: `compra, ${f}`, decision: num(pol.compra[i], 0)}, {clave: `venta, ${f}`, decision: num(pol.venta[i], 0)}]);
    return [{clave: "método", decision: pol.tipo === "rodante" ? `rodante, H = ${pol.H}` : `rollout, M = ${pol.M}`}];
  },
};

// ----------------------------------------------------------------------
// 6. Una máquina sin manual (capítulos 9 y 10)
// ----------------------------------------------------------------------
export const maquina = {
  id: "maquina", titulo: "Una máquina sin manual", capitulos: "9 y 10", mayorEsMejor: true,
  medida: "Utilidad promedio por turno", unidad: "", formato: (v, d = 2) => num(v, d), escala: 1, decimales: 2,
  estados: ["1", "2", "3", "4"], acciones: ["lenta", "rápida", "ajustar"], presupuesto: 60,
  versiones: {
    A: {utilidad: [[8, 15, -3], [8, 11, -3], [5, 5, -3], [-7, -11, -3]], avance: [[0.1, 0.55], [0.1, 0.6], [0.2, 0.7]], arreglo: 0.9},
    B: {utilidad: [[9, 11, -11], [8, 14, -11], [5, 5, -11], [-3, -13, -11]], avance: [[0.15, 0.55], [0.15, 0.4], [0.2, 0.6]], arreglo: 0.7},
    C: {utilidad: [[6, 10, -11], [6, 8, -11], [2, 2, -11], [-7, -8, -11]], avance: [[0.15, 0.35], [0.1, 0.6], [0.2, 0.7]], arreglo: 0.8},
    D: {utilidad: [[8, 10, -9], [7, 11, -9], [7, 11, -9], [-3, -12, -9]], avance: [[0.1, 0.55], [0.15, 0.5], [0.3, 0.8]], arreglo: 0.7},
  },
  /** El estado 1 es el mejor y el 4 el peor; producir puede empeorarlo y ajustar lo devuelve a 1 con probabilidad `arreglo`. */
  crear(version) {
    const o = this.versiones[version];
    const fila = (s, p) => rango(4).map((j) => (s === 3 ? (j === 3 ? 1 : 0) : j === s ? 1 - p : j === s + 1 ? p : 0));
    const matrices = [0, 1].map((a) => rango(4).map((s) => fila(s, s === 3 ? 0 : o.avance[s][a])));
    matrices.push(rango(4).map((s) => { const f = [0, 0, 0, 0]; f[0] += o.arreglo; f[s] += 1 - o.arreglo; return f; }));
    return {...o, version, matrices, retornos: o.utilidad.map((f) => [...f]), gamma: 0.95, inicial: 0};
  },
  /** El ruido de la utilidad de un turno: −3, 0 o 3 con probabilidad 1/3 (dos uniformes por turno: ruido y transición). */
  paso(m, s, a, u1, u2) { return {r: m.retornos[s][a] + 3 * (Math.min(2, Math.floor(3 * u1)) - 1), s2: sortear(m.matrices[a][s], u2)}; },
  valida(m, pol) { return Array.isArray(pol) && pol.length === 4 && pol.every((a) => esEntero(a, 0, 2)); },
  analisis(m, pol) { return promedioLargoPlazo(pol.map((a, s) => m.matrices[a][s]), pol.map((a, s) => m.retornos[s][a]), m.inicial); },
  valor(m, pol) { return this.analisis(m, pol).valor; },
  simples() { return [{nombre: "Producir siempre en lenta y ajustar en 4", politica: [0, 0, 0, 2]}, {nombre: "Producir siempre en rápida y ajustar en 4", politica: [1, 1, 1, 2]}, {nombre: "Ajustar siempre que no esté en 1", politica: [1, 2, 2, 2]}]; },
  optimo(m) {
    let mejor = null;
    for (let k = 0; k < 81; k++) { const p = [Math.floor(k / 27) % 3, Math.floor(k / 9) % 3, Math.floor(k / 3) % 3, k % 3], v = this.valor(m, p); if (!mejor || v > mejor.valor + 1e-9) mejor = {politica: p, valor: v}; }
    const ip = iteracionPolitica(m.matrices, m.retornos, m.gamma, mejor.politica).politica;
    return this.valor(m, ip) >= mejor.valor - 1e-9 ? {politica: ip, valor: this.valor(m, ip)} : mejor;
  },
  voraz: (Q) => Q.map((f) => f.indexOf(Math.max(...f))),
  /** Q-learning sobre un registro de turnos [[s, a, r, s2]], repasado `pasadas` veces en el orden en que ocurrió. */
  qDelRegistro(m, registro, {alfa = 0.1, pasadas = 200} = {}) {
    const Q = rango(4).map(() => [0, 0, 0]);
    for (let k = 0; k < pasadas; k++) for (const [s, a, r, s2] of registro) Q[s][a] += alfa * (r + m.gamma * Math.max(...Q[s2]) - Q[s][a]);
    return Q;
  },
  /** Q-learning con decisiones ε-voraces; con `reduce`, el paso es α/N(s,a)^0,6. Devuelve Q, la historia y las visitas. */
  aprender(m, {epsilon, alfa, turnos, semilla, reduce = false, cada = Math.max(1, Math.round(turnos / 100))}) {
    const azar = generador(semilla), Q = rango(4).map(() => [0, 0, 0]), N = rango(4).map(() => [0, 0, 0]), historia = [];
    let s = m.inicial, suma = 0;
    for (let t = 1; t <= turnos; t++) {
      const a = azar() < epsilon ? Math.floor(azar() * 3) : Q[s].indexOf(Math.max(...Q[s]));
      const {r, s2} = this.paso(m, s, a, azar(), azar());
      N[s][a]++; suma += r;
      const paso = reduce ? alfa / N[s][a] ** 0.6 : alfa;
      Q[s][a] += paso * (r + m.gamma * Math.max(...Q[s2]) - Q[s][a]);
      if (t % cada === 0) historia.push({t, valor: this.valor(m, this.voraz(Q)), ganado: suma / t});
      s = s2;
    }
    return {Q, N, historia, politica: this.voraz(Q)};
  },
  celdas(m, pol) { return pol.map((a, s) => ({clave: `estado ${s + 1}`, decision: this.acciones[a]})); },
};

// ----------------------------------------------------------------------
// 7. Un robot que aprende del retorno (capítulo 11)
// ----------------------------------------------------------------------
/** S salida, E entrega, # estante, ~ piso mojado, C punto de control. */
const PLANO = [
  "......C",
  ".##.##.",
  ".......",
  ".......",
  "S~~~~~E",
];
export const DIRECCIONES = [[-1, 0], [0, 1], [1, 0], [0, -1]];
export const NOMBRES_DIR = ["arriba", "derecha", "abajo", "izquierda"];
export const FLECHAS = ["↑", "→", "↓", "←"];
export const robot = {
  id: "robot", titulo: "Un robot que aprende del retorno", capitulos: "11", mayorEsMejor: false,
  medida: "Minutos esperados hasta la entrega", unidad: "min", formato: (v, d = 1) => num(v, d) + " min", escala: 1, decimales: 1,
  tope: 200, minutosCaida: 15,
  versiones: {A: {desliz: 0.1}, B: {desliz: 0.05}, C: {desliz: 0.2}, D: {desliz: 0.15}},
  crear(version) {
    const celdas = [], filas = PLANO.length, cols = PLANO[0].length;
    PLANO.forEach((f, i) => [...f].forEach((ch, j) => celdas.push({i, j, tipo: ch})));
    const idx = (i, j) => i * cols + j, buscar = (ch) => celdas.findIndex((c) => c.tipo === ch);
    const m = {...this.versiones[version], version, filas, cols, celdas, salida: buscar("S"), entrega: buscar("E"), control: buscar("C"), minutosCaida: this.minutosCaida};
    m.vecino = (s, d) => { const i = celdas[s].i + DIRECCIONES[d][0], j = celdas[s].j + DIRECCIONES[d][1]; if (i < 0 || j < 0 || i >= filas || j >= cols || celdas[idx(i, j)].tipo === "#") return s; return idx(i, j); };
    /** Los resultados de moverse hacia d: con probabilidad `desliz` el robot se va a uno de los dos lados. */
    m.resultados = (s, d) => [[1 - m.desliz, d], [m.desliz / 2, (d + 1) % 4], [m.desliz / 2, (d + 3) % 4]].filter(([p]) => p > 0).map(([p, dd]) => {
      const j = m.vecino(s, dd), cae = celdas[j].tipo === "~";
      return {p, destino: cae ? m.salida : j, cae, minutos: 1 + (cae ? m.minutosCaida : 0)};
    });
    m.decidibles = celdas.map((c, s) => s).filter((s) => ![..."#~E"].includes(celdas[s].tipo));
    // Distancia en pasos hasta la entrega, sin pisar lo mojado
    m.distancia = new Array(celdas.length).fill(Infinity); m.distancia[m.entrega] = 0;
    for (let k = 0; k < celdas.length; k++) for (const s of m.decidibles) for (let d = 0; d < 4; d++) m.distancia[s] = Math.min(m.distancia[s], 1 + m.distancia[m.vecino(s, d)]);
    return m;
  },
  valida(m, pol) { return Array.isArray(pol) && pol.length === m.celdas.length && m.decidibles.every((s) => esEntero(pol[s], 0, 3)); },
  /** E[mín(T, tope)]: minutos hasta la entrega, con la distribución de la posición minuto a minuto. */
  analisis(m, pol) {
    const n = m.celdas.length, T = this.tope, prob = rango(T + 1).map(() => new Float64Array(n));
    const visitas = new Float64Array(n);
    prob[0][m.salida] = 1;
    let esperado = 0, caidas = 0, llega = 0;
    for (let t = 0; t < T; t++) for (const s of m.decidibles) {
      const q = prob[t][s];
      if (q < 1e-15) continue;
      visitas[s] += q;
      for (const o of m.resultados(s, pol[s])) {
        const t2 = Math.min(T, t + o.minutos);
        esperado += q * o.p * (t2 - t);
        if (o.cae) caidas += q * o.p;
        if (o.destino === m.entrega) llega += q * o.p; else prob[t2][o.destino] += q * o.p;
      }
    }
    return {minutos: esperado, caidas, llega, visitas: [...visitas]};
  },
  valor(m, pol) { return this.analisis(m, pol).minutos; },
  politicaDe(m, f) { return m.celdas.map((_, s) => (m.decidibles.includes(s) ? f(s) : 0)); },
  simples(m) {
    const fila = (i) => (s) => { const c = m.celdas[s]; if (c.j === m.cols - 1) return 2; if (c.i > i && c.j === 0) return 0; if (c.i === i || (c.i > i && c.j > 0)) return 1; return m.vecino(s, 2) !== s ? 2 : 1; };
    return [{nombre: "El camino más corto, junto al piso mojado", politica: this.politicaDe(m, fila(3))}, {nombre: "Una fila más arriba", politica: this.politicaDe(m, fila(2))},
      {nombre: "Por el pasillo de arriba", politica: this.politicaDe(m, (s) => { const c = m.celdas[s]; return c.j === m.cols - 1 ? 2 : c.i === 0 ? 1 : c.j === 0 || c.j === 3 ? 0 : m.vecino(s, 0) !== s ? 0 : 1; })}];
  },
  optimo(m) {
    // Iteración de valor sin tope: costo por minuto 1, con γ = 1 y la entrega como estado terminal
    const V = new Array(m.celdas.length).fill(0), pol = new Array(m.celdas.length).fill(0);
    for (let k = 0; k < 5000; k++) {
      let dif = 0;
      for (const s of m.decidibles) {
        let mejor = Infinity;
        for (let d = 0; d < 4; d++) { const v = m.resultados(s, d).reduce((t, o) => t + o.p * (o.minutos + V[o.destino]), 0); if (v < mejor - 1e-9) { mejor = v; pol[s] = d; } }
        dif = Math.max(dif, Math.abs(mejor - V[s])); V[s] = mejor;
      }
      if (dif < 1e-10) break;
    }
    return {politica: pol, valor: this.valor(m, pol), V};
  },
  /** Con ese retorno y sin errores de aprendizaje, ¿lo mejor es entregar? El moldeado no cuenta, porque no cambia la mejor ruta. */
  convieneEntregar(m, {paso, caida, entrega, bono, gamma = 0.98}) {
    const V = new Array(m.celdas.length).fill(0), pol = new Array(m.celdas.length).fill(0);
    for (let k = 0; k < 1500; k++) for (const s of m.decidibles) {
      const q = rango(4).map((d) => m.resultados(s, d).reduce((t, o) => t + o.p * (paso + (o.cae ? caida : 0) + (o.destino === m.entrega ? entrega : 0) + (o.destino === m.control && s !== m.control ? bono : 0) + gamma * V[o.destino]), 0));
      V[s] = Math.max(...q); pol[s] = q.indexOf(V[s]);
    }
    return this.analisis(m, pol).llega > 0.5;
  },
  /**
   * Q-learning con el retorno que diseñó el estudiante: `paso` por minuto de movimiento, `caida`, `entrega`, `bono`
   * cada vez que entra al punto de control y `kappa` para el moldeado F = γ Φ(s') − Φ(s), con Φ(s) = κ (10 − distancia) y Φ = 0 en la entrega.
   */
  entrenar(m, {paso, caida, entrega, bono, kappa, episodios, semilla, epsilon = 0.1, alfa = 0.2, gamma = 0.98, maxPasos = 100}) {
    const azar = generador(semilla), n = m.celdas.length, Q = rango(n).map(() => [0, 0, 0, 0]), curva = [];
    const mejorDe = (f) => { let b = 0; for (let d = 1; d < 4; d++) if (f[d] > f[b]) b = d; return b; };
    // Mientras aprende, los empates se deciden al azar: si no, con la tabla en cero el robot siempre iría hacia arriba
    const mejorAlAzar = (f) => { const M = Math.max(...f), l = [0, 1, 2, 3].filter((d) => f[d] === M); return l.length === 1 ? l[0] : l[Math.floor(azar() * l.length)]; };
    const phi = (s) => (s === m.entrega ? 0 : kappa * (10 - m.distancia[s]));  // cero en la entrega, como pide el teorema
    for (let e = 0; e < episodios; e++) {
      let s = m.salida, minutos = 0, G = 0, bonos = 0;
      for (let t = 0; t < maxPasos && s !== m.entrega; t++) {
        const d = azar() < epsilon ? Math.floor(azar() * 4) : mejorAlAzar(Q[s]);
        const os = m.resultados(s, d), o = os[sortear(os.map((x) => x.p), azar())];
        const r = paso + (o.cae ? caida : 0) + (o.destino === m.entrega ? entrega : 0) + (o.destino === m.control && s !== m.control ? bono : 0);
        if (o.destino === m.control && s !== m.control) bonos++;
        const F = gamma * phi(o.destino) - phi(s), fin = o.destino === m.entrega;
        Q[s][d] += alfa * (r + F + (fin ? 0 : gamma * Math.max(...Q[o.destino])) - Q[s][d]);
        minutos += o.minutos; G += r; s = o.destino;
      }
      curva.push({minutos, G, llego: s === m.entrega, bonos});
    }
    return {Q, curva, politica: this.politicaDe(m, (s) => mejorDe(Q[s]))};
  },
  celdas(m, pol) { return m.decidibles.map((s) => ({clave: `fila ${m.celdas[s].i + 1}, columna ${m.celdas[s].j + 1}`, decision: FLECHAS[pol[s]]})); },
};

export const AMBIENTES = {apuestas, ferreteria, embalse, transformador, bateria, maquina, robot};
