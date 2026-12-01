// estimar_laboratorio.js — página «Laboratorio: estimar P a partir de una trayectoria» (capítulo 1).
import {generador, num, numCorto, avisarAltura, percentil} from "./comun.js";
import {CASOS, esValida, simularCadena, contarPares, estimarMatriz} from "./cadenas.js";
import {dibujarGrafo, editorMatriz} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const CORTO = 25, LARGOS = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000, 100000];
const CODIGO = [
  "def contar_pares(trayectoria, n_estados):",
  "    '''Cuenta cuántas veces aparece cada par (i, j) de estados consecutivos.'''",
  "    conteo = np.zeros((n_estados, n_estados))",
  "    for n in range(len(trayectoria) - 1):",
  "        conteo[trayectoria[n], trayectoria[n + 1]] += 1",
  "    return conteo",
  "",
  "P_estimada = conteo / conteo.sum(axis=1, keepdims=True)",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "contar_pares(trayectoria, n_estados)", lineas: [0], formula: "Entra una trayectoria X₀, X₁, …, X<sub>L</sub>"},
  {id: "ceros", tipo: "proceso", texto: "conteo ← tabla de ceros, m × m", lineas: [2], formula: "N<sub>ij</sub> = 0 para todo i, j"},
  {id: "ciclo", tipo: "ciclo", texto: "¿quedan pares? (n < largo − 1)", lineas: [3], formula: "n = 0, 1, …, L − 1",
    cuerpo: [{id: "sumar", tipo: "proceso", texto: "sumar 1 en la casilla (Xₙ, Xₙ₊₁)", lineas: [4], formula: "N<sub>ij</sub> ← N<sub>ij</sub> + 1 si Xₙ = i y Xₙ₊₁ = j"}]},
  {id: "fin", tipo: "fin", texto: "devolver el conteo", lineas: [5], formula: "N<sub>ij</sub> = número de pares (i, j); después, p̂<sub>ij</sub> = N<sub>ij</sub> / Σ<sub>k</sub> N<sub>ik</sub>"},
];
const CASOS_PAGINA = {markov: CASOS.markov, ferreteria: CASOS.ferreteria, navegante: CASOS.navegante, ehrenfest: CASOS.ehrenfest, dosClases: CASOS.dosClases};

let caso = "markov", P = CASOS.markov.matriz(), nombres = [...CASOS.markov.estados], valida = true, inicial = 0;
let trayCorta = [], traza = [], k = 0, reloj = null, flujo = null;
const leerLargo = () => Math.min(Math.max(Math.round(Number($("largo").value) || 20000), 10), 200000);
const leerSemilla = () => Math.max(Math.round(Number($("semilla").value) || 1), 1);

function recalcular() {
  detener();
  valida = esValida(P);
  if (!valida) { $("comparacion").innerHTML = `<p class="nota">Las filas de la matriz deben sumar 1.</p>`; return; }
  const {trayectoria} = simularCadena(P, inicial, leerLargo(), generador(leerSemilla()));
  trayCorta = trayectoria.slice(0, CORTO + 1);
  const m = P.length, conteo = Array.from({length: m}, () => new Array(m).fill(0));
  traza = [{id: "inicio", conteo: null, n: null}, {id: "ceros", conteo: conteo.map((f) => [...f]), n: null}];
  for (let n = 0; n < CORTO; n++) {
    traza.push({id: "ciclo", conteo: conteo.map((f) => [...f]), n, sigue: true});
    conteo[trayCorta[n]][trayCorta[n + 1]]++;
    traza.push({id: "sumar", conteo: conteo.map((f) => [...f]), n});
  }
  traza.push({id: "ciclo", conteo: conteo.map((f) => [...f]), n: CORTO, sigue: false});
  traza.push({id: "fin", conteo: conteo.map((f) => [...f]), n: CORTO});
  k = 0;
  flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
  pintarPaso();
  pintarComparacion(trayectoria);
}

function tablaConteo(conteo, resaltar) {
  return `<table class="tabla-traza compacta"><tr><th>N<sub>ij</sub></th>${nombres.map((x) => `<th>${x}</th>`).join("")}<th>fila</th></tr>` +
    conteo.map((f, i) => `<tr><th>${nombres[i]}</th>${f.map((v, j) => `<td class="${resaltar && resaltar[0] === i && resaltar[1] === j ? "celda-cambio" : ""}">${v}</td>`).join("")}<td>${f.reduce((a, b) => a + b, 0)}</td></tr>`).join("") + "</table>";
}
function pintarPaso() {
  if (!valida) return;
  const t = traza[k];
  const par = t.id === "sumar" ? [trayCorta[t.n], trayCorta[t.n + 1]] : null;
  dibujarGrafo($("grafo"), P, {nombres, arco: par, activo: par ? par[0] : null});
  const hasta = t.n === null ? -1 : t.id === "sumar" ? t.n + 1 : t.n;
  $("tray").innerHTML = "Trayectoria: " + trayCorta.map((x, n) => (n <= hasta ? (par && (n === t.n || n === t.n + 1) ? `<b>${nombres[x]}</b>` : nombres[x]) : `<span style="color:#b0b0b0">${nombres[x]}</span>`)).join(" ");
  $("conteo").innerHTML = t.conteo ? tablaConteo(t.conteo, par) : "";
  let extra = "";
  if (t.id === "ciclo") extra = t.sigue ? `n = ${t.n}: sí` : `n = ${t.n}: no quedan pares`;
  if (t.id === "sumar") extra = `par (${nombres[par[0]]}, ${nombres[par[1]]}): N<sub>${nombres[par[0]]}${nombres[par[1]]}</sub> = ${t.conteo[par[0]][par[1]]}`;
  if (t.id === "fin") { const est = estimarMatriz(t.conteo); extra = "con tan pocos pares, p̂ = " + est.map((f, i) => (f ? `(${f.map((v) => numCorto(v, 2)).join("; ")})` : `(${nombres[i]} no aparece)`)).join(" "); }
  flujo.activar(t.id, extra);
  $("atras").disabled = k <= 0; $("adelante").disabled = k >= traza.length - 1;
}
function pintarComparacion(trayectoria) {
  const L = leerLargo(), conteo = contarPares(trayectoria, P.length), est = estimarMatriz(conteo);
  let peor = 0;
  const filas = P.map((f, i) => `<tr><th>${nombres[i]}</th>${f.map((v, j) => {
    const e = est[i] ? est[i][j] : null;
    if (e !== null) peor = Math.max(peor, Math.abs(e - v));
    return `<td>${numCorto(v, 4)}</td><td style="color:#2a78d6">${e === null ? "—" : num(e, 4)}</td>`;
  }).join("")}<td>${conteo[i].reduce((a, b) => a + b, 0)}</td></tr>`).join("");
  $("comparacion").innerHTML = `<div style="overflow-x:auto"><table class="tabla-traza compacta"><tr><th></th>${nombres.map((x) => `<th>p<sub>·${x}</sub></th><th style="color:#2a78d6">p̂<sub>·${x}</sub></th>`).join("")}<th>pares que salen</th></tr>${filas}</table></div>`;
  const ausentes = est.map((f, i) => (f ? null : nombres[i])).filter(Boolean);
  $("nota-comparacion").innerHTML = `Con ${num(L, 0)} transiciones y la semilla ${leerSemilla()}, el mayor error en una casilla es ${num(peor, 4)}. ` +
    (ausentes.length ? `La trayectoria nunca pasa por ${ausentes.join(", ")}, así que esas filas no se pueden estimar. ` : "") +
    "Cada fila se estima con los pares que salen de su estado: las filas de los estados poco visitados tienen menos datos y más error.";
}

// ----------------------------------------------------------------------
// Error según el largo, con varias semillas
// ----------------------------------------------------------------------
async function correr() {
  if (!valida) return;
  const reps = Math.min(Math.max(Math.round(Number($("reps").value) || 20), 2), 100), m = P.length, t0 = performance.now();
  $("correr").disabled = true;
  const errores = LARGOS.map(() => []);
  for (let r = 0; r < reps; r++) {
    const azar = generador(leerSemilla() + r), conteo = Array.from({length: m}, () => new Array(m).fill(0));
    let x = inicial, c = 0;
    for (let n = 1; n <= LARGOS[LARGOS.length - 1]; n++) {
      const u = azar();
      let acum = 0, y = m - 1;
      for (let j = 0; j < m; j++) { acum += P[x][j]; if (u < acum - 1e-12) { y = j; break; } }
      conteo[x][y]++; x = y;
      if (n === LARGOS[c]) {
        let peor = 0;
        for (let i = 0; i < m; i++) { const s = conteo[i].reduce((a, b) => a + b, 0); if (s > 0) for (let j = 0; j < m; j++) peor = Math.max(peor, Math.abs(conteo[i][j] / s - P[i][j])); }
        errores[c].push(peor); c++;
      }
    }
    if (r % 4 === 3) { $("nota-correr").textContent = `Calculando… ${r + 1} de ${reps} semillas.`; await new Promise((res) => setTimeout(res, 0)); }
  }
  const puntos = [], banda = [];
  LARGOS.forEach((L, c) => { const v = errores[c].sort((a, b) => a - b); puntos.push([L, percentil(v, 0.5)]); banda.push([L, percentil(v, 0.1), percentil(v, 0.9)]); });
  graficoLineas($("g-error"), {series: [{nombre: "Mediana", color: "#2a78d6", puntos, banda}], alto: 230, leyenda: false,
    x: {etiqueta: "transiciones en la trayectoria (escala logarítmica)", log: true, dominio: [LARGOS[0], LARGOS[LARGOS.length - 1]]},
    y: {etiqueta: "Mayor error en una casilla, |p̂ᵢⱼ − pᵢⱼ| (escala logarítmica)", log: true},
    referencias: [], formatoX: (v) => num(v, 0), formatoY: (v) => numCorto(v, 4)});
  const e20 = puntos[LARGOS.indexOf(20000)][1], e2 = puntos[LARGOS.indexOf(2000)][1];
  const xs = puntos.slice(2).map((p) => Math.log10(p[0])), ys = puntos.slice(2).map((p) => Math.log10(p[1]));
  const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const pendiente = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  $("nota-correr").textContent = `${reps} semillas (${leerSemilla()} a ${leerSemilla() + reps - 1}), ${num((performance.now() - t0) / 1000, 1)} s.`;
  $("nota-error").innerHTML = `Mediana de las semillas y banda del 80 % central. Con 20 000 transiciones, las de Markov, el mayor error típico es ${num(e20, 4)}; con 2000, ${num(e2, 4)}. ` +
    `La recta que mejor ajusta las medianas en escala logarítmica tiene pendiente ${num(pendiente, 2)}: el error baja más o menos como L<sup>${num(pendiente, 2)}</sup>, cerca de 1/√L = L<sup>−0,5</sup>, la tasa de la ley de los grandes números.`;
}

// ----------------------------------------------------------------------
// Navegación y eventos
// ----------------------------------------------------------------------
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
$("adelante").addEventListener("click", () => { detener(); k = Math.min(k + 1, traza.length - 1); pintarPaso(); });
$("atras").addEventListener("click", () => { detener(); k = Math.max(k - 1, 0); pintarPaso(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarPaso(); });
$("reproducir").addEventListener("click", () => {
  if (reloj) { detener(); return; }
  if (k >= traza.length - 1) k = 0;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (k >= traza.length - 1) { detener(); return; } k++; pintarPaso(); }, 450);
});
function cargarCaso() {
  const c = CASOS_PAGINA[caso];
  P = c.matriz(); nombres = [...c.estados]; inicial = c.inicial;
  $("nota-caso").textContent = c.nota + ` La trayectoria empieza en ${nombres[inicial]}.`;
  $("editor").replaceChildren();
  editorMatriz($("editor"), {P, nombres, alCambiar: (M, ok) => { P = M; recalcular(); if (ok) correr(); }});
  recalcular();
  correr();
}
$("caso").innerHTML = Object.entries(CASOS_PAGINA).map(([kk, c]) => `<option value="${kk}">${c.titulo}</option>`).join("");
$("caso").addEventListener("change", () => { caso = $("caso").value; cargarCaso(); });
$("restaurar").addEventListener("click", cargarCaso);
$("largo").addEventListener("change", recalcular);
$("semilla").addEventListener("change", () => { recalcular(); });
$("otra").addEventListener("click", () => { $("semilla").value = leerSemilla() + 1; recalcular(); });
$("correr").addEventListener("click", correr);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; recalcular(); } });
if (window.parent === window) $("abrir").style.display = "none";

cargarCaso();
avisarAltura();
