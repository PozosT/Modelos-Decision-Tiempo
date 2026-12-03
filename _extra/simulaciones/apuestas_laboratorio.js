// apuestas_laboratorio.js — laboratorio «Apostar de a poco o de una vez» (capítulo 4, ejemplo 1).
import {generador, num, numCorto, avisarAltura} from "./comun.js";
import {ruina, analisisAbsorbente, ruinaCerrada, jugar} from "./cadenas.js";
import {COLORES_CLASE} from "./grafo.js";
import {graficoLineas, graficoBarras} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const AZUL = "#2a78d6", NARANJA = "#eb6834", GRIS = "#8a8984";
const MAX_PUNTOS = 1500;

const CASOS = {
  ruleta: {titulo: "Ruleta: de 50 a 100, p = 18/38 (cap. 4, ej. 1)", p: 18 / 38, capital: 50, meta: 100, apuesta: 10,
    nota: "La ruleta americana tiene 38 casillas y una apuesta al rojo gana en 18. Es el caso de la parte 4 del ejemplo 1."},
  justo: {titulo: "Juego justo: de 50 a 100, p = 0,5", p: 0.5, capital: 50, meta: 100, apuesta: 10,
    nota: "Ninguno de los dos jugadores tiene ventaja."},
  favorable: {titulo: "Juego favorable: de 50 a 100, p = 0,55", p: 0.55, capital: 50, meta: 100, apuesta: 10,
    nota: "La jugadora tiene una pequeña ventaja en cada ronda."},
  pascal: {titulo: "Problema de Pascal: de 12 a 24, p = 9/14 (lectura)", p: 9 / 14, capital: 12, meta: 24, apuesta: 1,
    nota: "El jugador del 11 gana cada intercambio de fichas con probabilidad 27/42 = 9/14. Con apuestas de 1 es el problema de la lectura."},
};
const MAX_META = 200;

let p = CASOS.ruleta.p, capital = 50, meta = 100, apuesta = 10, apuestas = [], cache = null;
const mcd = (a, b) => (b ? mcd(b, a % b) : a);
const pTexto = () => {
  for (const c of Object.values(CASOS)) if (Math.abs(c.p - p) < 1e-12) {
    if (Math.abs(p - 18 / 38) < 1e-12) return "18/38 = 0,4737";
    if (Math.abs(p - 9 / 14) < 1e-12) return "9/14 = 0,6429";
  }
  return numCorto(p, 4);
};
const pCodigo = () => (Math.abs(p - 18 / 38) < 1e-12 ? "18 / 38" : Math.abs(p - 9 / 14) < 1e-12 ? "9 / 14" : String(Number(p.toFixed(4))));

/** Probabilidad exacta y duración media con apuestas de b, como en la tabla del cuaderno: analisis_absorbente(*ruina(meta, p)). */
function exacto(b) {
  const G = meta / b, i = capital / b, {Q, R} = ruina(G, p), r = analisisAbsorbente(Q, R);
  return {prob: r.B[i - 1][1], rondas: r.t[i - 1], sd: Math.sqrt(Math.max(r.var[i - 1], 0))};
}

// ----------------------------------------------------------------------
// 1. Trayectorias
// ----------------------------------------------------------------------
function pintarTrayectorias() {
  const b = apuesta, G = meta / b, i = capital / b, cuantas = Number($("cuantas").value);
  const azar = generador(Math.max(Math.round(Number($("semilla-tray").value) || 1), 1));
  const series = [];
  let llegaron = 0, maxRondas = 1, primeraG = true, primeraR = true;
  for (let q = 0; q < cuantas; q++) {
    const v = jugar(i, G, p, azar);
    const salto = Math.max(1, Math.ceil(v.camino.length / MAX_PUNTOS));
    const puntos = [];
    v.camino.forEach((x, n) => { if (n % salto === 0 || n === v.camino.length - 1) puntos.push([n, x * b]); });
    maxRondas = Math.max(maxRondas, v.rondas);
    if (v.gano) llegaron++;
    const etiqueta = v.gano ? (primeraG ? "llegó a la meta" : null) : (primeraR ? "se arruinó" : null);
    if (v.gano) primeraG = false; else primeraR = false;
    series.push({nombre: etiqueta || "", sinLeyenda: !etiqueta, color: v.gano ? AZUL : NARANJA, ancho: cuantas > 30 ? 1 : 1.4, puntos});
  }
  // Las ganadoras al final, para que se vean encima
  series.sort((a, c) => (a.color === AZUL) - (c.color === AZUL));
  graficoLineas($("g-tray"), {series, alto: 240, cursor: false,
    x: {etiqueta: "ronda", dominio: [0, maxRondas]}, y: {etiqueta: "capital (fichas)", dominio: [0, meta]},
    referencias: [{y: meta, texto: `meta, ${meta}`, abajo: true}, {y: capital, texto: `capital inicial, ${capital}`, izquierda: true}],
    formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0)});
  const e = exacto(b);
  $("nota-tray").innerHTML = `De estas ${cuantas} partidas, ${llegaron} ${llegaron === 1 ? "llegó" : "llegaron"} a la meta. Con apuestas de ${b}, la probabilidad exacta es ${numCorto(e.prob, 4)} y una partida dura en promedio ${numCorto(e.rondas, 1)} ${Math.abs(e.rondas - 1) < 1e-9 ? "ronda" : "rondas"}, con una desviación estándar de ${numCorto(e.sd, 1)}.` +
    (b === Math.max(...apuestas) && capital * 2 === meta ? " Apostando todo de una vez, la partida se decide en una sola ronda." : "");
  $("codigo-tray").innerHTML = `<ol class="seudocodigo codigo-py"><li>partidas = [jugar(${i}, ${G}, ${pCodigo()}) for r in range(${cuantas})]</li></ol><div class="nota" style="margin:2px 0 8px">Con apuestas de ${b}, la cadena cuenta el capital en apuestas: empieza en ${capital}/${b} = ${i} y la meta es ${meta}/${b} = ${G}. La gráfica multiplica por ${b} para volver a fichas.</div>`;
}

// ----------------------------------------------------------------------
// 2. Tabla de tamaños de apuesta
// ----------------------------------------------------------------------
function pintarTabla() {
  const R = Number($("partidas").value), semilla = Math.max(Math.round(Number($("semilla").value) || 1), 1);
  // Las partidas solo se vuelven a simular si cambian los datos (no al cambiar la apuesta resaltada)
  const clave = [p, capital, meta, R, semilla].join("|");
  if (!cache || cache.clave !== clave) cache = {clave, filas: apuestas.map((b, q) => {
    const e = exacto(b), azar = generador(semilla + 1000 * q);
    let ganadas = 0, rondas = 0;
    for (let r = 0; r < R; r++) { const v = jugar(capital / b, meta / b, p, azar, {guardar: false}); if (v.gano) ganadas++; rondas += v.rondas; }
    return {b, ...e, simProb: ganadas / R, simRondas: rondas / R, ee: Math.sqrt((ganadas / R) * (1 - ganadas / R) / R)};
  })};
  const filas = cache.filas;
  const cat = apuestas.map(String);
  graficoBarras($("g-prob"), {categorias: cat, alto: 210, y: {etiqueta: "probabilidad de llegar a la meta", dominio: [0, Math.min(1, Math.max(...filas.map((f) => Math.max(f.prob, f.simProb))) * 1.15 + 0.02)]},
    series: [{nombre: "exacta, con la matriz B", color: AZUL, valores: filas.map((f) => f.prob)}, {nombre: `fracción de ${num(R, 0)} partidas`, color: NARANJA, valores: filas.map((f) => f.simProb)}],
    x: {etiqueta: "apuesta por ronda, b"}, formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  graficoBarras($("g-rondas"), {categorias: cat, alto: 210, y: {etiqueta: "rondas que dura la partida, en promedio"},
    series: [{nombre: "exacta, t = N 1", color: AZUL, valores: filas.map((f) => f.rondas)}, {nombre: `promedio de ${num(R, 0)} partidas`, color: NARANJA, valores: filas.map((f) => f.simRondas)}],
    x: {etiqueta: "apuesta por ronda, b"}, formatoY: (v, info) => (info ? num(v, 2) : numCorto(v, 0))});
  const cuerpo = filas.map((f) => `<tr class="${f.b === apuesta ? "actual" : ""}"><td>${f.b}</td><td>${capital / f.b} de ${meta / f.b}</td><td>${numCorto(f.prob, 4)}</td><td>${numCorto(f.simProb, 4)} ± ${numCorto(f.ee, 4)}</td><td>${numCorto(f.rondas, 1)}</td><td>${numCorto(f.simRondas, 1)}</td></tr>`).join("");
  $("tabla").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>Apuesta b</th><th>Capital y meta, en apuestas</th><th>P(meta) exacta</th><th>P(meta) en las partidas</th><th>Rondas, exacto</th><th>Rondas, partidas</th></tr></thead><tbody>${cuerpo}</tbody></table>`;
  // Veredicto
  const mejor = filas.reduce((a, c) => (c.prob > a.prob + 1e-12 ? c : a));
  const peor = filas.reduce((a, c) => (c.prob < a.prob - 1e-12 ? c : a));
  let t;
  if (Math.abs(p - 0.5) < 1e-9) t = enc("Juego justo") + `Con p = 0,5 todas las apuestas dan la misma probabilidad, ${capital}/${meta} = ${numCorto(capital / meta, 4)}, porque el capital esperado no cambia de una ronda a otra: si llega a la meta con probabilidad h, entonces ${capital} = h · ${meta}. Lo único que cambia es la duración, de ${numCorto(filas[0].rondas, 0)} rondas con apuestas de ${filas[0].b} a ${numCorto(filas[filas.length - 1].rondas, 0)} con apuestas de ${filas[filas.length - 1].b}.`;
  else if (p < 0.5) t = enc("Juego desfavorable") + `Conviene apostar fuerte: con apuestas de ${mejor.b} la probabilidad de llegar a la meta es ${numCorto(mejor.prob, 4)}, y con apuestas de ${peor.b} es ${numCorto(peor.prob, 4)}. Cada ronda le quita a la jugadora, en promedio, una fracción de lo apostado; con apuestas pequeñas juega ${numCorto(peor.rondas, 0)} rondas y la ley de los grandes números hace que esa desventaja se acumule. Apostar fuerte la expone a pocas rondas, y con suerte llega antes de que pese la desventaja.`;
  else t = enc("Juego favorable") + `Ahora conviene apostar de a poco: con apuestas de ${mejor.b} la probabilidad de llegar a la meta es ${numCorto(mejor.prob, 4)}, y con apuestas de ${peor.b} baja a ${numCorto(peor.prob, 4)}. Con ventaja en cada ronda, jugar muchas rondas deja que la ley de los grandes números convierta esa ventaja en una ganancia casi segura.`;
  $("veredicto").innerHTML = t;
  $("codigo-tabla").innerHTML = `<ol class="seudocodigo codigo-py">` +
    [`p_ruleta = ${pCodigo()}`, `for b in [${apuestas.join(", ")}]:`, `    meta, inicio = ${meta} // b, ${capital} // b`, `    r = analisis_absorbente(*ruina(meta, p_ruleta))`, `    prob, duracion = r["B"][inicio - 1, 1], r["t"][inicio - 1]`]
      .map((l) => `<li>${l}</li>`).join("") + `</ol><div class="nota" style="margin:2px 0 8px">Como la tabla del ejemplo 1 del cuaderno (allí, con meta 2 se usa directamente p y una ronda, que es lo mismo). La fila de partida en Q es inicio − 1, porque los transitorios son 1, …, meta − 1; la columna 1 de B es la meta. Las partidas se simulan con <code>jugar(inicio, meta, p_ruleta)</code>.</div>`;
}

// ----------------------------------------------------------------------
// 3. Curvas h(x)
// ----------------------------------------------------------------------
function pintarCurvas() {
  const elegidas = [...new Set([1, apuesta, Math.max(...apuestas)])].filter((b) => apuestas.includes(b) || b === 1);
  const series = elegidas.map((b, q) => {
    const G = meta / b, puntos = [];
    for (let x = 0; x <= meta; x += b) puntos.push([x, x === 0 ? 0 : x === meta ? 1 : ruinaCerrada(x / b, G, p).h]);
    return {nombre: `apuesta de ${b}`, color: COLORES_CLASE[[0, 1, 2][q]], puntos};
  });
  series.push({nombre: "x / meta, juego justo", color: GRIS, guion: "5 4", ancho: 1.3, puntos: [[0, 0], [meta, 1]]});
  const g = graficoLineas($("g-curvas"), {series, alto: 250, x: {etiqueta: "capital inicial x", dominio: [0, meta]}, y: {etiqueta: "P(llegar a la meta antes que a 0)", dominio: [0, 1]},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  g.marcarX(capital);
  $("nota-curvas").innerHTML = `Cada curva une los capitales que son múltiplos de la apuesta, con h<sub>x</sub> = (1 − ρ<sup>x/b</sup>)/(1 − ρ<sup>meta/b</sup>) y ρ = q/p = ${numCorto((1 - p) / p, 4)}. La línea vertical marca el capital inicial. ` +
    (Math.abs(p - 0.5) < 1e-9 ? "Con p = 0,5 todas las curvas coinciden con la diagonal." : p < 0.5 ? "En un juego desfavorable las curvas quedan por debajo de la diagonal, y más abajo cuanto más pequeña es la apuesta." : "En un juego favorable las curvas quedan por encima de la diagonal, y más arriba cuanto más pequeña es la apuesta.");
}

// ----------------------------------------------------------------------
// Todo junto
// ----------------------------------------------------------------------
function leerDatos() {
  let c = Math.round(Number($("capital").value)), G = Math.round(Number($("meta").value));
  G = Math.min(Math.max(Number.isFinite(G) ? G : 100, 2), MAX_META);
  c = Math.min(Math.max(Number.isFinite(c) ? c : 1, 1), G - 1);
  $("capital").value = c; $("meta").value = G;
  capital = c; meta = G;
  const d = mcd(c, G);
  apuestas = [];
  for (let b = 1; b <= d; b++) if (d % b === 0) apuestas.push(b);
  if (!apuestas.includes(apuesta)) apuesta = apuestas.reduce((a, b) => (Math.abs(b - apuesta) < Math.abs(a - apuesta) ? b : a), 1);
  $("apuesta").innerHTML = apuestas.map((b) => `<option value="${b}">${b}${b === d && 2 * c === G ? " (todo de una vez)" : ""}</option>`).join("");
  $("apuesta").value = String(apuesta);
}
function mostrarP() { $("p-valor").textContent = pTexto(); }
function todo() { leerDatos(); mostrarP(); pintarTrayectorias(); pintarTabla(); pintarCurvas(); }
function cargarCaso() {
  const c = CASOS[$("caso").value];
  p = c.p; $("p").value = p; $("capital").value = c.capital; $("meta").value = c.meta; apuesta = c.apuesta;
  $("nota-caso").textContent = c.nota + " Las apuestas posibles son los divisores comunes del capital y la meta.";
  todo();
}

$("caso").innerHTML = Object.entries(CASOS).map(([k, c]) => `<option value="${k}">${c.titulo}</option>`).join("");
$("caso").addEventListener("change", cargarCaso);
$("p").addEventListener("input", () => { p = Number($("p").value); mostrarP(); });
$("p").addEventListener("change", () => { p = Number($("p").value); todo(); });
for (const id of ["capital", "meta"]) $(id).addEventListener("change", todo);
$("apuesta").addEventListener("change", () => { apuesta = Number($("apuesta").value); pintarTrayectorias(); pintarTabla(); pintarCurvas(); });
for (const id of ["cuantas", "semilla-tray"]) $(id).addEventListener("change", pintarTrayectorias);
$("otra-tray").addEventListener("click", () => { $("semilla-tray").value = Math.max(Math.round(Number($("semilla-tray").value) || 1), 1) + 1; pintarTrayectorias(); });
for (const id of ["partidas", "semilla"]) $(id).addEventListener("change", pintarTabla);
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; pintarTabla(); });
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20) return;
  anchoPrevio = window.innerWidth;
  pintarTrayectorias(); pintarTabla(); pintarCurvas();
});
if (window.parent === window) $("abrir").style.display = "none";

cargarCaso();
avisarAltura();
