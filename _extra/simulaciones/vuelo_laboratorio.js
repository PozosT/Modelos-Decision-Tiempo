// vuelo_laboratorio.js — «Laboratorio: precios dinámicos de un vuelo» (capítulo 5, ejemplo 3).
import {generador, num, numCorto, avisarAltura} from "./comun.js";
import {induccionHaciaAtras, evaluarPolitica, modeloVuelo, umbralVuelo, simularVuelo} from "./mdp.js";
import {el, graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const AZUL = "#2a78d6", NARANJA = "#eb6834", VERDE = "#1baf7a";
const INICIAL = {llegada: 0.6, acepta: [0.4, 0.9], precios: [200, 120], cupos: 10, periodos: 40};
let datos = null, mod = null, res = null, sim = null;

const fija = (a) => Array.from({length: datos.periodos}, () => new Array(datos.cupos + 1).fill(a));
const leerSemilla = () => Math.max(Math.round(Number($("semilla").value) || 1), 1);

// ----------------------------------------------------------------------
// 1. El mapa
// ----------------------------------------------------------------------
function pintarMapa() {
  const cont = $("mapa"), T = datos.periodos, C = datos.cupos;
  cont.replaceChildren(); cont.classList.add("grafico");
  const ancho = Math.max(300, cont.clientWidth || 600), m = {izq: 44, der: 10, arr: 10, aba: 38};
  const celda = Math.min(28, (ancho - m.izq - m.der) / T), alto = m.arr + m.aba + Math.max(Math.min(22, 260 / C), 9) * C;
  const hC = (alto - m.arr - m.aba) / C, X = (t) => m.izq + celda * t, Y = (c) => m.arr + hC * (C - c);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Mapa de la política"}, cont);
  const info = document.createElement("div"); info.className = "info-cursor"; cont.appendChild(info);
  const u = umbralVuelo(mod);
  for (let t = 0; t < T; t++) for (let c = 1; c <= C; c++) {
    const a = res.politica[t][c];
    const r = el("rect", {x: X(t) + 0.5, y: Y(c) + 0.5, width: celda - 1, height: hC - 1, fill: a === 0 ? AZUL : NARANJA, "fill-opacity": a === 0 ? 0.75 : 0.3}, svg);
    r.addEventListener("pointermove", (ev) => {
      const d = res.V[t + 1][c] - res.V[t + 1][c - 1];
      info.innerHTML = `<div class="info-x">período ${t + 1}, ${c} ${c === 1 ? "cupo" : "cupos"}</div>Q(alto) = <b>${num(res.Q[t][c][0], 2)}</b><br>Q(bajo) = <b>${num(res.Q[t][c][1], 2)}</b><br>Δ = V<sub>${t + 2}</sub>(${c}) − V<sub>${t + 2}</sub>(${c - 1}) = ${num(d, 2)}` +
        (u !== null ? `<br>${d >= u ? "≥" : "&lt;"} umbral ${num(u, 2)}: precio ${a === 0 ? "alto" : "bajo"}` : "");
      info.style.display = "block";
      const caja = svg.getBoundingClientRect(), px = ((X(t) + celda) / ancho) * caja.width;
      info.style.left = px > caja.width * 0.6 ? `${px - info.offsetWidth - celda - 8}px` : `${px + 8}px`;
      info.style.top = `${(Y(c) / alto) * caja.height}px`;
    });
    r.addEventListener("pointerleave", () => { info.style.display = "none"; });
  }
  // Ejes
  const pasoT = T <= 12 ? 1 : T <= 30 ? 5 : 10, pasoC = C <= 10 ? 1 : 5;
  for (let t = 1; t <= T; t++) if (t === 1 || t % pasoT === 0) el("text", {x: X(t - 0.5), y: alto - m.aba + 14, "text-anchor": "middle", class: "marca"}, svg).textContent = t;
  for (let c = 1; c <= C; c++) if (c === 1 || c % pasoC === 0) el("text", {x: m.izq - 6, y: Y(c) + hC / 2 + 4, "text-anchor": "end", class: "marca"}, svg).textContent = c;
  el("text", {x: ancho - m.der, y: alto - 4, "text-anchor": "end", class: "etiqueta-eje"}, svg).textContent = `período (la salida es después del ${T})`;
  el("text", {x: 4, y: 10, class: "etiqueta-eje"}, svg).textContent = "cupos";
  // Camino de la temporada simulada
  if (sim) {
    const pts = [];
    sim.periodos.forEach((p, t) => { if (p.c > 0) pts.push([X(t + 0.5), Y(p.c) + hC / 2]); });
    if (sim.final === 0) { const tf = sim.periodos.findIndex((p) => p.c === 0); if (tf >= 0) pts.push([X(tf + 0.5), Y(0) + 4]); }
    el("polyline", {points: pts.map((p) => p.join(",")).join(" "), fill: "none", stroke: "#1a1a2e", "stroke-width": 2, "stroke-linejoin": "round"}, svg);
    sim.periodos.forEach((p, t) => { if (p.vende) el("circle", {cx: X(t + 0.5), cy: Y(p.c) + hC / 2, r: 3.5, fill: "#1a1a2e"}, svg); });
  }
  const ley = document.createElement("div"); ley.className = "leyenda";
  ley.innerHTML = `<span><span class="muestra" style="background:${AZUL};opacity:0.75"></span>precio alto (${numCorto(datos.precios[0], 2)})</span><span><span class="muestra" style="background:${NARANJA};opacity:0.3"></span>precio bajo (${numCorto(datos.precios[1], 2)})</span>` +
    (sim ? `<span><svg width="22" height="10"><line x1="1" x2="21" y1="5" y2="5" stroke="#1a1a2e" stroke-width="2"/></svg>cupos de la temporada simulada (punto: venta)</span>` : "");
  cont.insertBefore(ley, svg);
  // Lectura
  const ultimoAlto = [];
  for (let c = 1; c <= C; c++) {
    let ult = 0;
    for (let t = 0; t < T; t++) if (res.politica[t][c] === 0) ult = t + 1;
    ultimoAlto.push(ult);
  }
  const ejemplos = [...new Set([C, Math.ceil(C / 2), 1])].filter((c) => c >= 1);
  const frase = (c) => { const x = ultimoAlto[c - 1]; return x === 0 ? `con ${c} ${c === 1 ? "cupo" : "cupos"} cobra el bajo desde el comienzo` : x === T ? `con ${c} ${c === 1 ? "cupo" : "cupos"} cobra el alto hasta el final` : `con ${c} ${c === 1 ? "cupo" : "cupos"} cobra el alto hasta el período ${x}`; };
  $("lectura-mapa").innerHTML = enc("Lectura") + `q(alto) = ${numCorto(datos.llegada, 2)} · ${numCorto(datos.acepta[0], 2)} = ${numCorto(mod.q[0], 4)} y q(bajo) = ${numCorto(datos.llegada, 2)} · ${numCorto(datos.acepta[1], 2)} = ${numCorto(mod.q[1], 4)}. ` +
    (u !== null && mod.q[1] > mod.q[0]
      ? `El precio alto conviene cuando el valor marginal del cupo, Δ, es al menos (q<sub>b</sub> p<sub>b</sub> − q<sub>a</sub> p<sub>a</sub>) / (q<sub>b</sub> − q<sub>a</sub>) = ${num(u, 2)}. Δ crece cuando quedan pocos cupos o mucho tiempo, y por eso la frontera baja hacia la derecha: la aerolínea ${ejemplos.map(frase).join("; ")}.`
      : mod.q[1] <= mod.q[0] ? "El precio bajo no vende más que el alto, así que nunca conviene: todo el mapa es del precio alto." : "")
    + ` El ingreso esperado con ${C} ${C === 1 ? "cupo" : "cupos"} es V<sub>1</sub>(${C}) = ${num(res.V[0][C], 2)}.`;
}

// ----------------------------------------------------------------------
// 2. Temporadas de ventas
// ----------------------------------------------------------------------
function pintarTemporada() {
  sim = simularVuelo(res.politica, datos.cupos, generador(leerSemilla()), mod);
  pintarMapa();
  const cajas = sim.periodos.map((p, t) => {
    if (p.a === null) return `<span class="estado-caja terminal" title="período ${t + 1}: no quedan cupos" style="min-width:2.6em;font-weight:400">${t + 1}<br>—</span>`;
    const color = p.a === 0 ? AZUL : NARANJA;
    return `<span class="estado-caja" title="período ${t + 1}: ${p.c} cupos, precio ${p.a === 0 ? "alto" : "bajo"}, U = ${numCorto(p.u, 3)} ${p.vende ? "<" : "≥"} q = ${numCorto(mod.q[p.a], 3)}" style="min-width:2.6em;font-weight:400;border-color:${color};${p.vende ? `background:${p.a === 0 ? "#dbe8f8" : "#fbe1d6"}` : ""}">${t + 1}<br><span style="font-size:0.75em">${numCorto(p.u, 2)}${p.vende ? " ✓" : ""}</span></span>`;
  }).join("");
  $("periodos-temporada").innerHTML = cajas;
  const vendidos = datos.cupos - sim.final, altos = sim.periodos.filter((p) => p.vende && p.a === 0).length;
  // Muchas temporadas
  const n = Number($("temporadas").value), azar = generador(leerSemilla() + 1000);
  let suma = 0, suma2 = 0, vend = 0;
  for (let j = 0; j < n; j++) { const s = simularVuelo(res.politica, datos.cupos, azar, mod); suma += s.ingreso; suma2 += s.ingreso ** 2; vend += datos.cupos - s.final; }
  const media = suma / n, de = Math.sqrt(Math.max(suma2 / n - media ** 2, 0) * n / (n - 1));
  $("tabla-muchas").innerHTML = `<table class="tabla-config"><thead><tr><th></th><th>Ingreso</th><th>Cupos vendidos</th></tr></thead><tbody>` +
    `<tr><td>Esta temporada</td><td>${num(sim.ingreso, 0)}</td><td>${vendidos} de ${datos.cupos}</td></tr>` +
    `<tr><td>Promedio de ${num(n, 0)} temporadas</td><td>${num(media, 2)} ± ${num((1.96 * de) / Math.sqrt(n), 2)}</td><td>${num(vend / n, 2)}</td></tr>` +
    `<tr><td>Valor exacto, V<sub>1</sub>(${datos.cupos})</td><td>${num(res.V[0][datos.cupos], 2)}</td><td></td></tr></tbody></table>`;
  $("lectura-temporada").innerHTML = enc("Esta temporada") + `Cada caja es un período: arriba el número, abajo el U que se sorteó, con ✓ si hubo venta; el borde azul es el precio alto y el naranja, el bajo. Se vendieron ${vendidos} ${vendidos === 1 ? "cupo" : "cupos"}, ${altos} a precio alto, por ${num(sim.ingreso, 0)}. ` +
    "Una temporada puede quedar lejos del valor exacto; el promedio de muchas se acerca a él.";
}

// ----------------------------------------------------------------------
// 3. ¿Cuándo vale la pena?
// ----------------------------------------------------------------------
function pintarCupos() {
  const T = datos.periodos, maxC = 30, opt = [], alto = [], bajo = [];
  let mejor = {g: -Infinity, c: 0};
  for (let c = 1; c <= maxC; c++) {
    const md = modeloVuelo({...datos, cupos: c}), r = induccionHaciaAtras(md.matrices, md.retornos, md.contorno);
    const f = (a) => evaluarPolitica(md.matrices, md.retornos, md.contorno, Array.from({length: T}, () => new Array(c + 1).fill(a)))[0][c];
    const vo = r.V[0][c], va = f(0), vb = f(1);
    opt.push([c, vo]); alto.push([c, va]); bajo.push([c, vb]);
    const g = (vo - Math.max(va, vb)) / Math.max(va, vb, 1e-9);
    if (g > mejor.g) mejor = {g, c};
  }
  graficoLineas($("g-cupos"), {series: [{nombre: "Política óptima", color: AZUL, puntos: opt}, {nombre: `Siempre ${numCorto(datos.precios[0], 2)}`, color: NARANJA, guion: "6 4", puntos: alto}, {nombre: `Siempre ${numCorto(datos.precios[1], 2)}`, color: VERDE, guion: "6 4", puntos: bajo}],
    x: {etiqueta: `cupos disponibles ${T} ${T === 1 ? "período" : "períodos"} antes de la salida`, dominio: [1, maxC]}, y: {etiqueta: "Ingreso esperado", desdeCero: true}, formatoX: (v) => String(v), formatoY: (v, det) => (det ? num(v, 2) : num(v, 0)), alto: 230});
  $("lectura-cupos").innerHTML = enc("Lectura") + `Con pocos cupos basta un precio fijo, porque los cupos se venden de todas formas, y con muchos el otro, porque sobra capacidad. En medio, la flexibilidad paga: con ${T} ${T === 1 ? "período" : "períodos"}, el precio dinámico gana hasta ${num(100 * mejor.g, 1)} % sobre el mejor precio fijo, con ${mejor.c} ${mejor.c === 1 ? "cupo" : "cupos"}.`;
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function recalcular() {
  mod = modeloVuelo(datos);
  res = induccionHaciaAtras(mod.matrices, mod.retornos, mod.contorno);
  pintarTemporada(); pintarCupos();
}
function enlazar(id, fijar, formato = (v) => numCorto(v, 2)) {
  const e = $(id), mostrar = () => { $(id + "-valor").textContent = formato(Number(e.value)); };
  e.addEventListener("input", mostrar);
  e.addEventListener("change", () => { fijar(Number(e.value)); recalcular(); });
  return mostrar;
}
const mostrar = [
  enlazar("llegada", (v) => { datos.llegada = v; }), enlazar("acepta0", (v) => { datos.acepta[0] = v; }), enlazar("acepta1", (v) => { datos.acepta[1] = v; }),
  enlazar("cupos", (v) => { datos.cupos = v; }, String), enlazar("periodos", (v) => { datos.periodos = v; }, String),
];
for (const j of [0, 1]) $(`precio${j}`).addEventListener("change", () => { const v = Number($(`precio${j}`).value); if (Number.isFinite(v)) { datos.precios[j] = v; recalcular(); } });
function cargar() {
  datos = JSON.parse(JSON.stringify(INICIAL));
  $("llegada").value = datos.llegada; $("acepta0").value = datos.acepta[0]; $("acepta1").value = datos.acepta[1];
  $("precio0").value = datos.precios[0]; $("precio1").value = datos.precios[1]; $("cupos").value = datos.cupos; $("periodos").value = datos.periodos;
  mostrar.forEach((f) => f());
  recalcular();
}
$("restaurar").addEventListener("click", cargar);
$("semilla").addEventListener("change", pintarTemporada);
$("otra").addEventListener("click", () => { $("semilla").value = leerSemilla() + 1; pintarTemporada(); });
$("temporadas").addEventListener("change", pintarTemporada);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !res) return;
  anchoPrevio = window.innerWidth;
  pintarMapa(); pintarCupos();
});
if (window.parent === window) $("abrir").style.display = "none";

cargar();
avisarAltura();
