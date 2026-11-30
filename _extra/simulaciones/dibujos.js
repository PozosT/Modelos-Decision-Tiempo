// dibujos.js — piezas visuales de las simulaciones de aprendizaje por refuerzo:
// la barra del sorteo con el uniforme U, un histograma y la cadena de estados de un episodio.

import {el, marcasLineales} from "./graficos.js";
import {num, numCorto, intervalos} from "./comun.js";

/**
 * Barra del sorteo. El intervalo [0, 1) se parte en un tramo por resultado, de largo igual a su
 * probabilidad; U cae en uno de ellos y ese es el resultado. `elegido` resalta el tramo.
 */
export function barraSorteo(contenedor, {etiquetas, probabilidades, colores, u = null, elegido = null, alto = 96, marcas = []}) {
  contenedor.replaceChildren();
  contenedor.classList.add("grafico");
  const ancho = Math.max(260, contenedor.clientWidth || 520);
  const m = {izq: 14, der: 14, arr: 30, aba: 26};
  const X = (v) => m.izq + v * (ancho - m.izq - m.der);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Sorteo con un uniforme"}, contenedor);
  const tramos = intervalos(probabilidades);
  const yBarra = m.arr, hBarra = alto - m.arr - m.aba;
  tramos.forEach(([a, b], j) => {
    if (b - a <= 1e-12) return;
    const activo = elegido === j;
    el("rect", {x: X(a), y: yBarra, width: X(b) - X(a), height: hBarra, fill: colores[j % colores.length],
      "fill-opacity": activo ? 0.85 : elegido === null ? 0.35 : 0.18, stroke: "#fff", "stroke-width": 2}, svg);
    const t = el("text", {x: (X(a) + X(b)) / 2, y: yBarra + hBarra / 2 + 4, "text-anchor": "middle", class: "texto-tramo" + (activo ? " activo" : "")}, svg);
    t.textContent = (X(b) - X(a) > 70 ? `${etiquetas[j]}  (${numCorto(b - a, 3)})` : etiquetas[j]);
  });
  // Bordes de los tramos: las probabilidades acumuladas
  const bordes = [0, ...tramos.map(([, b]) => b)].filter((v, k, arr) => arr.indexOf(v) === k);
  for (const v of bordes) {
    el("line", {x1: X(v), x2: X(v), y1: yBarra + hBarra, y2: yBarra + hBarra + 5, class: "eje"}, svg);
    el("text", {x: X(v), y: yBarra + hBarra + 17, "text-anchor": "middle", class: "marca"}, svg).textContent = numCorto(v, 3);
  }
  // Varias marcas pequeñas (por ejemplo, un U por día de una trayectoria)
  marcas.forEach(({u: um, texto}, k) => {
    const x = X(um), fila = k % 2;
    el("line", {x1: x, x2: x, y1: yBarra - 3, y2: yBarra + hBarra, stroke: "#1a1a2e", "stroke-width": 1.5}, svg);
    el("text", {x, y: yBarra - 6 - 11 * fila, "text-anchor": "middle", class: "marca", style: "font-weight:650;fill:#1a1a2e"}, svg).textContent = texto;
  });
  if (u !== null && u !== undefined) {
    const x = X(u);
    el("line", {x1: x, x2: x, y1: yBarra - 6, y2: yBarra + hBarra, stroke: "#1a1a2e", "stroke-width": 2}, svg);
    el("path", {d: `M ${x - 6} ${yBarra - 14} L ${x + 6} ${yBarra - 14} L ${x} ${yBarra - 5} Z`, fill: "#1a1a2e"}, svg);
    const etiqueta = el("text", {x: Math.min(Math.max(x, 40), ancho - 40), y: yBarra - 18, "text-anchor": "middle", class: "texto-u"}, svg);
    etiqueta.textContent = `U = ${numCorto(u, 3)}`;
  }
  return svg;
}

/** Histograma de `valores` con líneas verticales de referencia [{x, texto, color, guion}]. */
export function histograma(contenedor, {valores, cajas = 24, referencias = [], etiquetaX = "", alto = 185, formatoX = (v) => num(v, 0), dominio = null}) {
  contenedor.replaceChildren();
  contenedor.classList.add("grafico");
  const ancho = Math.max(260, contenedor.clientWidth || 520);
  const m = {izq: 40, der: 12, arr: 8 + 13 * Math.max(referencias.length, 1), aba: 32};
  if (!valores.length) {
    const p = document.createElement("div");
    p.className = "nota";
    p.textContent = "Todavía no hay episodios completos.";
    contenedor.appendChild(p);
    return null;
  }
  let [x0, x1] = dominio || [Math.min(...valores, ...referencias.map((r) => r.x)), Math.max(...valores, ...referencias.map((r) => r.x))];
  if (x1 - x0 < 1e-9) { x0 -= 1; x1 += 1; }
  const paso = (x1 - x0) / cajas, cuentas = new Array(cajas).fill(0);
  for (const v of valores) cuentas[Math.min(cajas - 1, Math.max(0, Math.floor((v - x0) / paso)))]++;
  const yMax = Math.max(...cuentas, 1);
  const X = (v) => m.izq + ((v - x0) / (x1 - x0)) * (ancho - m.izq - m.der);
  const Y = (c) => alto - m.aba - (c / yMax) * (alto - m.arr - m.aba);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Histograma"}, contenedor);
  for (const v of marcasLineales(0, yMax, 3)) {
    el("line", {x1: m.izq, x2: ancho - m.der, y1: Y(v), y2: Y(v), class: "rejilla"}, svg);
    el("text", {x: m.izq - 6, y: Y(v) + 4, "text-anchor": "end", class: "marca"}, svg).textContent = num(v, 0);
  }
  cuentas.forEach((c, k) => {
    if (!c) return;
    el("rect", {x: X(x0 + k * paso) + 1, y: Y(c), width: Math.max(1, X(x0 + (k + 1) * paso) - X(x0 + k * paso) - 2), height: alto - m.aba - Y(c), fill: "#2a78d6", "fill-opacity": 0.7}, svg);
  });
  el("line", {x1: m.izq, x2: ancho - m.der, y1: alto - m.aba, y2: alto - m.aba, class: "eje"}, svg);
  for (const v of marcasLineales(x0, x1, Math.max(3, Math.floor(ancho / 90)))) {
    el("line", {x1: X(v), x2: X(v), y1: alto - m.aba, y2: alto - m.aba + 4, class: "eje"}, svg);
    el("text", {x: X(v), y: alto - m.aba + 15, "text-anchor": "middle", class: "marca"}, svg).textContent = formatoX(v);
  }
  if (etiquetaX) el("text", {x: ancho - m.der, y: alto - 3, "text-anchor": "end", class: "etiqueta-eje"}, svg).textContent = etiquetaX;
  referencias.forEach((r, k) => {
    const yTexto = 11 + 13 * k, derecha = X(r.x) > ancho * 0.7;
    el("line", {x1: X(r.x), x2: X(r.x), y1: yTexto + 3, y2: alto - m.aba, stroke: r.color || "#1a1a2e", "stroke-width": 2, "stroke-dasharray": r.guion || null}, svg);
    el("text", {x: X(r.x) + (derecha ? -4 : 4), y: yTexto, "text-anchor": derecha ? "end" : "start", class: "texto-referencia", fill: r.color || "#1a1a2e"}, svg).textContent = r.texto;
  });
  return svg;
}

/** Cadena de estados de un episodio en HTML: N →(10) N →(10) U … */
export function cadenaEpisodio(contenedor, pasos, nombres, {hasta = pasos.length, resaltarUltimo = true, terminal = null} = {}) {
  const partes = [];
  for (let k = 0; k < hasta; k++) {
    const p = pasos[k];
    partes.push(`<span class="estado-caja">${nombres[p.estado]}</span>`);
    partes.push(`<span class="flecha"><span class="r">${numCorto(p.retorno, 2)}</span>→</span>`);
  }
  if (hasta > 0) {
    const ult = pasos[hasta - 1].siguiente;
    partes.push(`<span class="estado-caja${resaltarUltimo ? " ultimo" : ""}${ult === terminal ? " terminal" : ""}">${nombres[ult]}</span>`);
  } else if (pasos.length) partes.push(`<span class="estado-caja ultimo">${nombres[pasos[0].estado]}</span>`);
  contenedor.innerHTML = partes.join("");
}

/**
 * Mapa de calor: una celda por (fila, columna) con su valor escrito. Escala secuencial de un solo
 * tono (azul claro a azul oscuro); `mayorEsMejor` decide si lo oscuro es el valor alto o el bajo.
 */
export function mapaCalor(contenedor, {filas, columnas, valores, formato = (v) => num(v, 2), etiquetaFilas = "", etiquetaColumnas = "", dominio = null, mayorEsMejor = true}) {
  contenedor.replaceChildren();
  contenedor.classList.add("grafico");
  const ancho = Math.max(260, contenedor.clientWidth || 360);
  const m = {izq: Math.max(58, 12 + 6.6 * Math.max(0, ...filas.map((f) => String(f).length))), der: 8, arr: 30, aba: 8};
  const celdaAlto = 30, alto = m.arr + m.aba + celdaAlto * filas.length;
  const celdaAncho = (ancho - m.izq - m.der) / columnas.length;
  const todos = valores.flat().filter((v) => v !== null && Number.isFinite(v));
  const [v0, v1] = dominio || [Math.min(...todos), Math.max(...todos)];
  const claro = [238, 243, 251], oscuro = [28, 79, 160];
  const color = (v) => {
    let f = v1 > v0 ? (v - v0) / (v1 - v0) : 0.5;
    if (!mayorEsMejor) f = 1 - f;
    f = Math.min(Math.max(f, 0), 1);
    return {fondo: `rgb(${claro.map((c, i) => Math.round(c + f * (oscuro[i] - c))).join(",")})`, oscuro: f > 0.55};
  };
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Mapa de calor"}, contenedor);
  el("text", {x: m.izq + (ancho - m.izq - m.der) / 2, y: 11, "text-anchor": "middle", class: "etiqueta-eje"}, svg).textContent = etiquetaColumnas;
  columnas.forEach((c, j) => { el("text", {x: m.izq + celdaAncho * (j + 0.5), y: m.arr - 5, "text-anchor": "middle", class: "marca"}, svg).textContent = c; });
  el("text", {x: 4, y: 11, class: "etiqueta-eje"}, svg).textContent = etiquetaFilas;
  filas.forEach((f, i) => {
    el("text", {x: m.izq - 6, y: m.arr + celdaAlto * (i + 0.5) + 4, "text-anchor": "end", class: "marca"}, svg).textContent = f;
    columnas.forEach((_, j) => {
      const v = valores[i] ? valores[i][j] : null;
      const x = m.izq + celdaAncho * j, y = m.arr + celdaAlto * i;
      if (v === null || !Number.isFinite(v)) {
        el("rect", {x: x + 1, y: y + 1, width: celdaAncho - 2, height: celdaAlto - 2, fill: "#f6f7f9"}, svg);
        return;
      }
      const c = color(v);
      el("rect", {x: x + 1, y: y + 1, width: celdaAncho - 2, height: celdaAlto - 2, fill: c.fondo, rx: 3}, svg);
      el("text", {x: x + celdaAncho / 2, y: y + celdaAlto / 2 + 4, "text-anchor": "middle", class: "marca", style: `fill:${c.oscuro ? "#ffffff" : "#1a1a2e"};font-weight:600`}, svg).textContent = formato(v);
    });
  });
  return svg;
}
