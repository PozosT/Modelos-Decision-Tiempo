// flujograma.js — dibuja una función de Python como flujograma y la une con su código.
// Un programa es una lista de pasos:
//   {id, tipo: "inicio" | "fin", texto, lineas}
//   {id, tipo: "proceso", texto, lineas, formula}
//   {id, tipo: "ciclo", texto, lineas, cuerpo: [...]}            rombo; «sí» entra al cuerpo, «no» sale
//   {id, tipo: "si", texto, lineas, entonces: [...], sino: [...]} rombo; dos ramas que se juntan
// `lineas` son los índices (desde 0) de las líneas del código que corresponden al paso.
import {el} from "./graficos.js";

const ALTO_LINEA = 13, ESPACIO = 16, ALTO_ROMBO = 50, CARACTER = 6.7;

function partir(texto, ancho) {
  const max = Math.max(8, Math.floor((ancho - 14) / CARACTER)), lineas = [];
  // Las palabras más largas que la caja se cortan después de un paréntesis o un corchete que abre, sin espacio.
  const piezas = [];
  for (const p of texto.split(" ")) {
    const partes = p.length > max ? p.split(/(?<=[(\[])/) : [p];
    partes.forEach((q, k) => piezas.push({q, pegada: k > 0}));
  }
  let actual = "";
  for (const {q, pegada} of piezas) {
    const junto = actual + (pegada ? "" : " ") + q;
    if (actual && junto.length > max) { lineas.push(actual); actual = q; }
    else actual = actual ? junto : q;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

/**
 * Dibuja el flujograma en `contenedor` y el código en `contenedorCodigo`; `contenedorPuente` muestra, para el
 * paso activo, la fórmula, el paso del flujograma y la línea de código. Devuelve {activar(id)}.
 */
export function crearFlujograma(contenedor, programa, {codigo = [], contenedorCodigo = null, contenedorPuente = null} = {}) {
  contenedor.replaceChildren();
  contenedor.classList.add("grafico");
  const ancho = Math.max(240, contenedor.clientWidth || 320);
  const W = Math.min(215, ancho - 64);
  const svg = el("svg", {width: ancho, role: "img", "aria-label": "Flujograma del código"}, contenedor);
  const defs = el("defs", {}, svg), sufijo = Math.random().toString(36).slice(2);
  const mk = el("marker", {id: "ff-" + sufijo, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto"}, defs);
  el("path", {d: "M0,0 L10,5 L0,10 z", fill: "#5f6470"}, mk);
  const g = el("g", {}, svg), nodos = new Map(), pasos = new Map();
  const linea = (puntos) => el("polyline", {points: puntos.map((p) => p.join(",")).join(" "), fill: "none", stroke: "#5f6470", "stroke-width": 1.3, "marker-end": `url(#ff-${sufijo})`}, g);
  const rotulo = (x, y, t, ancla = "start") => { el("text", {x, y, "text-anchor": ancla, class: "rotulo-flujo"}, g).textContent = t; };

  function caja(paso, cx, y, w) {
    const forma = paso.tipo === "ciclo" || paso.tipo === "si" ? "rombo" : paso.tipo === "inicio" || paso.tipo === "fin" ? "ovalo" : "caja";
    const texto = partir(paso.texto, forma === "rombo" ? w * 0.72 : w);
    const h = forma === "rombo" ? Math.max(ALTO_ROMBO, 22 + ALTO_LINEA * texto.length) : 12 + ALTO_LINEA * texto.length;
    const grupo = el("g", {class: "fnodo"}, g);
    if (forma === "rombo") el("polygon", {points: `${cx},${y} ${cx + w / 2},${y + h / 2} ${cx},${y + h} ${cx - w / 2},${y + h / 2}`}, grupo);
    else el("rect", {x: cx - w / 2, y, width: w, height: h, rx: forma === "ovalo" ? h / 2 : 4}, grupo);
    texto.forEach((t, k) => {
      el("text", {x: cx, y: y + h / 2 + (k - (texto.length - 1) / 2) * ALTO_LINEA + 4, "text-anchor": "middle"}, grupo).textContent = t;
    });
    nodos.set(paso.id, grupo); pasos.set(paso.id, paso);
    return h;
  }

  /** Dibuja una secuencia con centro cx desde y. Devuelve {y, izq, der}. */
  function secuencia(lista, cx, y, w) {
    let izq = cx - w / 2, der = cx + w / 2;
    lista.forEach((paso, k) => {
      if (k > 0) { linea([[cx, y], [cx, y + ESPACIO - 1]]); y += ESPACIO; }
      const r = bloque(paso, cx, y, w);
      y = r.y; izq = Math.min(izq, r.izq); der = Math.max(der, r.der);
    });
    return {y, izq, der};
  }

  function bloque(paso, cx, y, w) {
    if (paso.tipo === "ciclo") {
      const h = caja(paso, cx, y, w), medio = y + h / 2;
      linea([[cx, y + h], [cx, y + h + ESPACIO - 1]]);
      rotulo(cx + 5, y + h + 11, "sí");
      const c = secuencia(paso.cuerpo, cx, y + h + ESPACIO, w);
      const xd = c.der + 14, xi = c.izq - 14, abajo = c.y + 10;
      linea([[cx, c.y], [cx, abajo], [xd, abajo], [xd, medio], [cx + w / 2 + 1, medio]]);
      linea([[cx - w / 2, medio], [xi, medio], [xi, abajo + 16], [cx, abajo + 16], [cx, abajo + 16 + ESPACIO - 2]]);
      rotulo(cx - w / 2 - 4, medio - 5, "no", "end");
      return {y: abajo + 16 + ESPACIO - 1, izq: xi, der: xd};
    }
    if (paso.tipo === "si") {
      const h = caja(paso, cx, y, w), medio = y + h / 2;
      if (!paso.sino || !paso.sino.length) {
        linea([[cx, y + h], [cx, y + h + ESPACIO - 1]]);
        rotulo(cx + 5, y + h + 11, "sí");
        const c = secuencia(paso.entonces, cx, y + h + ESPACIO, w);
        const xd = c.der + 14, abajo = c.y + 12;
        el("polyline", {points: `${cx},${c.y} ${cx},${abajo}`, fill: "none", stroke: "#5f6470", "stroke-width": 1.3}, g);
        linea([[cx + w / 2, medio], [xd, medio], [xd, abajo], [cx + 2, abajo]]);
        rotulo(cx + w / 2 + 4, medio - 5, "no");
        return {y: abajo, izq: c.izq, der: xd};
      }
      const wb = Math.max(110, w * 0.7), dx = wb / 2 + 8;
      const ys = y + h + ESPACIO;
      linea([[cx - w / 2, medio], [cx - dx, medio], [cx - dx, ys - 1]]); rotulo(cx - w / 2 - 4, medio - 5, "sí", "end");
      linea([[cx + w / 2, medio], [cx + dx, medio], [cx + dx, ys - 1]]); rotulo(cx + w / 2 + 4, medio - 5, "no");
      const a = secuencia(paso.entonces, cx - dx, ys, wb), b = secuencia(paso.sino, cx + dx, ys, wb);
      const abajo = Math.max(a.y, b.y) + 12;
      linea([[cx - dx, a.y], [cx - dx, abajo], [cx - 2, abajo]]);
      linea([[cx + dx, b.y], [cx + dx, abajo], [cx + 2, abajo]]);
      return {y: abajo, izq: a.izq, der: b.der};
    }
    const h = caja(paso, cx, y, w);
    return {y: y + h, izq: cx - w / 2, der: cx + w / 2};
  }

  const r = secuencia(programa, 0, 6, W);
  // Si el dibujo sale más ancho que el contenedor, se reduce en lugar de cortarse.
  const anchoDibujo = Math.max(ancho, r.der - r.izq + 24), escala = ancho / anchoDibujo;
  const desplazamiento = anchoDibujo / 2 - (r.izq + r.der) / 2;
  g.setAttribute("transform", `translate(${desplazamiento},0)`);
  svg.setAttribute("height", (r.y + 8) * escala);
  svg.setAttribute("viewBox", `0 0 ${anchoDibujo} ${r.y + 8}`);

  let lineasCodigo = [];
  if (contenedorCodigo) {
    contenedorCodigo.innerHTML = `<ol class="seudocodigo codigo-py">${codigo.map((l) => `<li>${l.replace(/&/g, "&amp;").replace(/</g, "&lt;") || " "}</li>`).join("")}</ol>`;
    lineasCodigo = [...contenedorCodigo.querySelectorAll("li")];
  }
  return {
    /**
     * Resalta uno o varios pasos (`ids` es un id o una lista) y sus líneas de código. `extra` llena la fila «Valores»
     * del puente; `fuera` describe lo que pasa cuando el paso activo no es parte de la función (por ejemplo, la página
     * aplica la decisión que la función devolvió). Si se da `enPuente`, el puente explica solo esos pasos, aunque el
     * flujograma resalte todos los de `ids` (sirve cuando un paso de la página recorre muchas cajas).
     */
    activar(ids, extra = "", fuera = "", enPuente = null) {
      const lista = (Array.isArray(ids) ? ids : [ids]).filter((k) => pasos.has(k));
      for (const [k, n] of nodos) n.classList.toggle("activo", lista.includes(k));
      const elegidos = lista.map((k) => pasos.get(k)), todas = [...new Set(elegidos.flatMap((p) => p.lineas || []))].sort((a, b) => a - b);
      lineasCodigo.forEach((li, k) => li.classList.toggle("activa", todas.includes(k)));
      const explicados = enPuente ? (Array.isArray(enPuente) ? enPuente : [enPuente]).filter((k) => pasos.has(k)).map((k) => pasos.get(k)) : elegidos;
      const lineasPuente = [...new Set(explicados.flatMap((p) => p.lineas || []))];   // en el orden de las cajas
      if (!contenedorPuente) return;
      const valores = extra ? `<div><span class="puente-nombre">Valores</span><span>${extra}</span></div>` : "";
      if (!elegidos.length) {
        contenedorPuente.innerHTML = fuera ? `<div><span class="puente-nombre">Fuera de la función</span><span>${fuera}</span></div>` + valores : "";
        return;
      }
      const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
      const MAX_PUENTE = 6;   // el código completo está abajo, con las líneas resaltadas
      const cod = lineasPuente.slice(0, MAX_PUENTE).map((k) => esc((codigo[k] || "").trim())).join("<br>") +
        (lineasPuente.length > MAX_PUENTE ? `<br>… (${lineasPuente.length - MAX_PUENTE} líneas más, resaltadas abajo)` : "");
      const formulas = explicados.map((p) => p.formula).filter(Boolean);
      contenedorPuente.innerHTML = `<div><span class="puente-nombre">Fórmula</span><span>${formulas.length ? formulas.join("<br>") : "—"}</span></div>` +
        `<div><span class="puente-nombre">Flujograma</span><span>${explicados.map((p) => p.texto).join("<br>")}</span></div><div><span class="puente-nombre">Código</span><code>${cod || "—"}</code></div>` + valores;
    },
  };
}
