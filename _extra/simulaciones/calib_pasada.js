// calib_pasada.js — página «Moldear el retorno, intento por intento» (capítulo 11, ejemplo 3).
import {generador, num, numCorto, numP, avisarAltura} from "./comun.js";
import {CLAVE_LIBRO, REGISTRO_LIBRO, qLearningCalibracion} from "./dq_moldeado.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];
const COLORES = ["#52514e", "#2a78d6", "#eb6834"];
const FASES = ["intento", "actualización"];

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
  const activas = t < 0 ? [0] : fase === 0 ? [2, 3] : [4, 5, 6];
  [...$("seudocodigo").children].forEach((li, j) => li.classList.toggle("activa", activas.includes(j)));
  $("columnas").innerHTML = tecnicos.map((x, j) => columna(x, j)).join("");
  $("narracion").innerHTML = narrar();
  pintarCompletas();
  $("atras").disabled = t < 0;
  $("adelante").disabled = t >= N() - 1 && fase === 1;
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
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
recalcular();
avisarAltura();
