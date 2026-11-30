// ruta_doble.js — página «Q-learning y Double Q-learning, entrega por entrega» (capítulo 11, ejemplo 2).
import {generador, num, numCorto, numP, avisarAltura} from "./comun.js";
import {NOMBRES_RUTA, CLIENTE, nDecisiones, TABLAS_LIBRO, ENTREGA_LIBRO, MONEDAS_LIBRO, entregaRegistrada, qLearningRuta, dobleQRuta} from "./dq_moldeado.js";
import {graficoLineas} from "./graficos.js";
import {barraSorteo} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];
let libro = true, porFase = true, reloj = null;
let par = null, rq = null, rd = null, fases = [], finEntrega = [], pos = -1;

function leer() {
  return {
    alfa: Math.min(Math.max(Number($("alfa").value) || 0.1, 0.001), 1),
    calles: Math.min(Math.max(Math.round(Number($("calles").value) || 4), 1), 8),
    entregas: Math.min(Math.max(Math.round(Number($("entregas").value) || 2000), 10), 20000),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}
const nombreDec = (s, a) => (s === 0 ? (a === 0 ? "autopista" : "ciudad") : `calle ${a + 1}`);
const tablaCero = (c) => [0, 1, 2, 3].map(() => new Array(Math.max(2, c)).fill(0));

function recalcular() {
  detener();
  if (libro) { $("alfa").value = "0.1"; $("calles").value = "4"; }
  for (const id of ["alfa", "calles"]) $(id).disabled = libro;
  par = leer();
  const azar = generador(par.semilla), azarMoneda = generador(par.semilla + 104729);
  const lista = [];
  for (let e = 0; e < par.entregas; e++) lista.push(libro && e === 0 ? ENTREGA_LIBRO : entregaRegistrada(par.calles, azar));
  const monedas = [];
  for (const tr of lista) for (let k = 0; k < tr.length; k++) monedas.push(libro && monedas.length < 3 ? MONEDAS_LIBRO[monedas.length] : azarMoneda());
  const op = {calles: par.calles, primeras: lista, traza: true};
  rq = qLearningRuta(par.entregas, par.alfa, azar, {...op, Q0: libro ? TABLAS_LIBRO.Q : null});
  rd = dobleQRuta(par.entregas, par.alfa, azar, {...op, monedas, QA0: libro ? TABLAS_LIBRO.A : null, QB0: libro ? TABLAS_LIBRO.B : null});
  fases = []; finEntrega = [];
  lista.forEach((tr, e) => { fases.push({e, k: -1}); tr.forEach((_, k) => fases.push({e, k})); finEntrega.push(fases.length - 1); });
  pos = -1;
  $("nota-fuente").innerHTML = libro
    ? "Las tablas empiezan donde las deja el libro, después de 1000 entregas del registro, y la primera entrega es la del cálculo a mano, con las monedas 0,62, 0,27 y 0,81. Desde la segunda, el registro y las monedas salen del generador con la semilla escogida."
    : "Las tablas empiezan en cero. El registro de entregas y las monedas de Double Q-learning salen de generadores con semilla; los dos algoritmos procesan las mismas entregas.";
  pintar();
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const eActual = () => (pos < 0 ? -1 : fases[pos].e);
function adelante() {
  if (pos >= fases.length - 1) return false;
  if (porFase) pos++;
  else { const e = eActual(); pos = pos < 0 ? finEntrega[0] : pos === finEntrega[e] ? finEntrega[Math.min(e + 1, finEntrega.length - 1)] : finEntrega[e]; }
  return true;
}
function atras() {
  if (pos < 0) return false;
  if (porFase) pos--;
  else { const e = eActual(); pos = e > 0 ? finEntrega[e - 1] : -1; }
  return true;
}
function saltar(n) { detener(); const e = eActual(), completas = pos >= 0 && pos === finEntrega[e] ? e + 1 : Math.max(e, 0); pos = finEntrega[Math.min(completas + n - 1, finEntrega.length - 1)]; pintar(); }
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (pos >= fases.length - 1) pos = -1;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
/** Tablas visibles: después del tramo k de la entrega e (k = −1: antes de la entrega). */
function tablasEn(e, k) {
  const inicial = {Q: libro ? TABLAS_LIBRO.Q : tablaCero(par.calles), A: libro ? TABLAS_LIBRO.A : tablaCero(par.calles), B: libro ? TABLAS_LIBRO.B : tablaCero(par.calles)};
  if (e < 0) return inicial;
  const antes = e === 0 ? inicial : {Q: rq.registro[e - 1].Q, A: rd.registro[e - 1].QA, B: rd.registro[e - 1].QB};
  if (k < 0) return antes;
  // Reconstruye las tablas hasta el tramo k aplicando los cambios registrados
  const Q = antes.Q.map((f) => [...f]), A = antes.A.map((f) => [...f]), B = antes.B.map((f) => [...f]);
  for (let j = 0; j <= k; j++) {
    const pq = rq.registro[e].pasos[j], pd = rd.registro[e].pasos[j];
    Q[pq.s][pq.a] = pq.despues;
    (pd.tabla === "A" ? A : B)[pd.s][pd.a] = pd.despues;
  }
  return {Q, A, B};
}

function pintar() {
  const f = pos >= 0 ? fases[pos] : null, e = f ? f.e : -1, k = f ? f.k : -1;
  const T = tablasEn(e, k);
  const tr = f ? rq.registro[e].tr : null;
  $("i-entrega").textContent = f ? `${e + 1}` : "—";
  $("i-fase").textContent = !f ? "antes de empezar" : k < 0 ? "el registro" : `tramo ${k + 1}: ${NOMBRES_RUTA[tr[k][0]]} → ${NOMBRES_RUTA[tr[k][3]]}`;
  const qc = T.Q[0][1], dc = (T.A[0][1] + T.B[0][1]) / 2;
  $("i-q").textContent = qc > -30 ? "ciudad" : "autopista";
  $("i-q-det").textContent = `Q̂(D, ciudad) = ${num(qc, 2)} frente a ${num(T.Q[0][0], 2)}`;
  $("i-d").textContent = dc > (T.A[0][0] + T.B[0][0]) / 2 ? "ciudad" : "autopista";
  $("i-d-det").textContent = `promedio de las tablas: ${num(dc, 2)}`;
  // Cadena de la entrega
  if (tr) {
    const partes = [];
    tr.forEach(([s, a, r], j) => {
      partes.push(`<span class="estado-caja${j === k ? " ultimo" : ""}">${NOMBRES_RUTA[s]}</span>`);
      partes.push(`<span class="flecha"><span class="r">${nombreDec(s, a)}: ${numCorto(-r)} min</span>→</span>`);
    });
    partes.push(`<span class="estado-caja terminal">cliente</span>`);
    $("cadena").innerHTML = partes.join("");
  } else $("cadena").innerHTML = `<span class="nota">Avance para ver la primera entrega del registro.</span>`;
  $("narracion").innerHTML = narrar(f, tr);
  const pq = f && k >= 0 ? rq.registro[e].pasos[k] : null, pd = f && k >= 0 ? rd.registro[e].pasos[k] : null;
  pintarTabla("q-tabla", T.Q, pq ? [pq.s, pq.a] : null, pq && pq.s2 !== CLIENTE ? {fila: pq.s2, marca: "max"} : null);
  pintarTabla("a-tabla", T.A, pd && pd.tabla === "A" ? [pd.s, pd.a] : null, pd && pd.s2 !== CLIENTE ? {fila: pd.s2, col: pd.escogida, rol: pd.tabla === "A" ? "escoge" : "califica"} : null);
  pintarTabla("b-tabla", T.B, pd && pd.tabla === "B" ? [pd.s, pd.a] : null, pd && pd.s2 !== CLIENTE ? {fila: pd.s2, col: pd.escogida, rol: pd.tabla === "B" ? "escoge" : "califica"} : null);
  $("q-formula").innerHTML = pq ? `${pq.s2 === CLIENTE ? "" : `máx fila ${NOMBRES_RUTA[pq.s2]} = ${num(pq.valor, 2)}<br>`}objetivo = ${numP(pq.r)} + ${pq.s2 === CLIENTE ? "0" : numP(pq.valor, 2)} = ${num(pq.r + pq.valor, 2)}<br>Q̂(${NOMBRES_RUTA[pq.s]}, ${nombreDec(pq.s, pq.a)}) ← ${numCorto(pq.antes, 2)} + ${numCorto(par.alfa)}·(${num(pq.r + pq.valor, 2)} − ${numP(pq.antes, 2)}) = ${num(pq.despues, 2)}` : "";
  if (pd) {
    barraSorteo($("moneda"), {etiquetas: ["actualiza Q_A", "actualiza Q_B"], probabilidades: [0.5, 0.5], colores: ["#9fb6e6", "#f5b38f"], u: pd.u, elegido: pd.tabla === "A" ? 0 : 1, alto: 78});
    const otra = pd.tabla === "A" ? "B" : "A";
    $("d-formula").innerHTML = (pd.s2 === CLIENTE ? `objetivo = ${numP(pd.r)} + 0 (cliente)` :
      `Q_${pd.tabla} escoge en ${NOMBRES_RUTA[pd.s2]} la calle ${pd.escogida + 1}; Q_${otra} la califica: ${num(pd.valor, 2)}<br>objetivo = ${numP(pd.r)} + ${numP(pd.valor, 2)} = ${num(pd.r + pd.valor, 2)}`) +
      `<br>Q_${pd.tabla}(${NOMBRES_RUTA[pd.s]}, ${nombreDec(pd.s, pd.a)}) ← ${numCorto(pd.antes, 2)} + ${numCorto(par.alfa)}·(${num(pd.r + pd.valor, 2)} − ${numP(pd.antes, 2)}) = ${num(pd.despues, 2)}`;
  } else { $("moneda").replaceChildren(); $("d-formula").innerHTML = ""; }
  const completas = !f ? 0 : pos === finEntrega[e] ? e + 1 : e;
  pintarGraficos(completas);
  $("atras").disabled = pos < 0;
  $("adelante").disabled = pos >= fases.length - 1;
}

function pintarTabla(id, Q, cambio, resalte) {
  const n = Math.max(2, par.calles), filas = [`<thead><tr><th></th>${Array.from({length: n}, (_, a) => `<th>${a + 1}</th>`).join("")}</tr></thead><tbody>`];
  for (let s = 0; s < 3; s++) {
    let celdas = "";
    for (let a = 0; a < n; a++) {
      if (a >= nDecisiones(s, par.calles)) { celdas += "<td></td>"; continue; }
      const cls = [];
      if (cambio && cambio[0] === s && cambio[1] === a) cls.push("celda-cambio");
      let estilo = "";
      if (resalte && resalte.fila === s) {
        if (resalte.marca === "max") { let m = 0; for (let b = 1; b < nDecisiones(s, par.calles); b++) if (Q[s][b] > Q[s][m]) m = b; if (a === m) estilo = "font-weight:700;color:#b42318"; }
        else if (resalte.col === a) estilo = resalte.rol === "escoge" ? "font-weight:700;text-decoration:underline" : "font-weight:700;color:#b42318";
      }
      celdas += `<td class="${cls.join(" ")}" style="${estilo}">${num(Q[s][a], 2)}</td>`;
    }
    filas.push(`<tr><td>${NOMBRES_RUTA[s]}</td>${celdas}</tr>`);
  }
  $(id).innerHTML = filas.join("") + "</tbody>";
}

function narrar(f, tr) {
  if (!f) return `<span class="fase">Inicio</span>En D, la columna 1 es la autopista (siempre 30 minutos) y la 2 la ciudad. En los cruces, cada columna es una calle; cada calle toma 3 o 19 minutos, 11 en promedio, así que ir por la ciudad vale −30,5 y la autopista −30.`;
  const enc = `<span class="fase">Entrega ${f.e + 1} · ${f.k < 0 ? "registro" : `tramo ${f.k + 1}`}</span>`;
  if (f.k < 0) return enc + (tr.length === 1 ? "El conductor tomó la autopista: una sola transición, sin cruces." : `El conductor fue por la ciudad. Los tres tramos se procesan en orden, uno por paso.`);
  const pq = rq.registro[f.e].pasos[f.k], pd = rd.registro[f.e].pasos[f.k];
  if (pq.s2 === CLIENTE) return enc + "El tramo llega al cliente: no hay valor siguiente, y los dos objetivos son solo el tiempo del tramo.";
  const dif = pq.valor - pd.valor;
  return enc + `Q-learning toma el máximo de su fila de ${NOMBRES_RUTA[pq.s2]} (marcado en rojo): ${num(pq.valor, 2)}. Double Q-learning deja que Q_${pd.tabla} escoja (subrayado) y que la otra tabla califique (en rojo): ${num(pd.valor, 2)}. ` +
    (dif > 0.5 ? `El máximo quedó ${num(dif, 2)} más alto: la calle que más le gusta a una tabla suele ser la que tuvo suerte en ella.` : "Esta vez los dos valores quedaron cerca.");
}

function pintarGraficos(completas) {
  const paso = Math.max(1, Math.floor(completas / 400)), xMax = Math.max(10, completas);
  const sQ = [], sD = [], cQ = [], cD = [];
  for (let e = 0; e < completas; e += paso) agregar(e);
  if (completas) agregar(completas - 1);
  function agregar(e) {
    const Q = rq.registro[e].Q, A = rd.registro[e].QA, B = rd.registro[e].QB;
    sQ.push([e + 1, Q[0][1]]); sD.push([e + 1, (A[0][1] + B[0][1]) / 2]);
    let mq = 0, ma = 0;
    for (let a = 1; a < par.calles; a++) { if (Q[2][a] > Q[2][mq]) mq = a; if (A[2][a] > A[2][ma]) ma = a; }
    cQ.push([e + 1, Q[2][mq]]); cD.push([e + 1, B[2][ma]]);
  }
  graficoLineas($("g-ciudad"), {series: [{nombre: "Q-learning", color: "#eb6834", puntos: sQ}, {nombre: "Double Q-learning", color: "#2a78d6", puntos: sD}], alto: 200,
    x: {etiqueta: "entregas", dominio: [1, xMax]}, y: {etiqueta: "Q̂(D, ciudad)"}, referencias: [{y: -30, texto: "autopista: −30"}, {y: -30.5, texto: "ciudad, valor verdadero: −30,5", izquierda: true, abajo: true}],
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 2 : 0)});
  graficoLineas($("g-c2"), {series: [{nombre: "Q-learning: máximo de C2", color: "#eb6834", puntos: cQ}, {nombre: "Double Q: Q_B en la calle de Q_A", color: "#2a78d6", puntos: cD}], alto: 200,
    x: {etiqueta: "entregas", dominio: [1, xMax]}, y: {etiqueta: "Valor de C2 en el objetivo"}, referencias: [{y: -11, texto: "valor verdadero: −11"}],
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 2 : 0)});
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
for (const id of ["alfa", "calles", "entregas", "semilla"]) $(id).addEventListener("change", recalcular);
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; recalcular(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); pos = -1; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => saltar(10));
$("mas100").addEventListener("click", () => saltar(100));
$("mas1000").addEventListener("click", () => saltar(1000));
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-entrega"], f ? "por-fase" : "por-entrega"); };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-entrega").addEventListener("click", () => fijarModo(false));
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
