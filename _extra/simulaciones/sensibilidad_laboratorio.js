// sensibilidad_laboratorio.js — laboratorio «¿Cuándo cambia la política óptima?» (capítulo 6).
import {numCorto, avisarAltura} from "./comun.js";
import {iteracionPolitica, iteracionValor, cadenaDePolitica, modeloTransformador, modeloFerreteria, resumenFerreteria, umbralTransformador,
  TRANSFORMADOR, FERRETERIA} from "./mdp_infinito.js";
import {estacionaria} from "./cadenas.js";
import {vectorValido} from "./mdp.js";
import {dibujarGrafo, editorVector} from "./grafo.js";
import {graficoLineas, el} from "./graficos.js";
import {COLOR_A, DISPOSICION_TRAFO} from "./panel_mdp_infinito.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const RELLENO = ["#a9c9ef", "#f6bfa6", "#a3dfc8", "#f5d98f", "#cdbbe9", "#c9c7c1", "#efb3c8", "#b0dbe5"];
const GRIS = "#52514e";

let caso = "transformador", datos = null, valido = true;

// ----------------------------------------------------------------------
// Los dos ejemplos: qué datos van en los ejes del mapa y cómo se lee cada política
// ----------------------------------------------------------------------
const EJEMPLOS = {
  transformador: {
    iniciales: () => ({...TRANSFORMADOR, utilidades: [...TRANSFORMADOR.utilidades], deterioro: TRANSFORMADOR.deterioro.map((f) => [...f])}),
    modelo: (d) => modeloTransformador(d),
    ejeX: {clave: "costoMantenimiento", nombre: "Costo del mantenimiento", min: 0, max: 20, paso: 0.5},
    ejeY: {clave: "gamma", nombre: "Factor de descuento γ", min: 0.5, max: 0.99, paso: 0.01},
    inicial: [0, 0, 0, 1], referencia: [0, 0, 0, 1], nombreReferencia: "operar hasta que falla",
    estados: ["0 (nuevo)", "1 (leve)", "2 (alto)", "3 (fallado)"],
    accion: (a) => (a === 0 ? "O" : "M"),
    etiqueta(p) {
      const u = umbralTransformador(p), umbral = [0, 1, 2].every((s) => p[s] === (s >= u ? 1 : 0));
      if (!umbral) return {orden: 10, texto: `(${p.map(this.accion).join(", ")})`};
      return {orden: u, texto: ["mantenimiento en todos los estados", "mantenimiento desde el desgaste leve", "mantenimiento solo con desgaste alto", "nunca mantenimiento: operar hasta que falla"][u] + ` (${p.map(this.accion).join(", ")})`};
    },
  },
  ferreteria: {
    iniciales: () => ({...FERRETERIA, demanda: [...FERRETERIA.demanda]}),
    modelo: (d) => modeloFerreteria(d),
    ejeX: {clave: "costoFaltante", nombre: "Costo por venta perdida", min: 0, max: 12, paso: 0.25},
    ejeY: {clave: "costoBodega", nombre: "Costo por unidad guardada", min: 0, max: 3, paso: 0.1},
    inicial: [3, 0, 0, 0], referencia: [3, 0, 0, 0], nombreReferencia: "con (3, 0, 0, 0)",
    estados: ["0", "1", "2", "3"],
    accion: (a) => String(a),
    etiqueta(p) {
      const y = p[0], hasta = p.every((a, s) => (s < y ? s + a === y : a === 0));
      return {orden: hasta ? y : 10 + p.reduce((t, a) => t * 4 + a, 0), texto: hasta ? (y === 0 ? "no pedir nunca (0, 0, 0, 0)" : y === 1 ? "pedir 1 unidad solo con la bodega vacía (1, 0, 0, 0)" : `completar ${y} unidades cuando hay menos de ${y} (${p.join(", ")})`) : `(${p.join(", ")})`};
    },
  },
};
const ej = () => EJEMPLOS[caso];

// ----------------------------------------------------------------------
// Controles
// ----------------------------------------------------------------------
const deslizador = (id, rotulo, min, max, paso, valor, ancho = 170) =>
  `<div class="control" style="min-width:${ancho}px"><label for="${id}">${rotulo}: <span class="valor" id="${id}-valor"></span></label><input type="range" id="${id}" min="${min}" max="${max}" step="${paso}" value="${valor}"></div>`;
function enlazar(id, fijar, alCambiar, formato = (v) => numCorto(v, 2)) {
  const e = $(id), mostrar = () => { $(id + "-valor").textContent = formato(Number(e.value)); };
  mostrar();
  e.addEventListener("input", mostrar);
  e.addEventListener("change", () => { fijar(Number(e.value)); alCambiar(); });
}
function construirParametros() {
  const d = datos, p = $("parametros"), X = ej().ejeX, Y = ej().ejeY;
  const ejes = deslizador("eje-x", X.nombre + " (eje horizontal)", X.min, X.max, X.paso, d[X.clave], 230) + deslizador("eje-y", Y.nombre + " (eje vertical)", Y.min, Y.max, Y.paso, d[Y.clave], 230);
  if (caso === "transformador") {
    p.innerHTML = ejes + deslizador("c-rep", "Costo de la reparación", 0, 40, 0.5, d.costoReparacion) +
      deslizador("p13", "Falla desde 1", 0, 0.5, 0.05, d.deterioro[1][3], 140) + deslizador("p23", "Falla desde 2", 0, 1, 0.05, d.deterioro[2][3], 140);
    enlazar("c-rep", (v) => { d.costoReparacion = v; }, todo);
    enlazar("p13", (v) => { const D = d.deterioro[1]; d.deterioro[1] = [0, 1 - D[2] - v, D[2], v]; }, todo);
    enlazar("p23", (v) => { d.deterioro[2] = [0, 0, 1 - v, v]; }, todo);
  } else {
    p.innerHTML = ejes + `<div class="control"><label>Probabilidad de cada demanda</label><div id="ed-demanda"></div></div>` +
      `<div class="control"><label for="c-pedido">Costo por unidad pedida</label><input type="number" id="c-pedido" value="${d.costoPedido}" step="0.5" style="width:80px"></div>` +
      deslizador("gamma", "Factor de descuento γ", 0.5, 0.99, 0.01, d.gamma);
    editorVector($("ed-demanda"), {p: d.demanda, etiquetas: ["0", "1", "2"], alCambiar: (v) => { d.demanda = v; todo(); }});
    $("c-pedido").addEventListener("change", () => { const v = Number($("c-pedido").value); if (Number.isFinite(v)) { d.costoPedido = v; todo(); } });
    enlazar("gamma", (v) => { d.gamma = v; }, todo);
  }
  enlazar("eje-x", (v) => { d[X.clave] = v; }, punto);
  enlazar("eje-y", (v) => { d[Y.clave] = v; }, punto);
}
function fijarPunto(x, y) {
  const X = ej().ejeX, Y = ej().ejeY;
  datos[X.clave] = x; datos[Y.clave] = y;
  $("eje-x").value = String(x); $("eje-y").value = String(y);
  $("eje-x").dispatchEvent(new Event("input")); $("eje-y").dispatchEvent(new Event("input"));
  punto();
}

// ----------------------------------------------------------------------
// 1. El mapa
// ----------------------------------------------------------------------
let rejilla = null;
const valores = (e) => { const r = []; for (let v = e.min; v <= e.max + 1e-9; v += e.paso) r.push(Math.round(v / e.paso) * e.paso); return r.map((v) => +v.toFixed(4)); };
function calcularMapa() {
  const X = ej().ejeX, Y = ej().ejeY, xs = valores(X), ys = valores(Y), celdas = [], categorias = new Map();
  for (const y of ys) for (const x of xs) {
    const mod = ej().modelo({...datos, [X.clave]: x, [Y.clave]: y}), p = iteracionPolitica(mod.matrices, mod.retornos, mod.gamma, ej().inicial).politica;
    const clave = p.join(",");
    if (!categorias.has(clave)) categorias.set(clave, {p, ...ej().etiqueta(p)});
    celdas.push({x, y, clave});
  }
  [...categorias.values()].sort((a, b) => a.orden - b.orden).forEach((c, i) => { c.color = RELLENO[i % RELLENO.length]; });
  rejilla = {xs, ys, celdas, categorias};
}
function pintarMapa() {
  const cont = $("mapa"); cont.replaceChildren(); cont.classList.add("grafico");
  const {xs, ys, celdas, categorias} = rejilla, X = ej().ejeX, Y = ej().ejeY;
  const ancho = Math.max(300, cont.clientWidth || 600), alto = Math.min(360, Math.max(240, ancho * 0.5)), m = {izq: 52, der: 12, arr: 22, aba: 38};
  const dx = (ancho - m.izq - m.der) / xs.length, dy = (alto - m.arr - m.aba) / ys.length;
  const Xp = (v) => m.izq + ((v - X.min) / X.paso + 0.5) * dx, Yp = (v) => alto - m.aba - ((v - Y.min) / Y.paso + 0.5) * dy;
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Mapa de la política óptima"}, cont);
  for (const c of celdas) {
    const r = el("rect", {x: Xp(c.x) - dx / 2, y: Yp(c.y) - dy / 2, width: dx + 0.4, height: dy + 0.4, fill: categorias.get(c.clave).color, style: "cursor:pointer"}, svg);
    el("title", {}, r).textContent = `${X.nombre}: ${numCorto(c.x, 2)}; ${Y.nombre}: ${numCorto(c.y, 2)}\n${categorias.get(c.clave).texto}`;
    r.addEventListener("click", () => fijarPunto(c.x, c.y));
  }
  const g = el("g", {class: "ejes"}, svg), cada = (lista, n) => lista.filter((_, i) => i % Math.ceil(lista.length / n) === 0);
  for (const v of cada(xs, Math.floor(ancho / 70))) { el("line", {x1: Xp(v), x2: Xp(v), y1: alto - m.aba, y2: alto - m.aba + 4, class: "eje"}, g); el("text", {x: Xp(v), y: alto - m.aba + 16, "text-anchor": "middle", class: "marca"}, g).textContent = numCorto(v, 2); }
  for (const v of cada(ys, 6)) { el("line", {x1: m.izq - 4, x2: m.izq, y1: Yp(v), y2: Yp(v), class: "eje"}, g); el("text", {x: m.izq - 6, y: Yp(v) + 4, "text-anchor": "end", class: "marca"}, g).textContent = numCorto(v, 2); }
  el("text", {x: ancho - m.der, y: alto - 3, "text-anchor": "end", class: "etiqueta-eje"}, g).textContent = X.nombre;
  el("text", {x: 4, y: 12, class: "etiqueta-eje"}, g).textContent = Y.nombre;
  // Punto escogido y punto del libro
  const libro = ej().iniciales();
  el("circle", {cx: Xp(libro[X.clave]), cy: Yp(libro[Y.clave]), r: 5, fill: "none", stroke: GRIS, "stroke-width": 1.5, "stroke-dasharray": "2 2"}, svg);
  el("circle", {cx: Xp(datos[X.clave]), cy: Yp(datos[Y.clave]), r: 6.5, fill: "#1f1e1c", stroke: "#fff", "stroke-width": 2, "pointer-events": "none"}, svg);
  const ley = document.createElement("div");
  ley.className = "leyenda"; ley.style.marginTop = "4px";
  ley.innerHTML = [...categorias.values()].sort((a, b) => a.orden - b.orden).map((c) => `<span><span class="muestra" style="background:${c.color};border:1px solid #c9c7c1"></span>${c.texto}</span>`).join("") +
    `<span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="#1f1e1c"/></svg>el punto escogido</span><span><svg width="14" height="14"><circle cx="7" cy="7" r="5" fill="none" stroke="${GRIS}" stroke-dasharray="2 2"/></svg>los datos del libro</span>`;
  cont.appendChild(ley);
  $("nota-mapa").textContent = `Cada casilla es una combinación de ${X.nombre.toLowerCase()} y ${Y.nombre.toLowerCase()}; su color es la política óptima, calculada con la iteración de política. Haga clic en una casilla (o use los dos primeros deslizadores) para escoger el punto de la sección 2.`;
  $("lectura-mapa").innerHTML = enc("Lectura") + lecturaMapa();
}
function lecturaMapa() {
  const {xs, ys, celdas, categorias} = rejilla, X = ej().ejeX, Y = ej().ejeY, n = categorias.size;
  if (n === 1) return `Con estos datos la política óptima es la misma en todo el mapa: ${[...categorias.values()][0].texto}.`;
  // Fronteras sobre la fila del punto escogido (y) y sobre la columna (x)
  const yFila = ys.reduce((a, b) => (Math.abs(b - datos[Y.clave]) < Math.abs(a - datos[Y.clave]) ? b : a)), fila = celdas.filter((c) => c.y === yFila);
  const cambios = [];
  for (let i = 1; i < fila.length; i++) if (fila[i].clave !== fila[i - 1].clave) cambios.push(`en ${numCorto(fila[i].x, 2)} pasa a «${categorias.get(fila[i].clave).texto}»`);
  const base = `El mapa tiene ${n} políticas distintas. Con ${Y.nombre.toLowerCase()} = ${numCorto(yFila, 2)}, si se mueve ${X.nombre.toLowerCase()} de ${numCorto(X.min, 2)} a ${numCorto(X.max, 2)}, la política empieza en «${categorias.get(fila[0].clave).texto}»${cambios.length ? " y " + cambios.join("; ") : " y no cambia"}. `;
  if (caso === "transformador") return base + "Las fronteras se inclinan: con un γ mayor, el futuro pesa más y el mantenimiento conviene aunque cueste más, porque protege más meses de utilidad.";
  return base + "Cuando perder una venta sale caro frente a guardar una unidad, conviene tener más inventario; cuando guardar sale caro, conviene arriesgarse a perder ventas.";
}

// ----------------------------------------------------------------------
// 2. El punto escogido
// ----------------------------------------------------------------------
function resumen(mod, politica) {
  const P = cadenaDePolitica(mod.matrices, politica), pi = estacionaria(P).pi;
  if (!pi) return null;
  const promedio = pi.reduce((t, p, s) => t + p * mod.retornos[s][politica[s]], 0);
  return {P, pi, promedio, ...(caso === "ferreteria" ? resumenFerreteria(mod, politica, pi) : {})};
}
function punto() {
  if (!valido) return;
  const mod = ej().modelo(datos), sol = iteracionPolitica(mod.matrices, mod.retornos, mod.gamma, ej().inicial), p = sol.politica;
  const r = resumen(mod, p), ref = resumen(mod, ej().referencia), Vref = iteracionPolitica(mod.matrices, mod.retornos, mod.gamma, ej().referencia).pasos[0].V;
  const et = ej().etiqueta(p), nombres = ej().estados;
  const promedioTxt = (x) => (caso === "ferreteria" ? numCorto(-x.promedio, 4) : numCorto(x.promedio, 4));
  $("indicadores").innerHTML =
    `<div class="indicador"><div class="nombre">Política óptima</div><div class="cifra">(${p.map(ej().accion).join(", ")})</div><div class="detalle">${et.texto.replace(/ \(.*\)$/, "")}</div></div>` +
    `<div class="indicador"><div class="nombre">V*(0), valor descontado</div><div class="cifra">${numCorto(sol.V[0], 3)}</div><div class="detalle">${ej().nombreReferencia}: ${numCorto(Vref[0], 3)}</div></div>` +
    `<div class="indicador"><div class="nombre">${caso === "ferreteria" ? "Costo medio por día" : "Utilidad media por mes"}</div><div class="cifra">${r ? promedioTxt(r) : "—"}</div><div class="detalle">${ref ? `${ej().nombreReferencia}: ${promedioTxt(ref)}` : ""}</div></div>`;
  const tam = r ? r.pi : null;
  dibujarGrafo($("grafo-punto"), r ? r.P : cadenaDePolitica(mod.matrices, p), {nombres: mod.estados, tamanos: tam,
    arcosResaltados: p.flatMap((a, i) => mod.matrices[a][i].map((v, j) => (v > 1e-12 ? [i, j, COLOR_A[a % COLOR_A.length]] : null)).filter(Boolean)),
    ...(caso === "transformador" ? DISPOSICION_TRAFO : {lineal: true})});
  $("nota-grafo-punto").textContent = "La cadena de Markov de la política óptima; el color de cada flecha es la decisión del estado de donde sale, y el tamaño de cada nodo, la fracción de los períodos que se pasa en él a la larga (la distribución estacionaria de la primera parte del libro).";
  let h = `<table class="tabla-traza compacta"><thead><tr><th>s</th><th>π*(s)</th><th>V*(s)</th><th>fracción del tiempo</th><th>con «${caso === "ferreteria" ? "(3, 0, 0, 0)" : "(O, O, O, M)"}»</th></tr></thead><tbody>`;
  for (let s = 0; s < mod.estados.length; s++) {
    h += `<tr><td>${nombres[s]}</td><td style="color:${COLOR_A[p[s] % COLOR_A.length]};font-weight:650">${ej().accion(p[s])}</td><td>${numCorto(sol.V[s], 4)}</td><td>${r ? numCorto(r.pi[s], 4) : "—"}</td><td>${ref ? numCorto(ref.pi[s], 4) : "—"}</td></tr>`;
  }
  $("tabla-punto").innerHTML = h + "</tbody></table>";
  let txt;
  if (!r || !ref) txt = "La cadena de esta política tiene más de una clase cerrada: el promedio a la larga depende de dónde empiece.";
  else if (caso === "transformador") {
    const mant = [0, 1, 2].reduce((t, s) => t + (p[s] === 1 ? r.pi[s] : 0), 0);
    txt = `Con la política óptima el transformador falla en ${numCorto(100 * r.pi[3], 2)} % de los meses y recibe mantenimiento preventivo en ${numCorto(100 * mant, 2)} %; deja ${numCorto(r.promedio, 3)} por mes en promedio. ` +
      `Si se opera hasta que falla, falla en ${numCorto(100 * ref.pi[3], 2)} % de los meses y deja ${numCorto(ref.promedio, 3)}. La política óptima maximiza el valor descontado, no el promedio por mes; con γ cerca de 1 los dos criterios coinciden.`;
  } else {
    txt = `Con la política óptima la tienda pierde al menos una venta en ${numCorto(100 * r.perdida, 2)} % de los días y gasta ${numCorto(r.costo, 4)} por día en promedio. ` +
      `Con (3, 0, 0, 0), la de la primera parte, pierde ventas en ${numCorto(100 * ref.perdida, 2)} % de los días y gasta ${numCorto(ref.costo, 4)}.`;
  }
  $("lectura-punto").innerHTML = enc("Lectura") + txt;
  pintarMapa();
  costoComputo();
}

// ----------------------------------------------------------------------
// 3. Iteraciones según γ
// ----------------------------------------------------------------------
let costoDe = null;
function costoComputo() {
  const clave = JSON.stringify({...datos, gamma: 0, caso});
  const gammas = [0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98, 0.99];
  if (!costoDe || costoDe.clave !== clave) {
    costoDe = {clave, filas: gammas.map((g) => {
      const mod = ej().modelo({...datos, gamma: g});
      return {g, vi: iteracionValor(mod.matrices, mod.retornos, g, 0.01).historia.length - 1, pi: iteracionPolitica(mod.matrices, mod.retornos, g, ej().inicial).pasos.length};
    })};
  }
  const f = costoDe.filas;
  const graf = graficoLineas($("g-iteraciones"), {series: [
    {nombre: "Iteración de valor (ε = 0,01)", color: COLOR_A[0], puntos: f.map((x) => [x.g, x.vi])},
    {nombre: "Iteración de política", color: COLOR_A[1], puntos: f.map((x) => [x.g, x.pi])},
    {nombre: "log(umbral) / log γ", color: GRIS, guion: "5 4", ancho: 1.5, puntos: f.map((x) => [x.g, Math.log(0.01 * (1 - x.g) / (2 * x.g)) / Math.log(x.g)])}],
  x: {etiqueta: "factor de descuento γ", dominio: [0.5, 0.99]}, y: {etiqueta: "Iteraciones hasta parar (escala logarítmica)", log: true},
  formatoX: (v) => numCorto(v, 2), formatoY: (v) => numCorto(v, 1), alto: 230});
  graf.marcarX(datos.gamma);
  const ult = f[f.length - 1], pri = f[0];
  $("lectura-costo").innerHTML = enc("Lectura") + `La iteración de valor pasa de ${pri.vi} iteraciones con γ = 0,5 a ${ult.vi} con γ = 0,99, porque el error solo se multiplica por γ en cada una: hace falta del orden de log(umbral)/log γ iteraciones, que crece como 1/(1 − γ). ` +
    `La iteración de política necesita entre ${Math.min(...f.map((x) => x.pi))} y ${Math.max(...f.map((x) => x.pi))} en todo el rango, aunque cada una cuesta más: resolver un sistema de ${caso === "ferreteria" ? datos.capacidad + 1 : 4} ecuaciones.`;
}

// ----------------------------------------------------------------------
// Recalcular
// ----------------------------------------------------------------------
function todo() {
  valido = caso === "ferreteria" ? vectorValido(datos.demanda) : datos.deterioro[1][1] >= -1e-12;
  if (!valido) {
    ["mapa", "grafo-punto", "tabla-punto", "g-iteraciones"].forEach((id) => $(id).replaceChildren());
    $("lectura-mapa").innerHTML = enc("Datos no válidos") + "Las probabilidades deben sumar 1."; $("lectura-punto").innerHTML = ""; $("lectura-costo").innerHTML = ""; $("indicadores").innerHTML = "";
    return;
  }
  costoDe = null;
  calcularMapa();
  punto();
}
function cargar() {
  caso = $("caso").value; datos = ej().iniciales();
  construirParametros();
  todo();
}
$("caso").addEventListener("change", cargar);
$("restaurar").addEventListener("click", cargar);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido) return;
  anchoPrevio = window.innerWidth;
  punto();
});
if (window.parent === window) $("abrir").style.display = "none";

cargar();
avisarAltura();
