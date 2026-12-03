// hr_pasada.js — página «Horizonte rodante, hora por hora» (capítulo 8, ejemplo 2).
import {generador, num, numCorto, numP, avisarAltura} from "./comun.js";
import {GAMMA, PRECIOS, P_PRECIO, ESTADOS_B, NOMBRES_B, ACCIONES_B, RETORNOS_B, MATRICES_B, MOVIMIENTOS, indiceB,
  ventanaRodante, terminalKappa, iteracionValor, evaluarPolitica, caminoBateria} from "./hr_rollout.js";
import {graficoLineas} from "./graficos.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const FASES = ["ventana", "decisión", "sorteo", "resultado"];
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];

const CODIGO = [
  "def valor_decision(matrices, retornos, gamma, V, s, a):",
  "    continuacion = 0.0",
  "    for siguiente in range(len(V)):",
  "        continuacion = continuacion + matrices[a][s, siguiente] * V[siguiente]",
  "    return retornos[s, a] + gamma * continuacion",
  "",
  "def codiciosa(matrices, retornos, gamma, V):",
  "    '''Política codiciosa respecto a V y tabla Q (np.nan en decisiones no factibles).'''",
  "    n_estados, n_acciones = retornos.shape",
  "    Q = np.full((n_estados, n_acciones), np.nan)",
  "    politica = np.zeros(n_estados, dtype=int)",
  "    for s in range(n_estados):",
  "        for a in range(n_acciones):",
  "            if not np.isnan(retornos[s, a]):",
  "                Q[s, a] = valor_decision(matrices, retornos, gamma, V, s, a)",
  "        politica[s] = np.nanargmax(Q[s])",
  "    return politica, Q",
  "",
  "def horizonte_rodante(matrices, retornos, gamma, terminal, H):",
  "    '''Política estacionaria del horizonte rodante: codiciosa respecto a T^{H-1} terminal.'''",
  "    W = np.array(terminal, dtype=float)",
  "    for k in range(H - 1):",
  "        _, Q = codiciosa(matrices, retornos, gamma, W)",
  "        W = np.nanmax(Q, axis=1)",
  "    politica, _ = codiciosa(matrices, retornos, gamma, W)",
  "    return politica",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "horizonte_rodante(matrices, retornos, gamma, terminal, H)", lineas: [18], formula: "Entran el modelo de la batería, el valor terminal ĝ y la ventana H; sale la decisión de cada estado"},
  {id: "terminal", tipo: "proceso", texto: "W ← terminal", lineas: [20], formula: "W<sub>H</sub> = ĝ: lo que vale la carga que queda al final de la ventana"},
  {id: "ventana", tipo: "ciclo", texto: "¿faltan horas de la ventana? (k < H − 1)", lineas: [21], formula: "se baja de W<sub>H</sub> a W<sub>1</sub>, H − 1 veces",
    cuerpo: [
      {id: "q", tipo: "proceso", texto: "Q ← codiciosa(matrices, retornos, gamma, W)", lineas: [22, 14, 4], formula: "Q(s, a) = r(s, a) + γ·Σ<sub>s′</sub> P(s′|s, a)·W<sub>k+1</sub>(s′), en las decisiones factibles"},
      {id: "w", tipo: "proceso", texto: "W ← el máximo de cada fila de Q", lineas: [23], formula: "W<sub>k</sub>(s) = máx<sub>a</sub> Q(s, a): la ecuación de Bellman"},
    ]},
  {id: "politica", tipo: "proceso", texto: "politica ← codiciosa(matrices, retornos, gamma, W)", lineas: [24, 15], formula: "π(s) = argmax<sub>a</sub> [r(s, a) + γ·Σ P(s′|s, a)·W<sub>1</sub>(s′)]"},
  {id: "fin", tipo: "fin", texto: "devolver politica", lineas: [25], formula: "de toda la ventana solo se usa la primera decisión"},
];
let flujo = null;
const armarFlujo = () => { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); };
const OPT = iteracionValor(MATRICES_B, RETORNOS_B, GAMMA);

let par = null, ventana = null, Vrh = null, camino = [], caminoOpt = [], porFase = true, reloj = null;
let t = -1, fase = 3;

for (let s = 0; s < 6; s++) { const o = document.createElement("option"); o.value = s; o.textContent = NOMBRES_B[s]; $("inicial").appendChild(o); }

function leer() {
  return {
    H: Number($("H").value),
    kappa: Number.isFinite(Number($("kappa").value)) ? Number($("kappa").value) : 0,
    inicial: Number($("inicial").value),
    horas: Math.min(Math.max(Math.round(Number($("horas").value) || 24), 2), 200),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function recalcular(conservar = false) {
  detener();
  par = leer();
  ventana = ventanaRodante(terminalKappa(par.kappa), par.H);
  Vrh = evaluarPolitica(MATRICES_B, RETORNOS_B, GAMMA, ventana.politica);
  const az = generador(par.semilla), us = Array.from({length: par.horas}, () => az());
  camino = caminoBateria(ventana.politica, par.inicial, us);
  caminoOpt = caminoBateria(OPT.politica, par.inicial, us);
  if (!conservar) { t = -1; fase = 3; } else t = Math.min(t, par.horas - 1);
  $("nota-param").innerHTML = `El valor terminal dice cuánto vale cada unidad que queda en la batería al final de la ventana. ` +
    `Con κ = 30 se usa el ingreso medio de una venta, 0,9·(4/7·20 + 3/7·50) ≈ 29,6, como en el libro. Los números aleatorios salen de un generador con semilla: la misma semilla repite los mismos precios.`;
  pintar();
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const N = () => camino.length;
function adelante() {
  if (t >= N() - 1 && fase === 3) return false;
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
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (t >= N() - 1 && fase === 3) { t = -1; fase = 3; }
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
const estadoActual = () => (t < 0 ? par.inicial : camino[t].estado);

function pintar() {
  const h = t >= 0 ? camino[t] : null, s = estadoActual();
  $("i-hora").textContent = h ? `${t}` : "—";
  $("i-fase").textContent = h ? FASES[fase] : "antes de empezar";
  $("i-estado").textContent = NOMBRES_B[s];
  $("i-opt").textContent = h ? `la óptima está en ${NOMBRES_B[caminoOpt[t].estado]}` : "";
  pintarFlujo(h, s);
  pintarVentana(s, h);
  pintarQ(s, h);
  pintarSorteo(h);
  $("narracion").innerHTML = narrar(h);
  pintarCamino();
  pintarGanancia();
  pintarPolitica(s);
  $("atras").disabled = t < 0;
  $("adelante").disabled = t >= N() - 1 && fase === 3;
}

function pintarFlujo(h, s) {
  const vec = (v) => `[${v.map((x) => num(x, 2)).join("; ")}]`;
  if (!h) { flujo.activar(["inicio", "terminal", "ventana", "q", "w"], `H = ${par.H}; W = terminal = ${vec(ventana.W[par.H])}`, "", ["terminal", "q", "w"]); return; }
  if (fase === 0) {
    flujo.activar(["terminal", "ventana", "q", "w"], par.H === 1 ? `con H = 1 el ciclo no corre: W = terminal = ${vec(ventana.W[1])}`
      : `${par.H - 1} ${par.H - 1 === 1 ? "vuelta" : "vueltas"} del ciclo; al final W = ${vec(ventana.W[1])}`, "", ["terminal", "q", "w"]);
    return;
  }
  if (fase === 1) {
    const qs = [0, 1, 2].filter((a) => RETORNOS_B[s][a] !== null).map((a) => `${ACCIONES_B[a]} ${num(ventana.Q[s][a], 2)}`).join(", ");
    flujo.activar(["politica", "fin"], `en el estado ${s}, ${NOMBRES_B[s]}: Q = ${qs} → politica[${s}] = ${ACCIONES_B[h.accion]}`);
    return;
  }
  if (fase === 2) {
    flujo.activar(null, `U = ${numCorto(h.u, 3)} → precio de la hora siguiente = ${PRECIOS[h.precioSiguiente]}`,
      `la página aplica la decisión que devolvió la función (${ACCIONES_B[h.accion]}) y sortea el precio de la hora siguiente con la fila de la matriz de precios.`);
    return;
  }
  flujo.activar(null, `retorno = ${numCorto(h.retorno)}, estado siguiente = ${NOMBRES_B[h.siguiente]}`,
    "la ventana rueda una hora. En la hora siguiente se resuelve otra vez desde el estado nuevo; como el problema es estacionario, la función devuelve la misma política.");
}

function pintarVentana(s, h) {
  const filas = [`<thead><tr><th>W<sub>k</sub></th>${NOMBRES_B.map((n, j) => `<th class="${j === s ? "col-actual" : ""}">${n}</th>`).join("")}</tr></thead><tbody>`];
  for (let k = par.H; k >= 1; k--) {
    const etiqueta = k === par.H ? `W<sub>${k}</sub> = ĝ` : `W<sub>${k}</sub>`;
    filas.push(`<tr class="${k === 1 && h && fase === 1 ? "actual" : ""}"><td>${etiqueta}</td>${ventana.W[k].map((v, j) => `<td class="${j === s ? "col-actual" : ""}">${num(v, 2)}</td>`).join("")}</tr>`);
  }
  $("tabla-ventana").innerHTML = filas.join("") + "</tbody>";
  $("nota-ventana").innerHTML = par.H === 1
    ? `Con H = 1 no hay inducción: se decide directamente con ĝ.`
    : `Cada fila sale de la de arriba con la ecuación de Bellman: W<sub>k</sub>(s) = máx<sub>a</sub> [r(s, a) + 0,9·Σ P(s′|s, a)·W<sub>k+1</sub>(s′)]. ` +
      `Como el problema es estacionario, la ventana da los mismos números en todas las horas; lo único que cambia es la columna desde la que se decide (resaltada).`;
}

function pintarQ(s, h) {
  const [c, p] = ESTADOS_B[s], W1 = ventana.W[1], filas = [];
  filas.push(`<thead><tr><th>Decisión</th><th>r(s, a)</th><th>Σ P·W<sub>1</sub></th><th>r + 0,9·Σ P·W<sub>1</sub></th></tr></thead><tbody>`);
  for (let a = 0; a < 3; a++) {
    if (RETORNOS_B[s][a] === null) continue;
    const c2 = c + MOVIMIENTOS[a], i0 = indiceB(c2, 0), i1 = indiceB(c2, 1);
    const sp = P_PRECIO[p][0] * W1[i0] + P_PRECIO[p][1] * W1[i1];
    const elegida = ventana.politica[s] === a;
    filas.push(`<tr class="${elegida && h && fase >= 1 ? "cambio" : ""}"><td>${ACCIONES_B[a]}${elegida && h && fase >= 1 ? " ←" : ""}</td><td>${numCorto(RETORNOS_B[s][a])}</td>` +
      `<td><span class="formula">${numCorto(P_PRECIO[p][0])}·${numP(W1[i0], 2)} + ${numCorto(P_PRECIO[p][1])}·${numP(W1[i1], 2)} = ${num(sp, 2)}</span></td><td>${num(ventana.Q[s][a], 2)}</td></tr>`);
  }
  $("tabla-q").innerHTML = filas.join("") + "</tbody>";
}

function pintarSorteo(h) {
  if (!h || fase < 2) {
    const p = ESTADOS_B[estadoActual()][1];
    barraSorteo($("barra"), {etiquetas: ["B (20)", "A (50)"], probabilidades: P_PRECIO[p], colores: ["#9fb6e6", "#eb6834"]});
    $("nota-barra").innerHTML = `Con el precio ${p === 0 ? "bajo" : "alto"} ahora, el de la hora siguiente es bajo con probabilidad ${numCorto(P_PRECIO[p][0])} y alto con ${numCorto(P_PRECIO[p][1])}.`;
    return;
  }
  const p = ESTADOS_B[h.estado][1];
  barraSorteo($("barra"), {etiquetas: ["B (20)", "A (50)"], probabilidades: P_PRECIO[p], colores: ["#9fb6e6", "#eb6834"], u: h.u, elegido: h.precioSiguiente});
  $("nota-barra").innerHTML = `U = ${numCorto(h.u, 3)} cae en el tramo del precio ${h.precioSiguiente === 0 ? "bajo" : "alto"}: en la hora ${t + 1} el precio es ${PRECIOS[h.precioSiguiente]}.`;
}

function narrar(h) {
  if (!h) return `<span class="fase">Inicio</span>Antes de la primera hora se resuelve la ventana: se parte de W<sub>${par.H}</sub> = ĝ y se aplica la ecuación de Bellman ${par.H - 1} ${par.H - 1 === 1 ? "vez" : "veces"} hacia atrás. Avance para ver la primera hora.`;
  const enc = `<span class="fase">Hora ${t} · ${FASES[fase]}</span>`;
  const [c, p] = ESTADOS_B[h.estado];
  if (fase === 0) return enc + `La batería tiene ${c} ${c === 1 ? "unidad" : "unidades"} y el precio está ${p === 0 ? "bajo (20)" : "alto (50)"}. Se resuelve la ventana de ${par.H} ${par.H === 1 ? "hora" : "horas"} desde este momento; la tabla de la izquierda es esa ventana.`;
  if (fase === 1) {
    const qs = [0, 1, 2].filter((a) => RETORNOS_B[h.estado][a] !== null).map((a) => `${ACCIONES_B[a]} ${num(ventana.Q[h.estado][a], 2)}`).join(", ");
    const opt = OPT.politica[h.estado];
    return enc + `Se comparan las decisiones con W<sub>1</sub>: ${qs}. La ventana escoge <b>${ACCIONES_B[h.accion]}</b>` +
      (opt === h.accion ? `, que es también la decisión óptima en este estado.` : `; la decisión óptima en este estado es <b>${ACCIONES_B[opt]}</b>.`) + ` De toda la ventana solo se aplica esta primera decisión.`;
  }
  if (fase === 2) return enc + `Se sortea U = ${numCorto(h.u, 3)} para el precio de la hora siguiente: ${h.precioSiguiente === 0 ? "bajo" : "alto"}.`;
  const o = caminoOpt[t];
  return enc + `El retorno de la hora es ${numCorto(h.retorno)} y la batería pasa a ${NOMBRES_B[h.siguiente]}. La ganancia descontada acumulada es ${num(h.acumulado, 2)}; ` +
    `la política óptima, con los mismos precios, lleva ${num(o.acumulado, 2)}. La ventana rueda: en la hora ${t + 1} se resuelve otra vez desde el estado nuevo.`;
}

function pintarCamino() {
  const hasta = fase >= 2 ? t + 1 : t;   // el precio de t+1 se conoce después del sorteo
  const precio = [[0, PRECIOS[ESTADOS_B[par.inicial][1]]]], cargaRH = [], cargaOpt = [];
  for (let k = 0; k < hasta && k < N(); k++) precio.push([k + 1, PRECIOS[camino[k].precioSiguiente]]);
  const hastaC = fase === 3 ? t + 1 : t;
  cargaRH.push([0, ESTADOS_B[par.inicial][0]]); cargaOpt.push([0, ESTADOS_B[par.inicial][0]]);
  for (let k = 0; k < hastaC && k < N(); k++) {
    cargaRH.push([k + 1, ESTADOS_B[camino[k].siguiente][0]]);
    cargaOpt.push([k + 1, ESTADOS_B[caminoOpt[k].siguiente][0]]);
  }
  const cont = $("g-camino");
  cont.replaceChildren();
  const d1 = document.createElement("div"), d2 = document.createElement("div");
  d2.style.marginTop = "6px";
  cont.append(d1, d2);
  const escalon = (pts) => { const r = []; pts.forEach(([x, y], k) => { if (k) r.push([x, pts[k - 1][1]]); r.push([x, y]); }); return r; };
  graficoLineas(d1, {series: [{nombre: "Precio", color: "#52514e", puntos: escalon(precio)}], alto: 110, leyenda: false,
    x: {dominio: [0, N()]}, y: {etiqueta: "Precio de la hora", dominio: [10, 60]}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0)});
  graficoLineas(d2, {series: [{nombre: `Horizonte rodante (H = ${par.H}, κ = ${numCorto(par.kappa)})`, color: "#2a78d6", puntos: escalon(cargaRH), ancho: 2.5},
    {nombre: "Política óptima", color: "#eb6834", puntos: escalon(cargaOpt), guion: "5 4"}], alto: 150,
  x: {etiqueta: "hora", dominio: [0, N()]}, y: {etiqueta: "Carga de la batería", dominio: [-0.2, 2.2]}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0)});
}

function pintarGanancia() {
  const hasta = fase === 3 ? t : t - 1;
  const rh = [[0, 0]], op = [[0, 0]];
  for (let k = 0; k <= hasta; k++) { rh.push([k + 1, camino[k].acumulado]); op.push([k + 1, caminoOpt[k].acumulado]); }
  graficoLineas($("g-ganancia"), {series: [{nombre: "Horizonte rodante", color: "#2a78d6", puntos: rh, ancho: 2.5}, {nombre: "Política óptima", color: "#eb6834", puntos: op, guion: "5 4"}],
    alto: 200, x: {etiqueta: "hora", dominio: [0, N()]}, y: {etiqueta: "Ganancia descontada acumulada"}, formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 2 : 0)});
  $("nota-ganancia").innerHTML = `Es lo que ganó cada política con estos precios. Sus valores esperados desde ${NOMBRES_B[par.inicial]}, calculados con el modelo, son ` +
    `${num(Vrh[par.inicial], 2)} para el horizonte rodante y ${num(OPT.V[par.inicial], 2)} para la óptima. Con otra semilla, las ganancias realizadas cambian; los valores esperados no.`;
}

function pintarPolitica(s) {
  const cab = `<thead><tr><th></th>${NOMBRES_B.map((n, j) => `<th class="${j === s ? "col-actual" : ""}">${n}</th>`).join("")}</tr></thead>`;
  const fila = (nombre, f) => `<tr><td>${nombre}</td>${NOMBRES_B.map((_, j) => `<td class="${j === s ? "col-actual" : ""}">${f(j)}</td>`).join("")}</tr>`;
  const distinto = (j) => ventana.politica[j] !== OPT.politica[j];
  $("tabla-politica").innerHTML = cab + "<tbody>" +
    fila(`Horizonte rodante`, (j) => `<span style="${distinto(j) ? "color:#b42318;font-weight:650" : ""}">${ACCIONES_B[ventana.politica[j]]}</span>`) +
    fila("Óptima", (j) => ACCIONES_B[OPT.politica[j]]) +
    fila("V del horizonte rodante", (j) => num(Vrh[j], 2)) +
    fila("V* óptimo", (j) => num(OPT.V[j], 2)) + "</tbody>";
  const perdida = Math.max(0, ...OPT.V.map((v, j) => v - Vrh[j]));
  $("nota-politica").innerHTML = perdida < 1e-6
    ? `Con H = ${par.H} y κ = ${numCorto(par.kappa)}, la ventana da la política óptima en los seis estados.`
    : `Con H = ${par.H} y κ = ${numCorto(par.kappa)}, la ventana se equivoca en los estados marcados en rojo; la pérdida máxima frente al óptimo es ${num(perdida, 2)}.`;
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
for (const id of ["H", "kappa"]) $(id).addEventListener("change", () => recalcular(true));
for (const b of document.querySelectorAll("[data-kappa]")) b.addEventListener("click", () => { $("kappa").value = b.dataset.kappa; recalcular(true); });
for (const id of ["inicial", "horas", "semilla"]) $(id).addEventListener("change", () => recalcular());
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); t = -1; fase = 3; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas6").addEventListener("click", () => { detener(); t = Math.min(t + 6, N() - 1); fase = 3; pintar(); });
$("final").addEventListener("click", () => { detener(); t = N() - 1; fase = 3; pintar(); });
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-hora"], f ? "por-fase" : "por-hora"); if (!f && t >= 0) { fase = 3; pintar(); } };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-hora").addEventListener("click", () => fijarModo(false));
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${VELOCIDADES[$("velocidad").value]} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
document.addEventListener("keydown", (ev) => {
  if (ev.target.tagName === "INPUT" || ev.target.tagName === "SELECT") return;
  if (ev.key === "ArrowRight") { detener(); adelante(); pintar(); ev.preventDefault(); }
  else if (ev.key === "ArrowLeft") { detener(); atras(); pintar(); ev.preventDefault(); }
  else if (ev.key === " ") { reproducir(); ev.preventDefault(); }
});
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; armarFlujo(); pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
armarFlujo();
recalcular();
avisarAltura();
