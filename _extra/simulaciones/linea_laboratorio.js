// linea_laboratorio.js — página «SARSA y Q-learning: laboratorio de ε y α» (capítulo 10, ejemplo 2).
import {generador, num, numCorto, avisarAltura, percentil} from "./comun.js";
import {correrLinea, nombrePolitica, evaluarLinea, voraz, factiblesLinea, puntoFijoSarsa} from "./rl_control.js";
import {graficoLineas} from "./graficos.js";
import {mapaCalor} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const COLOR = {sarsa: "#2a78d6", q: "#eb6834"};
const NOMBRE = {sarsa: "SARSA", q: "Q-learning"};
const EPS = [0.05, 0.1, 0.15, 0.2, 0.3, 0.4], ALFAS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;

let resultado = null, barrido = null;

/** Una repetición de los dos algoritmos con los mismos uniformes. Devuelve, por algoritmo, sus medidas. */
function repeticion({epsilon, decreciente, alfa, horas, semilla, bloque = 0}) {
  const az = generador(semilla), us = Array.from({length: horas + 2}, () => az());
  const epsilonDe = decreciente ? (t) => Math.max(epsilon, 1 - (1 - epsilon) * t / (horas / 2)) : null;
  const res = {};
  for (const metodo of ["sarsa", "q"]) {
    const r = correrLinea({metodo, horas, epsilon, epsilonDe, alfa, us, guardar: bloque > 0 ? "sumas" : false});
    const pol = [0, 1, 2].map((s) => voraz(r.Q[s], factiblesLinea(s)));
    const bloques = [];
    if (bloque > 0) for (let k = 0; k + bloque <= horas; k += bloque) {
      const antes = k ? r.sumas[k - 1] : 0;
      bloques.push((r.sumas[k + bloque - 1] - antes) / bloque);
    }
    res[metodo] = {politica: nombrePolitica(r.Q), online: r.suma / horas, atascos: r.atascos / horas, final: evaluarLinea(pol, 0).porHora, bloques};
  }
  return res;
}

function leer() {
  return {
    epsilon: Math.min(Math.max(Number($("epsilon").value), 0), 1),
    decreciente: $("modo-eps").value === "decreciente",
    alfa: Math.min(Math.max(Number($("alfa").value) || 0.02, 0.001), 1),
    horas: Math.min(Math.max(Math.round(Number($("horas").value) || 50000), 1000), 200000),
    repeticiones: Math.min(Math.max(Math.round(Number($("reps").value) || 20), 1), 100),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function correr() {
  const par = leer(), t0 = performance.now(), bloque = Math.max(50, Math.round(par.horas / 100));
  const reps = [];
  for (let r = 0; r < par.repeticiones; r++) reps.push(repeticion({...par, semilla: par.semilla + r, bloque}));
  resultado = {par, reps, bloque};
  $("nota").textContent = `${par.repeticiones} repeticiones de ${num(par.horas, 0)} horas, semillas ${par.semilla} a ${par.semilla + par.repeticiones - 1} (${num((performance.now() - t0) / 1000, 1)} s).`;
  pintar();
}

function pintar() {
  if (!resultado) return;
  const {par, reps, bloque} = resultado;
  $("tabla").innerHTML = ["sarsa", "q"].map((m) => {
    const x = reps.map((r) => r[m]), n = x.length;
    const p3 = x.filter((r) => r.politica === "opera en 3").length, p2 = x.filter((r) => r.politica === "opera en 2").length;
    return `<tr><td><span class="muestra" style="background:${COLOR[m]}"></span>${NOMBRE[m]}</td><td>${p3}/${n}</td><td>${p2}/${n}</td><td>${n - p2 - p3}/${n}</td>` +
      `<td>${num(media(x.map((r) => r.online)), 3)}</td><td>${num(100 * media(x.map((r) => r.atascos)), 2)} %</td><td>${num(media(x.map((r) => r.final)), 3)}</td></tr>`;
  }).join("");
  const fijo = puntoFijoSarsa(par.epsilon);
  $("nota-tabla").innerHTML = `Con ε = ${numCorto(par.epsilon)} fijo, el punto fijo de SARSA ${fijo.politica[2] === 0 ? "opera en 2" : "opera en 3"} (calculado con el modelo, como en la parte 3 del ejemplo). ` +
    `Sin explorar, operar en 3 da 6 por hora y operar en 2 da 5; explorando con este ε, dan ${num(evaluarLinea([2, 2, 1], par.epsilon).porHora, 2)} y ${num(evaluarLinea([2, 1, 0], par.epsilon).porHora, 2)}.` +
    (par.decreciente ? " Con ε decreciente, al final se explora poco y SARSA tiende a la política óptima." : "");
  const series = ["sarsa", "q"].map((m) => {
    const nb = reps[0][m].bloques.length, puntos = [], banda = [];
    for (let k = 0; k < nb; k++) {
      const v = reps.map((r) => r[m].bloques[k]).sort((a, b) => a - b), x = (k + 1) * bloque;
      puntos.push([x, media(v)]); banda.push([x, percentil(v, 0.25), percentil(v, 0.75)]);
    }
    return {nombre: NOMBRE[m], color: COLOR[m], puntos, banda};
  });
  graficoLineas($("g-utilidad"), {series, alto: 220, x: {etiqueta: "horas", dominio: [bloque, par.horas]}, y: {etiqueta: `Utilidad media por hora (bloques de ${num(bloque, 0)} horas)`},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 1)});
  pintarBarrido();
}

async function barrer() {
  const reps = Math.min(Math.max(Math.round(Number($("reps-barrido").value) || 8), 1), 30);
  const horas = Math.min(Math.max(Math.round(Number($("horas-barrido").value) || 50000), 1000), 200000);
  const semilla = Math.max(Math.round(Number($("semilla").value) || 1), 1);
  $("barrer").disabled = true;
  barrido = {opera2: {sarsa: [], q: []}, online: {sarsa: [], q: []}, final: {sarsa: [], q: []}};
  const t0 = performance.now();
  let hechas = 0;
  for (const epsilon of EPS) {
    const fila = {opera2: {sarsa: [], q: []}, online: {sarsa: [], q: []}, final: {sarsa: [], q: []}};
    for (const alfa of ALFAS) {
      const rs = [];
      for (let r = 0; r < reps; r++) rs.push(repeticion({epsilon, decreciente: false, alfa, horas, semilla: semilla + r}));
      for (const m of ["sarsa", "q"]) {
        fila.opera2[m].push(100 * rs.filter((x) => x[m].politica === "opera en 2").length / reps);
        fila.online[m].push(media(rs.map((x) => x[m].online)));
        fila.final[m].push(media(rs.map((x) => x[m].final)));
      }
      hechas++;
      $("nota-barrido").textContent = `Calculando… ${hechas} de 36 celdas.`;
      await new Promise((res) => setTimeout(res, 0));
    }
    for (const k of Object.keys(fila)) for (const m of ["sarsa", "q"]) barrido[k][m].push(fila[k][m]);
  }
  $("nota-barrido").textContent = `Listo: ${reps} repeticiones de ${num(horas, 0)} horas por celda, semillas desde ${semilla} (${num((performance.now() - t0) / 1000, 1)} s).`;
  $("barrer").disabled = false;
  pintarBarrido();
}

function pintarBarrido() {
  if (!barrido) { for (const id of ["g-calor-s", "g-calor-q"]) $(id).innerHTML = `<p class="nota">Pulse «Calcular el barrido».</p>`; return; }
  const metrica = $("metrica").value, datos = barrido[metrica];
  const todos = [...datos.sarsa.flat(), ...datos.q.flat()].filter(Number.isFinite);
  const dominio = metrica === "opera2" ? [0, 100] : [Math.min(...todos), Math.max(...todos)];
  const formato = metrica === "opera2" ? (v) => num(v, 0) : (v) => num(v, 2);
  for (const [id, m] of [["g-calor-s", "sarsa"], ["g-calor-q", "q"]])
    mapaCalor($(id), {filas: EPS.map((e) => numCorto(e)), columnas: ALFAS.map((a) => numCorto(a)), valores: datos[m], formato, dominio,
      etiquetaFilas: "ε", etiquetaColumnas: "α (paso)"});
  $("nota-calor").innerHTML = metrica === "opera2"
    ? "Más oscuro: más semillas terminan operando en el ritmo medio. Según el punto fijo de SARSA, eso debería pasar desde ε = 0,16, y Q-learning nunca debería operar en 2. Dos cosas lo complican. Con α pequeño, la tabla empieza en cero y tarda muchas horas en llegar a sus valores, así que con pocas horas el resultado todavía no es el del límite. Con α grande, las estimaciones fluctúan alrededor de su punto fijo; cuando mantener y bajar en el ritmo 3 valen casi lo mismo, como pasa con ε cerca de 0,16 o muy pequeño, la parte voraz final depende de la suerte."
    : metrica === "online" ? "Más oscuro es mejor: más utilidad mientras se aprende, contando las exploraciones."
      : "Más oscuro es mejor: utilidad por hora de la parte voraz final si se dejara de explorar. El óptimo es 6.";
}

$("correr").addEventListener("click", correr);
$("barrer").addEventListener("click", barrer);
$("metrica").addEventListener("change", pintarBarrido);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

correr();
avisarAltura();
barrer();
