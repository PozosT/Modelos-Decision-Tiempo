// flujograma.js — une una función de Python con las fórmulas y los valores de cada paso.
// `crearFlujograma` dibuja además la función como flujograma horizontal y se reserva para las funciones largas;
// `seguirCodigo` resalta las líneas del código sin dibujar nada y es la que usan las funciones cortas.
// Un programa es una lista de pasos:
//   {id, tipo: "inicio" | "fin", texto, lineas}
//   {id, tipo: "proceso", texto, lineas, formula}
//   {id, tipo: "ciclo", texto, lineas, cuerpo: [...], siempre}    hexágono; el cuerpo va en el renglón de abajo
//   {id, tipo: "si", texto, lineas, entonces: [...], sino: [...]} rombo; dos ramas que se juntan
// `lineas` son los índices (desde 0) de las líneas del código que corresponden al paso. Un ciclo con `siempre` es un
// «while True»: no tiene salida por la derecha.
import {el} from "./graficos.js";

const LETRA = "11.5px -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const ALTO_LINEA = 13.5, UNION = 12, CANAL = 34, CARRIL = 22, ANCHO_MINIMO = 640, SANGRIA = 16;
const CORTES = [/(?<=[(\[])/, /(?<=_)/];
let lapiz = null;
const medida = (t) => { lapiz = lapiz || document.createElement("canvas").getContext("2d"); lapiz.font = LETRA; return lapiz.measureText(t).width; };

/** Parte el texto en renglones que caben en `ancho`; las palabras largas se cortan después de «(», «[» o «_». */
function partir(texto, ancho) {
  let piezas = texto.split(" ").map((q) => ({q, pegada: false}));
  for (const corte of CORTES) piezas = piezas.flatMap((p) => (medida(p.q) > ancho ? p.q.split(corte).map((q, k) => ({q, pegada: k > 0 || p.pegada})) : [p]));
  const lineas = [];
  let actual = "";
  for (const {q, pegada} of piezas) {
    const junto = actual + (pegada || !actual ? "" : " ") + q;
    if (actual && medida(junto) > ancho) { lineas.push(actual); actual = q; } else actual = junto;
  }
  if (actual) lineas.push(actual);
  return lineas;
}

/** El menor ancho con el que el texto queda en pocos renglones (tres, o cuatro si es largo), sin cortar palabras cortas. */
function acomodar(texto, apretado) {
  const max = (medida(texto) > 270 ? 4 : 3) + apretado, palabra = Math.max(...texto.split(" ").map(medida));
  for (let ancho = Math.max(52, palabra <= 105 ? Math.ceil(palabra) : 72); ancho <= 190; ancho += 6) {
    const lineas = partir(texto, ancho), real = Math.max(...lineas.map(medida));
    if (lineas.length <= max && real <= ancho + 1) return {lineas, ancho: real};
  }
  const lineas = partir(texto, 190);
  return {lineas, ancho: Math.max(...lineas.map(medida))};
}

/**
 * Dibuja el programa de izquierda a derecha en un svg de `disponible` píxeles de ancho (o ANCHO_MINIMO, con
 * desplazamiento horizontal, en una pantalla angosta). El cuerpo de cada ciclo va en el renglón de abajo: se entra
 * por la flecha «sí» y se vuelve al hexágono al terminar. Si el dibujo no cabe, se repite con las cajas más angostas
 * (`apretado`). Devuelve el mapa de id a grupo svg.
 */
function dibujar(contenedor, programa, apretado = 0) {
  const FLECHA = 24 - 3 * apretado;
  const disponible = Math.max(ANCHO_MINIMO, contenedor.clientWidth || 860);
  const svg = el("svg", {role: "img", "aria-label": "Flujograma de la función, de izquierda a derecha"}, contenedor);
  svg.style.maxWidth = "none";
  const defs = el("defs", {}, svg), sufijo = Math.random().toString(36).slice(2);
  const mk = el("marker", {id: "ff-" + sufijo, viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto"}, defs);
  el("path", {d: "M0,0 L10,5 L0,10 z", fill: "#5f6470"}, mk);
  const trazos = el("g", {}, svg), cajas = el("g", {}, svg), nodos = new Map();
  const linea = (puntos, punta = true) => el("polyline", {points: puntos.map((p) => p.join(",")).join(" "), fill: "none", stroke: "#5f6470", "stroke-width": 1.3, ...(punta ? {"marker-end": `url(#ff-${sufijo})`} : {})}, trazos);
  const rotulo = (x, y, t, ancla = "start") => { el("text", {x, y, "text-anchor": ancla, class: "rotulo-flujo"}, trazos).textContent = t; };

  // --- Medidas: cada pieza tiene ancho w y altura sobre y bajo la línea media ---
  function pieza(paso) {
    const {lineas, ancho} = acomodar(paso.texto, apretado), alto = lineas.length * ALTO_LINEA;
    if (paso.tipo === "si") {
      const w = ancho * 1.3 + 34, h = Math.max(50, alto * 1.55 + 18);
      const a = {rotulo: "sí", s: hilera(paso.entonces || [])}, b = {rotulo: "no", s: hilera(paso.sino || [])};
      const [recta, desvio] = a.s.w >= b.s.w ? [a, b] : [b, a];
      const sube = Math.max(h / 2, recta.s.sube), alturaDesvio = desvio.s.piezas.length ? desvio.s.sube + desvio.s.baja + 8 : 10;
      return {paso, lineas, wCaja: w, h, recta, desvio, w: w + FLECHA + Math.max(recta.s.w, desvio.s.w) + UNION,
        sube: sube + alturaDesvio, baja: Math.max(h / 2, recta.s.baja), yDesvio: sube + (desvio.s.piezas.length ? desvio.s.baja + 8 : 10), ciclos: recta.s.ciclos};
    }
    const w = ancho + (paso.tipo === "proceso" ? 16 : 30), h = alto + 14;
    return {paso, lineas, wCaja: w, h, w, sube: h / 2, baja: h / 2, ciclos: paso.tipo === "ciclo" ? [{paso}] : []};
  }
  function hilera(lista) {
    const piezas = lista.map(pieza);
    return {piezas, w: piezas.reduce((s, p) => s + p.w, 0) + FLECHA * Math.max(0, piezas.length - 1),
      sube: Math.max(0, ...piezas.map((p) => p.sube)), baja: Math.max(0, ...piezas.map((p) => p.baja)), ciclos: piezas.flatMap((p) => p.ciclos)};
  }
  /** Una secuencia en renglones que caben en W, cada uno con los cuerpos de sus ciclos debajo. */
  function secuencia(lista, W) {
    const renglones = [];
    let actual = null;
    for (const p of hilera(lista).piezas) {
      for (const c of p.ciclos) c.cuerpo = secuencia(c.paso.cuerpo, W - 2 * SANGRIA);
      const wHijos = p.ciclos.reduce((s, c) => s + c.cuerpo.w + 2 * SANGRIA, 0);
      if (actual && (actual.w + FLECHA + p.w > W || (wHijos && actual.wHijos + wHijos > W))) { renglones.push(actual); actual = null; }
      if (!actual) actual = {piezas: [], w: -FLECHA, wHijos: 0, sube: 0, baja: 0, ciclos: []};
      actual.piezas.push(p); actual.w += FLECHA + p.w; actual.wHijos += wHijos;
      actual.sube = Math.max(actual.sube, p.sube); actual.baja = Math.max(actual.baja, p.baja); actual.ciclos.push(...p.ciclos);
    }
    renglones.push(actual);
    for (const r of renglones) r.h = r.sube + r.baja + (r.ciclos.length ? CANAL + CARRIL * (r.ciclos.length - 1) + Math.max(...r.ciclos.map((c) => c.cuerpo.h)) : 0);
    return {renglones, w: Math.max(...renglones.map((r) => Math.max(r.w, r.wHijos))), h: renglones.reduce((s, r) => s + r.h, 0) + 26 * (renglones.length - 1)};
  }

  // --- Dibujo ---
  function caja(p, x, y) {
    const {paso, lineas, wCaja: w, h} = p, grupo = el("g", {class: "fnodo"}, cajas), s = h / 2;
    if (paso.tipo === "si") el("polygon", {points: `${x},${y} ${x + w / 2},${y - s} ${x + w},${y} ${x + w / 2},${y + s}`}, grupo);
    else if (paso.tipo === "ciclo") el("polygon", {points: `${x},${y} ${x + 11},${y - s} ${x + w - 11},${y - s} ${x + w},${y} ${x + w - 11},${y + s} ${x + 11},${y + s}`}, grupo);
    else el("rect", {x, y: y - s, width: w, height: h, rx: paso.tipo === "proceso" ? 4 : s}, grupo);
    lineas.forEach((t, k) => { el("text", {x: x + w / 2, y: y + (k - (lineas.length - 1) / 2) * ALTO_LINEA + 4, "text-anchor": "middle"}, grupo).textContent = t; });
    nodos.set(paso.id, grupo);
  }
  const termina = (p) => p.paso.tipo === "fin" || p.paso.siempre;
  function poner(p, x, y) {
    caja(p, x, y);
    if (p.paso.tipo === "ciclo") p.ciclos[0].x = x + p.w / 2;
    if (p.paso.tipo !== "si") return;
    const xr = x + p.wCaja, xe = xr + FLECHA, xu = x + p.w, {recta, desvio} = p, yd = y - p.yDesvio;
    rotulo(xr + 3, y - 5, recta.rotulo);
    linea([[xr, y], [xe - 1, y]]);
    ponerHilera(recta.s, xe, y);
    const finRecta = recta.s.piezas.at(-1), finDesvio = desvio.s.piezas.at(-1);
    if (!termina(finRecta)) linea([[xe + recta.s.w, y], [xu, y]], false);
    const xm = x + p.wCaja / 2;
    rotulo(xm + 5, y - p.h / 2 - 3, desvio.rotulo);
    if (finDesvio) {
      linea([[xm, y - p.h / 2], [xm, yd], [xe - 1, yd]]);
      ponerHilera(desvio.s, xe, yd);
      if (!termina(finDesvio)) linea([[xe + desvio.s.w, yd], [xu, yd], [xu, y - 1]]);
    } else linea([[xm, y - p.h / 2], [xm, yd], [xu, yd], [xu, y - 1]]);
  }
  function ponerHilera(s, x, y) {
    s.piezas.forEach((p, k) => {
      poner(p, x, y);
      if (k < s.piezas.length - 1) {
        if (p.paso.tipo === "ciclo") rotulo(x + p.w + 3, y - 5, "no");
        linea([[x + p.w, y], [x + p.w + FLECHA - 1, y]]);
      }
      x += p.w + FLECHA;
    });
  }
  /** Dibuja la secuencia desde (x, y), la esquina superior izquierda. Devuelve los puntos de entrada y de salida. */
  function ponerSecuencia(sec, x, y) {
    let entrada = null, salida = null;
    sec.renglones.forEach((r, i) => {
      const medio = y + r.sube, ultimo = r.piezas.at(-1);
      ponerHilera(r, x, medio);
      if (!entrada) entrada = [x, medio];
      const derecha = x + r.w;
      let cx = x;
      const holgura = Math.max(0, sec.w - r.wHijos), libres = r.ciclos.map((c) => c.cuerpo.w + 2 * SANGRIA);
      r.ciclos.forEach((c, j) => {
        // El cuerpo se centra bajo su hexágono, sin montarse en el anterior ni salirse del ancho.
        const w = libres[j], resto = libres.slice(j).reduce((a, b) => a + b, 0);
        const limite = x + (r.wHijos + holgura) - resto;
        cx = Math.min(Math.max(cx, c.x - w / 2), Math.max(cx, limite));
        const techo = medio + r.baja + CARRIL * j, base = medio + r.baja + CANAL + CARRIL * (r.ciclos.length - 1), e = ponerSecuencia(c.cuerpo, cx + SANGRIA, base);
        const xIn = cx + 5, xOut = cx + w - 5, abajo = medio + (pasoAlto(r, c) / 2);
        const alta = techo + 10, baja = techo + 21, haciaDerecha = xIn > c.x - 8;
        const yIn = haciaDerecha ? baja : alta, yOut = haciaDerecha ? alta : xOut < c.x + 8 ? baja : alta;
        linea([[c.x - 8, abajo], [c.x - 8, yIn], [xIn, yIn], [xIn, e.entrada[1]], [e.entrada[0] - 1, e.entrada[1]]]);
        if (!c.paso.siempre) rotulo(c.x - 12, abajo + 11, "sí", "end");
        if (e.salida) linea([e.salida, [xOut, e.salida[1]], [xOut, yOut], [c.x + 8, yOut], [c.x + 8, abajo + 1]]);
        cx += w;
      });
      if (ultimo.paso.tipo === "ciclo" && !ultimo.paso.siempre) rotulo(derecha + 3, medio - 5, "no");
      y += r.h;
      if (i < sec.renglones.length - 1) {
        const borde = x + sec.w + 6, abajo = y + 11;
        linea([[derecha, medio], [borde, medio], [borde, abajo], [x - 8, abajo], [x - 8, y + 26 + sec.renglones[i + 1].sube], [x - 1, y + 26 + sec.renglones[i + 1].sube]]);
      } else if (!termina(ultimo)) salida = [derecha, medio];
      y += 26;
    });
    return {entrada, salida};
  }
  const pasoAlto = (r, c) => { let h = 0; const busca = (ps) => ps.forEach((p) => { if (p.paso === c.paso) h = p.h; else if (p.recta) busca(p.recta.s.piezas); }); busca(r.piezas); return h; };

  const sec = secuencia(programa, disponible - 26), W = Math.max(disponible, Math.ceil(sec.w + 26)), H = Math.ceil(sec.h + 14);
  if (sec.w + 26 > disponible + 1 && apretado < 2) { svg.remove(); return dibujar(contenedor, programa, apretado + 1); }
  ponerSecuencia(sec, 13, 6);
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  return nodos;
}

/** Une el código con las fórmulas y los valores, sin dibujar. Para las funciones cortas. */
export const seguirCodigo = (programa, opciones) => crearFlujograma(null, programa, opciones);

/**
 * Dibuja el flujograma en `contenedor` y el código en `contenedorCodigo`; `contenedorPuente` muestra, para el
 * paso activo, la fórmula, el paso del flujograma y la línea de código. Devuelve {activar(id)}.
 */
export function crearFlujograma(contenedor, programa, {codigo = [], contenedorCodigo = null, contenedorPuente = null} = {}) {
  const pasos = new Map(), registrar = (lista) => (lista || []).forEach((p) => { pasos.set(p.id, p); registrar(p.cuerpo); registrar(p.entonces); registrar(p.sino); });
  registrar(programa);
  let nodos = new Map();
  if (contenedor) {
    contenedor.replaceChildren();
    contenedor.classList.add("grafico", "flujograma");
    nodos = dibujar(contenedor, programa);
  }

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
      if (contenedor && lista.length && contenedor.scrollWidth > contenedor.clientWidth + 2) {
        // En una pantalla angosta el dibujo se desplaza solo hasta la caja activa.
        const c = nodos.get(lista[0]).getBoundingClientRect(), marco = contenedor.getBoundingClientRect();
        contenedor.scrollLeft += c.left + c.width / 2 - marco.left - marco.width / 2;
      }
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
        (contenedor ? `<div><span class="puente-nombre">Flujograma</span><span>${explicados.map((p) => p.texto).join("<br>")}</span></div>` : "") + `<div><span class="puente-nombre">Código</span><code>${cod || "—"}</code></div>` + valores;
    },
  };
}
