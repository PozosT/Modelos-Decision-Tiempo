// td_laboratorio.js — página «TD(0) frente a Monte Carlo: laboratorio» (capítulo 9, ejemplo 2).
import {num, numCorto, avisarAltura, percentil} from "./comun.js";
import {GAMMA, laboratorioTDMC} from "./mc_td.js";
import {graficoLineas, graficoPuntos} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const COLORES = ["#2a78d6", "#1baf7a", "#eda100", "#eb6834"];
let resultado = null, fijados = [];

function leer() {
  const alfas = [];
  for (const k of [1, 2, 3]) if ($(`usa${k}`).checked) alfas.push(Math.min(Math.max(Number($(`alfa${k}`).value) || 0.1, 0.001), 1));
  return {
    alfas,
    conMC: $("usaMC").checked,
    H: Math.min(Math.max(Math.round(Number($("H").value) || 40), 2), 400),
    V0: Number.isFinite(Number($("V0").value)) ? Number($("V0").value) : -20,
    dias: Math.min(Math.max(Math.round(Number($("dias").value) || 20000), 500), 100000),
    repeticiones: Math.min(Math.max(Math.round(Number($("reps").value) || 30), 2), 200),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function correr() {
  const par = leer();
  if (!par.alfas.length && !par.conMC) { $("nota").textContent = "Escoja al menos un método."; return; }
  const cada = Math.max(10, Math.round(par.dias / 200));
  const t0 = performance.now();
  resultado = {...laboratorioTDMC({...par, cada}), par};
  const ms = performance.now() - t0;
  $("nota").innerHTML = `${par.repeticiones} repeticiones de ${num(par.dias, 0)} días, con las semillas ${par.semilla} a ${par.semilla + par.repeticiones - 1} (${num(ms / 1000, 1)} s). ` +
    `El generador es distinto del de numpy, así que las cifras no son las del cuaderno, aunque las conclusiones coinciden.`;
  const sel = $("metodo"), previo = sel.value;
  sel.replaceChildren();
  resultado.metodos.forEach((m, k) => { const o = document.createElement("option"); o.value = k; o.textContent = m.nombre; sel.appendChild(o); });
  if (previo && Number(previo) < resultado.metodos.length) sel.value = previo;
  pintar();
}

function pintar() {
  if (!resultado) return;
  const {metodos, cada, exacto, par} = resultado;
  // Curvas de error con banda
  const series = metodos.map((m, k) => {
    const n = m.errores[0].length, puntos = [], banda = [];
    for (let j = 0; j < n; j++) {
      const vals = m.errores.map((e) => e[j]).sort((a, b) => a - b);
      const dia = (j + 1) * cada;
      puntos.push([dia, vals.reduce((a, b) => a + b, 0) / vals.length]);
      banda.push([dia, percentil(vals, 0.25), percentil(vals, 0.75)]);
    }
    return {nombre: m.nombre, color: COLORES[k % 4], puntos, banda};
  });
  graficoLineas($("g-error"), {
    series, alto: 260, x: {etiqueta: "días simulados", log: true, dominio: [cada, par.dias]}, y: {etiqueta: "Error (escala logarítmica)", log: true},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 1),
  });
  // Abanico de semillas para un método
  const k = Number($("metodo").value) || 0, m = metodos[k];
  const abanico = m.trayectoriasV0.map((tr, r) => ({nombre: `semilla ${par.semilla + r}`, color: COLORES[k % 4], ancho: 1, puntos: tr.map((v, j) => [(j + 1) * cada, v]).filter((p) => !(m.tipo === "mc" && p[1] === 0))}));
  abanico.push({nombre: "exacto", color: "#1a1a2e", guion: "5 4", ancho: 1.5, puntos: [[cada, exacto[0]], [par.dias, exacto[0]]]});
  graficoLineas($("g-abanico"), {
    series: abanico, alto: 230, leyenda: false, cursor: false, x: {etiqueta: "días simulados", log: true, dominio: [cada, par.dias]},
    y: {etiqueta: "Estimación de V(0)", dominio: [exacto[0] - 4, Math.max(exacto[0] + 4, m.tipo === "td" ? par.V0 + 0.5 : -Infinity)]}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0),
  });
  // Tabla
  $("tabla").innerHTML = metodos.map((mm, j) => {
    const f = mm.finales.map((V) => V[0]), media = f.reduce((a, b) => a + b, 0) / f.length;
    const sd = Math.sqrt(f.reduce((a, v) => a + (v - media) ** 2, 0) / f.length);
    const e = mm.errores.map((x) => x[x.length - 1]), em = e.reduce((a, b) => a + b, 0) / e.length;
    return `<tr><td><span class="muestra" style="background:${COLORES[j % 4]}"></span>${mm.nombre}</td><td>${num(media, 3)}</td><td>${num(sd, 3)}</td><td>${num(em, 3)}</td></tr>`;
  }).join("");
  const mc = metodos.find((x) => x.tipo === "mc");
  $("nota-tabla").innerHTML = `Valor exacto: V(0) = ${num(exacto[0], 3)}.` + (mc
    ? ` Monte Carlo corta cada episodio a los ${mc.H} días; lo que omite pesa a lo sumo 0,9<sup>${mc.H}</sup> ≈ ${num(GAMMA ** mc.H, 4)} veces el valor de seguir, unas ${num(GAMMA ** mc.H * Math.abs(exacto[0]), 2)} unidades, un sesgo que no baja con más días.`
    : "");
  pintarFijados();
}

function pintarFijados() {
  if (!fijados.length) {
    $("g-fijados").innerHTML = `<p class="nota">Todavía no hay configuraciones fijadas.</p>`;
    return;
  }
  graficoPuntos($("g-fijados"), {grupos: fijados, formato: (v) => num(v, 2), etiquetaX: "error final"});
}

$("correr").addEventListener("click", correr);
$("metodo").addEventListener("change", pintar);
$("fijar").addEventListener("click", () => {
  if (!resultado) return;
  const {metodos, par} = resultado;
  metodos.forEach((m, k) => {
    if (fijados.length >= 8) fijados.shift();
    const corto = m.tipo === "td" ? `TD α = ${numCorto(m.alfa)}` : `MC H = ${m.H}`;
    fijados.push({
      nombre: `${corto} · ${num(par.dias, 0)} d`,
      color: COLORES[k % 4],
      valores: m.errores.map((e, r) => ({valor: e[e.length - 1], etiqueta: `semilla ${par.semilla + r}`})),
    });
  });
  pintarFijados();
});
$("borrar").addEventListener("click", () => { fijados = []; pintarFijados(); });
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

correr();
avisarAltura();
