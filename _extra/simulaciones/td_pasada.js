// td_pasada.js — página «TD(0), día a día» (capítulo 9, ejemplo 2).
import {generador, fuenteUniformes, intervalos, num, numCorto, numP, avisarAltura} from "./comun.js";
import {GAMMA, PROB_DEMANDA, U_LIBRO_F, demandaDe, pasoTD, trazaMCTruncado, valorExactoFerreteria, errorRMS} from "./mc_td.js";
import {graficoLineas} from "./graficos.js";
import {barraSorteo} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const MAX_DIAS = 6000;
const FASES = ["decisión", "sorteo", "resultado", "actualización"];
const COLORES_S = ["#2a78d6", "#1baf7a", "#eda100", "#eb6834"];
const COLORES_D = ["#d4dcf0", "#9fb6e6", "#5f86d6"];
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];

let libro = true, porFase = true, reloj = null;
let par = null, dias = [], mc = [], exacto = [], errTD = [], errMC = [];
let t = -1, fase = 3;                     // t = −1: antes de empezar

function leer() {
  const alfa = Math.min(Math.max(Number($("alfa").value) || 0.2, 0.001), 1);
  const V0 = Number.isFinite(Number($("V0").value)) ? Number($("V0").value) : -20;
  const H = Math.min(Math.max(Math.round(Number($("H").value) || 40), 2), 400);
  const semilla = Math.max(Math.round(Number($("semilla").value) || 1), 1);
  return {alfa, V0, H, semilla};
}

function recalcular() {
  detener();
  par = leer();
  const uniforme = libro ? fuenteUniformes(U_LIBRO_F, par.semilla) : generador(par.semilla);
  const us = Array.from({length: MAX_DIAS}, () => uniforme());
  const demandas = us.map(demandaDe);
  const V = [par.V0, par.V0, par.V0, par.V0];
  exacto = valorExactoFerreteria();
  dias = []; errTD = [];
  let estado = 0;
  for (let k = 0; k < MAX_DIAS; k++) {
    const r = pasoTD(V, estado, demandas[k], par.alfa);
    dias.push({...r, t: k, u: us[k], V: [...V]});
    errTD.push(errorRMS(V, exacto));
    estado = r.siguiente;
  }
  mc = trazaMCTruncado(demandas, par.H);
  errMC = mc.map((d) => errorRMS(d.V, exacto));
  $("nota-fuente").innerHTML = libro
    ? "Los seis primeros días usan números que dan las demandas 1, 2, 0, 1, 1, 2 del cálculo a mano del capítulo 9; con α = 0,2 y V̂ inicial −20 se obtienen sus mismas cifras. Desde el séptimo día, los números salen del generador con la semilla escogida."
    : "Los números salen de un generador con semilla: la misma semilla repite la misma secuencia de demandas, y TD(0) y Monte Carlo usan siempre la misma. Es un generador distinto del de numpy, así que no reproduce las cifras del cuaderno.";
  pintar();
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
function adelante() {
  if (t >= MAX_DIAS - 1 && fase === 3) return false;
  if (t < 0) { t = 0; fase = porFase ? 0 : 3; return true; }
  if (porFase && fase < 3) { fase++; return true; }
  t++; fase = porFase ? 0 : 3; return true;
}
function atras() {
  if (t < 0) return false;
  if (porFase && fase > 0) { fase--; return true; }
  if (t === 0) { t = -1; fase = 3; return true; }
  t--; fase = 3; return true;
}
function saltar(n) { detener(); t = Math.min(Math.max(t, -1) + n, MAX_DIAS - 1); fase = 3; pintar(); }
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (t >= MAX_DIAS - 1) { t = -1; fase = 3; }
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
function pintar() {
  const d = t >= 0 ? dias[t] : null;
  const Vantes = t <= 0 ? [par.V0, par.V0, par.V0, par.V0] : dias[t - 1].V;
  const V = d && fase === 3 ? d.V : Vantes;
  $("i-dia").textContent = d ? `${t}` : "—";
  $("i-fase").textContent = d ? FASES[fase] : "antes de empezar";
  $("i-s").textContent = d ? `${d.estado}` : "0";
  $("i-pedido").textContent = d ? (d.pedido ? `pide ${d.pedido}, abre con ${d.disponible}` : "no pide") : "";
  const activas = !d ? [0] : [[2], [3], [4, 5], [6, 7]][fase];
  [...$("seudocodigo").children].forEach((li, j) => li.classList.toggle("activa", activas.includes(j)));
  pintarSorteo(d);
  $("narracion").innerHTML = narrar(d);
  pintarTraza();
  const idxMC = fase >= 2 ? t : t - 1;           // el día de Monte Carlo se muestra cuando ya se conoce la demanda
  const diaMC = idxMC >= 0 && idxMC < mc.length ? mc[idxMC] : null;
  const VMC = d && fase === 3 && t < mc.length ? mc[t].V : t > 0 ? mc[Math.min(t - 1, mc.length - 1)].V : [0, 0, 0, 0];
  const NMC = d && fase === 3 && t < mc.length ? mc[t].N : t > 0 ? mc[Math.min(t - 1, mc.length - 1)].N : [0, 0, 0, 0];
  $("tabla-v").innerHTML = [0, 1, 2, 3].map((s) =>
    `<tr class="${d && fase === 3 && d.estado === s ? "cambio" : ""}"><td>${s}</td><td>${num(V[s], 4)}</td><td>${NMC[s] ? num(VMC[s], 4) : "—"}</td><td>${NMC[s]}</td><td>${num(exacto[s], 4)}</td></tr>`).join("");
  pintarMC(d, diaMC);
  pintarCamino();
  pintarV();
  pintarError();
  $("atras").disabled = t < 0;
  $("adelante").disabled = t >= MAX_DIAS - 1 && fase === 3;
}

function pintarSorteo(d) {
  if (!d || fase < 1) {
    barraSorteo($("barra"), {etiquetas: ["D = 0", "D = 1", "D = 2"], probabilidades: PROB_DEMANDA, colores: COLORES_D});
    $("nota-barra").innerHTML = "Demanda 0, 1 o 2 con probabilidades 0,3, 0,5 y 0,2. " + (d ? "El sorteo viene en el paso siguiente." : "Avance para ver el primer día.");
    return;
  }
  barraSorteo($("barra"), {etiquetas: ["D = 0", "D = 1", "D = 2"], probabilidades: PROB_DEMANDA, colores: COLORES_D, u: d.u, elegido: d.demanda});
  const tramos = intervalos(PROB_DEMANDA).map(([a, b], j) => `${j} en [${numCorto(a)}; ${numCorto(b)})`);
  $("nota-barra").innerHTML = `Tramos: ${tramos.join(", ")}. U = ${numCorto(d.u, 3)} cae en el tramo de la demanda <b>${d.demanda}</b>.`;
}

function narrar(d) {
  if (!d) return `<span class="fase">Inicio</span>La bodega amanece vacía (s₀ = 0) y todas las estimaciones valen ${numCorto(par.V0)}. Avance para ver el primer día.`;
  const enc = `<span class="fase">Día ${t} · ${FASES[fase]}</span>`;
  if (fase === 0)
    return enc + (d.pedido ? `La bodega abre con ${d.estado} unidades. La política pide hasta llenarla: se piden ${d.pedido} y hay ${d.disponible} para vender.` : `La bodega abre con ${d.estado} ${d.estado === 1 ? "unidad" : "unidades"}. La política no pide nada.`);
  if (fase === 1) return enc + `Se sortea U = ${numCorto(d.u, 3)}, que da una demanda de ${d.demanda} ${d.demanda === 1 ? "unidad" : "unidades"}.`;
  if (fase === 2)
    return enc + `Con ${d.disponible} disponibles y demanda ${d.demanda}, sobran ${d.sobrante} y faltan ${d.faltante}. ` +
      `<span class="formula">r = −(${d.pedido} + ${d.sobrante} + 4·${d.faltante}) = ${numCorto(d.retorno)}</span>, y mañana la bodega abre con ${d.siguiente}.`;
  return enc + `<span class="formula">δ = ${numP(d.retorno)} + 0,9·${numP(d.vSig, 4)} − ${numP(d.antes, 4)} = ${num(d.delta, 4)}</span><br>` +
    `<span class="formula">V̂(${d.estado}) ← ${numCorto(d.antes, 4)} + ${numCorto(par.alfa, 4)}·${numP(d.delta, 4)} = ${num(d.despues, 4)}</span><br>` +
    (d.delta > 0 ? "El día salió mejor de lo que la estimación esperaba, así que la estimación sube." : d.delta < 0 ? "El día salió peor de lo que la estimación esperaba, así que la estimación baja." : "El día salió justo como se esperaba.") +
    ` Solo cambia V̂(${d.estado}).`;
}

function pintarTraza() {
  const filas = [];
  for (let k = Math.max(0, t - 7); k <= t; k++) {
    const d = dias[k], actual = k === t;
    const ve = (f) => !actual || fase >= f;
    filas.push(`<tr class="${actual ? "actual" : ""}"><td>${k}</td><td>${d.estado}</td><td>${d.pedido}</td>` +
      `<td>${ve(1) ? numCorto(d.u, 3) : ""}</td><td>${ve(1) ? d.demanda : ""}</td><td>${ve(2) ? numCorto(d.retorno) : ""}</td><td>${ve(2) ? d.siguiente : ""}</td>` +
      `<td>${ve(3) ? num(d.delta, 3) : ""}</td><td>${ve(3) ? num(d.despues, 4) : ""}</td></tr>`);
  }
  $("traza").innerHTML = filas.length ? filas.join("") : `<tr><td colspan="9" style="text-align:left;color:var(--tinta-2)">Todavía no hay días.</td></tr>`;
}

function pintarMC(d, diaMC) {
  if (!diaMC) {
    $("mc-estado").innerHTML = `<p class="nota">Monte Carlo corre episodios de H = ${par.H} días: el primero empieza con la bodega en 0, el segundo en 1, el tercero en 2, el cuarto en 3, y así por turnos. Solo al terminar un episodio actualiza el estado en que empezó, con su retorno truncado.</p>`;
  } else {
    const terminos = diaMC.k === 0 ? "" : `, que ya suma ${diaMC.k + 1} términos`;
    let txt = `<p>Episodio ${diaMC.episodio + 1} de Monte Carlo: empezó con la bodega en <b>${diaMC.inicial}</b> y va en su día ${diaMC.k + 1} de ${par.H}. ` +
      `Hoy, con la misma demanda (${diaMC.demanda}), su bodega abre con ${diaMC.estado} y el retorno es ${numCorto(diaMC.retorno)}. ` +
      `Retorno truncado acumulado: <span class="formula">G = Σ 0,9<sup>k</sup>·r<sub>k+1</sub> = ${num(diaMC.G, 3)}</span>${terminos}.</p>`;
    if (diaMC.termina && (fase === 3 || diaMC.t < t))
      txt += `<p>El episodio terminó: <span class="formula">V̂<sub>MC</sub>(${diaMC.inicial}) ← ${numCorto(diaMC.antes, 3)} + (1/${diaMC.n})·(${num(diaMC.G, 3)} − ${numP(diaMC.antes, 3)}) = ${num(diaMC.despues, 3)}</span>.</p>`;
    else if (diaMC.termina) txt += `<p class="nota">Con este día termina el episodio; la actualización se ve en el último paso del día.</p>`;
    else txt += `<p class="nota">Hasta que el episodio termine, Monte Carlo no puede actualizar nada; TD(0) ya corrigió ${t + (fase === 3 ? 1 : 0)} ${t + (fase === 3 ? 1 : 0) === 1 ? "vez" : "veces"}.</p>`;
    $("mc-estado").innerHTML = txt;
  }
  // Retorno truncado acumulado del episodio en curso
  if (!diaMC) { $("g-mc").replaceChildren(); return; }
  const inicio = diaMC.t - diaMC.k, puntos = [];
  for (let k = inicio; k <= diaMC.t; k++) puntos.push([k - inicio + 1, mc[k].G]);
  graficoLineas($("g-mc"), {
    series: [{nombre: "G acumulado", color: "#eb6834", puntos}], alto: 150,
    x: {etiqueta: "día del episodio", dominio: [0, par.H]}, y: {etiqueta: "Retorno truncado acumulado"},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 2 : 0), leyenda: false,
  });
}

function pintarCamino() {
  const hasta = fase >= 2 ? t : t - 1, desde = Math.max(0, hasta - 59);
  const inv = [], dem = [];
  for (let k = desde; k <= hasta; k++) { inv.push([k, dias[k].estado]); dem.push([k, dias[k].demanda]); }
  if (!inv.length) { inv.push([0, 0]); }
  graficoLineas($("g-camino"), {
    series: [{nombre: "Inventario al abrir (TD)", color: "#2a78d6", puntos: inv}, {nombre: "Demanda del día", color: "#eb6834", puntos: dem, guion: "3 3"}],
    alto: 170, x: {etiqueta: "día t", dominio: [desde, Math.max(desde + 59, hasta)]}, y: {dominio: [-0.2, 3.2]},
    formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0),
  });
}

function serieHasta(arreglo, fn, hasta, paso) {
  const puntos = [];
  for (let k = 0; k <= hasta; k += paso) puntos.push([k + 1, fn(arreglo[k])]);
  if (hasta >= 0 && (hasta % paso) !== 0) puntos.push([hasta + 1, fn(arreglo[hasta])]);
  return puntos;
}

function pintarV() {
  const hasta = fase === 3 ? t : t - 1, paso = Math.max(1, Math.floor((hasta + 1) / 400));
  const xMax = Math.max(20, hasta + 1), series = [];
  for (let s = 0; s < 4; s++) series.push({nombre: `V̂(${s})`, color: COLORES_S[s], puntos: hasta >= 0 ? [[0, par.V0], ...serieHasta(dias, (d) => d.V[s], hasta, paso)] : [[0, par.V0]]});
  for (let s = 0; s < 4; s++) series.push({nombre: `exacto ${s}`, color: COLORES_S[s], guion: "4 4", ancho: 1.2, puntos: [[0, exacto[s]], [xMax, exacto[s]]]});
  graficoLineas($("g-v"), {series, alto: 210, x: {etiqueta: "días", dominio: [0, xMax]}, y: {etiqueta: "Estimación"}, formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 0)});
}

function pintarError() {
  const hasta = fase === 3 ? t : t - 1, paso = Math.max(1, Math.floor((hasta + 1) / 400));
  const xMax = Math.max(20, hasta + 1);
  const e0 = errorRMS([par.V0, par.V0, par.V0, par.V0], exacto), m0 = errorRMS([0, 0, 0, 0], exacto);
  const td = hasta >= 0 ? [[0, e0], ...serieHasta(errTD, (e) => e, hasta, paso)] : [[0, e0]];
  const hm = Math.min(hasta, errMC.length - 1);
  const mcs = hm >= 0 ? [[0, m0], ...serieHasta(errMC, (e) => e, hm, paso)] : [[0, m0]];
  graficoLineas($("g-error"), {
    series: [{nombre: `TD(0), α = ${numCorto(par.alfa)}`, color: "#2a78d6", puntos: td}, {nombre: `Monte Carlo, H = ${par.H}`, color: "#eb6834", puntos: mcs}],
    alto: 210, x: {etiqueta: "días", dominio: [0, xMax]}, y: {etiqueta: "Error (raíz del error cuadrático medio)", desdeCero: true},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 0),
  });
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
for (const id of ["alfa", "V0", "H"]) $(id).addEventListener("change", () => { const tt = t, ff = fase; recalcular(); t = tt; fase = ff; pintar(); });
$("semilla").addEventListener("change", () => { t = -1; fase = 3; recalcular(); });
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; t = -1; fase = 3; recalcular(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); t = -1; fase = 3; recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); t = -1; fase = 3; recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); t = -1; fase = 3; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => saltar(10));
$("mas100").addEventListener("click", () => saltar(100));
$("mas1000").addEventListener("click", () => saltar(1000));
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-dia"], f ? "por-fase" : "por-dia"); if (!f && t >= 0) { fase = 3; pintar(); } };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-dia").addEventListener("click", () => fijarModo(false));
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
