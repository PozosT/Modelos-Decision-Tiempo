// absorcion.js — página «Hasta la absorción, partida por partida» (capítulo 4).
import {generador, num, numCorto, avisarAltura, sortear} from "./comun.js";
import {esValida, validar, matrizRuina, formaCanonica, matrizCanonica, analisisAbsorbente, sobrevivencia, sumasParciales,
  jugar, simularPieza, LINEA, lineaConLimite} from "./cadenas.js";
import {dibujarGrafo, editorMatriz, COLORES_CLASE} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo} from "./dibujos.js";
import {graficoLineas, graficoBarras} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [0.7, 1.5, 3, 6, 12, 25];
const MAX_ANIMACION = 300;
const AZUL = "#2a78d6", NARANJA = "#eb6834";
const RELLENO_ABS = "#f8c9b1", RELLENO = "#eef3fb";
const TINTE = {Q: "#eef3fb", R: "#fdeee6", cero: "#f6f7f9", I: "#e8f4ee"};

// ----------------------------------------------------------------------
// Las funciones del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO_JUGAR = [
  "def jugar(capital, meta, p):",
  "    '''Simula una partida apostando una unidad por ronda. Devuelve (llegó a la meta, rondas).'''",
  "    rondas = 0",
  "    while 0 < capital < meta:",
  "        if np.random.random() < p:",
  "            capital += 1",
  "        else:",
  "            capital -= 1",
  "        rondas += 1",
  "    return capital == meta, rondas",
];
const FLUJO_JUGAR = [
  {id: "inicio", tipo: "inicio", texto: "jugar(capital, meta, p)", lineas: [0], formula: "Entran el capital inicial i, la meta G y p; salen si llegó a G y T, el número de rondas"},
  {id: "cero", tipo: "proceso", texto: "rondas ← 0", lineas: [2], formula: "T se cuenta desde 0"},
  {id: "ciclo", tipo: "ciclo", texto: "¿0 < capital < meta?", lineas: [3], formula: "mientras X<sub>n</sub> sea un estado transitorio, 1, …, G − 1",
    cuerpo: [
      {id: "si", tipo: "si", texto: "¿U < p?", lineas: [4], formula: "U uniforme en [0, 1): la ronda se gana con probabilidad p",
        entonces: [{id: "gana", tipo: "proceso", texto: "capital ← capital + 1", lineas: [5], formula: "X<sub>n+1</sub> = X<sub>n</sub> + 1, con probabilidad p"}],
        sino: [{id: "pierde", tipo: "proceso", texto: "capital ← capital − 1", lineas: [6, 7], formula: "X<sub>n+1</sub> = X<sub>n</sub> − 1, con probabilidad q = 1 − p"}]},
      {id: "suma", tipo: "proceso", texto: "rondas ← rondas + 1", lineas: [8], formula: "una ronda más"},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver (capital = meta, rondas)", lineas: [9], formula: "si la cadena se absorbió en G y T, el número de rondas"},
];
const CODIGO_PIEZA = [
  "def simular_pieza(Q, R, inicio=0):",
  "    '''Simula una pieza desde el transitorio inicio. Devuelve (absorbente final, número de operaciones).'''",
  "    k = len(Q)",
  "    estado = inicio",
  "    operaciones = 0",
  "    while estado < k:                                  # los estados 0, ..., k - 1 son los transitorios",
  "        fila = np.concatenate([Q[estado], R[estado]])  # la fila de P en forma canónica",
  "        estado = np.random.choice(len(fila), p=fila)",
  "        operaciones += 1",
  "    return estado - k, operaciones",
];
const FLUJO_PIEZA = [
  {id: "inicio", tipo: "inicio", texto: "simular_pieza(Q, R, inicio)", lineas: [0], formula: "Entran Q y R de la forma canónica y la posición del transitorio de partida; salen el absorbente final y T"},
  {id: "k", tipo: "proceso", texto: "k ← número de transitorios", lineas: [2], formula: "en la forma canónica, los estados 0, …, k − 1 son transitorios y los siguientes, absorbentes"},
  {id: "estado", tipo: "proceso", texto: "estado ← inicio", lineas: [3], formula: "X<sub>0</sub> = i"},
  {id: "cero", tipo: "proceso", texto: "operaciones ← 0", lineas: [4], formula: "T se cuenta desde 0"},
  {id: "ciclo", tipo: "ciclo", texto: "¿estado < k?", lineas: [5], formula: "mientras X<sub>n</sub> sea transitorio",
    cuerpo: [
      {id: "fila", tipo: "proceso", texto: "fila ← la fila de estado en [Q R]", lineas: [6], formula: "la fila de X<sub>n</sub> en P: primero Q, después R"},
      {id: "sorteo", tipo: "proceso", texto: "estado ← sortear con la fila", lineas: [7], formula: "X<sub>n+1</sub> = el primer j con U &lt; suma acumulada de la fila hasta j"},
      {id: "suma", tipo: "proceso", texto: "operaciones ← operaciones + 1", lineas: [8], formula: "un paso más"},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver (estado − k, operaciones)", lineas: [9], formula: "el absorbente, contado desde 0, y T"},
];
const CODIGO_A = [
  "def analisis_absorbente(Q, R, costos=None):",
  "    '''Matriz fundamental, probabilidades de absorción, tiempo esperado, varianza y costo.'''",
  "    k = len(Q)",
  "    N = np.linalg.inv(np.eye(k) - Q)",
  "    B = N @ R",
  "    t = N @ np.ones(k)",
  "    varianza = (2 * N - np.eye(k)) @ t - t**2",
  "    resultado = {\"N\": N, \"B\": B, \"t\": t, \"var\": varianza}",
  "    if costos is not None:",
  "        resultado[\"g\"] = N @ costos",
  "    return resultado",
];
const FLUJO_A = [
  {id: "inicio", tipo: "inicio", texto: "analisis_absorbente(Q, R, costos)", lineas: [0], formula: "Entran Q, R y, si se quiere, el costo de cada transitorio por período"},
  {id: "k", tipo: "proceso", texto: "k ← número de transitorios", lineas: [2], formula: "k = |𝒯|, el tamaño de Q"},
  {id: "iq", tipo: "proceso", texto: "armar I − Q", lineas: [3], formula: "unos en la diagonal menos las probabilidades entre transitorios"},
  {id: "inv", tipo: "proceso", texto: "N ← la inversa de I − Q", lineas: [3], formula: "N = (I − Q)<sup>−1</sup> = I + Q + Q<sup>2</sup> + ⋯"},
  {id: "B", tipo: "proceso", texto: "B ← N R", lineas: [4], formula: "b<sub>ia</sub> = Σ<sub>j</sub> N<sub>ij</sub> R<sub>ja</sub>"},
  {id: "t", tipo: "proceso", texto: "t ← N 1, la suma de cada fila", lineas: [5], formula: "t<sub>i</sub> = Σ<sub>j</sub> N<sub>ij</sub>"},
  {id: "var", tipo: "proceso", texto: "varianza ← (2N − I) t − t²", lineas: [6], formula: "Var(T | X<sub>0</sub> = i) = ((2N − I) t)<sub>i</sub> − t<sub>i</sub><sup>2</sup>"},
  {id: "res", tipo: "proceso", texto: "resultado ← N, B, t y varianza", lineas: [7], formula: "un diccionario con las cuatro cantidades"},
  {id: "si", tipo: "si", texto: "¿hay costos?", lineas: [8], formula: "costos is not None",
    entonces: [{id: "g", tipo: "proceso", texto: "g ← N c", lineas: [9], formula: "g<sub>i</sub> = Σ<sub>j</sub> N<sub>ij</sub> c<sub>j</sub>"}], sino: []},
  {id: "fin", tipo: "fin", texto: "devolver resultado", lineas: [10], formula: "N, B, t, la varianza y, si hay costos, g"},
];

// ----------------------------------------------------------------------
// Casos
// ----------------------------------------------------------------------
const limite = lineaConLimite();
const CASOS_PAGINA = {
  ruina: {titulo: "Ruina del jugador (cap. 4, ej. 1)", ruina: true, meta: 4, p: 0.4, inicial: 2, unidad: "rondas",
    nota: "Capital de la jugadora, que apuesta una ficha por ronda y se retira con 0 o al llegar a la meta. Cambie p y la meta con los deslizadores."},
  cxc: {titulo: "Cuentas por cobrar (cap. 4, ej. 2)", estados: ["0-30", "31-60", "61-90", "Pag", "Cast"], inicial: 0, unidad: "meses",
    matriz: () => [[0, 0.4, 0, 0.6, 0], [0, 0.1, 0.5, 0.4, 0], [0, 0, 0.3, 0.3, 0.4], [0, 0, 0, 1, 0], [0, 0, 0, 0, 1]],
    posiciones: [[0, 0.62], [0.5, 0.62], [1, 0.62], [0.5, 0], [1, 1]],
    nota: "Antigüedad de cada peso que se debe, en días. Pag es pagado y Cast, castigado como incobrable."},
  linea: {titulo: "Línea con reprocesos (cap. 4, ej. 3)", estados: ["M", "I", "R", "Apr", "Des"], inicial: 0, unidad: "operaciones",
    matriz: () => matrizCanonica(LINEA.Q, LINEA.R), costos: [...LINEA.costos, 0, 0], posiciones: [[0, 0.5], [0.45, 0.5], [1, 0.5], [0.45, 0], [0.45, 1]],
    nota: "M es mecanizado, I inspección y R reproceso; Apr es aprobada y Des, desecho. Cada operación cuesta 20 en M, 5 en I y 12 en R."},
  limite: {titulo: "Línea con máximo dos reprocesos (cap. 4, ej. 3)", estados: [...limite.nombres, "Apr", "Des"], inicial: 0, unidad: "operaciones",
    matriz: () => matrizCanonica(limite.Q, limite.R), costos: [...limite.costos, 0, 0],
    posiciones: [[0, 0.5], [0.2, 0.5], [0.4, 0.5], [0.6, 0.5], [0.8, 0.5], [1, 0.5], [0.6, 0], [0.4, 1]], proporcion: 0.42, ancho: true,
    nota: "El estado ampliado: I0, I1 e I2 son la inspección con 0, 1 y 2 reprocesos encima; R1 y R2, el primer y el segundo reproceso. Desde I2 lo que no se aprueba se desecha."},
  libre: {titulo: "Mi propia cadena", estados: ["1", "2", "3", "4"], inicial: 0, unidad: "pasos",
    matriz: () => [[0.5, 0.3, 0.2, 0], [0, 1, 0, 0], [0.1, 0.2, 0.3, 0.4], [0, 0, 0, 1]],
    nota: "Escriba las probabilidades. Los estados con un 1 en la diagonal son absorbentes; puede agregar o quitar estados (hasta 8)."},
};

let caso = "ruina", P = null, nombres = [], costos = null, inicio = 0, valida = true, unidad = "rondas", p = 0.4, meta = 4;
let fc = null, an = null, verCanonica = true;
let flujo = null, traza = [], k = 0, reloj = null, porLinea = true;
let flujoA = null, trazaA = [], kA = 0, relojA = null;

const esRuina = () => !!CASOS_PAGINA[caso].ruina;
const nk = () => fc.transitorios.length;
const posI = () => fc.transitorios.indexOf(inicio);
const nomT = (q) => nombres[fc.transitorios[q]];              // nombre del transitorio en la posición q
const nomA = (a) => nombres[fc.absorbentes[a]];               // nombre del absorbente a (columna a de R)
const nomC = (q) => nombres[fc.orden[q]];                     // nombre en la posición q de la forma canónica
const conjunto = (lista) => `{${lista.map((i) => nombres[i]).join(", ")}}`;
const lista_ = (l) => (l.length === 1 ? l[0] : l.slice(0, -1).join(", ") + " y " + l[l.length - 1]);
const unidadDe = (v) => (Math.abs(v - 1) < 1e-12 ? unidad.replace(/es$/, "").replace(/s$/, "") : unidad);
const costosCanon = () => (costos ? fc.transitorios.map((i) => costos[i]) : null);

// ----------------------------------------------------------------------
// Panel de la cadena y su forma canónica
// ----------------------------------------------------------------------
const colores = () => P.map((_, i) => (fc.absorbentes.includes(i) ? RELLENO_ABS : RELLENO));
/** Posiciones fijas de los nodos del caso, si el número de estados no ha cambiado. */
function disposicion() {
  const c = CASOS_PAGINA[caso];
  return c.posiciones && c.posiciones.length === P.length ? {posiciones: c.posiciones, proporcion: c.proporcion || 0.62} : {};
}
function pintarGrafo() {
  dibujarGrafo($("grafo"), P.map((f) => f.map((v) => Math.max(v, 0))), {nombres, colores: colores(), activo: inicio, ...disposicion()});
}
/** Tabla de la matriz: en el orden del caso o en forma canónica, con los bloques Q, R, 0 e I. */
function pintarMatriz() {
  const orden = verCanonica ? fc.orden : P.map((_, i) => i), kk = nk(), m = P.length;
  const bloque = (r, c) => (r < kk ? (c < kk ? "Q" : "R") : c < kk ? "cero" : "I");
  const borde = (r, c) => (verCanonica ? `${c === kk - 1 && kk < m ? "border-right:2px solid #5f6470;" : ""}${r === kk - 1 && kk < m ? "border-bottom:2px solid #5f6470;" : ""}` : "");
  const absC = (i) => fc.absorbentes.includes(i);
  const cab = `<tr><th>de \\ a</th>${orden.map((j, c) => `<th style="${absC(j) ? "color:#b5480f" : ""};${verCanonica && c === kk - 1 && kk < m ? "border-right:2px solid #5f6470" : ""}">${nombres[j]}</th>`).join("")}</tr>`;
  const filas = orden.map((i, r) => `<tr><td style="${absC(i) ? "color:#b5480f;font-weight:600" : "font-weight:600"};${verCanonica && r === kk - 1 && kk < m ? "border-bottom:2px solid #5f6470" : ""}">${nombres[i]}</td>` +
    orden.map((j, c) => {
      const v = P[i][j], fondo = verCanonica ? TINTE[bloque(r, c)] : absC(i) ? "#fdf6f2" : "";
      return `<td style="background:${fondo};${borde(r, c)}" class="${Math.abs(v) < 1e-12 ? "gris" : ""}">${Math.abs(v) < 1e-12 ? "0" : numCorto(v, 3)}</td>`;
    }).join("") + "</tr>").join("");
  const leyenda = verCanonica && kk < m && kk > 0
    ? `<div class="leyenda" style="margin-top:4px"><span><span class="muestra" style="background:${TINTE.Q};border:1px solid #c9d6ea"></span>Q: de transitorio a transitorio (${kk} × ${kk})</span><span><span class="muestra" style="background:${TINTE.R};border:1px solid #f0c9b3"></span>R: de transitorio a absorbente (${kk} × ${m - kk})</span><span><span class="muestra" style="background:${TINTE.I};border:1px solid #bfe0cc"></span>I: el absorbente se queda</span></div>`
    : "";
  $("matriz").innerHTML = `<table class="tabla-traza compacta">${cab}${filas}</table>${leyenda}`;
}
function pintarVeredicto() {
  const A = fc.absorbentes, T = fc.transitorios;
  let t;
  if (!A.length) t = enc("Sin estados absorbentes") + "Ningún estado tiene p<sub>aa</sub> = 1, así que la cadena no es absorbente y Q es toda la matriz P. Ponga un 1 en la diagonal de algún estado.";
  else {
    const yaCanonica = fc.orden.every((v, q) => v === q);
    t = enc("La forma canónica") + `${A.length === 1 ? `El estado ${nombres[A[0]]} es absorbente` : `Los estados ${lista_(A.map((a) => nombres[a]))} son absorbentes`} y ${T.length === 1 ? `${nombres[T[0]]} es transitorio` : `${lista_(T.map((i) => nombres[i]))} son transitorios`}. ` +
      (yaCanonica ? "El caso ya viene con los transitorios primero, así que el orden del caso es la forma canónica. " : "Para la forma canónica se ponen primero los transitorios y después los absorbentes, en las filas y en las columnas a la vez. ");
    if (fc.absorbente) t += "Desde todos los transitorios se llega a un absorbente, así que la cadena es absorbente y existe N = (I − Q)<sup>−1</sup>.";
    else {
      const malos = T.filter((i) => !fc.llegada.seguro[i]);
      const tr = fc.llegada.trampa, de = (l) => (l.length === 1 ? `el estado ${nombres[l[0]]}` : `los estados ${lista_(l.map((i) => nombres[i]))}`);
      t += `Pero desde ${de(tr)} no se llega a ningún absorbente` + (malos.length > tr.length ? `, y desde ${de(malos.filter((i) => !tr.includes(i)))} la cadena puede caer ahí` : "") +
        ". La cadena puede quedarse para siempre entre transitorios: no es absorbente, I − Q es singular y N no existe.";
    }
  }
  $("veredicto").innerHTML = t;
}

// ----------------------------------------------------------------------
// 1. Una partida, paso a paso
// ----------------------------------------------------------------------
const leerSemilla = () => Math.max(Math.round(Number($("semilla").value) || 1), 1);
function trazaJugar() {
  const azar = generador(leerSemilla()), t = [], vis = new Array(P.length).fill(0);
  let capital = inicio, rondas = 0, corte = false;
  const camino = [capital], foto = (o) => ({...o, camino: [...camino], vis: [...vis]});
  t.push(foto({id: "inicio", x: capital, n: null}));
  t.push(foto({id: "cero", x: capital, n: 0}));
  while (true) {
    const sigue = 0 < capital && capital < meta;
    if (sigue && rondas >= MAX_ANIMACION) { corte = true; break; }
    if (sigue) vis[capital]++;
    t.push(foto({id: "ciclo", x: capital, n: rondas, sigue}));
    if (!sigue) break;
    const u = azar(), gana = u < p;
    t.push(foto({id: "si", x: capital, n: rondas, u, gana}));
    const desde = capital;
    capital += gana ? 1 : -1;
    camino.push(capital);
    t.push(foto({id: gana ? "gana" : "pierde", x: capital, desde, n: rondas, u}));
    rondas++;
    t.push(foto({id: "suma", x: capital, n: rondas}));
  }
  t.push(foto({id: "fin", x: capital, n: rondas, corte}));
  return t;
}
/** La traza de simular_pieza, en posiciones de la forma canónica; x es el estado original. */
function trazaPieza() {
  const azar = generador(leerSemilla()), t = [], kk = nk(), vis = new Array(P.length).fill(0), Q = fc.Q, R = fc.R;
  let e = posI(), ops = 0, corte = false;
  const camino = [fc.orden[e]], foto = (o) => ({...o, camino: [...camino], vis: [...vis]});
  t.push(foto({id: "inicio", x: fc.orden[e], n: null}));
  t.push(foto({id: "k", x: fc.orden[e], n: null}));
  t.push(foto({id: "estado", x: fc.orden[e], e, n: null}));
  t.push(foto({id: "cero", x: fc.orden[e], e, n: 0}));
  while (true) {
    const sigue = e < kk;
    if (sigue && ops >= MAX_ANIMACION) { corte = true; break; }
    if (sigue) vis[fc.orden[e]]++;
    t.push(foto({id: "ciclo", x: fc.orden[e], e, n: ops, sigue}));
    if (!sigue) break;
    t.push(foto({id: "fila", x: fc.orden[e], e, n: ops}));
    const u = azar(), fila = [...Q[e], ...R[e]], sig = sortear(fila, u);
    camino.push(fc.orden[sig]);
    t.push(foto({id: "sorteo", x: fc.orden[sig], desde: fc.orden[e], eDesde: e, e: sig, n: ops, u}));
    e = sig; ops++;
    t.push(foto({id: "suma", x: fc.orden[e], e, n: ops}));
  }
  t.push(foto({id: "fin", x: fc.orden[e], e, n: ops, corte}));
  return t;
}
const ultimo = () => traza.length - 1;
function adelante() {
  if (k >= ultimo()) return false;
  if (porLinea) { k++; return true; }
  let j = k + 1;
  while (j < ultimo() && traza[j + 1].id !== "ciclo") j++;
  k = j;
  return true;
}
function atras() {
  if (k <= 0) return false;
  if (porLinea) { k--; return true; }
  let j = k - 1;
  while (j > 0 && traza[j].id !== "ciclo") j--;
  k = Math.max(j - 1, 0);
  return true;
}
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (k >= ultimo()) k = 0;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintarPartida(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}
function textoCamino(c) {
  const partes = c.map((i) => nombres[i]);
  return partes.length > 40 ? partes.slice(0, 8).join(" → ") + " → … → " + partes.slice(-24).join(" → ") : partes.join(" → ");
}
const esSorteo = (paso) => paso.id === "gana" || paso.id === "pierde" || paso.id === "sorteo";
function pintarPartida() {
  const paso = traza[k], ruinaC = esRuina();
  $("atras").disabled = k <= 0; $("adelante").disabled = k >= ultimo();
  const recorridos = [];
  for (let q = 0; q + 1 < paso.camino.length; q++) {
    const a = paso.camino[q], b = paso.camino[q + 1];
    if (!recorridos.some((r) => r[0] === a && r[1] === b)) recorridos.push([a, b, "#8fb5e6"]);
  }
  const arco = esSorteo(paso) ? [paso.desde, paso.x] : null;
  dibujarGrafo($("grafo-partida"), P, {nombres, colores: colores(), activo: paso.x, arco, arcosResaltados: recorridos, ...disposicion(), etiquetas: !CASOS_PAGINA[caso].ancho,
    ...(CASOS_PAGINA[caso].ancho ? {proporcion: 0.8} : {}),
    marcas: Object.fromEntries(fc.transitorios.filter((i) => paso.vis[i] > 0).map((i) => [i, `${paso.vis[i]}×`]))});
  // Barra del sorteo
  if (ruinaC && (paso.id === "si" || paso.id === "gana" || paso.id === "pierde")) {
    $("detalle").innerHTML = `<div class="nota" style="margin:6px 0 2px">La ronda se gana si U cae en el primer tramo, de largo p = ${numCorto(p, 3)}.</div><div id="barra"></div>`;
    barraSorteo($("barra"), {etiquetas: ["gana (+1)", "pierde (−1)"], probabilidades: [p, 1 - p], colores: [AZUL, NARANJA], u: paso.u, elegido: paso.id === "si" ? null : paso.gana || paso.id === "gana" ? 0 : 1, alto: 84});
  } else if (!ruinaC && (paso.id === "fila" || paso.id === "sorteo")) {
    const e = paso.id === "fila" ? paso.e : paso.eDesde, fila = [...fc.Q[e], ...fc.R[e]];
    $("detalle").innerHTML = `<div class="nota" style="margin:6px 0 2px">Fila de ${nomC(e)} en [Q R]: los tramos azules llevan a un transitorio (Q) y los naranjas a un absorbente (R).</div><div id="barra"></div>`;
    barraSorteo($("barra"), {etiquetas: fc.orden.map((i) => nombres[i]), probabilidades: fila, colores: fc.orden.map((i, q) => (q < nk() ? AZUL : NARANJA)),
      u: paso.id === "sorteo" ? paso.u : null, elegido: paso.id === "sorteo" ? paso.e : null, alto: 84});
  } else $("detalle").innerHTML = `<div class="nota" style="margin-top:6px">Camino: ${textoCamino(paso.camino)}</div>`;
  // Visitas en esta partida contra N
  const fi = posI();
  $("visitas-partida").innerHTML = fc.transitorios.length ? `<table class="tabla-traza compacta" style="margin-top:6px"><thead><tr><th>Visitas a</th>${fc.transitorios.map((i) => `<th>${nombres[i]}</th>`).join("")}</tr></thead><tbody>` +
    `<tr><td>en esta partida</td>${fc.transitorios.map((i) => `<td style="${i === paso.x && paso.id === "ciclo" && paso.sigue ? "background:var(--resaltado)" : ""}">${paso.vis[i]}</td>`).join("")}</tr>` +
    (an.singular ? "" : `<tr><td>esperadas, N<sub>${nombres[inicio]},j</sub></td>${fc.transitorios.map((_, q) => `<td>${numCorto(an.N[fi][q], 3)}</td>`).join("")}</tr>`) + "</tbody></table>" : "";
  // Puente y narración
  let extra = "";
  switch (paso.id) {
    case "inicio": extra = ruinaC ? `capital = ${inicio}, meta = ${meta}, p = ${numCorto(p, 3)}` : `inicio = ${posI()}, que es el estado ${nombres[inicio]}`; break;
    case "k": extra = `k = ${nk()}`; break;
    case "estado": extra = `estado = ${paso.e} (${nombres[paso.x]})`; break;
    case "cero": extra = `${ruinaC ? "rondas" : "operaciones"} = 0`; break;
    case "ciclo": extra = paso.sigue
      ? (ruinaC ? `0 < ${paso.x} < ${meta}: sí, otra ronda` : `estado = ${paso.e} < ${nk()}: sí, ${nombres[paso.x]} es transitorio`)
      : (ruinaC ? `capital = ${paso.x}: no, la partida termina` : `estado = ${paso.e} ≥ ${nk()}: no, ${nombres[paso.x]} es absorbente`); break;
    case "si": extra = `U = ${numCorto(paso.u, 3)} ${paso.gana ? "&lt;" : "≥"} p = ${numCorto(p, 3)}: ${paso.gana ? "sí, gana" : "no, pierde"}`; break;
    case "gana": case "pierde": extra = `capital = ${paso.x}`; break;
    case "fila": extra = `fila = (${[...fc.Q[paso.e], ...fc.R[paso.e]].map((v) => numCorto(v, 3)).join("; ")})`; break;
    case "sorteo": {
      const fila = [...fc.Q[paso.eDesde], ...fc.R[paso.eDesde]];
      let acum = 0;
      for (let j = 0; j <= paso.e; j++) acum += fila[j];
      extra = `U = ${numCorto(paso.u, 3)} está entre ${numCorto(acum - fila[paso.e], 3)} y ${numCorto(acum, 3)}: estado = ${paso.e} (${nombres[paso.x]})`;
      break;
    }
    case "suma": extra = `${ruinaC ? "rondas" : "operaciones"} = ${paso.n}`; break;
    default: extra = paso.corte ? `después de ${paso.n} pasos todavía no se absorbe` : ruinaC ? `(${paso.x === meta ? "True" : "False"}, ${paso.n})` : `(${paso.e - nk()}, ${paso.n}): ${nombres[paso.x]} en ${paso.n} ${unidadDe(paso.n)}`;
  }
  flujo.activar(paso.id, extra);
  $("i-n").textContent = paso.n === null ? "—" : paso.n;
  $("i-n-det").textContent = paso.n === null ? "todavía no se cuenta" : paso.id === "fin" && !paso.corte ? "es T" : "";
  $("i-x").textContent = nombres[paso.x];
  $("i-x-det").textContent = fc.absorbentes.includes(paso.x) ? "absorbente" : "transitorio";
  $("narracion").innerHTML = ruinaC ? narrarJugar(paso) : narrarPieza(paso);
}
function narrarJugar(paso) {
  switch (paso.id) {
    case "inicio": return enc("Inicio") + `La jugadora empieza con ${inicio} ${inicio === 1 ? "ficha" : "fichas"} y quiere llegar a ${meta}. La función simula una sola partida y devuelve si llegó a la meta y cuántas rondas jugó.`;
    case "cero": return enc("Rondas = 0") + "Todavía no se ha jugado ninguna ronda.";
    case "ciclo": return paso.sigue
      ? enc(`Ronda ${paso.n + 1}`) + `El ciclo pregunta si el capital es un estado transitorio, entre 1 y ${meta - 1}. Con ${paso.x} lo es, así que se juega otra ronda. Es la visita número ${paso.vis[paso.x]} a ${paso.x}; N cuenta el número esperado de estas visitas.`
      : enc(paso.x === meta ? "Llegó a la meta" : "Se arruinó") + `El capital es ${paso.x}, un estado absorbente, y el ciclo termina. En la cadena, ${paso.x} tiene un lazo con probabilidad 1, pero el código no necesita simularlo: basta con dejar de jugar.`;
    case "si": return enc(`Ronda ${paso.n + 1}`) + `El <code>if</code> es la bifurcación de la cadena: se sortea U = ${numCorto(paso.u, 3)} y ${paso.gana ? `como es menor que p = ${numCorto(p, 3)}, la ronda se gana` : `como no es menor que p = ${numCorto(p, 3)}, la ronda se pierde`}.`;
    case "gana": return enc(`Ronda ${paso.n + 1}`) + `Gana una ficha: el capital pasa de ${paso.desde} a ${paso.x}, el arco de ${paso.desde} a ${paso.x} en el diagrama, con probabilidad p.`;
    case "pierde": return enc(`Ronda ${paso.n + 1}`) + `Pierde una ficha: el capital pasa de ${paso.desde} a ${paso.x}, el arco de ${paso.desde} a ${paso.x} en el diagrama, con probabilidad q = 1 − p.`;
    case "suma": return enc(`Ronda ${paso.n}`) + `Se cuenta la ronda: rondas = ${paso.n}.`;
    default: return paso.corte
      ? enc("Corte") + `Después de ${MAX_ANIMACION} rondas la partida sigue y la animación se detiene aquí.`
      : enc("Fin") + `La función devuelve (${paso.x === meta ? "True" : "False"}, ${paso.n}): la jugadora ${paso.x === meta ? "llegó a la meta" : "se arruinó"} en ${paso.n} ${paso.n === 1 ? "ronda" : "rondas"}. La tabla de visitas muestra cuántas rondas empezó con cada capital; su suma es T. La sección 2 repite la partida miles de veces.`;
  }
}
function narrarPieza(paso) {
  const kk = nk();
  switch (paso.id) {
    case "inicio": return enc("Inicio") + `La función recibe Q y R de la forma canónica y la posición del estado de partida, ${posI()}, que es ${nombres[inicio]}. Simula un solo recorrido hasta la absorción.`;
    case "k": return enc("Los transitorios") + `Hay k = ${kk} transitorios. En la forma canónica ocupan las posiciones 0 a ${kk - 1}, y los absorbentes las posiciones ${kk} a ${P.length - 1}. Por eso basta comparar el estado con k para saber si la cadena ya se absorbió.`;
    case "estado": return enc("X₀") + `El estado de partida es ${nombres[inicio]}, en la posición ${paso.e}.`;
    case "cero": return enc("Operaciones = 0") + "Todavía no se ha dado ningún paso.";
    case "ciclo": return paso.sigue
      ? enc(`Paso ${paso.n + 1}`) + `${nombres[paso.x]} está en la posición ${paso.e}, menor que k = ${kk}: es transitorio y hay que dar otro paso. Es la visita número ${paso.vis[paso.x]} a ${nombres[paso.x]}; N cuenta el número esperado de estas visitas.`
      : enc("Absorbido") + `${nombres[paso.x]} está en la posición ${paso.e}, que no es menor que k = ${kk}: es absorbente y el ciclo termina.`;
    case "fila": return enc(`Paso ${paso.n + 1}`) + `La fila de ${nombres[paso.x]} en P se arma pegando su fila de Q y su fila de R. Como está en forma canónica, las primeras ${kk} posiciones son transitorios y las demás, absorbentes.`;
    case "sorteo": return enc(`Paso ${paso.n + 1}`) + `U = ${numCorto(paso.u, 3)} cae en el tramo de ${nombres[paso.x]}. ${paso.e < kk ? "Es un tramo de Q, así que la cadena sigue entre los transitorios." : "Es un tramo de R: la cadena se absorbe en este paso."}`;
    case "suma": return enc(`Paso ${paso.n}`) + `Se cuenta el paso: operaciones = ${paso.n}.`;
    default: return paso.corte
      ? enc("Corte") + `Después de ${MAX_ANIMACION} pasos la cadena no se absorbe y la animación se detiene aquí.${an.singular ? " Desde este estado la cadena puede no absorberse nunca." : " Pruebe otra semilla."}`
      : enc("Fin") + `La función devuelve (${paso.e - kk}, ${paso.n}): la cadena se absorbió en ${nombres[paso.x]}, el absorbente número ${paso.e - kk} (contando desde 0), después de ${paso.n} ${unidadDe(paso.n)}. La tabla muestra las visitas a cada transitorio; su suma es T.`;
  }
}

// ----------------------------------------------------------------------
// 2. Muchas partidas
// ----------------------------------------------------------------------
function pintarPartidas() {
  const R = Number($("partidas").value), azar = generador(Math.max(Math.round(Number($("semilla-partidas").value) || 1), 1));
  const kk = nk(), r = fc.absorbentes.length, i0 = posI(), ruinaC = esRuina();
  const vis = new Array(P.length).fill(0), finales = new Array(r).fill(0), tiempos = [];
  let perdidos = 0;
  const trampas = fc.llegada ? fc.llegada.trampa.map((i) => fc.orden.indexOf(i)) : [];
  if (ruinaC) {
    for (let q = 0; q < R; q++) { const v = jugar(inicio, meta, p, azar, {guardar: false, visitas: vis}); finales[v.gano ? 1 : 0]++; tiempos.push(v.rondas); }
  } else {
    const visC = new Array(P.length).fill(0);
    for (let q = 0; q < R; q++) {
      const v = simularPieza(fc.Q, fc.R, i0, azar, {guardar: false, visitas: visC, sinSalida: trampas, maxPasos: 1e5});
      if (v.final === null) perdidos++; else { finales[v.final]++; tiempos.push(v.operaciones); }
    }
    visC.forEach((v, q) => { if (q < kk) vis[fc.orden[q]] = v; });
  }
  const visMedia = fc.transitorios.map((i) => vis[i] / R);
  const exactoN = an.singular ? null : an.N[i0], exactoB = an.singular ? null : an.B[i0];
  if (perdidos) $("g-visitas").innerHTML = `<div class="nota">Las partidas que no se absorben se cortan, así que sus visitas no se pueden contar completas.</div>`;
  else graficoBarras($("g-visitas"), {categorias: fc.transitorios.map((i) => nombres[i]), alto: 200, series: [
    ...(exactoN ? [{nombre: `N, fila de ${nombres[inicio]}`, color: AZUL, valores: exactoN}] : []),
    {nombre: `promedio en ${num(R, 0)} partidas`, color: NARANJA, valores: visMedia}],
  x: {etiqueta: "estado transitorio j"}, y: {etiqueta: "visitas a j antes de absorberse"}, formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  graficoBarras($("g-final"), {categorias: fc.absorbentes.map((a) => nombres[a]), alto: 200, y: {etiqueta: "probabilidad de terminar en a", dominio: [0, 1]}, series: [
    ...(exactoB ? [{nombre: `B, fila de ${nombres[inicio]}`, color: AZUL, valores: exactoB}] : []),
    {nombre: `fracción de ${num(R, 0)} partidas`, color: NARANJA, valores: finales.map((f) => f / R)}],
  x: {etiqueta: "estado absorbente a"}, formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  // Distribución de T
  let nMax = 1;
  const S = sobrevivencia(fc.Q, i0, 2000);
  const inf = an.singular ? S[2000] : 0;
  while (nMax < 2000 && S[nMax] - inf > 0.003) nMax++;
  nMax = Math.min(Math.max(nMax, 3), 200);
  const frec = new Array(nMax + 1).fill(0);
  for (const t of tiempos) if (t <= nMax) frec[t]++;
  const categorias = Array.from({length: nMax}, (_, q) => q + 1);
  graficoBarras($("g-duracion"), {categorias, alto: 200, series: [
    {nombre: "exacta, P(T = n) = (Qⁿ⁻¹1)ᵢ − (Qⁿ1)ᵢ", color: AZUL, valores: categorias.map((n) => S[n - 1] - S[n])},
    {nombre: `frecuencia en ${num(R, 0)} partidas`, color: NARANJA, valores: categorias.map((n) => frec[n] / R)}],
  x: {etiqueta: `n (${unidad})`}, y: {etiqueta: "probabilidad de absorberse justo en n"}, formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 3))});
  // Tabla
  const n = tiempos.length, media = tiempos.reduce((a, b) => a + b, 0) / Math.max(n, 1);
  const varPob = tiempos.reduce((a, b) => a + (b - media) ** 2, 0) / Math.max(n, 1);
  const ee = Math.sqrt(varPob / Math.max(n - 1, 1));
  const ex = (v, d = 4) => (an.singular ? "—" : numCorto(v, d));
  let filas = fc.transitorios.map((i, q) => `<tr><td>Visitas a ${nombres[i]}</td><td>${perdidos ? "—" : numCorto(visMedia[q], 4)}</td><td>${ex(exactoN && exactoN[q])}</td><td>N<sub>${nombres[inicio]},${nombres[i]}</sub></td></tr>`).join("") +
    fc.absorbentes.map((a, q) => `<tr><td>Termina en ${nombres[a]}</td><td>${numCorto(finales[q] / R, 4)}</td><td>${ex(exactoB && exactoB[q])}</td><td>b<sub>${nombres[inicio]},${nombres[a]}</sub> = (N R)<sub>${nombres[inicio]},${nombres[a]}</sub></td></tr>`).join("") +
    `<tr><td>Duración media, E[T]</td><td>${n ? `${numCorto(media, 3)} ± ${numCorto(ee, 3)}${perdidos ? " (solo las que se absorben)" : ""}` : "—"}</td><td>${ex(an.t && an.t[i0], 3)}</td><td>t<sub>${nombres[inicio]}</sub>, la suma de la fila de N</td></tr>` +
    `<tr><td>Varianza de T</td><td>${n ? numCorto(varPob, 3) : "—"}</td><td>${ex(an.var && an.var[i0], 3)}</td><td>((2N − I) t)<sub>${nombres[inicio]}</sub> − t<sub>${nombres[inicio]}</sub><sup>2</sup></td></tr>`;
  if (costos && !an.singular) {
    const c = costosCanon(), costoSim = fc.transitorios.reduce((s, i, q) => s + c[q] * visMedia[q], 0);
    filas += `<tr><td>Costo de las operaciones</td><td>${numCorto(costoSim, 3)}</td><td>${numCorto(an.g[i0], 3)}</td><td>g<sub>${nombres[inicio]}</sub> = (N c)<sub>${nombres[inicio]}</sub></td></tr>`;
  }
  if (perdidos) filas += `<tr><td>No se absorben</td><td>${numCorto(perdidos / R, 4)}</td><td>${numCorto(inf, 4)}</td><td>límite de (Qⁿ1)<sub>${nombres[inicio]}</sub></td></tr>`;
  $("tabla-partidas").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th></th><th>En las partidas</th><th>Exacto</th><th>Cómo se calcula</th></tr></thead><tbody>${filas}</tbody></table>`;
  // Nota
  let nota;
  if (an.singular) nota = `La cadena no es absorbente: ${perdidos ? `${num(perdidos, 0)} de las ${num(R, 0)} partidas cayeron en ${conjunto(fc.llegada.trampa)}, de donde no se llega a un absorbente, y la simulación las cortó; <code>simular_pieza</code> se quedaría dando pasos para siempre. ` : ""}N no existe, así que no hay valores exactos.`;
  else if (varPob < 1e-12 && n) nota = `Todas las partidas duran exactamente ${numCorto(media, 3)} ${unidadDe(media)}: desde ${nombres[inicio]}, T no es aleatorio.`;
  else {
    const z = Math.abs(media - an.t[i0]) / (ee || 1);
    nota = `Cada barra naranja de la izquierda es un promedio de visitas y converge a la entrada de N, que es un número esperado de visitas. La duración media de ${num(R, 0)} partidas difiere de t<sub>${nombres[inicio]}</sub> en ${numCorto(z, 1)} ${Math.abs(z - 1) < 0.05 ? "error estándar" : "errores estándar"}, ${z < 2.5 ? "lo que es compatible con el azar del muestreo" : "más de lo que suele dar el azar: pruebe otra semilla"}. Como T es la suma de las visitas a los transitorios, la duración media es la suma de las barras azules de la izquierda.`;
    if (costos) nota += " El costo medio, igual, es la suma de las visitas por el costo de cada operación.";
  }
  $("nota-partidas").innerHTML = nota;
  const linea = ruinaC
    ? `partidas = [jugar(${inicio}, ${meta}, ${numCorto(p, 4).replace(",", ".")}) for r in range(${R})]`
    : `piezas = [simular_pieza(Q, R, ${i0}) for r in range(${R})]`;
  $("codigo-partidas").innerHTML = `<ol class="seudocodigo codigo-py"><li>${linea}</li></ol><div class="nota" style="margin:2px 0 8px">${ruinaC
    ? "Como en el ejemplo 1 del cuaderno. <code>jugar</code> solo devuelve si llegó a la meta y las rondas; la página cuenta además las rondas que empezaron con cada capital."
    : `Como en el ejemplo 3 del cuaderno, con Q y R de la forma canónica; la posición ${i0} es el estado ${nombres[inicio]}. <code>simular_pieza</code> devuelve el absorbente final y las operaciones; la página cuenta además las visitas a cada transitorio.`}</div>`;
}

// ----------------------------------------------------------------------
// 3. analisis_absorbente, paso a paso
// ----------------------------------------------------------------------
function trazaA_() {
  const t = [{id: "inicio"}, {id: "k"}, {id: "iq"}, {id: "inv"}];
  if (an.singular) { t.push({id: "fin", error: true}); return t; }
  t.push({id: "B"}, {id: "t"}, {id: "var"}, {id: "res"}, {id: "si"});
  if (costos) t.push({id: "g"});
  t.push({id: "fin"});
  return t;
}
const ORDEN_A = ["inicio", "k", "iq", "inv", "B", "t", "var", "res", "si", "g", "fin"];
function tablaMat(M, filas, columnas, {fila = null, titulo = ""} = {}) {
  return `<div class="nota" style="margin:6px 0 2px">${titulo}</div><table class="tabla-traza compacta"><thead><tr><th></th>${columnas.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>` +
    M.map((f, r) => `<tr class="${r === fila ? "actual" : ""}"><td>${filas[r]}</td>${f.map((v) => `<td class="${Math.abs(v) < 1e-12 ? "gris" : ""}">${Math.abs(v) < 1e-12 ? "0" : numCorto(v, 4)}</td>`).join("")}</tr>`).join("") + "</tbody></table>";
}
function pintarPasoA() {
  const paso = trazaA[kA], hasta = ORDEN_A.indexOf(paso.id), ya = (id) => !an.singular && ORDEN_A.indexOf(id) <= hasta && trazaA.some((s) => s.id === id);
  $("atras-a").disabled = kA <= 0; $("adelante-a").disabled = kA >= trazaA.length - 1;
  const T = fc.transitorios.map((i) => nombres[i]), A = fc.absorbentes.map((a) => nombres[a]), i0 = posI(), kk = nk();
  let html = "";
  if (hasta >= 1) html += `<div class="nota" style="margin-bottom:4px">k = ${kk} transitorios (${T.join(", ")}) y ${A.length} absorbentes (${A.join(", ")}). La fila resaltada es la del estado de partida.</div>`;
  if (hasta >= 2 && (paso.id === "iq" || paso.id === "inv" || an.singular)) html += tablaMat(an.IQ, T, T, {fila: i0, titulo: "I − Q"});
  if (an.singular && hasta >= 3) html += `<div style="color:#b42318;margin-top:6px;font-size:0.82rem">LinAlgError: Singular matrix</div>`;
  if (ya("inv")) html += tablaMat(an.N, T, T, {fila: i0, titulo: "N = (I − Q)<sup>−1</sup>: visitas esperadas a cada transitorio (columnas) desde cada uno (filas)"});
  if (ya("B")) html += tablaMat(an.B, T, A, {fila: i0, titulo: "B = N R: probabilidad de terminar en cada absorbente"});
  if (ya("t")) {
    const cols = ["t = N 1"], filas = fc.transitorios.map((_, q) => [an.t[q]]);
    if (ya("var")) { cols.push("varianza", "desv. estándar"); filas.forEach((f, q) => f.push(an.var[q], Math.sqrt(Math.max(an.var[q], 0)))); }
    if (ya("g")) { cols.push("g = N c"); filas.forEach((f, q) => f.push(an.g[q])); }
    html += tablaMat(filas, T, cols, {fila: i0, titulo: `Duración${ya("g") ? " y costo" : ""} hasta la absorción, en ${unidad}`});
  }
  $("calculos").innerHTML = html;
  let extra = "", texto = "";
  const fila = (v) => `(${v.map((x) => numCorto(x, 3)).join("; ")})`;
  switch (paso.id) {
    case "inicio":
      extra = costos ? `costos = ${fila(costosCanon())}` : "costos = None";
      texto = enc("Inicio") + `La función recibe Q, R${costos ? " y el costo de cada operación en los transitorios" : " y ningún costo"}. No simula nada: todo sale de una sola matriz, N.`;
      break;
    case "k": extra = `k = ${kk}`; texto = enc("El tamaño") + `Q es de ${kk} × ${kk}, una fila y una columna por transitorio.`; break;
    case "iq": extra = `I − Q, de ${kk} × ${kk}`; texto = enc("I − Q") + "Se resta Q de la identidad. Es la misma matriz del sistema del primer paso del capítulo 3, con A igual al conjunto de los absorbentes."; break;
    case "inv":
      if (an.singular) { extra = "LinAlgError: Singular matrix"; texto = enc("Sin inversa") + `Desde ${conjunto(fc.llegada.trampa.length ? fc.llegada.trampa : fc.transitorios.filter((i) => !fc.llegada || !fc.llegada.seguro[i]))} la cadena puede no absorberse nunca, la serie I + Q + Q<sup>2</sup> + ⋯ no converge e I − Q no tiene inversa. <code>np.linalg.inv</code> se detiene con <code>LinAlgError: Singular matrix</code>.`; }
      else {
        extra = `fila de ${nombres[inicio]}: ${fila(an.N[i0])}`;
        texto = enc("La matriz fundamental") + `N<sub>${nombres[inicio]},j</sub> es el número esperado de períodos en j, partiendo de ${nombres[inicio]}, antes de absorberse; la diagonal cuenta el período 0. La gráfica de abajo muestra que N es la suma I + Q + Q<sup>2</sup> + ⋯: (Q<sup>n</sup>)<sub>ij</sub> es la probabilidad de estar en j en el paso n sin haberse absorbido.`;
      }
      break;
    case "B": extra = `fila de ${nombres[inicio]}: ${fila(an.B[i0])}`; texto = enc("Probabilidades de absorción") + `Para terminar en a hay que estar en algún transitorio j y saltar de ahí a a. N<sub>ij</sub> cuenta las visitas a j y R<sub>ja</sub> es la probabilidad del salto. Cada fila de B suma 1, porque la absorción es segura.`; break;
    case "t": extra = `t = ${fila(an.t)}`; texto = enc("Duración media") + `T es el número total de visitas a transitorios, así que su media es la suma de la fila de N: t<sub>${nombres[inicio]}</sub> = ${fc.transitorios.map((_, q) => numCorto(an.N[i0][q], 3)).join(" + ")} = ${numCorto(an.t[i0], 3)}.`; break;
    case "var": extra = `varianza = ${fila(an.var)}`; texto = enc("Varianza") + `La fórmula sale de condicionar en el primer paso, igual que t. Desde ${nombres[inicio]}, la desviación estándar es ${numCorto(Math.sqrt(Math.max(an.var[i0], 0)), 3)} ${unidad}, el ${num(100 * Math.sqrt(Math.max(an.var[i0], 0)) / an.t[i0], 0)} % de la media.`; break;
    case "res": extra = "resultado = {\"N\", \"B\", \"t\", \"var\"}"; texto = enc("El resultado") + "Se guardan las cuatro cantidades en un diccionario."; break;
    case "si": extra = costos ? "costos is not None: sí" : "costos is None: no"; texto = enc("¿Hay costos?") + (costos ? "Se pasó un vector de costos, así que se toma la rama del sí." : "No se pasaron costos: la rama del sí se salta y el resultado queda sin g."); break;
    case "g": extra = `g = ${fila(an.g)}`; texto = enc("Costo esperado") + `Cada visita a j cuesta c<sub>j</sub>, así que el costo esperado es la suma de las visitas esperadas por su costo: g<sub>${nombres[inicio]}</sub> = ${fc.transitorios.map((_, q) => `${numCorto(an.N[i0][q], 3)}·${numCorto(costosCanon()[q], 3)}`).join(" + ")} = ${numCorto(an.g[i0], 3)}.`; break;
    default:
      extra = paso.error ? "la celda se detiene" : "resultado";
      texto = enc("Fin") + (paso.error ? "La función no devuelve nada. Antes de calcular conviene revisar, con el diagrama, que desde todos los transitorios se llegue a algún absorbente." : "La función devuelve el diccionario. Compare cada cantidad con lo que dieron las partidas de la sección 2.");
  }
  flujoA.activar(paso.id, extra);
  $("narracion-a").innerHTML = texto;
}
function pintarSerie() {
  if (an.singular || !nk()) { $("bloque-serie").style.display = "none"; return; }
  $("bloque-serie").style.display = "";
  const i0 = posI(), N = an.N[i0];
  let nMax = 1;
  const sumas = sumasParciales(fc.Q, i0, 400);
  while (nMax < 400 && N.some((v, j) => Math.abs(v - sumas[nMax][j]) > 0.002 * Math.max(1, v))) nMax++;
  nMax = Math.min(Math.max(nMax, 4), 400);
  const series = [];
  fc.transitorios.forEach((i, j) => {
    const color = COLORES_CLASE[j % COLORES_CLASE.length];
    series.push({nombre: `visitas a ${nombres[i]}`, color, puntos: sumas.slice(0, nMax + 1).map((f, n) => [n, f[j]])});
    series.push({nombre: `N ${nombres[i]}`, color, guion: "4 4", ancho: 1.2, sinLeyenda: true, sinCursor: true, puntos: [[0, N[j]], [nMax, N[j]]]});
  });
  graficoLineas($("g-serie"), {series, alto: 200, x: {etiqueta: "n, el último término sumado", dominio: [0, nMax]}, y: {etiqueta: `fila de ${nombres[inicio]} en I + Q + ⋯ + Qⁿ`, desdeCero: true},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  $("nota-serie").innerHTML = `La serie I + Q + Q<sup>2</sup> + ⋯, fila de ${nombres[inicio]}: cada línea sube hasta la entrada de N (punteada) porque Q<sup>n</sup> → 0, es decir, la probabilidad de seguir sin absorberse se apaga.`;
}
function detenerA() { if (relojA) { clearInterval(relojA); relojA = null; } $("reproducir-a").textContent = "Reproducir"; }
function reproducirA() {
  if (relojA) { detenerA(); return; }
  if (kA >= trazaA.length - 1) kA = 0;
  $("reproducir-a").textContent = "Pausa";
  relojA = setInterval(() => { if (kA >= trazaA.length - 1) { detenerA(); return; } kA++; pintarPasoA(); }, 1100);
}

// ----------------------------------------------------------------------
// Todo junto
// ----------------------------------------------------------------------
function dibujarFlujos() {
  const ruinaC = esRuina();
  flujo = crearFlujograma($("flujo"), ruinaC ? FLUJO_JUGAR : FLUJO_PIEZA, {codigo: ruinaC ? CODIGO_JUGAR : CODIGO_PIEZA, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
  flujoA = crearFlujograma($("flujo-a"), FLUJO_A, {codigo: CODIGO_A, contenedorCodigo: $("codigo-a"), contenedorPuente: $("puente-a")});
}
function rehacerPartida() { detener(); traza = esRuina() ? trazaJugar() : trazaPieza(); k = 0; pintarPartida(); }
const IDS = ["reiniciar", "atras", "adelante", "reproducir", "semilla", "otra", "partidas", "semilla-partidas", "otra-partidas", "reiniciar-a", "atras-a", "adelante-a", "reproducir-a", "inicio"];
const ZONAS = ["grafo-partida", "detalle", "visitas-partida", "narracion", "puente", "flujo", "codigo", "g-visitas", "g-final", "g-duracion", "tabla-partidas", "nota-partidas", "codigo-partidas", "calculos", "narracion-a", "puente-a", "flujo-a", "codigo-a", "g-serie", "nota-serie"];
function recalcular() {
  detener(); detenerA();
  valida = esValida(P);
  if (valida) fc = formaCanonica(P);
  const usable = valida && fc.absorbentes.length > 0 && fc.transitorios.length > 0;
  IDS.forEach((id) => { $(id).disabled = !usable; });
  if (!valida) {
    const malas = validar(P).filter((f) => !f.ok).map((f) => nombres[f.fila]);
    $("veredicto").innerHTML = `${enc("La matriz no es de transición")}Las filas de ${malas.join(", ")} no suman 1 o tienen números negativos. Corríjalas o use «normalizar».`;
    $("matriz").innerHTML = "";
    dibujarGrafo($("grafo"), P.map((f) => f.map((v) => Math.max(v, 0))), {nombres});
    ZONAS.forEach((id) => { $(id).innerHTML = ""; });
    return;
  }
  llenarInicio();
  pintarGrafo(); pintarMatriz(); pintarVeredicto();
  if (!usable) {
    ZONAS.forEach((id) => { $(id).innerHTML = ""; });
    $("narracion").innerHTML = enc("Nada que simular") + (fc.absorbentes.length ? "Todos los estados son absorbentes." : "Sin estados absorbentes no hay absorción que esperar.");
    $("bloque-serie").style.display = "none";
    return;
  }
  an = analisisAbsorbente(fc.Q, fc.R, costosCanon());
  dibujarFlujos();
  rehacerPartida();
  pintarPartidas();
  trazaA = trazaA_(); kA = 0; pintarPasoA();
  pintarSerie();
}
function llenarInicio() {
  const T = fc.transitorios;
  $("inicio").innerHTML = T.map((i) => `<option value="${i}">${nombres[i]}</option>`).join("");
  if (!T.includes(inicio)) inicio = T.length ? T[0] : 0;
  $("inicio").value = String(inicio);
}
function matrizDeRuina() { P = matrizRuina(meta, p); nombres = P.map((_, i) => String(i)); }
function cargarCaso() {
  const c = CASOS_PAGINA[caso];
  unidad = c.unidad; costos = c.costos ? [...c.costos] : null;
  $("nota-caso").textContent = c.nota;
  const ruinaC = !!c.ruina;
  $("c-p").style.display = ruinaC ? "" : "none";
  $("c-meta").style.display = ruinaC ? "" : "none";
  $("bloque-editor").style.display = ruinaC ? "none" : "";
  $("fila-cadena").style.gridTemplateColumns = c.ancho ? "minmax(0, 1fr)" : "minmax(0, 1fr) minmax(0, 1fr)";
  $("inicio-rotulo").textContent = ruinaC ? "Capital inicial i" : "Estado de partida i";
  $("titulo-1").innerHTML = ruinaC ? "1. Una partida, paso a paso, con la función <code>jugar</code>" : "1. Un recorrido hasta la absorción, con la función <code>simular_pieza</code>";
  $("por-periodo").textContent = ruinaC ? "Por ronda" : "Por paso de la cadena";
  $("i-n-nombre").textContent = ruinaC ? "Rondas" : "Pasos (operaciones)";
  if (ruinaC) {
    p = c.p; meta = c.meta; $("p").value = p; $("meta").value = meta; mostrarRuina();
    matrizDeRuina();
  } else {
    P = c.matriz(); nombres = [...c.estados];
    $("editor").replaceChildren();
    editorMatriz($("editor"), {P, nombres, redimensionable: caso === "libre", alCambiar: (M, ok, et) => {
      if (et.length !== nombres.length && costos) costos = null;
      P = M; nombres = et; recalcular();
    }});
  }
  inicio = c.inicial;
  recalcular();
}
function mostrarRuina() { $("p-valor").textContent = numCorto(p, 2); $("meta-valor").textContent = meta; }

$("caso").innerHTML = Object.entries(CASOS_PAGINA).map(([k2, c]) => `<option value="${k2}">${c.titulo}</option>`).join("");
$("caso").addEventListener("change", () => { caso = $("caso").value; cargarCaso(); });
$("restaurar").addEventListener("click", cargarCaso);
$("inicio").addEventListener("change", () => { inicio = Number($("inicio").value); recalcular(); });
$("p").addEventListener("input", () => { p = Number($("p").value); mostrarRuina(); });
$("p").addEventListener("change", () => { p = Number($("p").value); matrizDeRuina(); recalcular(); });
$("meta").addEventListener("input", () => {
  meta = Number($("meta").value); mostrarRuina();
  if (inicio >= meta) inicio = meta - 1;
  matrizDeRuina(); recalcular();
});
$("ver-caso").addEventListener("click", () => { verCanonica = false; $("ver-caso").setAttribute("aria-pressed", true); $("ver-canonica").setAttribute("aria-pressed", false); if (valida) pintarMatriz(); });
$("ver-canonica").addEventListener("click", () => { verCanonica = true; $("ver-caso").setAttribute("aria-pressed", false); $("ver-canonica").setAttribute("aria-pressed", true); if (valida) pintarMatriz(); });
$("semilla").addEventListener("change", rehacerPartida);
$("otra").addEventListener("click", () => { $("semilla").value = leerSemilla() + 1; rehacerPartida(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintarPartida(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintarPartida(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarPartida(); });
$("reproducir").addEventListener("click", reproducir);
const fijarModo = (l) => { porLinea = l; $("por-linea").setAttribute("aria-pressed", l); $("por-periodo").setAttribute("aria-pressed", !l); };
$("por-linea").addEventListener("click", () => fijarModo(true));
$("por-periodo").addEventListener("click", () => fijarModo(false));
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${numCorto(VELOCIDADES[$("velocidad").value], 1)} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
for (const id of ["partidas", "semilla-partidas"]) $(id).addEventListener("change", () => { if (valida && an) pintarPartidas(); });
$("otra-partidas").addEventListener("click", () => { $("semilla-partidas").value = Math.max(Math.round(Number($("semilla-partidas").value) || 1), 1) + 1; pintarPartidas(); });
$("adelante-a").addEventListener("click", () => { detenerA(); if (kA < trazaA.length - 1) kA++; pintarPasoA(); });
$("atras-a").addEventListener("click", () => { detenerA(); if (kA > 0) kA--; pintarPasoA(); });
$("reiniciar-a").addEventListener("click", () => { detenerA(); kA = 0; pintarPasoA(); });
$("reproducir-a").addEventListener("click", reproducirA);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valida || !an) return;
  anchoPrevio = window.innerWidth;
  pintarGrafo(); dibujarFlujos(); pintarPartida(); pintarPartidas(); pintarPasoA(); pintarSerie();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
cargarCaso();
avisarAltura();
