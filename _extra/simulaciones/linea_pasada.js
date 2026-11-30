// linea_pasada.js — página «SARSA y Q-learning, hora por hora» (capítulo 10, ejemplo 2).
import {generador, num, numCorto, numP, avisarAltura} from "./comun.js";
import {NIVELES, ACCIONES_L, factiblesLinea, voraz, correrLinea, Q_LIBRO_L, U_LIBRO_L, puntoFijoSarsa, evaluarLinea, Q_ESTRELLA_L} from "./rl_control.js";
import {graficoLineas} from "./graficos.js";
import {barraSorteo} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const FASES = ["decisión", "resultado", "objetivo", "actualización"];
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];
const COLOR_S = "#2a78d6", COLOR_Q = "#eb6834";
const COLORES_A = ["#9fb6e6", "#1baf7a", "#eda100"];

let libro = true, porFase = true, reloj = null;
let par = null, us = [], rs = null, rq = null, fijo = null, t = -1, fase = 3;

function leer() {
  return {
    epsilon: Math.min(Math.max(Number($("epsilon").value), 0), 1),
    alfa: Math.min(Math.max(Number($("alfa").value) || 0.1, 0.001), 1),
    horas: Math.min(Math.max(Math.round(Number($("horas").value) || 3000), 10), 20000),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function recalcular(conservar = false) {
  detener();
  if (libro) { $("epsilon").value = "0.3"; $("alfa").value = "0.1"; }
  $("epsilon").disabled = libro; $("alfa").disabled = libro;
  par = leer();
  const az = generador(par.semilla);
  us = Array.from({length: par.horas + 2}, () => az());
  const comun = {horas: par.horas, epsilon: par.epsilon, alfa: par.alfa, us};
  if (libro) { us[1] = U_LIBRO_L[0]; us[2] = U_LIBRO_L[1]; Object.assign(comun, {Q0: Q_LIBRO_L, s0: 2, a0: 1}); }
  rs = correrLinea({...comun, metodo: "sarsa"});
  rq = correrLinea({...comun, metodo: "q"});
  fijo = puntoFijoSarsa(par.epsilon);
  if (!conservar) { t = -1; fase = 3; } else t = Math.min(t, par.horas - 1);
  $("nota-fuente").innerHTML = libro
    ? "Con «Los del libro», los dos controladores empiezan con la tabla del cálculo a mano, en el ritmo 3 y acabando de escoger mantener, con ε = 0,3 y α = 0,1. Las horas 0 y 1 son las del libro (U = 0,93 y U = 0,40); desde la hora 2, los números salen del generador con la semilla escogida."
    : "Los dos controladores empiezan con la tabla en cero y en el ritmo 1. Los números U salen de un generador con semilla y son los mismos para los dos.";
  pintar();
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const N = () => par.horas;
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
function saltar(n) { detener(); t = Math.min(Math.max(t, -1) + n, N() - 1); fase = 3; pintar(); }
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
const tablaInicial = () => (libro ? Q_LIBRO_L.map((f) => f.map((v) => (v === null ? 0 : v))) : [[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
const tablaAntes = (r) => (t <= 0 ? tablaInicial() : r.horas[t - 1].Q);
const difieren = () => { const h = rs.horas[t]; return h.valorSig < Math.max(...factiblesLinea(h.siguiente).map((a) => h.filaSig[a])) - 1e-12; };

function pintar() {
  $("i-hora").textContent = t < 0 ? "—" : `${t}`;
  $("i-fase").textContent = t < 0 ? "antes de empezar" : FASES[fase];
  const ver = (f) => t >= 0 && fase >= f;
  const uDecision = t < 0 ? null : fase >= 2 ? us[t + 1] : (libro && t === 0 ? null : us[t]);
  $("i-u").textContent = uDecision === null ? "—" : numCorto(uDecision, 3);
  $("i-u-det").textContent = t < 0 ? "" : fase >= 2 ? `para la decisión de la hora ${t + 1}` : (libro && t === 0 ? "la decisión de la hora 0 viene dada" : `para la decisión de la hora ${t}`);
  if (ver(2)) {
    const d = difieren();
    $("i-difieren").textContent = d ? "Sí" : "No";
    $("i-dif-det").textContent = d ? "SARSA usa una decisión exploratoria" : "la decisión siguiente de SARSA es la voraz";
  } else { $("i-difieren").textContent = "—"; $("i-dif-det").textContent = ""; }
  pintarAgente("s", rs, "sarsa");
  pintarAgente("q", rq, "q");
  $("narracion").innerHTML = narrar();
  pintarRitmos();
  pintarQ();
  pintarUtilidad();
  $("atras").disabled = t < 0;
  $("adelante").disabled = t >= N() - 1 && fase === 3;
}

function pintarAgente(p, r, metodo) {
  const h = t >= 0 ? r.horas[t] : null;
  const Q = h && fase === 3 ? h.Q : tablaAntes(r);
  const s = h ? h.estado : libro ? 2 : 0;
  $(`${p}-estado`).textContent = `ritmo ${NIVELES[s]}`;
  $(`${p}-dec`).textContent = !h ? "" : `${ACCIONES_L[h.accion]}${h.explora ? " (exploración)" : ""}` + (fase >= 1 ? ` → ritmo ${NIVELES[h.siguiente]}, r = ${numCorto(h.retorno)}` : "");
  const hasta = h ? (fase >= 1 ? t : t - 1) : -1;
  const suma = hasta >= 0 ? r.horas[hasta].suma : 0, atascos = hasta >= 0 ? r.horas[hasta].atascos : 0;
  $(`${p}-media`).textContent = hasta >= 0 ? num(suma / (hasta + 1), 2) : "—";
  $(`${p}-atascos`).textContent = hasta >= 0 ? `${atascos} ${atascos === 1 ? "atasco" : "atascos"} en ${hasta + 1} ${hasta === 0 ? "hora" : "horas"}` : "";
  // Barra: la decisión de la hora (fases 0 y 1) o la decisión siguiente (fases 2 y 3)
  if (!h) { $(`${p}-barra`).replaceChildren(); }
  else {
    let tramos, u, estadoBarra;
    if (fase <= 1) { tramos = h.tramos; u = h.u; estadoBarra = h.estado; }
    else {
      // SARSA sortea la decisión siguiente antes de actualizar; Q-learning, después de actualizar
      const sig = r.horas[t + 1];
      if (sig && (metodo === "sarsa" || fase === 3)) { tramos = sig.tramos; u = sig.u; estadoBarra = h.siguiente; }
    }
    if (tramos) {
      barraSorteo($(`${p}-barra`), {etiquetas: tramos.map((x) => ACCIONES_L[x.accion] + (x.voraz ? " (voraz)" : "")), probabilidades: tramos.map((x) => x.hasta - x.desde),
        colores: tramos.map((x) => COLORES_A[x.accion]), u, elegido: tramos.findIndex((x) => u !== null && u >= x.desde && u < x.hasta), alto: 86});
    } else $(`${p}-barra`).innerHTML = `<p class="nota">${t === 0 && libro && fase <= 1 ? "La decisión de la hora 0 viene dada: mantener." : metodo === "q" && fase === 2 ? "Q-learning no necesita la decisión siguiente para su objetivo; la sorteará después de actualizar, con el mismo U." : ""}</p>`;
    void estadoBarra;
  }
  // Fórmula del objetivo y de la actualización
  let f = "";
  if (h && fase >= 2) {
    const fila = factiblesLinea(h.siguiente).map((a) => numCorto(h.filaSig[a], 2)).join("; ");
    f = metodo === "sarsa"
      ? `objetivo = ${numP(h.retorno)} + 0,9·Q̂(${NIVELES[h.siguiente]}, ${ACCIONES_L[h.decisionSig]}) = ${numP(h.retorno)} + 0,9·${numP(h.valorSig, 2)} = ${num(h.retorno + 0.9 * h.valorSig, 2)}`
      : `objetivo = ${numP(h.retorno)} + 0,9·máx{${fila}} = ${num(h.retorno + 0.9 * h.valorSig, 2)}`;
    if (fase === 3) f += `<br>Q̂(${NIVELES[h.estado]}, ${ACCIONES_L[h.accion]}) ← ${numCorto(h.antes, 2)} + ${numCorto(par.alfa)}·(${num(h.retorno + 0.9 * h.valorSig, 2)} − ${numP(h.antes, 2)}) = ${num(h.despues, 2)}`;
  }
  $(`${p}-formula`).innerHTML = f;
  // Tabla
  const filas = [`<thead><tr><th>Ritmo</th>${ACCIONES_L.map((a) => `<th>${a}</th>`).join("")}</tr></thead><tbody>`];
  for (let s2 = 0; s2 < 3; s2++) {
    const g = voraz(Q[s2], factiblesLinea(s2));
    filas.push(`<tr><td>${NIVELES[s2]}</td>${[0, 1, 2].map((a) => {
      if (!factiblesLinea(s2).includes(a)) return "<td>—</td>";
      const marcada = h && h.estado === s2 && h.accion === a && fase === 3;
      return `<td class="${marcada ? "celda-cambio" : ""}" style="${a === g ? "font-weight:700" : ""}">${num(Q[s2][a], 2)}</td>`;
    }).join("")}</tr>`);
  }
  $(`${p}-tabla`).innerHTML = filas.join("") + "</tbody>";
}

function narrar() {
  if (t < 0) return `<span class="fase">Inicio</span>${libro ? "Los dos controladores tienen la misma tabla y están en el ritmo 3. Acaban de escoger mantener." : "Los dos controladores empiezan con la tabla en cero, en el ritmo 1."} En negrilla, la decisión voraz de cada ritmo.`;
  const hs = rs.horas[t], hq = rq.horas[t], enc = `<span class="fase">Hora ${t} · ${FASES[fase]}</span>`;
  if (fase === 0) return enc + `Cada controlador aplica la decisión que tiene para esta hora: SARSA ${ACCIONES_L[hs.accion]} en el ritmo ${NIVELES[hs.estado]}, Q-learning ${ACCIONES_L[hq.accion]} en el ritmo ${NIVELES[hq.estado]}.` +
    (t === 0 && libro ? "" : " Las dos salieron del mismo U, cada una con los tramos de su propia tabla.");
  if (fase === 1) return enc + `Las transiciones son deterministas: cada línea pasa al ritmo que indica la decisión, o se atasca si subió desde 3.`;
  if (fase === 2) {
    const d = difieren();
    return enc + `SARSA sortea ya la decisión de la hora siguiente con U = ${numCorto(us[t + 1], 3)} y la usa en su objetivo. Q-learning usa el máximo de la fila del ritmo siguiente; sortea su decisión después de actualizar, con el mismo U. ` +
      (d ? "Esta vez la decisión de SARSA es una exploración, así que su objetivo cuenta lo que cuesta explorar." : "La decisión de SARSA es la voraz, así que, con tablas iguales, su objetivo sería el mismo que el de Q-learning.");
  }
  return enc + `Cada uno corrige solo la casilla de la decisión que tomó, en un ${num(100 * par.alfa, 0)} % de la distancia a su objetivo.`;
}

function serieQ(r, s, a, hasta) {
  const paso = Math.max(1, Math.floor((hasta + 1) / 400)), puntos = [[0, tablaInicial()[s][a]]];
  for (let k = 0; k <= hasta; k += paso) puntos.push([k + 1, r.horas[k].Q[s][a]]);
  if (hasta >= 0) puntos.push([hasta + 1, r.horas[hasta].Q[s][a]]);
  return puntos;
}

function pintarRitmos() {
  const hasta = fase >= 1 ? t : t - 1, desde = Math.max(0, hasta - 59);
  const escalon = (r) => { const p = []; for (let k = desde; k <= hasta; k++) { p.push([k, r.horas[k].estado + 1]); p.push([k + 1, r.horas[k].estado + 1]); } return p; };
  graficoLineas($("g-ritmos"), {
    series: [{nombre: "SARSA", color: COLOR_S, puntos: hasta >= 0 ? escalon(rs) : [[0, 1]], ancho: 2.5}, {nombre: "Q-learning", color: COLOR_Q, puntos: hasta >= 0 ? escalon(rq) : [[0, 1]], guion: "5 4"}],
    alto: 170, x: {etiqueta: "hora", dominio: [desde, Math.max(desde + 60, hasta + 1)]}, y: {etiqueta: "Ritmo", dominio: [0.7, 3.3]}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0),
  });
}

function pintarQ() {
  const hasta = fase === 3 ? t : t - 1, xMax = Math.max(20, hasta + 1);
  const series = [
    {nombre: "SARSA: mantener en 3", color: COLOR_S, puntos: serieQ(rs, 2, 1, hasta)},
    {nombre: "SARSA: bajar en 3", color: COLOR_S, puntos: serieQ(rs, 2, 0, hasta), guion: "2 3"},
    {nombre: "Q-learning: mantener en 3", color: COLOR_Q, puntos: serieQ(rq, 2, 1, hasta)},
    {nombre: "Q-learning: bajar en 3", color: COLOR_Q, puntos: serieQ(rq, 2, 0, hasta), guion: "2 3"},
  ];
  graficoLineas($("g-q"), {series, alto: 220, x: {etiqueta: "horas", dominio: [0, xMax]}, y: {etiqueta: "Q̂"},
    referencias: [{y: Q_ESTRELLA_L[2][1], texto: `Q*(3, mant) = ${num(Q_ESTRELLA_L[2][1], 0)}`}, {y: fijo.Q[2][1], texto: `punto fijo de SARSA, mant: ${num(fijo.Q[2][1], 1)}`}],
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 2 : 0)});
  $("nota-q").innerHTML = `Con ε = ${numCorto(par.epsilon)}, Q-learning debería llegar a Q*(3, mant) = 60 y Q*(3, bajar) = 59. SARSA converge a la tabla de su punto fijo, ` +
    `en el que mantener en 3 vale ${num(fijo.Q[2][1], 2)} y bajar ${num(fijo.Q[2][0], 2)}: con esa exploración, la política a la que converge ${fijo.politica[2] === 0 ? "opera en el ritmo medio" : "opera en el ritmo alto"}.`;
}

function pintarUtilidad() {
  const hasta = fase >= 1 ? t : t - 1, paso = Math.max(1, Math.floor((hasta + 1) / 400)), xMax = Math.max(20, hasta + 1);
  const serie = (r) => { const p = []; for (let k = 0; k <= hasta; k += paso) p.push([k + 1, r.horas[k].suma / (k + 1)]); if (hasta >= 0) p.push([hasta + 1, r.horas[hasta].suma / (hasta + 1)]); return p; };
  const u3 = evaluarLinea([2, 2, 1], par.epsilon).porHora, u2 = evaluarLinea([2, 1, 0], par.epsilon).porHora;
  graficoLineas($("g-utilidad"), {
    series: [{nombre: "SARSA", color: COLOR_S, puntos: serie(rs)}, {nombre: "Q-learning", color: COLOR_Q, puntos: serie(rq)}],
    alto: 200, x: {etiqueta: "horas", dominio: [0, xMax]}, y: {etiqueta: "Utilidad media acumulada por hora"},
    referencias: [{y: u3, texto: `operar en 3 explorando: ${num(u3, 2)}`}, {y: u2, texto: `operar en 2 explorando: ${num(u2, 2)}`}],
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 1)});
  $("nota-utilidad").innerHTML = `Es lo que gana la planta mientras los controladores aprenden, incluidas sus exploraciones. Las referencias son las utilidades exactas a largo plazo de las dos políticas ε-voraces con ε = ${numCorto(par.epsilon)}. Sin explorar, operar en 3 da 6 por hora y operar en 2 da 5.`;
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
for (const id of ["epsilon", "alfa", "horas"]) $(id).addEventListener("change", () => recalcular(true));
$("semilla").addEventListener("change", () => recalcular());
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; recalcular(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); t = -1; fase = 3; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => saltar(10));
$("mas100").addEventListener("click", () => saltar(100));
$("mas1000").addEventListener("click", () => saltar(1000));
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
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
recalcular();
avisarAltura();
