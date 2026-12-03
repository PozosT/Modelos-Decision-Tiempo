// primera_pasada.js — página «Tiempos de primera pasada, viaje por viaje» (capítulo 3).
import {generador, num, numCorto, avisarAltura, sortear} from "./comun.js";
import {CASOS, matrizTaller, esValida, validar, estacionaria, clasificar, primeraPasada, probNoLlegar, tiempoHasta} from "./cadenas.js";
import {dibujarGrafo, editorMatriz, COLORES_CLASE} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo} from "./dibujos.js";
import {graficoLineas, graficoBarras} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [0.7, 1.5, 3, 6, 12, 25];
const MAX_ANIMACION = 300;                 // períodos que se animan en la sección 1
const AZUL = "#2a78d6", NARANJA = "#eb6834";
const RELLENO_A = "#f8c9b1", RELLENO = "#eef3fb";

// ----------------------------------------------------------------------
// Las dos funciones del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO_VIAJE = [
  "def tiempo_hasta(P, inicio, destino):",
  "    '''Simula un viaje desde inicio y devuelve T_A, el primer n >= 1 con X_n en destino.'''",
  "    x = np.random.choice(len(P), p=P[inicio])         # primer paso: T_A se cuenta desde n = 1",
  "    n = 1",
  "    while x not in destino:                           # mientras no esté en A",
  "        x = np.random.choice(len(P), p=P[x])",
  "        n += 1",
  "    return n",
];
const FLUJO_VIAJE = [
  {id: "inicio", tipo: "inicio", texto: "tiempo_hasta(P, inicio, destino)", lineas: [0], formula: "Entran P, el estado de partida i y el conjunto A; sale una realización de T<sub>A</sub> = min{n ≥ 1 : X<sub>n</sub> ∈ A}"},
  {id: "primer", tipo: "proceso", texto: "x ← sortear el primer paso con la fila de inicio", lineas: [2], formula: "X<sub>1</sub> = el primer j con U &lt; p<sub>i0</sub> + … + p<sub>ij</sub>"},
  {id: "uno", tipo: "proceso", texto: "n ← 1", lineas: [3], formula: "T<sub>A</sub> se cuenta desde n = 1, aunque i esté en A"},
  {id: "ciclo", tipo: "ciclo", texto: "¿x está fuera de A?", lineas: [4], formula: "mientras X<sub>n</sub> ∉ A",
    cuerpo: [
      {id: "sorteo", tipo: "proceso", texto: "x ← sortear el siguiente con la fila de x", lineas: [5], formula: "X<sub>n+1</sub> = el primer j con U &lt; p<sub>x0</sub> + … + p<sub>xj</sub>"},
      {id: "suma", tipo: "proceso", texto: "n ← n + 1", lineas: [6], formula: "un período más"},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver n", lineas: [7], formula: "T<sub>A</sub> = n, el primer período en A"},
];
const CODIGO_M = [
  "def primera_pasada(P, destino):",
  "    '''Vector con E[T_A | X_0 = i] para todo i, donde A = destino (lista de estados).'''",
  "    n = len(P)",
  "    fuera = [k for k in range(n) if k not in destino]",
  "    Q = P[np.ix_(fuera, fuera)]                       # P restringida a los estados fuera de A",
  "    m_fuera = np.linalg.solve(np.eye(len(fuera)) - Q, np.ones(len(fuera)))",
  "    m = np.zeros(n)",
  "    for posicion, k in enumerate(fuera):",
  "        m[k] = m_fuera[posicion]",
  "    for i in destino:                                  # tiempo de regreso: un paso más lo que falte",
  "        m[i] = 1 + sum(P[i, k] * m[k] for k in fuera)",
  "    return m",
];
const FLUJO_M = [
  {id: "inicio", tipo: "inicio", texto: "primera_pasada(P, destino)", lineas: [0], formula: "Entran P y A; sale m<sub>i</sub> = E[T<sub>A</sub> | X<sub>0</sub> = i] para cada estado i"},
  {id: "fuera", tipo: "proceso", texto: "fuera ← los estados que no están en A", lineas: [2, 3], formula: "𝒮 ∖ A, las incógnitas del sistema"},
  {id: "q", tipo: "proceso", texto: "Q ← P sin las filas ni las columnas de A", lineas: [4], formula: "Q<sub>A</sub> = (p<sub>kl</sub>) con k, l ∉ A"},
  {id: "ciclo", tipo: "ciclo", texto: "¿falta la ecuación de algún k fuera de A?", lineas: [5], formula: "una ecuación por cada estado fuera de A",
    cuerpo: [{id: "ec", tipo: "proceso", texto: "ecuación de k: m_k = 1 + Σ q_kl m_l", lineas: [5],
      formula: "m<sub>k</sub> = 1 + Σ<sub>l ∉ A</sub> p<sub>kl</sub> m<sub>l</sub>, es decir, la fila de k en (I − Q) m = 1"}]},
  {id: "resolver", tipo: "proceso", texto: "resolver (I − Q) m = 1", lineas: [5], formula: "eliminación gaussiana: despejar y reemplazar, como a mano"},
  {id: "ceros", tipo: "proceso", texto: "m ← un cero por estado", lineas: [6], formula: "el vector completo, con los estados de A"},
  {id: "ciclo2", tipo: "ciclo", texto: "¿falta copiar algún k de fuera?", lineas: [7], formula: "k recorre los estados fuera de A",
    cuerpo: [{id: "copiar", tipo: "proceso", texto: "m[k] ← la solución de k", lineas: [8], formula: "m<sub>k</sub>, ya resuelto"}]},
  {id: "ciclo3", tipo: "ciclo", texto: "¿falta algún estado i de A?", lineas: [9], formula: "i recorre los estados de A",
    cuerpo: [{id: "regreso", tipo: "proceso", texto: "m[i] ← 1 + Σ p_ik m_k sobre k fuera de A", lineas: [10],
      formula: "tiempo de regreso: m<sub>i</sub> = 1 + Σ<sub>k ∉ A</sub> p<sub>ik</sub> m<sub>k</sub>"}]},
  {id: "fin", tipo: "fin", texto: "devolver m", lineas: [11], formula: "m<sub>i</sub> para todos los estados"},
];

// ----------------------------------------------------------------------
// Casos
// ----------------------------------------------------------------------
const CASOS_PAGINA = {
  ferreteria: {...CASOS.ferreteria, titulo: "Ferretería, s = 0 (cap. 3, ej. 2)", destino: [0], inicial: 3, horizonte: 5, unidad: "días",
    nota: "Inventario al abrir. Con A = {0}, T_A es el número de días hasta abrir con la bodega vacía; desde 0 es el tiempo entre pedidos."},
  ehrenfest: {...CASOS.ehrenfest, titulo: "Urna de los Ehrenfest, N = 4 (cap. 3, ej. 1)", destino: [0], inicial: 0, horizonte: 16, unidad: "pasos",
    nota: "Bolas en la urna A. Con A = {0} y partida en 0, T_A es el tiempo de regreso a la urna vacía; pruebe también A = {2}."},
  taller: {titulo: "Taller con un técnico (cap. 3, ej. 3)", estados: ["0", "1", "2", "3", "4", "5"], matriz: () => matrizTaller(1), destino: [3, 4, 5], inicial: 0, horizonte: 168, unidad: "horas",
    nota: "Máquinas dañadas al comenzar la hora. La crisis es A = {3, 4, 5}; el horizonte de 168 horas es una semana."},
  taller2: {titulo: "Taller con dos técnicos (cap. 3, ej. 3)", estados: ["0", "1", "2", "3", "4", "5"], matriz: () => matrizTaller(2), destino: [3, 4, 5], inicial: 0, horizonte: 168, unidad: "horas",
    nota: "El mismo taller con dos técnicos, que reparan dos máquinas a la vez cuando hay dos o más dañadas."},
  ciclo: {...CASOS.ciclo, destino: [0], inicial: 0, horizonte: 3, unidad: "clics",
    nota: "El navegante recorre las páginas siempre en el mismo orden, así que vuelve a A exactamente cada tres clics."},
  navegante: {...CASOS.navegante, destino: [1], inicial: 3, horizonte: 5, unidad: "clics",
    nota: "A enlaza a B y C; B a C; C a A; D a A, B y C. Pruebe después A = {D}: ninguna página enlaza a D."},
  dosClases: {...CASOS.dosClases, destino: [0], inicial: 2, horizonte: 10, unidad: "pasos",
    nota: "Desde 3 la cadena puede caer en {1, 2} o en {4, 5}, y desde {4, 5} no se llega a 1."},
  libre: {titulo: "Mi propia cadena", estados: ["1", "2", "3"], matriz: () => [[0.5, 0.5, 0], [0.25, 0.5, 0.25], [0, 0.5, 0.5]], destino: [2], inicial: 0, horizonte: 10, unidad: "pasos",
    nota: "Escriba las probabilidades. Puede agregar o quitar estados (hasta 8)."},
};

let caso = "ferreteria", P = null, nombres = [], destino = [], inicio = 0, valida = true, unidad = "pasos";
let pp = null, editor = null;
let flujo = null, traza = [], k = 0, reloj = null, porLinea = true;
let flujoM = null, trazaM = [], kM = 0, relojM = null;

const sub = (j) => `<sub>${nombres[j]}</sub>`;
const conjunto = (lista) => `{${lista.map((i) => nombres[i]).join(", ")}}`;
const lista_ = (l) => (l.length === 1 ? nombres[l[0]] : l.slice(0, -1).map((i) => nombres[i]).join(", ") + " y " + nombres[l[l.length - 1]]);
const estados = (l) => (l.length === 1 ? `el estado ${lista_(l)}` : `los estados ${lista_(l)}`);
const enA = (i) => destino.includes(i);
const valorM = (v, d = 3) => (Number.isFinite(v) ? numCorto(v, d) : "∞");
const unidades = (v) => (Math.abs(v - 1) < 1e-12 ? unidad.replace(/s$/, "") : unidad);

// ----------------------------------------------------------------------
// Panel de la cadena
// ----------------------------------------------------------------------
function pintarGrafo() {
  dibujarGrafo($("grafo"), P.map((f) => f.map((v) => Math.max(v, 0))), {nombres, activo: inicio,
    colores: P.map((_, i) => (enA(i) ? RELLENO_A : RELLENO)),
    alPulsar: (i) => {
      if (enA(i) && destino.length === 1) { $("veredicto").innerHTML = enc("A no puede quedar vacío") + "Ponga otro estado en A antes de quitar este."; return; }
      if (!enA(i) && destino.length === P.length - 1) { $("veredicto").innerHTML = enc("Falta un estado fuera de A") + "Si todos los estados están en A, el primer paso siempre cae en A y T<sub>A</sub> = 1."; return; }
      destino = enA(i) ? destino.filter((q) => q !== i) : [...destino, i].sort((a, b) => a - b);
      recalcular();
    }});
}
function pintarResumen() {
  const filas = P.map((_, i) => `<tr class="${i === inicio ? "actual" : ""}"><td>${nombres[i]}${enA(i) ? " <span class=\"gris\">(en A: regreso)</span>" : ""}</td><td>${valorM(pp.m[i], 3)}</td></tr>`).join("");
  $("resumen").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>Desde i</th><th>m<sub>i</sub> = E[T<sub>A</sub> | X<sub>0</sub> = i]</th></tr></thead><tbody>${filas}</tbody></table>`;
  const L = pp.llegada, m = pp.m[inicio];
  let t = `A = ${conjunto(destino)}. `;
  if (Number.isFinite(m)) t += enA(inicio)
    ? `Como i = ${nombres[inicio]} está en A, T<sub>A</sub> es el tiempo de regreso a A, y en promedio vale ${valorM(m, 3)} ${unidades(m)}.`
    : `Desde i = ${nombres[inicio]}, la cadena tarda en promedio ${valorM(m, 3)} ${unidades(m)} en llegar a A.`;
  else t += `Desde i = ${nombres[inicio]}, la cadena puede no llegar nunca a A, así que el tiempo medio es infinito.`;
  if (pp.singular) {
    const inseguros = L.fuera.filter((q) => !L.seguro[q]);
    t += ` Desde ${estados(L.trampa)} no se puede llegar a A` + (inseguros.length > L.trampa.length ? `, y desde ${estados(inseguros.filter((q) => !L.trampa.includes(q)))} la cadena puede caer ahí` : "") +
      `. Por eso el sistema de <code>primera_pasada</code> es singular (sección 3).`;
  }
  $("veredicto").innerHTML = enc("El destino") + t;
}

// ----------------------------------------------------------------------
// 1. Un viaje, paso a paso
// ----------------------------------------------------------------------
const leerSemilla = () => Math.max(Math.round(Number($("semilla").value) || 1), 1);
function trazaViaje() {
  const azar = generador(leerSemilla()), t = [];
  t.push({id: "inicio", camino: [inicio], n: null, x: inicio});
  let u = azar(), x = sortear(P[inicio], u), n = 1;
  const camino = [inicio, x];
  t.push({id: "primer", camino: [...camino], n: null, actual: inicio, u, sig: x, x});
  t.push({id: "uno", camino: [...camino], n: 1, x});
  let corte = false;
  while (true) {
    const sigue = !enA(x);
    if (sigue && n >= MAX_ANIMACION) { corte = true; break; }
    t.push({id: "ciclo", camino: [...camino], n, x, sigue});
    if (!sigue) break;
    u = azar();
    const sig = sortear(P[x], u);
    camino.push(sig);
    t.push({id: "sorteo", camino: [...camino], n, actual: x, u, sig, x: sig});
    x = sig; n++;
    t.push({id: "suma", camino: [...camino], n, x});
  }
  t.push({id: "fin", camino: [...camino], n, x, corte});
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
  reloj = setInterval(() => { if (!adelante()) detener(); pintarViaje(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}
function textoCamino(c) {
  const partes = c.map((i) => nombres[i]);
  return partes.length > 40 ? partes.slice(0, 8).join(" → ") + " → … → " + partes.slice(-24).join(" → ") : partes.join(" → ");
}
function pintarViaje() {
  const paso = traza[k];
  $("atras").disabled = k <= 0; $("adelante").disabled = k >= ultimo();
  const arco = paso.id === "primer" || paso.id === "sorteo" ? [paso.actual, paso.sig] : null;
  const recorridos = [];
  for (let q = 0; q + 1 < paso.camino.length; q++) {
    const a = paso.camino[q], b = paso.camino[q + 1];
    if (!recorridos.some((r) => r[0] === a && r[1] === b)) recorridos.push([a, b, "#8fb5e6"]);
  }
  const actual = paso.id === "primer" || paso.id === "sorteo" ? paso.actual : paso.x;
  dibujarGrafo($("grafo-viaje"), P, {nombres, activo: paso.id === "primer" || paso.id === "sorteo" ? paso.sig : paso.x, arco, arcosResaltados: arco ? recorridos : recorridos,
    colores: P.map((_, i) => (enA(i) ? RELLENO_A : RELLENO))});
  if (paso.id === "primer" || paso.id === "sorteo") {
    $("detalle").innerHTML = `<div class="nota" style="margin:6px 0 2px">Fila de ${nombres[paso.actual]}: cada estado ocupa un tramo de largo p<sub>${nombres[paso.actual]},j</sub>.</div><div id="barra"></div>`;
    barraSorteo($("barra"), {etiquetas: nombres, probabilidades: P[paso.actual], colores: COLORES_CLASE, u: paso.u, elegido: paso.sig, alto: 84});
  } else $("detalle").innerHTML = `<div class="nota" style="margin-top:6px">Camino: ${textoCamino(paso.camino)}</div>`;
  let extra = "";
  if (paso.id === "primer" || paso.id === "sorteo") {
    let acum = 0;
    for (let j = 0; j <= paso.sig; j++) acum += P[paso.actual][j];
    extra = `U = ${numCorto(paso.u, 3)} está entre ${numCorto(acum - P[paso.actual][paso.sig], 3)} y ${numCorto(acum, 3)}, así que x = ${nombres[paso.sig]}`;
  } else if (paso.id === "uno" || paso.id === "suma") extra = `n = ${paso.n}`;
  else if (paso.id === "ciclo") extra = paso.sigue ? `x = ${nombres[paso.x]} ∉ A = ${conjunto(destino)}: sí, otro paso` : `x = ${nombres[paso.x]} ∈ A: no, el ciclo termina`;
  else if (paso.id === "fin") extra = paso.corte ? `después de ${paso.n} pasos todavía no llega` : `T<sub>A</sub> = ${paso.n}`;
  flujo.activar(paso.id, extra);
  $("i-n").textContent = paso.n === null ? "—" : paso.n;
  $("i-n-det").textContent = paso.n === null ? "todavía no se cuenta" : paso.id === "fin" && !paso.corte ? "es T_A" : "";
  $("i-x").textContent = nombres[actual === undefined ? paso.x : paso.id === "primer" || paso.id === "sorteo" ? paso.sig : paso.x];
  $("i-x-det").textContent = enA(paso.x) && paso.id !== "inicio" ? "está en A" : paso.id === "inicio" ? "estado de partida" : "fuera de A";
  $("narracion").innerHTML = narrarViaje(paso);
}
function narrarViaje(paso) {
  switch (paso.id) {
    case "inicio": return enc("Inicio") + `La función recibe la matriz, el estado de partida i = ${nombres[inicio]} y la lista A = ${conjunto(destino)}. Simula un solo viaje y devuelve cuántos pasos tardó en llegar a A.`;
    case "primer": return enc("El primer paso") + `T<sub>A</sub> se cuenta desde n = 1, así que el primer paso se da siempre${enA(inicio) ? "; como i está en A, el viaje mide el tiempo de regreso a A" : ""}. Se sortea U = ${numCorto(paso.u, 3)} sobre la fila de ${nombres[paso.actual]} y cae en el tramo de ${nombres[paso.sig]}.`;
    case "uno": return enc("n = 1") + "Ya se dio un paso.";
    case "ciclo": return paso.sigue
      ? enc(`Período ${paso.n}`) + `El ciclo pregunta si la cadena está fuera de A. x = ${nombres[paso.x]} no está en A, así que hay que dar otro paso.`
      : enc("Llegó a A") + `x = ${nombres[paso.x]} está en A y el ciclo termina. Es la pregunta que, en el análisis del primer paso, separa los términos: llegar a A termina la cuenta.`;
    case "sorteo": return enc(`Período ${paso.n}`) + `Se sortea el siguiente estado con la fila de ${nombres[paso.actual]}: U = ${numCorto(paso.u, 3)} cae en el tramo de ${nombres[paso.sig]}.`;
    case "suma": return enc(`Período ${paso.n}`) + `Se cuenta el paso: n = ${paso.n}.`;
    default: return paso.corte
      ? enc("Corte") + `Después de ${MAX_ANIMACION} pasos la cadena todavía no llega a A, y la animación se detiene aquí. ${Number.isFinite(pp.m[inicio]) ? "Pruebe otra semilla." : "Desde este estado de partida la cadena puede no llegar nunca."}`
      : enc("Fin") + `La función devuelve n = ${paso.n}, una realización de T<sub>A</sub>. Otro viaje da otro valor; la sección 2 repite el viaje muchas veces y compara con la distribución exacta.`;
  }
}

// ----------------------------------------------------------------------
// 2. Muchos viajes
// ----------------------------------------------------------------------
const leerHorizonte = () => Math.max(Math.round(Number($("horizonte").value) || 1), 1);
function pintarViajes() {
  const R = Number($("viajes").value), h = leerHorizonte(), azar = generador(Math.max(Math.round(Number($("semilla-viajes").value) || 1), 1));
  const sinSalida = pp.llegada.trampa;
  const tiempos = [];
  let perdidos = 0;
  for (let r = 0; r < R; r++) {
    const v = tiempoHasta(P, inicio, destino, azar, {sinSalida, maxPasos: 1e6, guardar: false});
    if (v.n === null) perdidos++; else tiempos.push(v.n);
  }
  // Distribución exacta: P(T_A > n) hasta que la cola quede por debajo de 0,005 (o se estabilice si P(T_A = ∞) > 0)
  const larga = probNoLlegar(P, destino, inicio, 4000), inf = Number.isFinite(pp.m[inicio]) ? 0 : larga[4000];
  let nMax = 1;
  while (nMax < 4000 && larga[nMax] - inf > 0.005) nMax++;
  nMax = Math.min(Math.max(nMax, Math.min(h, 400), 3), 400);
  const masa = [], frec = new Array(nMax + 1).fill(0);
  for (let n = 1; n <= nMax; n++) masa.push(larga[n - 1] - larga[n]);
  for (const t of tiempos) if (t <= nMax) frec[t]++;
  const categorias = Array.from({length: nMax}, (_, q) => q + 1);
  graficoBarras($("g-masa"), {categorias, alto: 220, series: [
    {nombre: "exacta, P(T_A = n)", color: AZUL, valores: masa},
    {nombre: `frecuencia en ${num(R, 0)} viajes`, color: NARANJA, valores: categorias.map((n) => frec[n] / R)}],
  x: {etiqueta: `n (${unidad})`}, y: {etiqueta: "probabilidad de llegar a A justo en n"}, formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 3))});
  // Cola: P(T_A > n) exacta y la fracción de viajes que tardan más de n
  const orden = [...tiempos].sort((a, b) => a - b);
  let q = 0;
  const empirica = [];
  for (let n = 0; n <= nMax; n++) { while (q < orden.length && orden[q] <= n) q++; empirica.push([n, (orden.length - q + perdidos) / R]); }
  const g = graficoLineas($("g-cola"), {series: [
    {nombre: "exacta, (Qⁿ1)ᵢ", color: AZUL, puntos: larga.slice(0, nMax + 1).map((v, n) => [n, v])},
    {nombre: "fracción de viajes", color: NARANJA, puntos: empirica, guion: "5 4"}], alto: 220,
    x: {etiqueta: `n (${unidad})`, dominio: [0, nMax]}, y: {etiqueta: "P(T_A > n): todavía no llega a A", dominio: [0, 1]},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  if (h <= nMax) g.marcarX(h);
  // Tabla
  const media = tiempos.reduce((a, b) => a + b, 0) / Math.max(tiempos.length, 1);
  const de = Math.sqrt(tiempos.reduce((a, b) => a + (b - media) ** 2, 0) / Math.max(tiempos.length - 1, 1));
  const ee = de / Math.sqrt(Math.max(tiempos.length, 1));
  const mediana = (cola) => { for (let n = 0; n < cola.length; n++) if (cola[n] <= 0.5) return n; return null; };
  const colaSim = empirica.map((p) => p[1]);
  const medExacta = mediana(larga), medSim = (() => { let c = 0; for (let n = 0; n <= 100000; n++) { while (c < orden.length && orden[c] <= n) c++; if ((orden.length - c + perdidos) / R <= 0.5) return n; if (c >= orden.length) return null; } return null; })();
  const largaH = h <= 4000 ? larga[h] : probNoLlegar(P, destino, inicio, h)[h];
  const simH = (orden.filter((t) => t > h).length + perdidos) / R;
  const finito = Number.isFinite(pp.m[inicio]);
  let filas = `<tr><td>Media de T<sub>A</sub></td><td>${tiempos.length ? `${numCorto(media, 3)} ± ${numCorto(ee, 3)}` : "—"}${perdidos ? " (solo los que llegan)" : ""}</td><td>${finito ? numCorto(pp.m[inicio], 3) : "∞"}</td><td>primera_pasada</td></tr>` +
    `<tr><td>Mediana</td><td>${medSim === null ? "—" : medSim}</td><td>${medExacta === null ? (inf >= 0.5 ? "no existe" : "más de 4000") : medExacta}</td><td>primer n con P(T<sub>A</sub> &gt; n) ≤ 0,5</td></tr>` +
    `<tr><td>P(T<sub>A</sub> &gt; ${h})</td><td>${numCorto(simH, 4)}</td><td>${numCorto(largaH, 4)}</td><td>(Q<sup>${h}</sup><b>1</b>)<sub>i</sub></td></tr>`;
  if (!finito) filas += `<tr><td>No llegan nunca</td><td>${numCorto(perdidos / R, 4)}</td><td>${numCorto(inf, 4)}</td><td>límite de P(T<sub>A</sub> &gt; n)</td></tr>`;
  const est = estacionaria(P);
  if (enA(inicio) && destino.length === 1 && est.pi && est.pi[inicio] > 1e-12) filas += `<tr><td>1/π*${sub(inicio)}</td><td></td><td>${numCorto(1 / est.pi[inicio], 3)}</td><td>teorema: m<sub>jj</sub> = 1/π*<sub>j</sub></td></tr>`;
  $("tabla-viajes").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th></th><th>En los viajes</th><th>Exacto</th><th>Cómo se calcula</th></tr></thead><tbody>${filas}</tbody></table>`;
  // Nota
  let nota;
  if (finito && de < 1e-12) nota = `Todos los viajes duran exactamente ${pp.m[inicio]} ${unidades(pp.m[inicio])}: en esta cadena T<sub>A</sub> no es aleatorio.`;
  else if (finito && tiempos.length) {
    const z = Math.abs(media - pp.m[inicio]) / (ee || 1);
    nota = `La media de ${num(R, 0)} viajes es ${numCorto(media, 3)} y la exacta ${numCorto(pp.m[inicio], 3)}; la diferencia es de ${numCorto(z, 1)} ${Math.abs(z - 1) < 0.05 ? "error estándar" : "errores estándar"}, ${z < 2.5 ? "compatible con el azar del muestreo" : "más de lo que suele dar el azar: pruebe otra semilla"}.`;
    if (medExacta !== null && pp.m[inicio] > 1.25 * medExacta) nota += ` La media queda bastante por encima de la mediana porque la distribución tiene una cola larga a la derecha.`;
    const impares = masa.filter((_, q2) => (q2 + 1) % 2 === 1).reduce((a, b) => a + b, 0);
    if (impares < 1e-12) nota += " T<sub>A</sub> solo toma valores pares, porque la cadena tiene período 2.";
  } else nota = `Con probabilidad ${numCorto(inf, 4)} la cadena cae en ${conjunto(pp.llegada.trampa)}, de donde no se llega a A, y el viaje no termina nunca. La simulación lo detecta y lo cuenta aparte, pero <code>tiempo_hasta</code> se quedaría dando pasos para siempre. Por eso la media es infinita y la mediana solo existe si P(T<sub>A</sub> = ∞) &lt; 0,5.`;
  $("nota-viajes").innerHTML = nota;
  $("codigo-viajes").innerHTML = `<ol class="seudocodigo codigo-py"><li>tiempos = np.array([tiempo_hasta(P, ${inicio}, [${destino.join(", ")}]) for r in range(${R})])</li></ol><div class="nota" style="margin:2px 0 8px">Como en el ejemplo 2 del cuaderno: se repite <code>tiempo_hasta</code> y se guardan los tiempos. Los estados van numerados desde 0 en el código.</div>`;
}

// ----------------------------------------------------------------------
// 3. primera_pasada, paso a paso
// ----------------------------------------------------------------------
function trazaM_() {
  const t = [{id: "inicio"}, {id: "fuera"}, {id: "q"}], fuera = pp.fuera;
  fuera.forEach((kk, r) => { t.push({id: "ciclo", filas: r, sigue: true, k: kk}); t.push({id: "ec", filas: r + 1, k: kk, r}); });
  t.push({id: "ciclo", filas: fuera.length, sigue: false});
  t.push({id: "resolver", filas: fuera.length, resuelto: true});
  if (pp.singular) { t.push({id: "fin", filas: fuera.length, resuelto: true, error: true}); return t; }
  t.push({id: "ceros", filas: fuera.length, resuelto: true, llenos: []});
  const llenos = [];
  fuera.forEach((kk) => { t.push({id: "ciclo2", filas: fuera.length, resuelto: true, llenos: [...llenos], sigue: true, k: kk}); llenos.push(kk); t.push({id: "copiar", filas: fuera.length, resuelto: true, llenos: [...llenos], k: kk}); });
  t.push({id: "ciclo2", filas: fuera.length, resuelto: true, llenos: [...llenos], sigue: false});
  destino.forEach((i) => { t.push({id: "ciclo3", filas: fuera.length, resuelto: true, llenos: [...llenos], sigue: true, i}); llenos.push(i); t.push({id: "regreso", filas: fuera.length, resuelto: true, llenos: [...llenos], i}); });
  t.push({id: "ciclo3", filas: fuera.length, resuelto: true, llenos: [...llenos], sigue: false});
  t.push({id: "fin", filas: fuera.length, resuelto: true, llenos: [...llenos]});
  return t;
}
/** La ecuación del primer paso de k, como en el libro: m_k = 1 + Σ p_kl m_l sobre l fuera de A. */
function ecuacion(kk) {
  const terminos = pp.fuera.filter((l) => P[kk][l] > 1e-12).map((l) => (Math.abs(P[kk][l] - 1) < 1e-12 ? "" : numCorto(P[kk][l], 3) + "·") + `m${sub(l)}`);
  return `m${sub(kk)} = 1${terminos.length ? " + " + terminos.join(" + ") : ""}`;
}
function regresoTexto(i) {
  const terminos = pp.fuera.filter((l) => P[i][l] > 1e-12);
  const formula = `m${sub(i)} = 1${terminos.map((l) => ` + ${numCorto(P[i][l], 3)}·${valorM(pp.m[l], 3)}`).join("")}`;
  return `${formula} = ${valorM(pp.m[i], 3)}`;
}
function pintarSistema(paso) {
  const fuera = pp.fuera, A2 = pp.A;
  const activa = paso.id === "ec" ? paso.r : null;
  const cab = `<tr><th>ecuación de</th>${fuera.map((l) => `<th>m${sub(l)}</th>`).join("")}<th></th><th>b</th></tr>`;
  const filas = fuera.map((kk, r) => {
    if (paso.filas === undefined || r >= paso.filas) return `<tr><td class="gris">${nombres[kk]}</td>${fuera.map(() => "<td></td>").join("")}<td></td><td></td></tr>`;
    return `<tr class="${r === activa ? "actual" : ""}"><td>${nombres[kk]}</td>${A2[r].map((v) => `<td class="${Math.abs(v) < 1e-12 ? "gris" : ""}">${Math.abs(v) < 1e-12 ? "0" : numCorto(v, 3)}</td>`).join("")}<td>=</td><td>1</td></tr>`;
  }).join("");
  let pie = "";
  if (paso.resuelto) pie = pp.singular
    ? `<tr><td colspan="${fuera.length + 3}" style="color:#b42318">LinAlgError: Singular matrix</td></tr>`
    : `<tr><td><b>solución</b></td>${fuera.map((kk) => `<td><b>${valorM(pp.m[kk], 3)}</b></td>`).join("")}<td></td><td></td></tr>`;
  let vector = "";
  if (paso.llenos) {
    const marca = paso.id === "copiar" ? paso.k : paso.id === "regreso" ? paso.i : null;
    vector = `<table class="tabla-traza compacta" style="margin-top:8px"><thead><tr><th>m</th>${P.map((_, i) => `<th>${nombres[i]}${enA(i) ? " (A)" : ""}</th>`).join("")}</tr></thead>` +
      `<tbody><tr><td></td>${P.map((_, i) => `<td class="${i === marca ? "resaltada" : ""}" style="${i === marca ? "background:var(--resaltado)" : ""}">${paso.llenos.includes(i) ? valorM(pp.m[i], 3) : "0"}</td>`).join("")}</tr></tbody></table>`;
  }
  $("sistema").innerHTML = `<div class="nota" style="margin-bottom:2px">El sistema (I − Q) m = 1: una fila por estado fuera de A.</div><table class="tabla-traza compacta"><thead>${cab}</thead><tbody>${filas}${pie}</tbody></table>${vector}`;
}
function pintarPasoM() {
  const paso = trazaM[kM], fuera = pp.fuera;
  $("atras-m").disabled = kM <= 0; $("adelante-m").disabled = kM >= trazaM.length - 1;
  pintarSistema(paso);
  let extra = "", texto = "";
  switch (paso.id) {
    case "inicio":
      texto = enc("Inicio") + `La función recibe la matriz y la lista A = ${conjunto(destino)}. No simula nada: arma las ecuaciones del análisis del primer paso y las resuelve.`;
      break;
    case "fuera":
      extra = `fuera = ${conjunto(fuera)}`;
      texto = enc("Las incógnitas") + `Los estados fuera de A son ${conjunto(fuera)}. Cada uno tiene una incógnita, su tiempo medio hasta A; desde A no hace falta, porque llegar a A termina la cuenta.`;
      break;
    case "q":
      extra = `Q = P restringida a ${conjunto(fuera)}`;
      texto = enc("La matriz Q") + "Se quitan de P las filas y las columnas de los estados de A. Lo que queda, Q, son las probabilidades de moverse sin entrar en A.";
      break;
    case "ciclo":
      extra = paso.sigue ? `falta la ecuación de ${nombres[paso.k]}` : `ya están las ${fuera.length} ecuaciones`;
      texto = paso.sigue ? enc(`Estado ${nombres[paso.k]}`) + `Falta la ecuación del estado ${nombres[paso.k]}.` : enc("Todas las ecuaciones") + `Hay ${fuera.length} ${fuera.length === 1 ? "ecuación" : "ecuaciones"} con ${fuera.length} ${fuera.length === 1 ? "incógnita" : "incógnitas"}.`;
      break;
    case "ec": {
      const aA = destino.filter((j) => P[paso.k][j] > 1e-12);
      extra = `${ecuacion(paso.k)}, que pasa a ser la fila de ${nombres[paso.k]}`;
      texto = enc(`Estado ${nombres[paso.k]}`) + `Desde ${nombres[paso.k]} se da un paso, que cuenta 1, y desde donde caiga falta, en promedio, su propio tiempo: ${ecuacion(paso.k)}. ` +
        (aA.length ? `Los pasos a ${conjunto(aA)} no suman nada más, porque llegar a A termina la cuenta. ` : "") +
        `Al pasar las incógnitas a la izquierda queda la fila de I − Q.` + (paso.r === 0 ? " En el código, <code>np.eye(len(fuera)) - Q</code> arma todas las filas de una vez; el flujograma la abre en un ciclo para ver cada ecuación." : "");
      break;
    }
    case "resolver":
      if (!pp.singular) {
        extra = fuera.map((kk) => `m${sub(kk)} = ${valorM(pp.m[kk], 3)}`).join(", ");
        texto = enc("Resolver") + "<code>np.linalg.solve</code> resuelve el sistema por eliminación gaussiana, que es despejar y reemplazar como a mano.";
      } else {
        const L = pp.llegada;
        extra = "LinAlgError: Singular matrix";
        texto = enc("Resolver") + `Desde ${conjunto(L.trampa)} no se puede llegar a A, y esas ecuaciones solo se cumplen con tiempos infinitos. El sistema es singular y <code>np.linalg.solve</code> se detiene con <code>LinAlgError: Singular matrix</code> (por redondeo, a veces devuelve números sin sentido en lugar del error).`;
      }
      break;
    case "ceros":
      extra = `m = (${P.map(() => 0).join(", ")})`;
      texto = enc("El vector completo") + "Se reserva un vector con una casilla por estado, incluidos los de A.";
      break;
    case "ciclo2":
      extra = paso.sigue ? `k = ${nombres[paso.k]}` : "ya se copiaron todos";
      texto = paso.sigue ? enc("Copiar") + `El ciclo pasa la solución de ${nombres[paso.k]} a su casilla del vector.` : enc("Copiar") + "Ya están en el vector todos los estados fuera de A.";
      break;
    case "copiar":
      extra = `m${sub(paso.k)} = ${valorM(pp.m[paso.k], 3)}`;
      texto = enc("Copiar") + `m${sub(paso.k)} = ${valorM(pp.m[paso.k], 3)} ${unidad}.`;
      break;
    case "ciclo3":
      extra = paso.sigue ? `i = ${nombres[paso.i]}` : "ya están todos los estados de A";
      texto = paso.sigue ? enc(`Estado ${nombres[paso.i]} de A`) + `Falta el tiempo de regreso a A desde ${nombres[paso.i]}.` : enc("Completo") + "El vector ya tiene todos los estados.";
      break;
    case "regreso":
      extra = regresoTexto(paso.i);
      texto = enc(`Regreso desde ${nombres[paso.i]}`) + `Partiendo de ${nombres[paso.i]}, que está en A, se da un paso y, si cae fuera de A, falta el tiempo de ese estado: ${regresoTexto(paso.i)}. Es la misma ecuación del primer paso, ya con todo resuelto.` +
        (destino.length === 1 && estacionaria(P).pi ? ` Compare con 1/π*${sub(paso.i)} = ${numCorto(1 / estacionaria(P).pi[paso.i], 3)} en la sección 4.` : "");
      break;
    default:
      extra = paso.error ? "la celda se detiene" : `m = (${P.map((_, i) => valorM(pp.m[i], 3)).join("; ")})`;
      texto = enc("Fin") + (paso.error ? "Con el error, la función no devuelve nada. Antes de calcular, conviene revisar que A se alcance desde todos los estados." : "La función devuelve el vector completo, el de la tabla del primer panel.");
  }
  flujoM.activar(paso.id, extra);
  $("narracion-m").innerHTML = texto;
}
function detenerM() { if (relojM) { clearInterval(relojM); relojM = null; } $("reproducir-m").textContent = "Reproducir"; }
function reproducirM() {
  if (relojM) { detenerM(); return; }
  if (kM >= trazaM.length - 1) kM = 0;
  $("reproducir-m").textContent = "Pausa";
  relojM = setInterval(() => { if (kM >= trazaM.length - 1) { detenerM(); return; } kM++; pintarPasoM(); }, 900);
}

// ----------------------------------------------------------------------
// 4. Tiempo de regreso y 1/π*
// ----------------------------------------------------------------------
function pintarRegreso() {
  const cl = clasificar(P), est = estacionaria(P), periodica = cl.irreducible && cl.clases[0].periodo > 1;
  const piDe = (j) => {
    if (est.pi) return est.pi[j];
    const c = cl.clases[cl.claseDe[j]];
    if (!c.cerrada) return 0;
    const r = estacionaria(c.miembros.map((a) => c.miembros.map((b) => P[a][b])));
    return r.pi ? r.pi[c.miembros.indexOf(j)] : null;
  };
  const filas = P.map((_, j) => {
    const mjj = primeraPasada(P, [j]).m[j], pj = piDe(j);
    const inv = pj === null ? "—" : pj > 1e-12 ? numCorto(1 / pj, 3) : "∞";
    return `<tr><td>${nombres[j]}</td><td>${pj === null ? "—" : numCorto(pj, 4)}</td><td>${inv}</td><td>${valorM(mjj, 3)}</td></tr>`;
  }).join("");
  $("tabla-regreso").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>Estado j</th><th>π*<sub>j</sub>${est.pi ? "" : " (de su clase)"}</th><th>1/π*<sub>j</sub></th><th>m<sub>jj</sub></th></tr></thead><tbody>${filas}</tbody></table>`;
  const transitorios = cl.clases.filter((c) => !c.cerrada).flatMap((c) => c.miembros);
  let nota;
  if (cl.irreducible) nota = "Las dos columnas coinciden en todos los estados: es el teorema m<sub>jj</sub> = 1/π*<sub>j</sub>. Si la cadena pasa en j la fracción π*<sub>j</sub> del tiempo, las visitas a j ocurren en promedio cada 1/π*<sub>j</sub> períodos." +
    (periodica ? ` La cadena tiene período ${cl.clases[0].periodo} y el teorema vale igual, porque la demostración no usa la aperiodicidad.` : "");
  else {
    nota = est.pi ? "La cadena no es irreducible, pero tiene una sola clase cerrada." : "La cadena tiene varias clases cerradas, así que π* no es única; la tabla usa la distribución estacionaria de la clase de cada estado.";
    nota += " En los estados recurrentes, m<sub>jj</sub> = 1/π*<sub>j</sub>.";
    if (transitorios.length) {
      const t1 = estados(transitorios);
      nota += ` ${t1[0].toUpperCase() + t1.slice(1)} ${transitorios.length === 1 ? "es transitorio" : "son transitorios"}: π* vale cero y, al salir, la cadena puede no volver, así que m<sub>jj</sub> es infinito.`;
    }
    nota += est.pi
      ? (transitorios.length ? ` Para ${transitorios.length === 1 ? "ese estado" : "esos estados"}, <code>primera_pasada(P, [j])</code> se detiene con LinAlgError, porque desde la clase cerrada no se llega a j.` : "")
      : " Con varias clases cerradas, <code>primera_pasada(P, [j])</code> se detiene con LinAlgError para todos los estados, porque desde las otras clases no se llega a j; la tabla calcula m<sub>jj</sub> solo con los estados desde los que sí se llega.";
  }
  $("nota-regreso").innerHTML = nota;
}

// ----------------------------------------------------------------------
// Todo junto
// ----------------------------------------------------------------------
function dibujarFlujos() {
  flujo = crearFlujograma($("flujo"), FLUJO_VIAJE, {codigo: CODIGO_VIAJE, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
  flujoM = crearFlujograma($("flujo-m"), FLUJO_M, {codigo: CODIGO_M, contenedorCodigo: $("codigo-m"), contenedorPuente: $("puente-m")});
}
function rehacerViaje() { detener(); traza = trazaViaje(); k = 0; pintarViaje(); }
function recalcular() {
  detener(); detenerM();
  valida = esValida(P);
  const ids = ["reiniciar", "atras", "adelante", "reproducir", "semilla", "otra", "viajes", "semilla-viajes", "otra-viajes", "horizonte", "reiniciar-m", "atras-m", "adelante-m", "reproducir-m", "inicio"];
  ids.forEach((id) => { $(id).disabled = !valida; });
  if (!valida) {
    pp = null;
    const malas = validar(P).filter((f) => !f.ok).map((f) => nombres[f.fila]);
    $("veredicto").innerHTML = `${enc("La matriz no es de transición")}Las filas de ${malas.join(", ")} no suman 1 o tienen números negativos. Corríjalas o use «normalizar».`;
    $("resumen").innerHTML = "";
    dibujarGrafo($("grafo"), P.map((f) => f.map((v) => Math.max(v, 0))), {nombres});
    for (const id of ["grafo-viaje", "detalle", "narracion", "puente", "g-masa", "g-cola", "tabla-viajes", "nota-viajes", "sistema", "narracion-m", "puente-m", "tabla-regreso", "nota-regreso"]) $(id).innerHTML = "";
    return;
  }
  pp = primeraPasada(P, destino);
  pintarGrafo();
  pintarResumen();
  dibujarFlujos();
  rehacerViaje();
  pintarViajes();
  trazaM = trazaM_(); kM = 0; pintarPasoM();
  pintarRegreso();
}
function llenarInicio() {
  $("inicio").innerHTML = nombres.map((n, i) => `<option value="${i}">${n}</option>`).join("");
  if (inicio >= nombres.length) inicio = 0;
  $("inicio").value = String(inicio);
}
function cargarCaso() {
  const c = CASOS_PAGINA[caso];
  P = c.matriz(); nombres = [...c.estados]; destino = [...c.destino]; inicio = c.inicial; unidad = c.unidad;
  $("horizonte").value = c.horizonte;
  $("nota-caso").textContent = c.nota;
  llenarInicio();
  $("editor").replaceChildren();
  editor = editorMatriz($("editor"), {P, nombres, redimensionable: caso === "libre", alCambiar: (M, ok, et) => {
    const cambio = et.length !== nombres.length;
    P = M; nombres = et;
    if (cambio) {
      destino = destino.filter((d) => d < nombres.length);
      if (!destino.length) destino = [nombres.length - 1];
      if (destino.length === nombres.length) destino = destino.slice(1);
      llenarInicio();
    }
    recalcular();
  }});
  recalcular();
}

$("caso").innerHTML = Object.entries(CASOS_PAGINA).map(([k2, c]) => `<option value="${k2}">${c.titulo}</option>`).join("");
$("caso").addEventListener("change", () => { caso = $("caso").value; cargarCaso(); });
$("restaurar").addEventListener("click", cargarCaso);
$("inicio").addEventListener("change", () => { inicio = Number($("inicio").value); recalcular(); });
$("semilla").addEventListener("change", rehacerViaje);
$("otra").addEventListener("click", () => { $("semilla").value = leerSemilla() + 1; rehacerViaje(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintarViaje(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintarViaje(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarViaje(); });
$("reproducir").addEventListener("click", reproducir);
const fijarModo = (l) => { porLinea = l; $("por-linea").setAttribute("aria-pressed", l); $("por-periodo").setAttribute("aria-pressed", !l); };
$("por-linea").addEventListener("click", () => fijarModo(true));
$("por-periodo").addEventListener("click", () => fijarModo(false));
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${numCorto(VELOCIDADES[$("velocidad").value], 1)} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
for (const id of ["viajes", "semilla-viajes", "horizonte"]) $(id).addEventListener("change", () => { if (valida) pintarViajes(); });
$("otra-viajes").addEventListener("click", () => { $("semilla-viajes").value = Math.max(Math.round(Number($("semilla-viajes").value) || 1), 1) + 1; pintarViajes(); });
$("adelante-m").addEventListener("click", () => { detenerM(); if (kM < trazaM.length - 1) kM++; pintarPasoM(); });
$("atras-m").addEventListener("click", () => { detenerM(); if (kM > 0) kM--; pintarPasoM(); });
$("reiniciar-m").addEventListener("click", () => { detenerM(); kM = 0; pintarPasoM(); });
$("reproducir-m").addEventListener("click", reproducirM);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valida) return;
  anchoPrevio = window.innerWidth;
  pintarGrafo(); dibujarFlujos(); pintarViaje(); pintarViajes(); pintarPasoM();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
cargarCaso();
avisarAltura();
