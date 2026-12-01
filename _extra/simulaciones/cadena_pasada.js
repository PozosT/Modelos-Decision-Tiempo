// cadena_pasada.js — página «Una cadena, paso a paso» (capítulo 1).
import {generador, num, numCorto, avisarAltura, sortear} from "./comun.js";
import {CASOS, matrizFerreteria, esValida, validar, pasoDistribucion} from "./cadenas.js";
import {dibujarGrafo, editorMatriz, COLORES_CLASE} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo} from "./dibujos.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const VELOCIDADES = [0.7, 1.5, 3, 6, 12, 25];

// ----------------------------------------------------------------------
// Las dos funciones del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO_TRAY = [
  "def simular_cadena(P, estado_inicial, n_pasos):",
  "    '''Simula una trayectoria X_0, X_1, ..., X_{n_pasos} de la cadena con matriz P.'''",
  "    estados = np.arange(len(P))",
  "    trayectoria = [estado_inicial]",
  "    for n in range(n_pasos):",
  "        actual = trayectoria[-1]",
  "        siguiente = np.random.choice(estados, p=P[actual])",
  "        trayectoria.append(siguiente)",
  "    return np.array(trayectoria)",
];
const FLUJO_TRAY = [
  {id: "inicio", tipo: "inicio", texto: "simular_cadena(P, estado_inicial, n_pasos)", lineas: [0], formula: "Entran la matriz P, el estado X₀ y el número de pasos"},
  {id: "estados", tipo: "proceso", texto: "estados ← 0, 1, …, m − 1", lineas: [2], formula: "𝒮 = {0, 1, …, m − 1}"},
  {id: "tray", tipo: "proceso", texto: "trayectoria ← [estado inicial]", lineas: [3], formula: "X₀ = estado inicial"},
  {id: "ciclo", tipo: "ciclo", texto: "¿quedan pasos? (n < n_pasos)", lineas: [4], formula: "n = 0, 1, …, n_pasos − 1",
    cuerpo: [
      {id: "actual", tipo: "proceso", texto: "actual ← último estado de la trayectoria", lineas: [5], formula: "i = Xₙ"},
      {id: "sorteo", tipo: "proceso", texto: "sortear el siguiente con U y la fila de actual", lineas: [6], formula: "Xₙ₊₁ = el primer j con U < p<sub>i0</sub> + … + p<sub>ij</sub>"},
      {id: "agregar", tipo: "proceso", texto: "agregar el siguiente a la trayectoria", lineas: [7], formula: "la trayectoria crece: X₀, …, Xₙ₊₁"},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver la trayectoria", lineas: [8], formula: "X₀, X₁, …, X<sub>n_pasos</sub>"},
];
const CODIGO_DIST = [
  "def distribuciones(P, pi_0, n_pasos):",
  "    '''Devuelve un arreglo cuya fila n es pi(n) = pi(0) P^n, para n = 0, ..., n_pasos.'''",
  "    resultado = np.zeros((n_pasos + 1, len(pi_0)))",
  "    resultado[0] = pi_0",
  "    for n in range(1, n_pasos + 1):",
  "        resultado[n] = resultado[n - 1] @ P",
  "    return resultado",
];
const FLUJO_DIST = [
  {id: "inicio", tipo: "inicio", texto: "distribuciones(P, pi_0, n_pasos)", lineas: [0], formula: "Entran la matriz P, la distribución π(0) y el número de pasos"},
  {id: "ceros", tipo: "proceso", texto: "resultado ← tabla de ceros, una fila por período", lineas: [2], formula: "filas n = 0, …, n_pasos; columnas j ∈ 𝒮"},
  {id: "fila0", tipo: "proceso", texto: "fila 0 ← π(0)", lineas: [3], formula: "π(0)"},
  {id: "ciclo", tipo: "ciclo", texto: "¿n ≤ n_pasos?", lineas: [4], formula: "n = 1, 2, …, n_pasos",
    cuerpo: [{id: "producto", tipo: "proceso", texto: "fila n ← fila n − 1 por la matriz P", lineas: [5], formula: "π<sub>j</sub>(n) = Σ<sub>i</sub> π<sub>i</sub>(n − 1) p<sub>ij</sub>, es decir, π(n) = π(n − 1) P"}]},
  {id: "fin", tipo: "fin", texto: "devolver la tabla de distribuciones", lineas: [6], formula: "π(0), π(1), …, π(n_pasos)"},
];

// ----------------------------------------------------------------------
// Estado de la página
// ----------------------------------------------------------------------
const LIBRE = {titulo: "Mi propia cadena", estados: ["1", "2", "3"], matriz: () => [[0.5, 0.5, 0], [0.25, 0.5, 0.25], [0, 0.5, 0.5]], inicial: 0,
  nota: "Escriba las probabilidades. Puede agregar o quitar estados (hasta 8)."};
const CASOS_PAGINA = {markov: CASOS.markov, ferreteria: CASOS.ferreteria, navegante: CASOS.navegante, ehrenfest: CASOS.ehrenfest, ruina: CASOS.ruina, libre: LIBRE};
let caso = "markov", vista = "tray", porLinea = true, reloj = null;
let P = CASOS.markov.matriz(), nombres = [...CASOS.markov.estados], valida = true;
let demanda = [0.3, 0.5, 0.2], politica = 0;
let traza = [], k = 0, flujo = null, editor = null;

function leerPasos() { return Math.min(Math.max(Math.round(Number($("pasos").value) || 10), 1), 60); }
function leerSemilla() { return Math.max(Math.round(Number($("semilla").value) || 1), 1); }

// ----------------------------------------------------------------------
// Trazas: una entrada por paso del flujograma
// ----------------------------------------------------------------------
function trazaTrayectoria() {
  const azar = generador(leerSemilla()), x0 = Number($("inicial").value), N = leerPasos(), t = [];
  const tray = [x0];
  t.push({id: "inicio", tray: [], n: null});
  t.push({id: "estados", tray: [], n: null});
  t.push({id: "tray", tray: [x0], n: 0});
  for (let n = 0; n < N; n++) {
    t.push({id: "ciclo", tray: [...tray], n, sigue: true, periodo: true});
    const actual = tray[tray.length - 1];
    t.push({id: "actual", tray: [...tray], n, actual});
    const u = azar(), sig = sortear(P[actual], u);
    t.push({id: "sorteo", tray: [...tray], n, actual, u, sig});
    tray.push(sig);
    t.push({id: "agregar", tray: [...tray], n, actual, u, sig});
  }
  t.push({id: "ciclo", tray: [...tray], n: N, sigue: false});
  t.push({id: "fin", tray: [...tray], n: N});
  return t;
}
function trazaDistribucion() {
  const x0 = $("inicial").value, m = P.length, N = leerPasos(), t = [];
  const pi0 = x0 === "uniforme" ? new Array(m).fill(1 / m) : Array.from({length: m}, (_, j) => (j === Number(x0) ? 1 : 0));
  const filas = [pi0];
  t.push({id: "inicio", filas: [], n: null});
  t.push({id: "ceros", filas: [], n: null});
  t.push({id: "fila0", filas: [pi0], n: 0});
  for (let n = 1; n <= N; n++) {
    t.push({id: "ciclo", filas: [...filas], n, sigue: true, periodo: true});
    const r = pasoDistribucion(filas[n - 1], P);
    filas.push(r.pi);
    t.push({id: "producto", filas: [...filas], n, terminos: r.terminos});
  }
  t.push({id: "ciclo", filas: [...filas], n: N + 1, sigue: false});
  t.push({id: "fin", filas: [...filas], n: N});
  return t;
}

function recalcular() {
  detener();
  valida = esValida(P);
  traza = valida ? (vista === "tray" ? trazaTrayectoria() : trazaDistribucion()) : [];
  k = 0;
  dibujarFlujo();
  pintar();
}
function dibujarFlujo() {
  flujo = crearFlujograma($("flujo"), vista === "tray" ? FLUJO_TRAY : FLUJO_DIST, {codigo: vista === "tray" ? CODIGO_TRAY : CODIGO_DIST, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const ultimo = () => traza.length - 1;
function adelante() {
  if (k >= ultimo()) return false;
  if (porLinea) { k++; return true; }
  // Por período: hasta el final del siguiente período (el paso antes de la próxima pregunta del ciclo)
  let j = k + 1;
  while (j < ultimo() && !(traza[j + 1].id === "ciclo")) j++;
  k = j === k ? ultimo() : j;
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
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
const nombreDe = (i) => nombres[i];
function pintar() {
  $("atras").disabled = k <= 0 || !valida;
  $("adelante").disabled = k >= ultimo() || !valida;
  $("reproducir").disabled = !valida;
  if (!valida) {
    const malas = validar(P).filter((f) => !f.ok).map((f) => nombres[f.fila]);
    $("narracion").innerHTML = `<span class="fase">La matriz no es de transición</span>Las filas de ${malas.join(", ")} no suman 1 o tienen números negativos. Corríjalas o use «normalizar».`;
    dibujarGrafo($("grafo"), P.map((f) => f.map((v) => Math.max(v, 0))), {nombres});
    $("detalle").innerHTML = ""; $("grafico").innerHTML = ""; flujo.activar(null);
    $("i-n").textContent = "—"; $("i-x").textContent = "—";
    return;
  }
  const paso = traza[k];
  if (vista === "tray") pintarTrayectoria(paso); else pintarDistribucion(paso);
}

function pintarTrayectoria(paso) {
  const actual = paso.actual !== undefined ? paso.actual : paso.tray.length ? paso.tray[paso.tray.length - 1] : null;
  const mostrarArco = paso.id === "sorteo" || paso.id === "agregar";
  dibujarGrafo($("grafo"), P, {nombres, activo: paso.id === "agregar" ? paso.sig : actual, arco: mostrarArco ? [paso.actual, paso.sig] : null,
    colores: P.map((_, i) => (paso.id === "agregar" && i === paso.sig ? "#fff4c2" : "#eef3fb"))});
  // La barra del sorteo con la fila del estado actual
  if (actual !== null && ["actual", "sorteo", "agregar"].includes(paso.id)) {
    $("detalle").innerHTML = `<div class="nota" style="margin:6px 0 2px">Fila de ${nombreDe(actual)}: cada estado ocupa un tramo de largo p<sub>${nombreDe(actual)},j</sub>.</div><div id="barra"></div>`;
    barraSorteo($("barra"), {etiquetas: nombres, probabilidades: P[actual], colores: COLORES_CLASE, u: paso.id === "actual" ? null : paso.u, elegido: paso.id === "actual" ? null : paso.sig, alto: 84});
  } else $("detalle").innerHTML = `<div class="nota" style="margin-top:6px">${paso.tray.length ? "Trayectoria: " + paso.tray.map(nombreDe).join(" → ") : ""}</div>`;
  let extra = "";
  if (paso.id === "sorteo" || paso.id === "agregar") {
    let acum = 0, txt = [];
    for (let j = 0; j <= paso.sig; j++) { acum += P[paso.actual][j]; txt.push(numCorto(P[paso.actual][j], 3)); }
    const antes = acum - P[paso.actual][paso.sig];
    extra = `U = ${numCorto(paso.u, 3)} está entre ${numCorto(antes, 3)} y ${numCorto(acum, 3)}, así que X<sub>${paso.n + 1}</sub> = ${nombreDe(paso.sig)}`;
  } else if (paso.id === "actual") extra = `actual = X<sub>${paso.n}</sub> = ${nombreDe(paso.actual)}`;
  else if (paso.id === "ciclo") extra = paso.sigue ? `n = ${paso.n} < ${leerPasos()}: sí, se da otro paso` : `n = ${leerPasos()}: no quedan pasos`;
  flujo.activar(paso.id, extra);
  $("i-n").textContent = paso.n === null ? "—" : paso.n;
  $("i-n-det").textContent = paso.n === null ? "antes de empezar" : `${paso.tray.length} ${paso.tray.length === 1 ? "estado" : "estados"} en la trayectoria`;
  $("i-x-nombre").textContent = "Estado actual";
  $("i-x").textContent = actual === null ? "—" : nombreDe(paso.id === "agregar" ? paso.sig : actual);
  $("i-x-det").textContent = paso.u !== undefined && paso.id !== "actual" ? `U = ${numCorto(paso.u, 3)}` : "";
  $("narracion").innerHTML = narrarTrayectoria(paso);
  $("titulo-grafico").textContent = "La trayectoria";
  const puntos = paso.tray.map((x, n) => [n, x]);
  graficoLineas($("grafico"), {series: [{nombre: "Xₙ", color: "#2a78d6", puntos}], alto: 190, leyenda: false,
    x: {etiqueta: "período n", dominio: [0, leerPasos()]}, y: {etiqueta: "Estado", dominio: [-0.3, P.length - 0.7]},
    formatoX: (v) => num(v, 0), formatoY: (v) => (Number.isInteger(v) && v >= 0 && v < P.length ? nombreDe(v) : "")});
}

function narrarTrayectoria(paso) {
  const enc = (t) => `<span class="fase">${t}</span>`;
  switch (paso.id) {
    case "inicio": return enc("Inicio") + "La función recibe la matriz, el estado inicial y cuántos pasos dar. Avance para ver cada línea.";
    case "estados": return enc("Los estados") + `Los estados se numeran desde 0; aquí son ${nombres.join(", ")}.`;
    case "tray": return enc("La trayectoria empieza") + `La lista arranca con X<sub>0</sub> = ${nombreDe(paso.tray[0])}.`;
    case "ciclo": return enc(paso.sigue ? `Período ${paso.n}` : "Fin del ciclo") + (paso.sigue ? `El ciclo pregunta si quedan pasos. Quedan, así que entra a calcular X<sub>${paso.n + 1}</sub>.` : "Ya se dieron todos los pasos y el ciclo termina.");
    case "actual": return enc(`Período ${paso.n}`) + `El estado actual es el último de la lista, ${nombreDe(paso.actual)}. Su fila de P dice adónde puede ir: ${P[paso.actual].map((v, j) => (v > 0 ? `${nombreDe(j)} con ${numCorto(v, 3)}` : null)).filter(Boolean).join(", ")}.`;
    case "sorteo": return enc(`Período ${paso.n}`) + `Se sortea un número U entre 0 y 1, que cae en el tramo de ${nombreDe(paso.sig)}. Eso hace <code>np.random.choice</code> por dentro: acumula la fila y busca el primer tramo que supera a U.`;
    case "agregar": return enc(`Período ${paso.n}`) + `X<sub>${paso.n + 1}</sub> = ${nombreDe(paso.sig)} se agrega a la lista y será el estado actual del próximo período.`;
    default: return enc("Fin") + `La función devuelve la trayectoria completa: ${paso.tray.map(nombreDe).join(", ")}.`;
  }
}

function pintarDistribucion(paso) {
  const pi = paso.filas.length ? paso.filas[paso.filas.length - 1] : null;
  const marcas = {};
  if (pi) pi.forEach((v, j) => { marcas[j] = numCorto(v, 3); });
  const arcos = paso.id === "producto" ? [] : [];
  dibujarGrafo($("grafo"), P, {nombres, tamanos: pi, marcas, colores: pi ? pi.map(() => "#cfe0f6") : null, arcosResaltados: arcos});
  if (paso.id === "producto") {
    const m = P.length, prev = paso.filas[paso.n - 1];
    const filas = Array.from({length: m}, (_, j) => {
      const terminos = prev.map((p, i) => (p > 0 && P[i][j] > 0 ? `${numCorto(p, 4)}·${numCorto(P[i][j], 3)}` : null)).filter(Boolean);
      return `<tr><td>π<sub>${nombreDe(j)}</sub>(${paso.n})</td><td style="text-align:left">${terminos.length ? terminos.join(" + ") : "0"}</td><td>${numCorto(paso.filas[paso.n][j], 4)}</td></tr>`;
    }).join("");
    $("detalle").innerHTML = `<table class="tabla-traza compacta" style="margin-top:6px"><thead><tr><th></th><th style="text-align:left">Σ<sub>i</sub> π<sub>i</sub>(${paso.n - 1}) p<sub>ij</sub></th><th>valor</th></tr></thead><tbody>${filas}</tbody></table>`;
  } else $("detalle").innerHTML = pi ? `<div class="nota" style="margin-top:6px">π(${paso.filas.length - 1}) = (${pi.map((v) => numCorto(v, 4)).join("; ")})</div>` : "";
  let extra = "";
  if (paso.id === "ciclo") extra = paso.sigue ? `n = ${paso.n} ≤ ${leerPasos()}: sí` : `n = ${paso.n} > ${leerPasos()}: no`;
  if (paso.id === "producto") extra = `π(${paso.n}) = (${paso.filas[paso.n].map((v) => numCorto(v, 4)).join("; ")})`;
  if (paso.id === "fila0") extra = `π(0) = (${paso.filas[0].map((v) => numCorto(v, 4)).join("; ")})`;
  flujo.activar(paso.id, extra);
  $("i-n").textContent = paso.n === null ? "—" : Math.min(paso.n, leerPasos());
  $("i-n-det").textContent = paso.n === null ? "antes de empezar" : "fila de la tabla";
  $("i-x-nombre").textContent = "Estado más probable";
  if (pi) { let b = 0; pi.forEach((v, j) => { if (v > pi[b]) b = j; }); $("i-x").textContent = nombreDe(b); $("i-x-det").textContent = `con ${numCorto(pi[b], 4)}`; }
  else { $("i-x").textContent = "—"; $("i-x-det").textContent = ""; }
  const enc = (t) => `<span class="fase">${t}</span>`;
  $("narracion").innerHTML = {
    inicio: enc("Inicio") + "La función recibe la matriz, la distribución inicial y cuántos períodos calcular. No sortea nada: calcula probabilidades exactas.",
    ceros: enc("La tabla") + `Se reserva una tabla con ${leerPasos() + 1} filas, una por período, y una columna por estado.`,
    fila0: enc("Período 0") + "La primera fila es la distribución inicial. En el diagrama, el tamaño de cada estado es su probabilidad.",
    ciclo: enc(paso.sigue ? `Período ${paso.n}` : "Fin del ciclo") + (paso.sigue ? `El ciclo pasa a la fila ${paso.n}.` : "Ya están todas las filas."),
    producto: enc(`Período ${paso.n}`) + "Para llegar a j en este período hay que estar en algún i en el anterior y pasar de i a j. Por eso cada probabilidad nueva suma, sobre los i, la probabilidad de i por la del arco de i a j. La tabla muestra esas sumas.",
    fin: enc("Fin") + "La función devuelve la tabla completa. Cada fila suma 1.",
  }[paso.id];
  $("titulo-grafico").innerHTML = `<span class="griega">π(n)</span>, período a período`;
  const series = P.map((_, j) => ({nombre: nombreDe(j), color: COLORES_CLASE[j % 8], puntos: paso.filas.map((f, n) => [n, f[j]])}));
  graficoLineas($("grafico"), {series, alto: 210, x: {etiqueta: "período n", dominio: [0, leerPasos()]}, y: {etiqueta: "P(Xₙ = j)", dominio: [0, 1]},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
}

// ----------------------------------------------------------------------
// Matriz, parámetros y caso
// ----------------------------------------------------------------------
function pintarParametros() {
  if (caso !== "ferreteria") { $("parametros").style.display = "none"; return; }
  $("parametros").style.display = "";
  $("parametros").innerHTML = `<div class="nota" style="flex-basis:100%;margin:0">La matriz sale de la demanda y de la política. Cambie estos números y la matriz se arma de nuevo.</div>` +
    ["P(D = 0)", "P(D = 1)", "P(D = 2)"].map((t, d) => `<div class="control"><label for="d${d}">${t}</label><input type="number" id="d${d}" value="${demanda[d]}" min="0" max="1" step="0.05"></div>`).join("") +
    `<div class="control"><label for="pol">Pedir hasta 3 si quedan</label><select id="pol"><option value="0" ${politica === 0 ? "selected" : ""}>0 unidades (s = 0)</option><option value="1" ${politica === 1 ? "selected" : ""}>1 o menos (s = 1)</option><option value="2" ${politica === 2 ? "selected" : ""}>2 o menos (s = 2)</option></select></div>`;
  for (const d of [0, 1, 2]) $("d" + d).addEventListener("change", () => { demanda[d] = Math.max(Number($("d" + d).value) || 0, 0); desdeParametros(); });
  $("pol").addEventListener("change", () => { politica = Number($("pol").value); desdeParametros(); });
}
function desdeParametros() {
  const s = demanda.reduce((a, b) => a + b, 0);
  $("nota-matriz").textContent = Math.abs(s - 1) > 1e-9 ? `Las probabilidades de la demanda suman ${num(s, 3)}; deben sumar 1.` : "";
  P = matrizFerreteria(politica, demanda);
  editor.fijar(P, nombres);
  recalcular();
}
function cargarCaso() {
  const c = CASOS_PAGINA[caso];
  P = c.matriz(); nombres = [...c.estados];
  if (caso === "ferreteria") { demanda = [0.3, 0.5, 0.2]; politica = 0; }
  $("nota-caso").textContent = c.nota;
  $("nota-matriz").textContent = "";
  $("inicial").innerHTML = nombres.map((n, i) => `<option value="${i}" ${i === c.inicial ? "selected" : ""}>${n}</option>`).join("") +
    (vista === "dist" ? `<option value="uniforme">Todos con la misma probabilidad</option>` : "");
  $("editor").replaceChildren();
  editor = editorMatriz($("editor"), {P, nombres, redimensionable: caso === "libre", alCambiar: (M, ok, et) => {
    P = M; nombres = et;
    if (et.length !== $("inicial").options.length - (vista === "dist" ? 1 : 0)) {
      $("inicial").innerHTML = nombres.map((n, i) => `<option value="${i}">${n}</option>`).join("") + (vista === "dist" ? `<option value="uniforme">Todos con la misma probabilidad</option>` : "");
    }
    recalcular();
  }});
  pintarParametros();
  recalcular();
}
function cambiarVista(v) {
  vista = v;
  $("v-tray").setAttribute("aria-pressed", v === "tray"); $("v-dist").setAttribute("aria-pressed", v === "dist");
  $("c-semilla").style.display = v === "tray" ? "" : "none"; $("c-otra").style.display = v === "tray" ? "" : "none";
  const sel = $("inicial").value;
  $("inicial").innerHTML = nombres.map((n, i) => `<option value="${i}">${n}</option>`).join("") + (v === "dist" ? `<option value="uniforme">Todos con la misma probabilidad</option>` : "");
  $("inicial").value = sel === "uniforme" && v === "tray" ? "0" : sel;
  recalcular();
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
$("caso").innerHTML = Object.entries(CASOS_PAGINA).map(([k2, c]) => `<option value="${k2}">${c.titulo}</option>`).join("");
$("caso").addEventListener("change", () => { caso = $("caso").value; cargarCaso(); });
$("restaurar").addEventListener("click", cargarCaso);
$("v-tray").addEventListener("click", () => cambiarVista("tray"));
$("v-dist").addEventListener("click", () => cambiarVista("dist"));
for (const id of ["inicial", "pasos", "semilla"]) $(id).addEventListener("change", recalcular);
$("otra").addEventListener("click", () => { $("semilla").value = leerSemilla() + 1; recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintar(); });
$("reproducir").addEventListener("click", reproducir);
const fijarModo = (l) => { porLinea = l; $("por-linea").setAttribute("aria-pressed", l); $("por-periodo").setAttribute("aria-pressed", !l); };
$("por-linea").addEventListener("click", () => fijarModo(true));
$("por-periodo").addEventListener("click", () => fijarModo(false));
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${numCorto(VELOCIDADES[$("velocidad").value], 1)} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
document.addEventListener("keydown", (ev) => {
  if (ev.target.tagName === "INPUT" || ev.target.tagName === "SELECT") return;
  if (ev.key === "ArrowRight") { detener(); adelante(); pintar(); ev.preventDefault(); }
  else if (ev.key === "ArrowLeft") { detener(); atras(); pintar(); ev.preventDefault(); }
});
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; dibujarFlujo(); pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
cargarCaso();
avisarAltura();
