// dq_moldeado.js — los tres problemas del capítulo 11, sin dibujo, para las simulaciones y sus pruebas:
// la maldición del optimizador (ubicaciones), Double Q-learning en la ruta de reparto (réplica de
// entrega_registrada, q_learning_ruta y doble_q_ruta) y el moldeado en la calibración (réplica de
// elegir_calibracion y q_learning_calibracion). Los sorteos siguen el orden del cuaderno: azar()
// hace el papel de np.random.random() y entero(n) el de np.random.randint(n) = ⌊U·n⌋.

export const enteroDe = (azar) => (n) => Math.floor(azar() * n);

// ----------------------------------------------------------------------
// Ejemplo 1: la maldición del optimizador
// ----------------------------------------------------------------------
export const MEDIAS_LIBRO = [10, 9, 8];
/** Las 8 combinaciones de signos del libro, en el orden de la tabla (+ antes que −). */
export const SIGNOS_LIBRO = [];
for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) SIGNOS_LIBRO.push([a, b, c]);

/** Normal estándar por Box-Muller con dos uniformes. */
export function normal(azar) {
  const u1 = Math.max(azar(), 1e-12), u2 = azar();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

/**
 * Una repetición del piloto: `semanas` semanas por estimador. El simple escoge y pronostica con las
 * primeras semanas; el doble escoge con esas mismas y evalúa con otras tantas, independientes.
 * ruido = "dos" (±σ con probabilidad 1/2) o "normal".
 */
export function piloto(medias, {sigma = 4, semanas = 1, ruido = "dos", azar, signos = null}) {
  const sortear = () => (ruido === "dos" ? (azar() < 0.5 ? 1 : -1) * sigma : sigma * normal(azar));
  const A = medias.map((mu, i) => {
    if (signos) return mu + signos[i] * sigma;
    let s = 0;
    for (let k = 0; k < semanas; k++) s += mu + sortear();
    return s / semanas;
  });
  const B = medias.map((mu) => {
    let s = 0;
    for (let k = 0; k < semanas; k++) s += mu + sortear();
    return s / semanas;
  });
  let escogida = 0;
  for (let i = 1; i < A.length; i++) if (A[i] > A[escogida]) escogida = i;
  return {A, B, escogida, pronosticoSimple: A[escogida], real: medias[escogida], pronosticoDoble: B[escogida], mejor: Math.max(...medias)};
}

// ----------------------------------------------------------------------
// Ejemplo 2: ruta de reparto
// ----------------------------------------------------------------------
export const CLIENTE = 3;
export const NOMBRES_RUTA = ["D", "C1", "C2", "cliente"];
export const TIEMPO_AUTOPISTA = 30, TIEMPO_ENTRADA = 8.5;
export const nDecisiones = (s, calles) => (s === 0 ? 2 : s === CLIENTE ? 0 : calles);
/** Tablas del cálculo a mano, después de 1000 entregas (valores redondeados del libro). */
export const TABLAS_LIBRO = {
  Q: [[-30.0, -28.0, 0, 0], [-20.5, -24.7, -19.9, -22.3], [-8.3, -12.8, -12.1, -11.3], [0, 0, 0, 0]],
  A: [[-30.0, -32.2, 0, 0], [-21.0, -21.8, -17.1, -23.1], [-8.4, -10.0, -14.2, -8.6], [0, 0, 0, 0]],
  B: [[-30.0, -28.8, 0, 0], [-20.8, -23.7, -23.3, -20.5], [-8.3, -10.6, -8.4, -11.7], [0, 0, 0, 0]],
};
/** La entrega del cálculo a mano: ciudad, calle 3 (19 min) y calle 1 (3 min); monedas de Double Q. */
export const ENTREGA_LIBRO = [[0, 1, -8.5, 1], [1, 2, -19, 2], [2, 0, -3, 3]];
export const MONEDAS_LIBRO = [0.62, 0.27, 0.81];

export function pasoRuta(s, a, azar) {
  if (s === 0) return a === 0 ? [-TIEMPO_AUTOPISTA, CLIENTE] : [-TIEMPO_ENTRADA, 1];
  return [azar() < 0.5 ? -3 : -19, s + 1];
}
/** Una entrega del registro, con decisiones al azar (como entrega_registrada). */
export function entregaRegistrada(calles, azar) {
  const entero = enteroDe(azar), tr = [];
  let s = 0;
  while (s !== CLIENTE) {
    const a = entero(nDecisiones(s, calles));
    const [r, s2] = pasoRuta(s, a, azar);
    tr.push([s, a, r, s2]);
    s = s2;
  }
  return tr;
}
const mejorDe = (Q, s, calles) => { let m = 0; for (let a = 1; a < nDecisiones(s, calles); a++) if (Q[s][a] > Q[s][m]) m = a; return m; };
const maximoDe = (Q, s, calles) => (s === CLIENTE ? 0 : Q[s][mejorDe(Q, s, calles)]);
const tablaCero = (calles) => [0, 1, 2, 3].map(() => new Array(Math.max(2, calles)).fill(0));

/** Una transición de Q-learning; modifica Q y devuelve el detalle. */
export function pasoQRuta(Q, [s, a, r, s2], alfa, calles) {
  const mx = maximoDe(Q, s2, calles), antes = Q[s][a];
  Q[s][a] = antes + alfa * (r + mx - antes);
  return {s, a, r, s2, valor: mx, antes, despues: Q[s][a]};
}
/** Una transición de Double Q-learning con la moneda u; modifica QA o QB y devuelve el detalle. */
export function pasoDobleRuta(QA, QB, [s, a, r, s2], alfa, calles, u) {
  const actualizaA = u < 0.5, T = actualizaA ? QA : QB, O = actualizaA ? QB : QA;
  let escogida = null, valor = 0;
  if (s2 !== CLIENTE) { escogida = mejorDe(T, s2, calles); valor = O[s2][escogida]; }
  const antes = T[s][a];
  T[s][a] = antes + alfa * (r + valor - antes);
  return {s, a, r, s2, u, tabla: actualizaA ? "A" : "B", escogida, valor, antes, despues: T[s][a]};
}

/** Como q_learning_ruta: devuelve Q y, si se pide, la traza de cada entrega. */
export function qLearningRuta(entregas, alfa, azar, {calles = 4, Q0 = null, traza = false, primeras = []} = {}) {
  const Q = Q0 ? Q0.map((f) => [...f]) : tablaCero(calles), registro = [];
  for (let e = 0; e < entregas; e++) {
    const tr = e < primeras.length ? primeras[e] : entregaRegistrada(calles, azar);
    const pasos = tr.map((t) => pasoQRuta(Q, t, alfa, calles));
    if (traza) registro.push({tr, pasos, Q: Q.map((f) => [...f])});
  }
  return {Q, registro};
}
/** Como doble_q_ruta: genera la entrega y después sortea una moneda por transición. */
export function dobleQRuta(entregas, alfa, azar, {calles = 4, QA0 = null, QB0 = null, traza = false, primeras = [], monedas = []} = {}) {
  const QA = QA0 ? QA0.map((f) => [...f]) : tablaCero(calles), QB = QB0 ? QB0.map((f) => [...f]) : tablaCero(calles), registro = [];
  let k = 0;
  for (let e = 0; e < entregas; e++) {
    const tr = e < primeras.length ? primeras[e] : entregaRegistrada(calles, azar);
    const pasos = tr.map((t) => pasoDobleRuta(QA, QB, t, alfa, calles, k < monedas.length ? monedas[k++] : azar()));
    if (traza) registro.push({tr, pasos, QA: QA.map((f) => [...f]), QB: QB.map((f) => [...f])});
  }
  return {QA, QB, registro};
}

// ----------------------------------------------------------------------
// Ejemplo 3: calibración
// ----------------------------------------------------------------------
export const GAMMA_C = 0.95;
export const RETORNO_FINAL = 10;
export const CLAVE_LIBRO = [1, 2, 0, 1];          // posiciones 2, 3, 1, 2 contando desde 1
/** Los cinco intentos del cálculo a mano: (parámetros calibrados, posición). */
export const REGISTRO_LIBRO = [[0, 0], [0, 1], [1, 0], [0, 1], [1, 2]];

export function pasoCalibracion(s, pos, clave) {
  if (pos === clave[s]) { const s2 = s + 1; return {retorno: s2 === clave.length ? RETORNO_FINAL : 0, siguiente: s2, avanzo: true}; }
  return {retorno: 0, siguiente: 0, avanzo: false};
}
/** Como elegir_calibracion: con probabilidad ε al azar; si no, la mejor, con los empates al azar. */
export function elegirCalibracion(fila, epsilon, azar) {
  const entero = enteroDe(azar), k = fila.length;
  if (azar() < epsilon) return {posicion: entero(k), explora: true};
  const max = Math.max(...fila), mejores = [];
  for (let a = 0; a < k; a++) if (fila[a] === max) mejores.push(a);
  return {posicion: mejores[entero(mejores.length)], explora: false, empate: mejores.length > 1};
}
export function vorazCompleta(Q, clave) {
  for (let s = 0; s < clave.length; s++) {
    const max = Math.max(...Q[s]);
    if (Q[s].indexOf(max) !== clave[s] || Q[s].filter((v) => v === max).length > 1) return false;
  }
  return true;
}

/**
 * Como q_learning_calibracion, con la traza de cada intento. `forzados` es una lista de intentos
 * (estado, posición) que se aplican sin sortear, como el registro del cálculo a mano.
 */
export function qLearningCalibracion({clave = CLAVE_LIBRO, k = 3, phi, bono = 0, pasos, azar, Q0 = null, alfa = 0.5, epsilon = 0.1, parar = true, traza = false, forzados = []}) {
  const N = clave.length, Q = Q0 ? Q0.map((f) => [...f]) : clave.map(() => new Array(k).fill(0)), registro = [];
  let s = 0, aprendido = -1, completadas = 0;
  for (let t = 0; t < pasos; t++) {
    let eleccion;
    if (t < forzados.length) { s = forzados[t][0]; eleccion = {posicion: forzados[t][1], explora: false, forzado: true}; }
    else eleccion = elegirCalibracion(Q[s], epsilon, azar);
    const pos = eleccion.posicion, {retorno, siguiente, avanzo} = pasoCalibracion(s, pos, clave);
    const phiSig = siguiente === N ? 0 : phi[siguiente], futuro = siguiente === N ? 0 : GAMMA_C * Math.max(...Q[siguiente]);
    const F = GAMMA_C * phiSig - phi[s], rm = retorno + F + (avanzo ? bono : 0);
    const antes = Q[s][pos];
    Q[s][pos] = antes + alfa * (rm + futuro - antes);
    if (siguiente === N) completadas++;
    if (traza) registro.push({t, estado: s, posicion: pos, explora: eleccion.explora, forzado: !!eleccion.forzado, retorno, siguiente, avanzo, F, bono: avanzo ? bono : 0,
      futuro, objetivo: rm + futuro, antes, despues: Q[s][pos], Q: Q.map((f) => [...f]), completadas});
    s = siguiente === N ? 0 : siguiente;
    if (aprendido < 0 && vorazCompleta(Q, clave)) { aprendido = t + 1; if (parar) break; }
  }
  return {Q, aprendido, registro, completadas};
}
