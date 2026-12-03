// calib_pasada.js — página «Moldear el retorno, intento por intento» (capítulo 11, ejemplo 3).
import {generador, num, numCorto, numP, avisarAltura} from "./comun.js";
import {crearFlujograma} from "./flujograma.js";
import {CLAVE_LIBRO, REGISTRO_LIBRO, qLearningCalibracion} from "./dq_moldeado.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];
const COLORES = ["#52514e", "#2a78d6", "#eb6834"];
const FASES = ["intento", "actualización"];

const CODIGO = [
  "def q_learning_calibracion(clave, k, phi, bono, pasos, semilla, Q0=None, alfa=0.5, epsilon=0.1, parar=True):",
  "    '''Q-learning con retorno r + bono por avance + gamma*phi(s') - phi(s).",
  "    Devuelve Q y el número de intentos hasta que la parte voraz calibra (o -1).",
  "    Con parar=True se detiene en cuanto aprende.'''",
  "    np.random.seed(semilla)",
  "    N = len(clave)",
  "    Q = np.zeros((N, k))",
  "    if Q0 is not None:",
  "        Q = Q0.copy()",
  "    estado = 0",
  "    aprendido = -1",
  "    for t in range(pasos):",
  "        posicion = elegir_calibracion(Q, estado, epsilon)",
  "        retorno, siguiente, avanzo = paso_calibracion(estado, posicion, clave)",
  "        if siguiente == N:                 # calibrada: estado terminal, phi = 0 y valor futuro 0",
  "            phi_sig = 0.0",
  "            futuro = 0.0",
  "        else:",
  "            phi_sig = phi[siguiente]",
  "            futuro = GAMMA * Q[siguiente].max()",
  "        r_moldeado = retorno + GAMMA * phi_sig - phi[estado]",
  "        if avanzo:",
  "            r_moldeado = r_moldeado + bono",
  "        Q[estado, posicion] = Q[estado, posicion] + alfa * (r_moldeado + futuro - Q[estado, posicion])",
  "        if siguiente == N:",
  "            estado = 0                     # empieza la calibración del siguiente equipo",
  "        else:",
  "            estado = siguiente",
  "        if aprendido < 0 and voraz_completa(Q, clave):",
  "            aprendido = t + 1",
  "            if parar:",
  "                break",
  "    return Q, aprendido",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "q_learning_calibracion(clave, k, phi, bono, pasos, semilla, …)", lineas: [0], formula: "Entran la combinación (que el técnico no ve), el potencial Φ, el bono, α y ε; salen Q̂ y el intento en que aprendió"},
  {id: "prepara", tipo: "proceso", texto: "fijar la semilla; N ← parámetros; Q ← 0 (o una copia de Q0)", lineas: [4, 5, 6, 7, 8], formula: "Q̂(s, a) = 0 para todo par"},
  {id: "empieza", tipo: "proceso", texto: "estado ← 0; aprendido ← −1", lineas: [9, 10], formula: "s = 0: se empieza por el primer parámetro"},
  {id: "intentos", tipo: "ciclo", texto: "¿queda algún intento t?", lineas: [11], formula: "t = 0, 1, …, pasos − 1",
    cuerpo: [
      {id: "elige", tipo: "proceso", texto: "posicion ← elegir_calibracion(Q, estado, ε)", lineas: [12], formula: "a ε-voraz en Q̂(s, ·), con los empates al azar"},
      {id: "prueba", tipo: "proceso", texto: "retorno, siguiente, avanzo ← paso_calibracion(estado, posicion, clave)", lineas: [13], formula: "si a es la correcta, s′ = s + 1 (y r = 10 al calibrar el último); si no, s′ = 0 y r = 0"},
      {id: "terminal", tipo: "si", texto: "¿siguiente es N (calibrada)?", lineas: [14, 17], formula: "el estado terminal no tiene potencial ni valor futuro",
        entonces: [{id: "terminalSi", tipo: "proceso", texto: "phi_sig ← 0; futuro ← 0", lineas: [15, 16], formula: "Φ(terminal) = 0"}],
        sino: [{id: "terminalNo", tipo: "proceso", texto: "phi_sig ← phi[siguiente]; futuro ← γ·máx Q[siguiente]", lineas: [18, 19], formula: "Φ(s′) y γ·máx<sub>a′</sub> Q̂(s′, a′)"}]},
      {id: "moldea", tipo: "proceso", texto: "r_moldeado ← retorno + γ·phi_sig − phi[estado]", lineas: [20], formula: "r + F, con F = γ·Φ(s′) − Φ(s)"},
      {id: "avanzo", tipo: "si", texto: "¿avanzó?", lineas: [21], formula: "el supervisor paga el bono por cada prueba aprobada",
        entonces: [{id: "bono", tipo: "proceso", texto: "r_moldeado ← r_moldeado + bono", lineas: [22], formula: "r + F + bono"}], sino: []},
      {id: "actualiza", tipo: "proceso", texto: "Q[estado, posicion] ← Q + α·(r_moldeado + futuro − Q)", lineas: [23], formula: "Q̂(s, a) ← Q̂(s, a) + α·(r + F (+ bono) + γ·máx<sub>a′</sub> Q̂(s′, a′) − Q̂(s, a))"},
      {id: "reinicia", tipo: "si", texto: "¿siguiente es N?", lineas: [24, 26], formula: "al calibrar un equipo se empieza el siguiente",
        entonces: [{id: "otroEquipo", tipo: "proceso", texto: "estado ← 0", lineas: [25], formula: "el siguiente equipo empieza en el parámetro 1"}],
        sino: [{id: "sigue", tipo: "proceso", texto: "estado ← siguiente", lineas: [27], formula: "s ← s′"}]},
      {id: "aprendio", tipo: "si", texto: "¿aún no aprendió y la parte voraz ya calibra?", lineas: [28], formula: "la parte voraz de Q̂ escoge la posición correcta en todos los parámetros",
        entonces: [{id: "anota", tipo: "proceso", texto: "aprendido ← t + 1; si parar, salir del ciclo", lineas: [29, 30, 31], formula: "se guarda el intento en que aprendió"}], sino: []},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver Q, aprendido", lineas: [32], formula: "Q̂ y el intento en que aprendió (−1 si no aprendió)"},
];
const CORTO = ["sin moldeado", "con potencial", "con bono"];
let flujo = null;
const armarFlujo = () => { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); };

let libro = true, porFase = true, reloj = null;
let par = null, clave = [], tecnicos = [], t = -1, fase = 1;

function leer() {
  return {
    N: Math.min(Math.max(Math.round(Number($("N").value) || 4), 2), 8), k: Math.min(Math.max(Math.round(Number($("k").value) || 3), 2), 5),
    bono: Math.max(Number($("bono").value) || 0, 0), epsilon: Math.min(Math.max(Number($("epsilon").value), 0), 1),
    alfa: Math.min(Math.max(Number($("alfa").value) || 0.5, 0.01), 1), intentos: Math.min(Math.max(Math.round(Number($("intentos").value) || 3000), 10), 50000),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function recalcular() {
  detener();
  if (libro) { $("N").value = "4"; $("k").value = "3"; $("bono").value = "2"; $("epsilon").value = "0.1"; $("alfa").value = "0.5"; }
  for (const id of ["N", "k", "bono", "epsilon", "alfa"]) $(id).disabled = libro;
  par = leer();
  if (libro) clave = [...CLAVE_LIBRO];
  else { const az = generador(par.semilla + 7777); clave = Array.from({length: par.N}, () => Math.floor(az() * par.k)); }
  const phi0 = new Array(par.N).fill(0), phiS = Array.from({length: par.N}, (_, s) => s);
  const comun = {clave, k: par.k, pasos: par.intentos, alfa: par.alfa, epsilon: par.epsilon, parar: false, traza: true, forzados: libro ? REGISTRO_LIBRO : []};
  tecnicos = [
    {nombre: "Sin moldeado", phi: phi0, bono: 0},
    {nombre: "Con potencial Φ(s) = s", phi: phiS, bono: 0},
    {nombre: `Con el bono del supervisor (${numCorto(par.bono)})`, phi: phi0, bono: par.bono},
  ].map((x) => ({...x, res: qLearningCalibracion({...comun, phi: x.phi, bono: x.bono, azar: generador(par.semilla)})}));
  tecnicos.forEach((x) => { x.aprendido = x.res.aprendido; });
  t = -1; fase = 1;
  $("i-clave").textContent = clave.map((c) => c + 1).join(", ");
  $("nota-fuente").innerHTML = libro
    ? "Los cinco primeros intentos son los del cálculo a mano, iguales para los tres técnicos; después, cada técnico escoge con su política ε-voraz (ε = 0,1, α = 0,5), con los empates al azar y números de un generador con semilla."
    : "La combinación correcta se sortea con la semilla. Los tres técnicos usan generadores con la misma semilla, así que hacen lo mismo hasta que sus tablas los llevan a decidir distinto.";
  pintar();
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const N = () => par.intentos;
function adelante() {
  if (t >= N() - 1 && fase === 1) return false;
  if (t < 0) { t = 0; fase = porFase ? 0 : 1; return true; }
  if (porFase && fase < 1) { fase++; return true; }
  t++; fase = porFase ? 0 : 1; return true;
}
function atras() {
  if (t < 0) return false;
  if (porFase && fase > 0) { fase--; return true; }
  if (t === 0) { t = -1; fase = 1; return true; }
  t--; fase = 1; return true;
}
function saltar(n) { detener(); t = Math.min(Math.max(t, -1) + n, N() - 1); fase = 1; pintar(); }
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (t >= N() - 1 && fase === 1) { t = -1; fase = 1; }
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
function pintar() {
  $("i-t").textContent = t < 0 ? "—" : `${t + 1}`;
  $("i-fase").textContent = t < 0 ? "antes de empezar" : FASES[fase];
  pintarFlujo();
  $("columnas").innerHTML = tecnicos.map((x, j) => columna(x, j)).join("");
  $("narracion").innerHTML = narrar();
  pintarCompletas();
  $("atras").disabled = t < 0;
  $("adelante").disabled = t >= N() - 1 && fase === 1;
}

function pintarFlujo() {
  if (t < 0) { flujo.activar(["inicio", "prepara", "empieza"], `Q = 0, estado = 0, aprendido = −1; α = ${numCorto(par.alfa)}, ε = ${numCorto(par.epsilon)}`); return; }
  const rs = tecnicos.map((x) => x.res.registro[t]);
  if (fase === 0) {
    flujo.activar(["elige", "prueba"], rs.map((r, j) => `${CORTO[j]}: estado = ${r.estado}, posicion = ${r.posicion}${r.forzado ? " (intento del libro)" : ""} → avanzo = ${r.avanzo ? "True" : "False"}`).join("<br>"));
    return;
  }
  const ids = ["terminal"];
  if (rs.some((r) => r.siguiente === clave.length)) ids.push("terminalSi");
  if (rs.some((r) => r.siguiente !== clave.length)) ids.push("terminalNo");
  ids.push("moldea", "avanzo");
  if (rs.some((r, j) => r.avanzo && tecnicos[j].bono)) ids.push("bono");
  ids.push("actualiza", "reinicia");
  if (rs.some((r) => r.siguiente === clave.length)) ids.push("otroEquipo");
  if (rs.some((r) => r.siguiente !== clave.length)) ids.push("sigue");
  ids.push("aprendio");
  if (tecnicos.some((x) => x.aprendido === t + 1)) ids.push("anota");
  flujo.activar(ids, rs.map((r, j) => `${CORTO[j]}: r_moldeado = ${num(r.objetivo - r.futuro, 3)}, futuro = ${num(r.futuro, 3)}; Q[${r.estado}, ${r.posicion}] pasa de ${num(r.antes, 3)} a ${num(r.despues, 3)}` +
    (tecnicos[j].aprendido === t + 1 ? "; aprendido = " + (t + 1) : "")).join("<br>"), "", ["moldea", "actualiza"]);
}

function columna(x, j) {
  const r = t >= 0 ? x.res.registro[t] : null;
  const Q = r && fase === 1 ? r.Q : t > 0 ? x.res.registro[t - 1].Q : clave.map(() => new Array(par.k).fill(0));
  let cab = `<div class="indicador"><div class="nombre">Parámetro y posición</div><div class="cifra">${r ? `${r.estado + 1}: posición ${r.posicion + 1}` : "—"}</div>` +
    `<div class="detalle">${r ? (r.forzado ? "intento del libro" : r.explora ? "exploración" : "voraz") + " · " + (r.avanzo ? (r.siguiente === clave.length ? "¡calibrada!" : "pasa") : "falla") : ""}</div></div>`;
  let formula = "";
  if (r && fase === 1) {
    const fut = r.siguiente === clave.length ? "0" : "0,95·" + numP(r.futuro / 0.95, 2);
    formula = `F = ${num(r.F, 3)}${r.bono ? `; bono ${numCorto(r.bono)}` : ""}<br>objetivo = ${numCorto(r.retorno)} + ${numP(r.F, 3)}${r.bono ? ` + ${numCorto(r.bono)}` : ""} + ${fut} = ${num(r.objetivo, 3)}<br>` +
      `Q̂(${r.estado + 1}, ${r.posicion + 1}): ${num(r.antes, 3)} → ${num(r.despues, 3)}`;
  }
  const filas = [`<thead><tr><th>Parám.</th>${Array.from({length: par.k}, (_, a) => `<th>${a + 1}</th>`).join("")}</tr></thead><tbody>`];
  for (let s = 0; s < clave.length; s++) {
    const mx = Math.max(...Q[s]), unico = Q[s].filter((v) => v === mx).length === 1;
    filas.push(`<tr><td>${s + 1}</td>${Q[s].map((v, a) => {
      const cls = r && fase === 1 && r.estado === s && r.posicion === a ? "celda-cambio" : "";
      const estilo = (unico && v === mx ? "font-weight:700;" : "") + (a === clave[s] ? "background:#eef7f1;" : "");
      return `<td class="${cls}" style="${estilo}">${num(v, 2)}</td>`;
    }).join("")}</tr>`);
  }
  const hecho = t >= 0 ? x.res.registro[fase === 1 ? t : Math.max(t - 1, 0)].completadas : 0;
  const ap = x.aprendido > 0 && t + 1 >= x.aprendido ? `aprendió la combinación en el intento ${x.aprendido}` : "todavía no aprende la combinación";
  return `<div class="panel"><h2 style="color:${COLORES[j]}">${x.nombre}</h2><div class="indicadores" style="grid-template-columns:1fr">${cab}</div>` +
    `<div class="formula" style="min-height:4.6em;font-size:0.74rem">${formula}</div><table class="tabla-traza compacta">${filas.join("")}</tbody></table>` +
    `<div class="nota" style="margin-top:6px">${hecho} ${hecho === 1 ? "calibración terminada" : "calibraciones terminadas"}; ${ap}.</div></div>`;
}

function narrar() {
  if (t < 0) return `<span class="fase">Inicio</span>Las tres tablas empiezan en cero. En verde claro, la posición correcta de cada parámetro; en negrilla, la decisión voraz cuando no hay empate.` +
    (libro ? " Los cinco primeros intentos son los del cálculo a mano y los tres técnicos los comparten." : "");
  const enc = `<span class="fase">Intento ${t + 1} · ${FASES[fase]}</span>`;
  if (fase === 0) return enc + "Cada técnico prueba una posición en el parámetro en que va y corre la prueba. Mientras sus tablas coincidan, escogen lo mismo.";
  const [a, b, c] = tecnicos.map((x) => x.res.registro[t]);
  const partes = [];
  partes.push(a.retorno === 0 && a.futuro === 0 && a.antes === 0
    ? "Sin moldeado, el objetivo es 0 + 0,95·0 = 0: la tabla no cambia y el técnico no aprende nada de este intento."
    : `Sin moldeado, el objetivo es ${num(a.objetivo, 3)}: la señal llega solo por el retorno de 10 o por valores que ya se propagaron.`);
  partes.push(b.avanzo
    ? `Con el potencial, pasar del parámetro ${b.estado + 1} deja F = ${numP(b.F, 3)}${b.siguiente === clave.length ? ", que descuenta el potencial acumulado justo cuando llega el 10" : ", una señal de progreso aunque el retorno sea 0"}.`
    : `Con el potencial, fallar ${b.estado > 0 ? `con ${b.estado} ${b.estado === 1 ? "parámetro calibrado" : "parámetros calibrados"} cuesta F = ${numP(b.F, 3)}: devuelve lo ganado al avanzar` : "en el primer parámetro no cuesta nada, F = 0"}.`);
  partes.push(c.avanzo ? `Con el bono, la prueba aprobada cobra ${numCorto(par.bono)}.` : "Con el bono, fallar no cuesta nada y el técnico puede volver a cobrar desde el principio.");
  return enc + partes.join(" ");
}

function pintarCompletas() {
  const hasta = fase === 1 ? t : t - 1, paso = Math.max(1, Math.floor((hasta + 1) / 400)), xMax = Math.max(20, hasta + 1);
  const series = tecnicos.map((x, j) => {
    const p = [[0, 0]];
    for (let i = 0; i <= hasta; i += paso) p.push([i + 1, x.res.registro[i].completadas]);
    if (hasta >= 0) p.push([hasta + 1, x.res.registro[hasta].completadas]);
    return {nombre: x.nombre, color: COLORES[j], puntos: p, guion: j === 0 ? "5 4" : null};
  });
  graficoLineas($("g-completas"), {series, alto: 220, x: {etiqueta: "intentos", dominio: [0, xMax]}, y: {etiqueta: "Calibraciones terminadas", dominio: [0, Math.max(4, ...series.map((x) => x.puntos[x.puntos.length - 1][1]))]}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0)});
  $("nota-completas").innerHTML = tecnicos.map((x) => `${x.nombre}: ${x.aprendido > 0 && hasta + 1 >= x.aprendido ? `aprendió la combinación en el intento ${x.aprendido}` : "todavía no aprende la combinación"}`).join(". ") + ".";
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
for (const id of ["N", "k", "bono", "epsilon", "alfa", "intentos", "semilla"]) $(id).addEventListener("change", recalcular);
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; recalcular(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); t = -1; fase = 1; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => saltar(10));
$("mas100").addEventListener("click", () => saltar(100));
$("mas1000").addEventListener("click", () => saltar(1000));
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-intento"], f ? "por-fase" : "por-intento"); if (!f && t >= 0) { fase = 1; pintar(); } };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-intento").addEventListener("click", () => fijarModo(false));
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
