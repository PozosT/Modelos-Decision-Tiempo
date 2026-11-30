// rollout_laboratorio.js — página «Rollout por simulación: laboratorio» (capítulo 8, ejemplo 3).
import {num, avisarAltura} from "./comun.js";
import {laboratorioRollout, referencias2} from "./hr_rollout.js";
import {graficoPuntos} from "./graficos.js";
import {mapaCalor} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const COLORES = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"];
const REF = referencias2();
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const VBASE = media(REF.Vbase), VROLL = media(REF.Vrollout), VOPT = media(REF.Vopt);
const MS = [2, 5, 10, 20, 50, 100], HS = [2, 5, 10, 20, 30, 50];

let comunes = true, fijados = [], barrido = null;

function leer() {
  return {
    M: Math.min(Math.max(Math.round(Number($("M").value) || 20), 1), 500),
    H: Math.min(Math.max(Math.round(Number($("H").value) || 30), 1), 100),
    repeticiones: Math.min(Math.max(Math.round(Number($("reps").value) || 10), 1), 100),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function correr() {
  const par = leer(), t0 = performance.now();
  const {res} = laboratorioRollout({...par, comunes});
  if (fijados.length >= 6) fijados.shift();
  fijados.push({par: {...par, comunes}, res, nombre: `M = ${par.M}, H = ${par.H}, ${comunes ? "comunes" : "indep."}`});
  $("nota").textContent = `${par.repeticiones} políticas con las semillas ${par.semilla} a ${par.semilla + par.repeticiones - 1} (${num((performance.now() - t0) / 1000, 1)} s). Cambie los parámetros y corra otra vez para comparar.`;
  pintar();
}

function pintar() {
  if (!fijados.length) {
    $("g-valores").innerHTML = `<p class="nota">Todavía no hay configuraciones.</p>`;
    $("tabla").innerHTML = "";
  } else {
    graficoPuntos($("g-valores"), {
      grupos: fijados.map((f, k) => ({nombre: f.nombre, color: COLORES[k % 4], valores: f.res.map((r, i) => ({valor: r.valor, etiqueta: `semilla ${f.par.semilla + i}`}))})),
      formato: (v) => num(v, 1), etiquetaX: "valor medio de la política",
      referencias: [{x: VBASE, texto: "base"}, {x: VROLL, texto: "rollout exacto"}, {x: VOPT, texto: "óptima"}],
    });
    $("tabla").innerHTML = fijados.map((f, k) => {
      const valores = f.res.map((r) => r.valor), aciertos = f.res.map((r) => r.aciertos);
      return `<tr><td><span class="muestra" style="background:${COLORES[k % 4]}"></span>${f.nombre}</td><td>${num(media(valores), 2)}</td><td>${num(Math.min(...valores), 2)}</td><td>${num(100 * media(aciertos), 1)} %</td></tr>`;
    }).join("");
  }
  $("nota-tabla").innerHTML = `Referencias, con el modelo: política base ${num(VBASE, 2)}, rollout exacto ${num(VROLL, 2)} y óptima ${num(VOPT, 2)}. El rollout exacto mejora la base; un rollout con estimaciones ruidosas puede quedar por debajo de ella.`;
  pintarBarrido();
}

async function barrer() {
  const reps = Math.min(Math.max(Math.round(Number($("reps-barrido").value) || 5), 1), 30);
  const semilla = Math.max(Math.round(Number($("semilla").value) || 1), 1);
  $("barrer").disabled = true;
  barrido = {valor: {true: [], false: []}, aciertos: {true: [], false: []}};
  const total = 2 * MS.length * HS.length;
  let hechas = 0;
  const t0 = performance.now();
  for (const c of [true, false]) {
    for (const M of MS) {
      const filaV = [], filaA = [];
      for (const H of HS) {
        const {res} = laboratorioRollout({M, H, comunes: c, repeticiones: reps, semilla});
        filaV.push(media(res.map((r) => r.valor)));
        filaA.push(100 * media(res.map((r) => r.aciertos)));
        hechas++;
        $("nota-barrido").textContent = `Calculando… ${hechas} de ${total} celdas.`;
        await new Promise((r) => setTimeout(r, 0));
      }
      barrido.valor[c].push(filaV);
      barrido.aciertos[c].push(filaA);
    }
  }
  $("nota-barrido").textContent = `Listo: ${reps} ${reps === 1 ? "repetición" : "repeticiones"} por celda, semillas desde ${semilla} (${num((performance.now() - t0) / 1000, 1)} s).`;
  $("barrer").disabled = false;
  pintarBarrido();
}

function pintarBarrido() {
  if (!barrido) {
    for (const id of ["g-calor-c", "g-calor-i"]) $(id).innerHTML = `<p class="nota">Pulse «Calcular el barrido».</p>`;
    return;
  }
  const metrica = $("metrica").value, datos = barrido[metrica];
  const todos = [...datos.true.flat(), ...datos.false.flat()];
  const dominio = [Math.min(...todos), Math.max(...todos)];
  const formato = metrica === "valor" ? (v) => num(v, 1) : (v) => num(v, 0);
  for (const [id, c] of [["g-calor-c", true], ["g-calor-i", false]])
    mapaCalor($(id), {filas: MS.map(String), columnas: HS.map(String), valores: datos[c], formato, dominio, etiquetaFilas: "M", etiquetaColumnas: "H (días por trayectoria)"});
}

const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
$("comunes").addEventListener("click", () => { comunes = true; fijar(["comunes", "independientes"], "comunes"); });
$("independientes").addEventListener("click", () => { comunes = false; fijar(["comunes", "independientes"], "independientes"); });
$("correr").addEventListener("click", correr);
$("borrar").addEventListener("click", () => { fijados = []; pintar(); });
$("barrer").addEventListener("click", barrer);
$("metrica").addEventListener("change", pintarBarrido);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

correr();
avisarAltura();
barrer();
