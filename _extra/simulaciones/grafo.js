// grafo.js — diagrama de transición de una cadena de Markov en SVG (hasta 8 estados) y editor de la matriz.
import {el} from "./graficos.js";
import {num, numCorto} from "./comun.js";

export const MAX_GRAFO = 8;
export const COLORES_CLASE = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#8a63d2", "#52514e", "#d6457a", "#3a9fb5"];
const positivo = (v) => v > 1e-12;
/** Luminancia relativa aproximada de un color #rrggbb, para escoger texto blanco u oscuro. */
function luminancia(hex) {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return 1;
  const [r, g, b] = [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** ¿Las transiciones solo van al vecino (nacimiento y muerte)? Entonces conviene dibujar en línea. */
function esDeVecinos(P) {
  return P.every((f, i) => f.every((v, j) => !positivo(v) || Math.abs(i - j) <= 1));
}

/**
 * Dibuja el grafo de P. Opciones:
 * - nombres: etiquetas de los estados; colores: relleno de cada nodo; tamanos: π_j para escalar los nodos;
 * - activo: estado que se ilumina; arco: [i, j] que se resalta; arcosResaltados: lista de [i, j, color];
 * - atenuados: estados que se dibujan pálidos; etiquetas: mostrar p_ij sobre los arcos;
 * - alPulsar(i): función al hacer clic en un nodo;
 * - posiciones: [[x, y], …] con x, y entre 0 y 1, para fijar dónde va cada nodo; proporcion: alto / ancho del dibujo;
 * - maximo: número máximo de estados que se dibujan (por omisión, MAX_GRAFO);
 * - lineal: dibujar los estados en línea aunque haya saltos (los arcos largos se curvan).
 * Devuelve el SVG o null si hay demasiados estados.
 */
export function dibujarGrafo(contenedor, P, opciones = {}) {
  const m = P.length, {nombres = P.map((_, i) => String(i)), colores = null, tamanos = null, activo = null, arco = null,
    arcosResaltados = [], atenuados = [], etiquetas = true, alPulsar = null, marcas = {}, posiciones = null, proporcion = 0.62, maximo = MAX_GRAFO, lineal = false} = opciones;
  contenedor.replaceChildren();
  contenedor.classList.add("grafico");
  if (m > maximo) {
    const p = document.createElement("p");
    p.className = "nota";
    p.textContent = `Con ${m} estados el diagrama no se lee bien; la matriz basta.`;
    contenedor.appendChild(p);
    return null;
  }
  const ancho = Math.max(280, contenedor.clientWidth || 360);
  const enLinea = !posiciones && (lineal || m <= 2 || esDeVecinos(P));
  const alto = posiciones ? Math.round(Math.min(380, ancho * proporcion)) : enLinea ? 190 : Math.min(360, Math.max(260, ancho * 0.86));
  const radio = (i) => (tamanos ? 11 + 22 * Math.sqrt(Math.max(tamanos[i], 0)) : 19);
  const pos = [];
  if (posiciones) {
    for (let i = 0; i < m; i++) pos.push([40 + posiciones[i][0] * (ancho - 80), 30 + posiciones[i][1] * (alto - 60)]);
  } else if (enLinea) {
    const paso = (ancho - 90) / Math.max(m - 1, 1);
    for (let i = 0; i < m; i++) pos.push([m === 1 ? ancho / 2 : 45 + paso * i, alto / 2 + 6]);
  } else {
    const R = Math.min(ancho, alto) / 2 - 48, cx = ancho / 2, cy = alto / 2 + 4;
    for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + (2 * Math.PI * i) / m; pos.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]); }
  }
  const centro = [ancho / 2, alto / 2];
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Diagrama de transición"}, contenedor);
  const defs = el("defs", {}, svg);
  const flecha = (id, color) => {
    const mk = el("marker", {id, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse"}, defs);
    el("path", {d: "M0,0 L10,5 L0,10 z", fill: color}, mk);
  };
  const sufijo = Math.random().toString(36).slice(2);
  flecha("f-" + sufijo, "#8b8f99"); flecha("fa-" + sufijo, "#1a1a2e");
  const coloresFlecha = new Map();
  const marcador = (color) => {
    if (!coloresFlecha.has(color)) { const id = `fc${coloresFlecha.size}-${sufijo}`; flecha(id, color); coloresFlecha.set(color, id); }
    return coloresFlecha.get(color);
  };
  const resaltado = (i, j) => arcosResaltados.find((r) => r[0] === i && r[1] === j);
  const gArcos = el("g", {}, svg), gEtiquetas = el("g", {}, svg), gNodos = el("g", {}, svg);

  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
    const p = P[i][j];
    if (!positivo(p)) continue;
    const esActivo = arco && arco[0] === i && arco[1] === j, r = resaltado(i, j), tenue = atenuados.includes(i) || atenuados.includes(j);
    const color = esActivo ? "#1a1a2e" : r ? r[2] : "#8b8f99";
    const grosor = esActivo ? 3 : r ? 2.4 : 1.3;
    const idMarca = esActivo ? "fa-" + sufijo : r ? marcador(r[2]) : "f-" + sufijo;
    const estilo = {fill: "none", stroke: color, "stroke-width": grosor, "marker-end": `url(#${idMarca})`, opacity: tenue ? 0.25 : 1};
    if (r && r[3]) estilo["stroke-dasharray"] = r[3];
    let tx, ty;
    if (i === j) {
      // Lazo: hacia afuera del centro (en línea, hacia arriba)
      const [x, y] = pos[i], rr = radio(i);
      let dx = x - centro[0], dy = y - centro[1];
      if (enLinea || Math.hypot(dx, dy) < 1) { dx = 0; dy = -1; }
      const L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, px = -uy, py = ux;
      const a1 = [x + rr * (ux * 0.7 + px * 0.7), y + rr * (uy * 0.7 + py * 0.7)], a2 = [x + rr * (ux * 0.7 - px * 0.7), y + rr * (uy * 0.7 - py * 0.7)];
      const c1 = [a1[0] + ux * 34 + px * 16, a1[1] + uy * 34 + py * 16], c2 = [a2[0] + ux * 34 - px * 16, a2[1] + uy * 34 - py * 16];
      el("path", {d: `M${a1[0]},${a1[1]} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${a2[0]},${a2[1]}`, ...estilo}, gArcos);
      tx = x + ux * (rr + 34); ty = y + uy * (rr + 34) + 4;
    } else {
      const [x1, y1] = pos[i], [x2, y2] = pos[j], doble = positivo(P[j][i]);
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
      // En línea, los arcos que saltan estados se curvan más; los dobles se separan hacia los dos lados
      let curva = doble ? (enLinea ? 0.34 : 0.22) : 0;
      if (enLinea && Math.abs(i - j) > 1) curva = 0.32 + 0.04 * Math.abs(i - j);
      if (enLinea && i > j) curva = Math.abs(curva);
      const px = uy, py = -ux;                       // normal a la derecha del sentido de i a j
      const mx = (x1 + x2) / 2 + px * curva * L, my = (y1 + y2) / 2 + py * curva * L;
      const r1 = radio(i), r2 = radio(j);
      const ang1 = Math.atan2(my - y1, mx - x1), ang2 = Math.atan2(my - y2, mx - x2);
      const s = [x1 + r1 * Math.cos(ang1), y1 + r1 * Math.sin(ang1)], e = [x2 + (r2 + 2) * Math.cos(ang2), y2 + (r2 + 2) * Math.sin(ang2)];
      el("path", {d: `M${s[0]},${s[1]} Q${mx},${my} ${e[0]},${e[1]}`, ...estilo}, gArcos);
      tx = 0.25 * s[0] + 0.5 * mx + 0.25 * e[0] + px * 9; ty = 0.25 * s[1] + 0.5 * my + 0.25 * e[1] + py * 9 + 4;
    }
    if (etiquetas) {
      const t = el("text", {x: tx, y: ty, "text-anchor": "middle", class: "etiqueta-arco" + (esActivo ? " activa" : ""), opacity: tenue ? 0.3 : 1}, gEtiquetas);
      t.textContent = numCorto(p, 3);
    }
  }
  for (let i = 0; i < m; i++) {
    const [x, y] = pos[i], g = el("g", {class: "nodo" + (alPulsar ? " pulsable" : ""), opacity: atenuados.includes(i) ? 0.35 : 1}, gNodos);
    const relleno = colores ? colores[i] : "#eef3fb";
    el("circle", {cx: x, cy: y, r: radio(i), fill: relleno, stroke: activo === i ? "#1a1a2e" : "#5f6470", "stroke-width": activo === i ? 3.5 : 1.2}, g);
    const oscuro = luminancia(relleno) < 0.45;
    el("text", {x, y: y + 4, "text-anchor": "middle", class: "nombre-nodo", style: oscuro ? "fill:#ffffff" : ""}, g).textContent = nombres[i];
    if (marcas[i] !== undefined) {
      // En línea, la marca va debajo (los lazos van arriba); en círculo, al lado del nodo
      let mx = x, my = y + radio(i) + 14;
      if (!enLinea) {
        // Hacia afuera, girado 70° para no chocar con el lazo
        const dx = x - centro[0], dy = y - centro[1], L = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx) + 1.22;
        mx = x + Math.cos(a) * (radio(i) + 17); my = y + Math.sin(a) * (radio(i) + 17) + 4;
      }
      el("text", {x: mx, y: my, "text-anchor": "middle", class: "marca-nodo"}, g).textContent = marcas[i];
    }
    if (alPulsar) g.addEventListener("click", () => alPulsar(i));
  }
  // Los lazos y sus etiquetas pueden salirse del marco (sobre todo el del nodo de abajo): se agranda el marco
  try {
    const bb = svg.getBBox();
    const x0 = Math.min(0, bb.x - 4), y0 = Math.min(0, bb.y - 4), x1 = Math.max(ancho, bb.x + bb.width + 4), y1 = Math.max(alto, bb.y + bb.height + 4);
    if (x0 < 0 || y0 < 0 || x1 > ancho || y1 > alto) {
      svg.setAttribute("viewBox", `${x0} ${y0} ${x1 - x0} ${y1 - y0}`);
      svg.setAttribute("height", ((y1 - y0) * ancho) / (x1 - x0));
    }
  } catch (e) { /* sin dibujo (por ejemplo, fuera del documento) */ }
  return svg;
}

/**
 * Editor de la matriz: una tabla con una casilla por p_ij, la suma de cada fila y un botón para normalizarla.
 * alCambiar(P, valida) se llama con cada cambio. Con `redimensionable`, botones para agregar o quitar estados.
 */
export function editorMatriz(contenedor, {P, nombres, alCambiar, redimensionable = false, minimo = 2, maximo = MAX_GRAFO}) {
  let M = P.map((f) => [...f]), etiquetas = [...nombres];
  const pintar = () => {
    const m = M.length;
    const filas = M.map((f, i) => {
      const suma = f.reduce((a, b) => a + b, 0), ok = Math.abs(suma - 1) < 1e-9 && f.every((v) => v >= 0);
      return `<tr><th>${etiquetas[i]}</th>${f.map((v, j) => `<td><input type="number" min="0" max="1" step="0.05" value="${Number(v.toFixed(4))}" data-i="${i}" data-j="${j}" aria-label="p de ${etiquetas[i]} a ${etiquetas[j]}"></td>`).join("")}` +
        `<td class="suma ${ok ? "" : "mal"}">${num(suma, 3)}</td><td><button class="normalizar" data-i="${i}" title="Dividir la fila entre su suma" ${ok ? "disabled" : ""}>normalizar</button></td></tr>`;
    }).join("");
    contenedor.innerHTML = `<table class="editor-matriz"><thead><tr><th>de \\ a</th>${etiquetas.map((e) => `<th>${e}</th>`).join("")}<th>suma</th><th></th></tr></thead><tbody>${filas}</tbody></table>` +
      (redimensionable ? `<div class="botones" style="margin-top:6px"><button class="mas">Agregar un estado</button><button class="menos">Quitar el último</button></div>` : "");
    for (const inp of contenedor.querySelectorAll("input")) inp.addEventListener("change", () => {
      const v = Number(inp.value);
      M[Number(inp.dataset.i)][Number(inp.dataset.j)] = Number.isFinite(v) ? Math.max(v, 0) : 0;
      pintar(); avisar();
    });
    for (const b of contenedor.querySelectorAll(".normalizar")) b.addEventListener("click", () => {
      const i = Number(b.dataset.i), s = M[i].reduce((a, c) => a + c, 0);
      M[i] = s > 0 ? M[i].map((v) => v / s) : M[i].map((_, j) => (j === i ? 1 : 0));
      pintar(); avisar();
    });
    if (redimensionable) {
      contenedor.querySelector(".mas").disabled = m >= maximo;
      contenedor.querySelector(".menos").disabled = m <= minimo;
      contenedor.querySelector(".mas").addEventListener("click", () => {
        M = M.map((f) => [...f, 0]); M.push(new Array(m + 1).fill(0)); M[m][m] = 1; etiquetas.push(String(m + 1)); pintar(); avisar();
      });
      contenedor.querySelector(".menos").addEventListener("click", () => {
        M = M.slice(0, -1).map((f) => { const g = f.slice(0, -1), perdido = f[m - 1]; return perdido > 0 ? g.map((v, j) => (v + (j === 0 ? perdido : 0))) : g; });
        etiquetas = etiquetas.slice(0, -1); pintar(); avisar();
      });
    }
  };
  const avisar = () => alCambiar(M.map((f) => [...f]), M.every((f) => Math.abs(f.reduce((a, b) => a + b, 0) - 1) < 1e-9 && f.every((v) => v >= 0)), [...etiquetas]);
  pintar();
  return {fijar(P2, nombres2) { M = P2.map((f) => [...f]); etiquetas = [...nombres2]; pintar(); }};
}

/**
 * Editor de un vector de probabilidad (por ejemplo, la distribución de una oferta o de un aporte): una casilla por
 * resultado, la suma y un botón para normalizar. alCambiar(p, valido) se llama con cada cambio.
 */
export function editorVector(contenedor, {p, etiquetas, alCambiar, paso = 0.05}) {
  let v = [...p];
  const pintar = () => {
    const suma = v.reduce((a, b) => a + b, 0), ok = Math.abs(suma - 1) < 1e-9 && v.every((x) => x >= 0);
    contenedor.innerHTML = `<table class="editor-matriz"><thead><tr>${etiquetas.map((e) => `<th>${e}</th>`).join("")}<th>suma</th><th></th></tr></thead><tbody><tr>` +
      v.map((x, j) => `<td><input type="number" min="0" max="1" step="${paso}" value="${Number(x.toFixed(4))}" data-j="${j}" aria-label="probabilidad de ${etiquetas[j]}"></td>`).join("") +
      `<td class="suma ${ok ? "" : "mal"}">${num(suma, 3)}</td><td><button class="normalizar" ${ok ? "disabled" : ""}>normalizar</button></td></tr></tbody></table>`;
    for (const inp of contenedor.querySelectorAll("input")) inp.addEventListener("change", () => {
      const x = Number(inp.value);
      v[Number(inp.dataset.j)] = Number.isFinite(x) ? Math.max(x, 0) : 0;
      pintar(); avisar();
    });
    contenedor.querySelector(".normalizar").addEventListener("click", () => {
      const s = v.reduce((a, b) => a + b, 0);
      v = s > 0 ? v.map((x) => x / s) : v.map((_, j) => (j === 0 ? 1 : 0));
      pintar(); avisar();
    });
  };
  const avisar = () => alCambiar([...v], Math.abs(v.reduce((a, b) => a + b, 0) - 1) < 1e-9 && v.every((x) => x >= 0));
  pintar();
  return {fijar(p2) { v = [...p2]; pintar(); }};
}
