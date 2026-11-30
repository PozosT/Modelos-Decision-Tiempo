// optimizador_pasada.js — página «La maldición del optimizador, piloto por piloto» (capítulo 11, ejemplo 1).
import {generador, num, numCorto, numP, avisarAltura} from "./comun.js";
import {MEDIAS_LIBRO, SIGNOS_LIBRO, piloto} from "./dq_moldeado.js";
import {graficoLineas, el, marcasLineales} from "./graficos.js";
import {histograma} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const FASES = ["piloto", "escoger", "estimador doble"];
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];
const MAX_REP = 5000;
const LETRAS = "ABCDEFGHIJKLMNOPQRST";

let libro = true, porFase = true, reloj = null;
let par = null, reps = [], acum = [], r = -1, fase = 2;

function leer() {
  const m = Math.min(Math.max(Math.round(Number($("m").value) || 3), 1), 20);
  return {
    m, medias: $("medias").value === "iguales" ? new Array(m).fill(10) : Array.from({length: m}, (_, i) => 10 - i),
    ruido: $("ruido").value, sigma: Math.max(Number($("sigma").value) || 0, 0),
    semanas: Math.min(Math.max(Math.round(Number($("semanas").value) || 1), 1), 50),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function recalcular() {
  detener();
  if (libro) { $("m").value = "3"; $("medias").value = "baja"; $("ruido").value = "dos"; $("sigma").value = "4"; $("semanas").value = "1"; }
  for (const id of ["m", "medias", "ruido", "sigma", "semanas"]) $(id).disabled = libro;
  par = leer();
  const azar = generador(par.semilla);
  reps = [];
  if (libro) {
    // Los 8 casos de la tabla del libro; para el estimador doble se usa su valor esperado, μ de la escogida
    for (const signos of SIGNOS_LIBRO) { const p = piloto(MEDIAS_LIBRO, {sigma: 4, azar, signos}); p.B = [...MEDIAS_LIBRO]; p.pronosticoDoble = MEDIAS_LIBRO[p.escogida]; p.signos = signos; reps.push(p); }
  } else for (let k = 0; k < MAX_REP; k++) reps.push(piloto(par.medias, {sigma: par.sigma, semanas: par.semanas, ruido: par.ruido, azar}));
  acum = [];
  let ss = 0, sr = 0, sd = 0;
  reps.forEach((p, k) => { ss += p.pronosticoSimple; sr += p.real; sd += p.pronosticoDoble; acum.push({simple: ss / (k + 1), real: sr / (k + 1), doble: sd / (k + 1)}); });
  r = -1; fase = 2;
  $("nota-fuente").innerHTML = libro
    ? "Las 8 repeticiones son los 8 casos de la tabla del libro, cada uno con probabilidad 1/8, así que sus promedios son los valores esperados exactos. Para el estimador doble se muestra su valor esperado, la ganancia esperada de la escogida, porque la segunda semana es independiente de la primera."
    : "Cada repetición sortea las semanas piloto con un generador con semilla; la misma semilla repite las mismas repeticiones.";
  pintar();
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const N = () => reps.length;
function adelante() {
  if (r >= N() - 1 && fase === 2) return false;
  if (r < 0) { r = 0; fase = porFase ? 0 : 2; return true; }
  if (porFase && fase < 2) { fase++; return true; }
  r++; fase = porFase ? 0 : 2; return true;
}
function atras() {
  if (r < 0) return false;
  if (porFase && fase > 0) { fase--; return true; }
  if (r === 0) { r = -1; fase = 2; return true; }
  r--; fase = 2; return true;
}
function saltar(n) { detener(); r = Math.min(Math.max(r, -1) + n, N() - 1); fase = 2; pintar(); }
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (r >= N() - 1 && fase === 2) { r = -1; fase = 2; }
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
const medias = () => (libro ? MEDIAS_LIBRO : par.medias);

function pintar() {
  const p = r >= 0 ? reps[r] : null, completas = r < 0 ? 0 : fase === 2 ? r + 1 : r;
  const mu = medias(), mejor = mu.indexOf(Math.max(...mu));
  $("i-rep").textContent = p ? `${r + 1}` : "—";
  $("i-fase").textContent = p ? FASES[fase] : "antes de empezar";
  $("i-mejor").textContent = `${LETRAS[mejor]} (${numCorto(mu[mejor])})`;
  pintarUbicaciones(p);
  $("narracion").innerHTML = narrar(p);
  const a = completas ? acum[completas - 1] : null;
  $("tabla-prom").innerHTML = a ? [
    ["Pronóstico simple", a.simple, a.simple - a.real], ["Ganancia esperada de la escogida", a.real, 0], ["Pronóstico doble", a.doble, a.doble - a.real], ["Mejor ubicación", Math.max(...mu), Math.max(...mu) - a.real],
  ].map(([n, v, d]) => `<tr><td>${n}</td><td>${num(v, 3)}</td><td>${n.startsWith("Ganancia") ? "—" : num(d, 3)}</td></tr>`).join("")
    : `<tr><td colspan="3" style="color:var(--tinta-2)">Todavía no hay repeticiones completas.</td></tr>`;
  pintarPromedios(completas);
  const dom = libro ? [-6, 6] : null;
  histograma($("g-hist-s"), {valores: reps.slice(0, completas).map((x) => x.pronosticoSimple - x.real), referencias: [{x: 0, texto: "0", color: "#52514e", guion: "4 3"}], etiquetaX: "decepción", dominio: dom, formatoX: (v) => num(v, 0), cajas: 24});
  histograma($("g-hist-d"), {valores: reps.slice(0, completas).map((x) => x.pronosticoDoble - x.real), referencias: [{x: 0, texto: "0", color: "#52514e", guion: "4 3"}], etiquetaX: "decepción", dominio: dom, formatoX: (v) => num(v, 0), cajas: 24});
  $("atras").disabled = r < 0;
  $("adelante").disabled = r >= N() - 1 && fase === 2;
}

function pintarUbicaciones(p) {
  const cont = $("g-ubicaciones");
  cont.replaceChildren();
  cont.classList.add("grafico");
  const mu = medias(), m = mu.length, ancho = Math.max(260, cont.clientWidth || 360), filaAlto = Math.max(16, Math.min(30, 300 / m));
  const mg = {izq: 30, der: 14, arr: 8, aba: 30}, alto = mg.arr + mg.aba + filaAlto * m;
  const todos = [...mu];
  for (const x of reps.slice(0, 200)) todos.push(...x.A, ...x.B);
  const x0 = Math.floor(Math.min(...todos) - 1), x1 = Math.ceil(Math.max(...todos) + 1);
  const X = (v) => mg.izq + ((v - x0) / (x1 - x0)) * (ancho - mg.izq - mg.der);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto}, cont);
  for (const v of marcasLineales(x0, x1, Math.max(3, Math.floor(ancho / 80)))) {
    el("line", {x1: X(v), x2: X(v), y1: mg.arr, y2: alto - mg.aba, class: "rejilla"}, svg);
    el("text", {x: X(v), y: alto - mg.aba + 15, "text-anchor": "middle", class: "marca"}, svg).textContent = num(v, 0);
  }
  el("text", {x: ancho - mg.der, y: alto - 3, "text-anchor": "end", class: "etiqueta-eje"}, svg).textContent = "ganancia semanal";
  for (let i = 0; i < m; i++) {
    const yc = mg.arr + filaAlto * (i + 0.5), escogida = p && fase >= 1 && p.escogida === i;
    if (escogida) el("rect", {x: mg.izq - 26, y: yc - filaAlto / 2 + 1, width: ancho - mg.izq - mg.der + 26, height: filaAlto - 2, fill: "#fff4c2"}, svg);
    el("text", {x: mg.izq - 8, y: yc + 4, "text-anchor": "end", class: "marca", style: escogida ? "font-weight:700" : ""}, svg).textContent = LETRAS[i];
    el("rect", {x: X(mu[i]) - 1.5, y: yc - filaAlto * 0.35, width: 3, height: filaAlto * 0.7, fill: "#52514e"}, svg);
    if (p) {
      el("line", {x1: X(mu[i]), x2: X(p.A[i]), y1: yc, y2: yc, stroke: "#2a78d6", "stroke-width": 1.5, "stroke-dasharray": "2 2"}, svg);
      el("circle", {cx: X(p.A[i]), cy: yc, r: 6, fill: "#2a78d6"}, svg);
      if (fase >= 2 && (escogida || !libro)) el("rect", {x: X(p.B[i]) - 5, y: yc - 5, width: 10, height: 10, fill: "#eb6834", "fill-opacity": escogida ? 1 : 0.35}, svg);
    }
  }
}

function narrar(p) {
  if (!p) return `<span class="fase">Inicio</span>Hay ${medias().length} ${medias().length === 1 ? "ubicación" : "ubicaciones"}. Las rayas grises son sus ganancias esperadas, que la cadena no conoce. Avance para ver el primer piloto.`;
  const enc = `<span class="fase">Repetición ${r + 1} · ${FASES[fase]}</span>`, L = LETRAS[p.escogida];
  if (fase === 0) return enc + (libro ? `Signos (${p.signos.map((s) => (s > 0 ? "+" : "−")).join(", ")}): las ganancias piloto son ${p.A.map((v) => numCorto(v)).join(", ")}.` :
    `Cada ubicación tiene su piloto. Los puntos azules son las ganancias observadas; cada una está a cierta distancia de su raya gris, por el ruido.`);
  if (fase === 1) return enc + `Se escoge ${L}, la de mayor ganancia piloto. El estimador simple pronostica ${num(p.pronosticoSimple, 2)}, pero la ganancia esperada de ${L} es ${num(p.real, 2)}: ` +
    `${p.pronosticoSimple > p.real ? `una decepción de ${num(p.pronosticoSimple - p.real, 2)}` : `esta vez el pronóstico quedó corto en ${num(p.real - p.pronosticoSimple, 2)}`}.`;
  return enc + (libro ? `El estimador doble pronostica con una segunda semana independiente; su valor esperado es la ganancia esperada de ${L}, ${num(p.real, 2)}.` :
    `El estimador doble pronostica con otras semanas en ${L}: ${num(p.pronosticoDoble, 2)}. Como esas semanas no ayudaron a escoger, no tienen por qué ser altas.`);
}

function pintarPromedios(completas) {
  const paso = Math.max(1, Math.floor(completas / 400)), serie = (k) => { const pts = []; for (let i = 0; i < completas; i += paso) pts.push([i + 1, acum[i][k]]); if (completas) pts.push([completas, acum[completas - 1][k]]); return pts; };
  const mejor = Math.max(...medias()), xMax = Math.max(libro ? 8 : 10, completas);
  graficoLineas($("g-promedios"), {
    series: [{nombre: "Pronóstico simple", color: "#2a78d6", puntos: serie("simple")}, {nombre: "Ganancia esperada de la escogida", color: "#1baf7a", puntos: serie("real")},
      {nombre: "Pronóstico doble", color: "#eb6834", puntos: serie("doble"), guion: "5 3"}],
    alto: 210, x: {etiqueta: "repeticiones", dominio: [1, xMax]}, y: {etiqueta: "Promedio acumulado"}, referencias: [{y: mejor, texto: `mejor ubicación: ${numCorto(mejor)}`}],
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 1),
  });
  void numP;
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
for (const id of ["m", "medias", "ruido", "sigma", "semanas", "semilla"]) $(id).addEventListener("change", recalcular);
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; recalcular(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); r = -1; fase = 2; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => saltar(10));
$("mas100").addEventListener("click", () => saltar(100));
$("mas1000").addEventListener("click", () => saltar(1000));
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-rep"], f ? "por-fase" : "por-rep"); if (!f && r >= 0) { fase = 2; pintar(); } };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-rep").addEventListener("click", () => fijarModo(false));
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${VELOCIDADES[$("velocidad").value]} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
document.addEventListener("keydown", (ev) => {
  if (ev.target.tagName === "INPUT" || ev.target.tagName === "SELECT") return;
  if (ev.key === "ArrowRight") { detener(); adelante(); pintar(); ev.preventDefault(); }
  else if (ev.key === "ArrowLeft") { detener(); atras(); pintar(); ev.preventDefault(); }
  else if (ev.key === " ") { reproducir(); ev.preventDefault(); }
});
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
recalcular();
avisarAltura();
