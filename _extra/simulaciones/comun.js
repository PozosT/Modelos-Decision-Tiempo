// comun.js — piezas compartidas por las simulaciones del libro Modelos de Decisión en el Tiempo:
// generador aleatorio con semilla, sorteo de un resultado con un uniforme U, formato numérico en
// español y aviso del alto de la página al marco que la contiene.

/** Generador mulberry32: reproducible con la semilla, uniforme en [0, 1). */
export function generador(semilla) {
  let a = (semilla >>> 0) || 1;
  const azar = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  azar.entero = (n) => Math.floor(azar() * n);          // entero en {0, ..., n-1}
  return azar;
}

/** Fuente de uniformes que entrega primero los números de una lista (los del libro) y luego los de un generador. */
export function fuenteUniformes(lista, semilla) {
  const az = generador(semilla);
  let k = 0;
  return () => (k < lista.length ? lista[k++] : az());
}

/**
 * Sorteo por intervalos: con probabilidades p_0, ..., p_{m-1}, el resultado es el primer j
 * con U < p_0 + ... + p_j. Es la regla que se usa en el libro para generar caminos a mano.
 */
export function sortear(probabilidades, u) {
  let acumulada = 0;
  for (let j = 0; j < probabilidades.length; j++) {
    acumulada += probabilidades[j];
    if (u < acumulada - 1e-12) return j;
  }
  // Por redondeo, U puede quedar justo en el borde superior: se asigna al último resultado con probabilidad positiva
  for (let j = probabilidades.length - 1; j >= 0; j--) if (probabilidades[j] > 0) return j;
  return probabilidades.length - 1;
}

/** Intervalos [inicio, fin) de cada resultado, para dibujar la barra del sorteo. */
export function intervalos(probabilidades) {
  const res = [];
  let inicio = 0;
  for (const p of probabilidades) { res.push([inicio, inicio + p]); inicio += p; }
  return res;
}

// ----------------------------------------------------------------------
// Formato en español: coma decimal y espacio fino para los miles
// ----------------------------------------------------------------------
export function num(x, decimales = 2) {
  if (x === null || x === undefined || Number.isNaN(x)) return "—";
  if (!Number.isFinite(x)) return x > 0 ? "∞" : "−∞";
  const s = Math.abs(x).toFixed(decimales);
  let [ent, dec] = s.split(".");
  if (ent.length > 4) ent = ent.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return (x < 0 && Number(s) !== 0 ? "−" : "") + ent + (dec ? "," + dec : "");
}
/** Número con los decimales justos (hasta `maximo`), sin ceros sobrantes: 0,5 y no 0,5000. */
export function numCorto(x, maximo = 4) {
  if (x === null || x === undefined || Number.isNaN(x)) return "—";
  let s = num(x, maximo);
  if (s.includes(",")) s = s.replace(/0+$/, "").replace(/,$/, "");
  return s === "−0" ? "0" : s;
}
/** Número entre paréntesis si es negativo, para escribir sumas como 10 + 0,9 · (−8,5). */
export const numP = (x, maximo = 4) => (x < 0 ? `(${numCorto(x, maximo)})` : numCorto(x, maximo));

/** Avisa a la página que contiene el marco cuánto mide el documento, para ajustar su alto. */
export function avisarAltura() {
  if (window.parent === window) return;
  // Se mide el cuerpo y no el documento, porque el documento nunca es más bajo que el marco y el alto no podría bajar
  const enviar = () => window.parent.postMessage({simulacion: location.pathname, alto: document.body.getBoundingClientRect().height}, "*");
  new ResizeObserver(enviar).observe(document.body);
  enviar();
}

/** Percentil (interpolación lineal) de un arreglo ya ordenado. */
export function percentil(ordenados, q) {
  if (!ordenados.length) return NaN;
  const pos = (ordenados.length - 1) * q, i = Math.floor(pos), f = pos - i;
  return i + 1 < ordenados.length ? ordenados[i] * (1 - f) + ordenados[i + 1] * f : ordenados[i];
}
