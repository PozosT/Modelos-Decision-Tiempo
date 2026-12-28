// induccion.js — página «Inducción hacia atrás, época por época» (capítulo 5).
import {num, numCorto, numP, avisarAltura} from "./comun.js";
import {induccionHaciaAtras, modeloVenta, modeloEmbalse, modeloVuelo, VENTA, EMBALSE, VUELO, matricesValidas, vectorValido,
  umbralVenta, valorInicialVenta, valorDelAgua, umbralVuelo} from "./mdp.js";
import {dibujarGrafo, editorMatriz, editorVector} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [1, 2, 4, 8, 16, 40];
const COLOR_A = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"];
const FONDO_A = ["#dbe8f8", "#fbe1d6", "#d3f0e5", "#fbedc7"];
const GRIS = "#52514e";

// ----------------------------------------------------------------------
// La función del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO = [
  "def induccion_hacia_atras(matrices, retornos, contorno, gamma=1.0):",
  "    '''",
  "    matrices[t][a]: matriz de transición de la decisión a en la época t (t = 0, ..., T-1 representa las épocas 1, ..., T).",
  "    retornos[t, s, a]: retorno inmediato; np.nan si la decisión no es factible.",
  "    contorno: V_{T+1}(s).",
  "    Devuelve V (T+1 x S), politica (T x S) y Q (T x S x A).",
  "    '''",
  "    numero_epocas, numero_estados, numero_acciones = retornos.shape",
  "    V = np.zeros((numero_epocas + 1, numero_estados))",
  "    politica = np.zeros((numero_epocas, numero_estados), dtype=int)",
  "    Q = np.full((numero_epocas, numero_estados, numero_acciones), np.nan)",
  "    V[numero_epocas] = contorno",
  "",
  "    for epoca in range(numero_epocas - 1, -1, -1):",
  "        for estado in range(numero_estados):",
  "            for accion in range(numero_acciones):",
  "                if np.isnan(retornos[epoca, estado, accion]):",
  "                    continue",
  "                continuacion = 0.0",
  "                for siguiente in range(numero_estados):",
  "                    probabilidad = matrices[epoca][accion][estado, siguiente]",
  "                    continuacion = continuacion + probabilidad * V[epoca + 1, siguiente]",
  "                Q[epoca, estado, accion] = retornos[epoca, estado, accion] + gamma * continuacion",
  "            politica[epoca, estado] = np.nanargmax(Q[epoca, estado])",
  "            V[epoca, estado] = np.nanmax(Q[epoca, estado])",
  "    return V, politica, Q",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "induccion_hacia_atras(matrices, retornos, contorno, γ)", lineas: [0], formula: "Entran P<sub>t</sub>(s′ | s, a), r<sub>t</sub>(s, a), g(s) y γ; salen V, π y Q"},
  {id: "tam", tipo: "proceso", texto: "T, S, A ← tamaño de retornos", lineas: [7], formula: "T épocas, S estados y A decisiones"},
  {id: "crea", tipo: "proceso", texto: "V ← ceros; politica ← ceros; Q ← NaN", lineas: [8, 9, 10], formula: "V tiene T + 1 filas: la última es V<sub>T+1</sub>"},
  {id: "contorno", tipo: "proceso", texto: "V[T] ← contorno", lineas: [11], formula: "V<sub>T+1</sub>(s) = g(s)"},
  {id: "epoca", tipo: "ciclo", texto: "¿queda época? (de T hacia 1)", lineas: [13], formula: "t = T, T − 1, …, 1",
    cuerpo: [
      {id: "estado", tipo: "ciclo", texto: "¿queda estado s?", lineas: [14], formula: "para cada s ∈ 𝒮",
        cuerpo: [
          {id: "accion", tipo: "ciclo", texto: "¿queda decisión a?", lineas: [15], formula: "para cada decisión a",
            cuerpo: [
              {id: "factible", tipo: "si", texto: "¿a es factible? (r no es NaN)", lineas: [16, 17], formula: "a ∈ 𝒜<sub>t</sub>(s); si no, <code>continue</code> salta a la decisión siguiente",
                entonces: [
                  {id: "cont0", tipo: "proceso", texto: "continuacion ← 0", lineas: [18], formula: "la suma Σ<sub>s′</sub> P<sub>t</sub>(s′ | s, a) V<sub>t+1</sub>(s′) empieza en 0"},
                  {id: "siguiente", tipo: "ciclo", texto: "¿queda estado siguiente s′?", lineas: [19], formula: "para cada s′ ∈ 𝒮",
                    cuerpo: [
                      {id: "prob", tipo: "proceso", texto: "p ← matrices[t][a][s, s′]", lineas: [20], formula: "P<sub>t</sub>(s′ | s, a), la casilla (s, s′) de la matriz de a"},
                      {id: "suma", tipo: "proceso", texto: "continuacion ← continuacion + p · V[t + 1, s′]", lineas: [21], formula: "se suma P<sub>t</sub>(s′ | s, a) · V<sub>t+1</sub>(s′)"},
                    ]},
                  {id: "q", tipo: "proceso", texto: "Q[t, s, a] ← r + γ · continuacion", lineas: [22], formula: "Q<sub>t</sub>(s, a) = r<sub>t</sub>(s, a) + γ Σ<sub>s′</sub> P<sub>t</sub>(s′ | s, a) V<sub>t+1</sub>(s′)"},
                ], sino: []},
            ]},
          {id: "argmax", tipo: "proceso", texto: "politica[t, s] ← la a con el mayor Q", lineas: [23], formula: "π<sub>t</sub>(s) ∈ arg máx<sub>a</sub> Q<sub>t</sub>(s, a)"},
          {id: "max", tipo: "proceso", texto: "V[t, s] ← el mayor Q", lineas: [24], formula: "V<sub>t</sub>(s) = máx<sub>a</sub> Q<sub>t</sub>(s, a)"},
        ]},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver V, politica, Q", lineas: [25], formula: "V<sub>1</sub>, …, V<sub>T+1</sub>, la política π<sub>1</sub>, …, π<sub>T</sub> y todos los Q"},
];

// ----------------------------------------------------------------------
// Modelos
// ----------------------------------------------------------------------
const PROPIO = {
  estados: ["1", "2", "3"], acciones: ["A", "B"], epocas: 3, gamma: 1, contorno: [0, 0, 0],
  retornos: [[5, 2], [1, 4], [0, 3]],
  matrices: [[[0.6, 0.4, 0], [0.1, 0.6, 0.3], [0, 0.2, 0.8]], [[0.2, 0.3, 0.5], [0.5, 0.5, 0], [0.7, 0, 0.3]]],
};
const CASOS = {
  venta: {titulo: "Vender un equipo usado (ej. 1)", nota: "Cada semana llega una oferta de 6, 8 o 10 millones; la empresa la acepta o la rechaza. Guardar la máquina cuesta por semana y, si no se vende, se entrega como chatarra. Cambie la distribución de la oferta (debe sumar 1), los costos y el número de semanas."},
  embalse: {titulo: "Un embalse antes de la temporada seca (ej. 2)", nota: "Nivel del embalse de 0 a 3 unidades; cada semana se decide cuánto turbinar, se vende al precio de la semana y llega un aporte de 0, 1 o 2 unidades. Las semanas 1 y 2 son de lluvia y las 3 y 4, secas. Cambie las distribuciones del aporte, los precios y el valor del agua que queda al final."},
  vuelo: {titulo: "Precios de los últimos cupos de un vuelo (ej. 3)", nota: "En cada período llega a lo sumo un cliente; la aerolínea fija un precio alto o uno bajo y el cliente lo acepta con cierta probabilidad. Cambie las probabilidades, los precios, los cupos y los períodos."},
  propio: {titulo: "Mi propio modelo", nota: "Escriba los retornos (iguales en todas las épocas), la condición de contorno y una matriz por decisión; la pestaña escoge cuál se edita. Puede usar de 2 a 4 estados, de 1 a 6 épocas y un factor de descuento."},
};
let caso = "venta", datos = null, mod = null, res = null, valido = true, aVista = 0, epocaVista = 0;
let flujo = null, traza = [], k = 0, reloj = null, modo = "linea", indices = null;

function datosIniciales(c) {
  if (c === "venta") return {probs: [...VENTA.probs], costo: VENTA.costo, chatarra: VENTA.chatarra, semanas: VENTA.semanas};
  if (c === "embalse") return {lluvia: [...EMBALSE.lluvia], seca: [...EMBALSE.seca], precios: [...EMBALSE.precios], valorFinal: EMBALSE.valorFinal, okL: true, okS: true};
  if (c === "vuelo") return {llegada: VUELO.llegada, acepta: [...VUELO.acepta], precios: [...VUELO.precios], cupos: VUELO.cupos, periodos: VUELO.periodos};
  return JSON.parse(JSON.stringify(PROPIO));
}
function armarModelo() {
  valido = true;
  if (caso === "venta") { valido = vectorValido(datos.probs); return modeloVenta(datos); }
  if (caso === "embalse") { valido = vectorValido(datos.lluvia) && vectorValido(datos.seca); return modeloEmbalse(datos); }
  if (caso === "vuelo") return modeloVuelo(datos);
  const d = datos;
  valido = matricesValidas([d.matrices]);
  return {estados: d.estados, acciones: d.acciones, epocas: d.epocas, gamma: d.gamma, contorno: d.contorno,
    retornos: Array.from({length: d.epocas}, () => d.retornos.map((f) => [...f])), matrices: Array.from({length: d.epocas}, () => d.matrices)};
}
const S = () => mod.estados.length, A = () => mod.acciones.length, T = () => mod.epocas;
const nomS = (s) => (caso === "vuelo" ? `${mod.estados[s]} ${mod.estados[s] === "1" ? "cupo" : "cupos"}` : caso === "embalse" ? `nivel ${mod.estados[s]}` : mod.estados[s]);
const nomA = (a) => (caso === "embalse" ? `turbinar ${mod.acciones[a]}` : mod.acciones[a]);
const corto = (a) => mod.acciones[a];
const factible = (t, s, a) => !Number.isNaN(mod.retornos[t][s][a]);
const varia = () => caso === "embalse";
/** La matriz P^a_t para dibujar: las filas en que a no es factible quedan vacías (no son transiciones reales). */
const matrizReal = (t, a) => mod.matrices[t][a].map((f, s) => (factible(t, s, a) ? f : f.map(() => 0)));
function disposicion() {
  if (caso === "venta") return {posiciones: [[0, 0], [0.5, 0], [1, 0], [0.5, 1]], proporcion: 0.55};
  if (caso === "embalse") return {lineal: true};
  return {};
}

// ----------------------------------------------------------------------
// Controles de los datos de cada modelo
// ----------------------------------------------------------------------
const deslizador = (id, rotulo, min, max, paso, valor, ancho = 170) =>
  `<div class="control" style="min-width:${ancho}px"><label for="${id}">${rotulo}: <span class="valor" id="${id}-valor"></span></label><input type="range" id="${id}" min="${min}" max="${max}" step="${paso}" value="${valor}"></div>`;
const caja = (id, rotulo, valor, paso = 1) => `<div class="control"><label for="${id}">${rotulo}</label><input type="number" id="${id}" value="${valor}" step="${paso}"></div>`;
function enlazarDeslizador(id, fijar, formato = (v) => numCorto(v, 2)) {
  const e = $(id), mostrar = () => { $(id + "-valor").textContent = formato(Number(e.value)); };
  mostrar();
  e.addEventListener("input", mostrar);
  e.addEventListener("change", () => { fijar(Number(e.value)); recalcular(); });
}
function enlazarCaja(id, fijar) {
  $(id).addEventListener("change", () => { const v = Number($(id).value); if (Number.isFinite(v)) { fijar(v); recalcular(); } });
}
function construirParametros() {
  const p = $("parametros"), d = datos;
  if (caso === "venta") {
    p.innerHTML = `<div class="control"><label>Probabilidad de cada oferta</label><div id="ed-ofertas"></div></div>` +
      deslizador("costo", "Costo de guardarla una semana", 0, 2, 0.05, d.costo) + deslizador("chatarra", "Valor como chatarra", 0, 12, 0.5, d.chatarra) +
      deslizador("semanas", "Semanas", 1, 20, 1, d.semanas, 140);
    editorVector($("ed-ofertas"), {p: d.probs, etiquetas: ["6", "8", "10"], alCambiar: (v) => { d.probs = v; recalcular(); }});
    enlazarDeslizador("costo", (v) => { d.costo = v; });
    enlazarDeslizador("chatarra", (v) => { d.chatarra = v; });
    enlazarDeslizador("semanas", (v) => { d.semanas = v; }, String);
  } else if (caso === "embalse") {
    p.innerHTML = `<div class="control"><label>Aporte en las semanas de lluvia (1 y 2)</label><div id="ed-lluvia"></div></div>` +
      `<div class="control"><label>Aporte en las semanas secas (3 y 4)</label><div id="ed-seca"></div></div>` +
      [0, 1, 2, 3].map((t) => caja(`precio${t}`, `Precio semana ${t + 1}`, d.precios[t], 5)).join("") +
      deslizador("final", "Valor final de cada unidad", 0, 120, 5, d.valorFinal);
    editorVector($("ed-lluvia"), {p: d.lluvia, etiquetas: ["0", "1", "2"], alCambiar: (v) => { d.lluvia = v; recalcular(); }});
    editorVector($("ed-seca"), {p: d.seca, etiquetas: ["0", "1", "2"], alCambiar: (v) => { d.seca = v; recalcular(); }});
    [0, 1, 2, 3].forEach((t) => enlazarCaja(`precio${t}`, (v) => { d.precios[t] = v; }));
    enlazarDeslizador("final", (v) => { d.valorFinal = v; });
  } else if (caso === "vuelo") {
    p.innerHTML = deslizador("llegada", "Probabilidad de que llegue un cliente", 0.05, 1, 0.05, d.llegada, 200) +
      deslizador("acepta0", "Probabilidad de que acepte el precio alto", 0, 1, 0.05, d.acepta[0], 210) +
      deslizador("acepta1", "Probabilidad de que acepte el precio bajo", 0, 1, 0.05, d.acepta[1], 210) +
      caja("precio0", "Precio alto", d.precios[0], 10) + caja("precio1", "Precio bajo", d.precios[1], 10) +
      deslizador("cupos", "Cupos", 1, 6, 1, d.cupos, 120) + deslizador("periodos", "Períodos", 1, 8, 1, d.periodos, 120);
    enlazarDeslizador("llegada", (v) => { d.llegada = v; });
    enlazarDeslizador("acepta0", (v) => { d.acepta[0] = v; });
    enlazarDeslizador("acepta1", (v) => { d.acepta[1] = v; });
    enlazarCaja("precio0", (v) => { d.precios[0] = v; });
    enlazarCaja("precio1", (v) => { d.precios[1] = v; });
    enlazarDeslizador("cupos", (v) => { d.cupos = v; }, String);
    enlazarDeslizador("periodos", (v) => { d.periodos = v; }, String);
  } else {
    p.innerHTML = deslizador("epocas", "Épocas", 1, 6, 1, d.epocas, 120) + deslizador("gamma", "Factor de descuento γ", 0.5, 1, 0.05, d.gamma) +
      `<div class="botones"><button id="mas-estado">Agregar un estado</button><button id="menos-estado">Quitar el último</button></div>`;
    enlazarDeslizador("epocas", (v) => { d.epocas = v; }, String);
    enlazarDeslizador("gamma", (v) => { d.gamma = v; });
    $("mas-estado").disabled = d.estados.length >= 4; $("menos-estado").disabled = d.estados.length <= 2;
    $("mas-estado").addEventListener("click", () => {
      const n = d.estados.length;
      d.estados.push(String(n + 1)); d.contorno.push(0); d.retornos.push([0, 0]);
      d.matrices = d.matrices.map((M) => { const N = M.map((f) => [...f, 0]); const fila = new Array(n + 1).fill(0); fila[n] = 1; N.push(fila); return N; });
      construirParametros(); recalcular();
    });
    $("menos-estado").addEventListener("click", () => {
      const n = d.estados.length;
      d.estados.pop(); d.contorno.pop(); d.retornos.pop();
      d.matrices = d.matrices.map((M) => M.slice(0, -1).map((f) => { const g = f.slice(0, -1); g[0] += f[n - 1]; return g; }));
      construirParametros(); recalcular();
    });
  }
}

// ----------------------------------------------------------------------
// Panel del modelo de decisión
// ----------------------------------------------------------------------
function textoElementos() {
  const Tn = T(), lista = (items) => `<ul style="margin:0 0 4px; padding-left:1.2em">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  const est = `{${mod.estados.join(", ")}}`;
  if (caso === "venta") return lista([
    `<b>Épocas:</b> las semanas t = 1, …, ${Tn}.`,
    "<b>Variable de estado:</b> la oferta de la semana, o «vendida».", `<b>Espacio de estados:</b> 𝒮 = ${est}.`,
    "<b>Decisiones:</b> aceptar o rechazar la oferta (en «vendida» las dos dejan todo igual).",
    `<b>Retornos:</b> aceptar paga la oferta; rechazar cuesta ${numCorto(datos.costo, 2)} de bodega.`,
    "<b>Transiciones:</b> aceptar lleva a «vendida»; rechazar, a la oferta de la semana siguiente.",
    `<b>Contorno:</b> V<sub>${Tn + 1}</sub>(s) = ${numCorto(datos.chatarra, 2)} (chatarra) si no se vendió y 0 si se vendió; γ = 1.`]);
  if (caso === "embalse") return lista([
    "<b>Épocas:</b> las semanas t = 1, 2, 3, 4 (lluvia en 1 y 2, seca en 3 y 4).",
    "<b>Variable de estado:</b> el nivel del embalse al comienzo de la semana.", `<b>Espacio de estados:</b> 𝒮 = ${est}.`,
    "<b>Decisiones:</b> las unidades que se turbinan, 𝒜<sub>t</sub>(s) = {0, …, s}.",
    `<b>Retornos:</b> r<sub>t</sub>(s, a) = p<sub>t</sub> · a, con precios ${datos.precios.join(", ")}.`,
    "<b>Transiciones:</b> el nivel siguiente es mín(s − a + aporte, 3); lo que sobra se vierte.",
    `<b>Contorno:</b> V<sub>5</sub>(s) = ${numCorto(datos.valorFinal, 2)} · s; γ = 1.`]);
  if (caso === "vuelo") return lista([
    `<b>Épocas:</b> los períodos t = 1, …, ${Tn}.`,
    "<b>Variable de estado:</b> los cupos que quedan.", `<b>Espacio de estados:</b> 𝒮 = ${est}.`,
    `<b>Decisiones:</b> precio alto (${numCorto(datos.precios[0], 2)}) o bajo (${numCorto(datos.precios[1], 2)}).`,
    `<b>Retornos:</b> el ingreso esperado q(a) · precio(a), con q(alto) = ${numCorto(datos.llegada, 2)} · ${numCorto(datos.acepta[0], 2)} = ${numCorto(mod.q[0], 4)} y q(bajo) = ${numCorto(datos.llegada, 2)} · ${numCorto(datos.acepta[1], 2)} = ${numCorto(mod.q[1], 4)}.`,
    "<b>Transiciones:</b> con probabilidad q(a) se vende un cupo; si no, quedan los mismos.",
    `<b>Contorno:</b> V<sub>${Tn + 1}</sub>(c) = 0, el cupo que no se vende no vale nada; γ = 1.`]);
  return lista([
    `<b>Épocas:</b> t = 1, …, ${Tn}.`, `<b>Espacio de estados:</b> 𝒮 = ${est}.`, `<b>Decisiones:</b> ${mod.acciones.join(" y ")} en todos los estados.`,
    "<b>Retornos:</b> la tabla de abajo, iguales en todas las épocas; escríbalos ahí.", "<b>Transiciones:</b> una matriz por decisión, a la derecha.",
    `<b>Contorno:</b> V<sub>${Tn + 1}</sub>(s), la última columna de la tabla; γ = ${numCorto(datos.gamma, 2)}.`]);
}
function pintarModelo() {
  $("elementos").innerHTML = textoElementos();
  // Época que se muestra (solo el embalse cambia con la época)
  $("bloque-epoca-modelo").style.display = varia() ? "" : "none";
  if (varia()) {
    $("epoca-modelo").innerHTML = Array.from({length: T()}, (_, t) => `<option value="${t}">Semana ${t + 1}</option>`).join("");
    epocaVista = Math.min(epocaVista, T() - 1);
    $("epoca-modelo").value = String(epocaVista);
    $("nota-epoca").textContent = epocaVista < EMBALSE.semanasLluvia ? "semana de lluvia" : "semana seca";
  } else epocaVista = 0;
  // Retornos
  const t = epocaVista, propio = caso === "propio";
  const titulo = varia() ? `r<sub>${t + 1}</sub>(s, a)` : "r(s, a), igual en todas las épocas";
  let h = `<div class="nota" style="margin:4px 0 2px">Retornos inmediatos ${titulo}${propio ? " y contorno" : ""}. El guion marca una decisión no factible.</div><table class="tabla-traza compacta"><thead><tr><th>s</th>` +
    mod.acciones.map((_, a) => `<th>${nomA(a)}</th>`).join("") + (propio ? `<th>V<sub>${T() + 1}</sub>(s)</th>` : "") + "</tr></thead><tbody>";
  for (let s = 0; s < S(); s++) {
    h += `<tr><td>${nomS(s)}</td>` + mod.acciones.map((_, a) => {
      if (propio) return `<td><input type="number" step="0.5" value="${datos.retornos[s][a]}" data-s="${s}" data-a="${a}" class="ret" style="width:60px"></td>`;
      return factible(t, s, a) ? `<td>${numCorto(mod.retornos[t][s][a], 3)}</td>` : `<td class="gris">—</td>`;
    }).join("") + (propio ? `<td><input type="number" step="0.5" value="${datos.contorno[s]}" data-s="${s}" class="cont" style="width:60px"></td>` : "") + "</tr>";
  }
  $("retornos").innerHTML = h + "</tbody></table>";
  if (propio) {
    for (const inp of $("retornos").querySelectorAll("input.ret")) inp.addEventListener("change", () => { const v = Number(inp.value); if (Number.isFinite(v)) { datos.retornos[+inp.dataset.s][+inp.dataset.a] = v; recalcular(); } });
    for (const inp of $("retornos").querySelectorAll("input.cont")) inp.addEventListener("change", () => { const v = Number(inp.value); if (Number.isFinite(v)) { datos.contorno[+inp.dataset.s] = v; recalcular(); } });
  }
  // Pestañas por decisión
  aVista = Math.min(aVista, A() - 1);
  $("pestanas").innerHTML = mod.acciones.map((_, a) => `<button data-a="${a}" aria-pressed="${a === aVista}"><span class="muestra" style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;background:${COLOR_A[a % 4]}"></span>P con ${nomA(a)}</button>`).join("");
  for (const b of $("pestanas").querySelectorAll("button")) b.addEventListener("click", () => { aVista = Number(b.dataset.a); pintarModelo(); });
  pintarMatrizModelo();
}
function pintarMatrizModelo() {
  const t = epocaVista, a = aVista;
  if (caso === "propio") {
    $("matriz").replaceChildren();
    editorMatriz($("matriz"), {P: datos.matrices[a], nombres: datos.estados, alCambiar: (M) => { datos.matrices[a] = M; recalcular(); }});
  } else {
    const M = mod.matrices[t][a];
    let h = `<div class="nota" style="margin:0 0 2px">P<sup>${corto(a)}</sup>${varia() ? `<sub>${t + 1}</sub>` : ""}: de s (filas) a s′ (columnas).</div><table class="tabla-traza compacta"><thead><tr><th>de \\ a</th>${mod.estados.map((e) => `<th>${e}</th>`).join("")}</tr></thead><tbody>`;
    for (let s = 0; s < S(); s++) {
      const ok = factible(t, s, a);
      h += `<tr><td>${mod.estados[s]}</td>` + M[s].map((v) => `<td class="${!ok || Math.abs(v) < 1e-12 ? "gris" : ""}">${Math.abs(v) < 1e-12 ? "0" : numCorto(v, 4)}</td>`).join("") +
        (ok ? "" : `<td class="gris" style="text-align:left">no factible</td>`) + "</tr>";
    }
    $("matriz").innerHTML = h + "</tbody></table>";
  }
  if (!valido) { $("grafo").replaceChildren(); $("nota-grafo").textContent = "Alguna fila no suma 1: corríjala para ver el diagrama y la inducción."; return; }
  const P = matrizReal(t, a), sinFilas = P.some((f) => f.every((v) => v === 0));
  dibujarGrafo($("grafo"), P, {nombres: mod.estados, arcosResaltados: arcosDe(P, a), ...disposicion()});
  $("nota-grafo").textContent = `Diagrama de transición con la decisión ${nomA(a)}` + (sinFilas ? ". Los estados en que esta decisión no es factible no tienen flechas: el cuaderno llena su fila con un 1 en la diagonal solo para que la matriz quede completa." : ".");
}
const arcosDe = (P, a) => P.flatMap((f, i) => f.map((v, j) => (v > 1e-12 ? [i, j, COLOR_A[a % 4]] : null)).filter(Boolean));

// ----------------------------------------------------------------------
// 1. La traza de induccion_hacia_atras
// ----------------------------------------------------------------------
function armarTraza() {
  const tr = [], Tn = T(), Sn = S(), An = A(), V = res.V;
  indices = {max: [], arg: [], q: [], contorno: 0};
  const push = (o) => { tr.push(o); return tr.length - 1; };
  push({id: "inicio"}); push({id: "tam"}); push({id: "crea"});
  indices.contorno = push({id: "contorno"});
  for (let t = Tn - 1; t >= 0; t--) {
    indices.max[t] = []; indices.arg[t] = []; indices.q[t] = [];
    push({id: "epoca", t, sigue: true});
    for (let s = 0; s < Sn; s++) {
      indices.q[t][s] = [];
      push({id: "estado", t, s, sigue: true});
      for (let a = 0; a < An; a++) {
        push({id: "accion", t, s, a, sigue: true});
        const ok = factible(t, s, a);
        push({id: "factible", t, s, a, ok, parada: !ok ? "decision" : null});
        if (!ok) continue;
        let cont = 0;
        push({id: "cont0", t, s, a, cont, j: -1});
        for (let j = 0; j < Sn; j++) {
          push({id: "siguiente", t, s, a, j, sigue: true, cont});
          const p = mod.matrices[t][a][s][j];
          push({id: "prob", t, s, a, j, p, cont});
          cont = cont + p * V[t + 1][j];
          push({id: "suma", t, s, a, j, p, cont});
        }
        push({id: "siguiente", t, s, a, j: Sn, sigue: false, cont});
        indices.q[t][s][a] = push({id: "q", t, s, a, cont, parada: "decision"});
      }
      push({id: "accion", t, s, a: An, sigue: false});
      indices.arg[t][s] = push({id: "argmax", t, s});
      indices.max[t][s] = push({id: "max", t, s, parada: s === Sn - 1 ? "epoca" : "estado"});
    }
    push({id: "estado", t, s: Sn, sigue: false});
  }
  push({id: "epoca", t: -1, sigue: false});
  push({id: "fin"});
  return tr;
}
const NIVEL = {linea: 0, decision: 1, estado: 2, epoca: 3};
const esParada = (j) => {
  if (modo === "linea" || j === 0 || j === traza.length - 1) return true;
  const p = traza[j].parada;
  return !!p && NIVEL[p] >= NIVEL[modo];
};
function adelante() {
  if (k >= traza.length - 1) return false;
  let j = k + 1;
  while (j < traza.length - 1 && !esParada(j)) j++;
  k = j; return true;
}
function atras() {
  if (k <= 0) return false;
  let j = k - 1;
  while (j > 0 && !esParada(j)) j--;
  k = j; return true;
}
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (k >= traza.length - 1) k = 0;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintarPaso(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

const lleno = {
  V: (t, s) => (t === T() ? k >= indices.contorno : indices.max[t] && indices.max[t][s] !== undefined && k >= indices.max[t][s]),
  pol: (t, s) => indices.arg[t] && indices.arg[t][s] !== undefined && k >= indices.arg[t][s],
  Q: (t, s, a) => indices.q[t] && indices.q[t][s] && indices.q[t][s][a] !== undefined && k >= indices.q[t][s][a],
};
const Vt = (t) => `V<sub>${t + 1}</sub>`;
/** La ecuación de Bellman del par (t, s, a), con los términos de la suma que ya se recorrieron. */
function cuentaQ(paso) {
  const {t, s, a} = paso, r = mod.retornos[t][s][a], g = mod.gamma, M = mod.matrices[t][a][s], V = res.V[t + 1];
  const hasta = paso.id === "cont0" ? -1 : paso.id === "siguiente" ? paso.j - 1 : paso.id === "prob" ? paso.j - 1 : paso.id === "suma" ? paso.j : S() - 1;
  const terminos = M.map((p, j) => {
    const txt = `${numCorto(p, 4)} · ${numP(V[j], 4)}`, actual = (paso.id === "prob" || paso.id === "suma") && paso.j === j;
    const estilo = actual ? "background:var(--resaltado);font-weight:700" : j > hasta ? "color:var(--tinta-3)" : Math.abs(p) < 1e-12 ? "color:var(--tinta-3)" : "";
    return `<span style="${estilo}">${j > hasta && !actual ? `P(${mod.estados[j]})·${Vt(t + 1)}(${mod.estados[j]})` : txt}</span>`;
  });
  const gtxt = g === 1 ? "" : `${numCorto(g, 3)} · `;
  let h = `Q<sub>${t + 1}</sub>(${mod.estados[s]}, ${corto(a)}) = r<sub>${t + 1}</sub>(${mod.estados[s]}, ${corto(a)}) + ${g === 1 ? "" : "γ "}Σ<sub>s′</sub> P<sub>${t + 1}</sub>(s′ | ${mod.estados[s]}, ${corto(a)}) ${Vt(t + 1)}(s′)<br>` +
    `= ${numP(r, 4)} + ${gtxt}(${terminos.join(" + ")})`;
  if (hasta >= 0) h += `<br>continuación hasta ahora = ${numCorto(paso.cont, 4)}`;
  if (paso.id === "q" || (paso.id === "siguiente" && !paso.sigue)) h += `<br>= ${numP(r, 4)} + ${gtxt}${numP(paso.cont, 4)} = <b>${numCorto(r + g * paso.cont, 4)}</b>`;
  return h;
}
function cuentaMax(t, s) {
  const Q = res.Q[t][s], partes = Q.map((q, a) => (Number.isNaN(q) ? null : `${corto(a)}: ${numCorto(q, 4)}`)).filter(Boolean);
  const pa = res.politica[t][s];
  return `${Vt(t)}(${mod.estados[s]}) = máx{${partes.join("; ")}} = <b>${numCorto(res.V[t][s], 4)}</b><br>π<sub>${t + 1}</sub>(${mod.estados[s]}) = ${nomA(pa)}` +
    (Q.filter((q) => !Number.isNaN(q) && Math.abs(q - Q[pa]) < 1e-12).length > 1 ? " (empate: <code>np.nanargmax</code> se queda con la primera)" : "");
}
function pintarPaso() {
  if (!valido) return;
  const paso = traza[k];
  $("atras").disabled = k <= 0; $("adelante").disabled = $("final").disabled = k >= traza.length - 1;
  const tieneT = paso.t !== undefined && paso.t >= 0, tieneS = tieneT && paso.s !== undefined && paso.s < S(), tieneA = tieneS && paso.a !== undefined && paso.a < A();
  $("i-t").textContent = tieneT ? paso.t + 1 : paso.id === "contorno" ? T() + 1 : "—";
  $("i-t-det").textContent = tieneT ? `epoca = ${paso.t} en el código` : paso.id === "contorno" ? "la condición de contorno" : "";
  $("i-s").textContent = tieneS ? mod.estados[paso.s] : "—";
  $("i-s-det").textContent = tieneS ? `estado = ${paso.s}` : "";
  $("i-a").textContent = tieneA ? corto(paso.a) : "—";
  $("i-a-det").textContent = tieneA ? `accion = ${paso.a}${factible(paso.t, paso.s, paso.a) ? "" : ", no factible"}` : "";
  // Cuenta
  let cuenta;
  if (tieneA && ["cont0", "siguiente", "prob", "suma", "q"].includes(paso.id)) cuenta = cuentaQ(paso);
  else if (tieneS && (paso.id === "argmax" || paso.id === "max")) cuenta = cuentaMax(paso.t, paso.s);
  else if (tieneA && paso.id === "factible" && !paso.ok) cuenta = `r<sub>${paso.t + 1}</sub>(${mod.estados[paso.s]}, ${corto(paso.a)}) no existe: ${nomA(paso.a)} no es factible en ${nomS(paso.s)}.`;
  else if (paso.id === "contorno") cuenta = `${Vt(T())}(s) = g(s): ` + mod.estados.map((e, s) => `${Vt(T())}(${e}) = ${numCorto(mod.contorno[s], 4)}`).join("; ");
  else cuenta = `Q<sub>t</sub>(s, a) = r<sub>t</sub>(s, a) + γ Σ<sub>s′</sub> P<sub>t</sub>(s′ | s, a) V<sub>t+1</sub>(s′),  V<sub>t</sub>(s) = máx<sub>a</sub> Q<sub>t</sub>(s, a)`;
  $("cuenta").innerHTML = cuenta;
  // Diagrama de la decisión en curso, con V_{t+1} en los nodos
  if (tieneT) {
    const a = tieneA && factible(paso.t, paso.s, paso.a) ? paso.a : tieneS && lleno.pol(paso.t, paso.s) ? res.politica[paso.t][paso.s] : null;
    const aDib = a === null ? 0 : a, P = matrizReal(paso.t, aDib);
    const arcos = a !== null && tieneS ? P[paso.s].map((v, j) => (v > 1e-12 ? [paso.s, j, COLOR_A[aDib % 4]] : null)).filter(Boolean) : [];
    const arco = (paso.id === "prob" || paso.id === "suma") && P[paso.s][paso.j] > 1e-12 ? [paso.s, paso.j] : null;
    const marcas = Object.fromEntries(mod.estados.map((_, j) => [j, `V=${numCorto(res.V[paso.t + 1][j], 2)}`]));
    dibujarGrafo($("grafo-paso"), P, {nombres: mod.estados, activo: tieneS ? paso.s : null, arcosResaltados: arcos, arco, marcas, atenuados: [], ...disposicion()});
    $("nota-grafo-paso").innerHTML = a === null
      ? `Junto a cada nodo, ${Vt(paso.t + 1)}(s′), que ya se conoce cuando empieza la época ${paso.t + 1}.`
      : `Las flechas de color salen de ${mod.estados[paso.s]} con la decisión ${nomA(a)}; junto a cada nodo está ${Vt(paso.t + 1)}(s′). Q es el retorno más el promedio de esos valores, ponderado por las probabilidades de las flechas.`;
  } else { $("grafo-paso").replaceChildren(); $("nota-grafo-paso").textContent = ""; }
  pintarTablaQ(paso); pintarTablaV(paso);
  flujo.activar(paso.id === "epoca" || paso.id === "estado" || paso.id === "accion" || paso.id === "siguiente" ? paso.id : paso.id, valoresPuente(paso));
  $("narracion").innerHTML = narrar(paso);
}
function pintarTablaQ(paso) {
  const t = paso.t !== undefined && paso.t >= 0 ? paso.t : null;
  if (t === null) { $("tabla-q").innerHTML = ""; return; }
  let h = `<div class="nota" style="margin:2px 0">Q<sub>${t + 1}</sub>(s, a) de la época ${t + 1}; en negrita, el máximo de cada fila.</div><table class="tabla-traza compacta"><thead><tr><th>s</th>${mod.acciones.map((_, a) => `<th style="color:${COLOR_A[a % 4]}">${nomA(a)}</th>`).join("")}</tr></thead><tbody>`;
  for (let s = 0; s < S(); s++) {
    h += `<tr><td>${nomS(s)}</td>` + mod.acciones.map((_, a) => {
      const actual = paso.s === s && paso.a === a, ok = factible(t, s, a);
      const estilo = actual ? "background:var(--resaltado)" : "";
      if (!ok) return `<td class="gris" style="${estilo}">—</td>`;
      if (!lleno.Q(t, s, a)) return `<td class="gris" style="${estilo}">·</td>`;
      const mejor = lleno.pol(t, s) && res.politica[t][s] === a;
      return `<td style="${estilo}${mejor ? ";font-weight:700" : ""}">${numCorto(res.Q[t][s][a], 4)}</td>`;
    }).join("") + "</tr>";
  }
  $("tabla-q").innerHTML = h + "</tbody></table>";
}
function pintarTablaV(paso) {
  const Tn = T(), actualT = paso.t !== undefined ? paso.t : null;
  let h = `<div class="nota" style="margin:2px 0">V<sub>t</sub>(s) y, debajo, π<sub>t</sub>(s). Se llena de derecha a izquierda.</div><table class="tabla-traza compacta"><thead><tr><th>s</th>` +
    Array.from({length: Tn + 1}, (_, t) => `<th class="${t === actualT ? "col-actual" : ""}">t = ${t + 1}</th>`).join("") + "</tr></thead><tbody>";
  for (let s = 0; s < S(); s++) {
    h += `<tr><td>${nomS(s)}</td>` + Array.from({length: Tn + 1}, (_, t) => {
      const cl = t === actualT ? "col-actual" : "", actual = t === actualT && paso.s === s && (paso.id === "max" || paso.id === "argmax");
      if (!lleno.V(t, s) && !(t < Tn && lleno.pol(t, s))) return `<td class="gris ${cl}" style="${actual ? "background:var(--resaltado)" : ""}">·</td>`;
      const v = lleno.V(t, s) ? numCorto(res.V[t][s], 3) : "·";
      const pol = t < Tn && lleno.pol(t, s) ? `<br><span style="color:${COLOR_A[res.politica[t][s] % 4]};font-weight:650">${corto(res.politica[t][s])}</span>` : t === Tn ? "<br><span class=\"gris\">g(s)</span>" : "";
      return `<td class="${cl}" style="${actual ? "background:var(--resaltado)" : ""}">${v}${pol}</td>`;
    }).join("") + "</tr>";
  }
  $("tabla-v").innerHTML = h + "</tbody></table>";
}
function valoresPuente(paso) {
  const e = (s) => `${s} (${mod.estados[s]})`;
  switch (paso.id) {
    case "inicio": return `${T()} épocas, ${S()} estados, ${A()} decisiones, gamma = ${numCorto(mod.gamma, 3)}`;
    case "tam": return `numero_epocas = ${T()}, numero_estados = ${S()}, numero_acciones = ${A()}`;
    case "crea": return `V es de ${T() + 1} × ${S()}, politica de ${T()} × ${S()} y Q de ${T()} × ${S()} × ${A()}`;
    case "contorno": return `V[${T()}] = (${mod.contorno.map((v) => numCorto(v, 4)).join("; ")})`;
    case "epoca": return paso.sigue ? `epoca = ${paso.t}, la época ${paso.t + 1} del libro` : "range(numero_epocas − 1, −1, −1) se acabó";
    case "estado": return paso.sigue ? `estado = ${e(paso.s)}` : `ya se recorrieron los ${S()} estados de la época ${paso.t + 1}`;
    case "accion": return paso.sigue ? `accion = ${paso.a} (${nomA(paso.a)})` : `ya se recorrieron las ${A()} decisiones de ${mod.estados[paso.s]}`;
    case "factible": return paso.ok ? `retornos[${paso.t}, ${paso.s}, ${paso.a}] = ${numCorto(mod.retornos[paso.t][paso.s][paso.a], 4)}: sí` : `retornos[${paso.t}, ${paso.s}, ${paso.a}] = nan: no, continue`;
    case "cont0": return "continuacion = 0.0";
    case "siguiente": return paso.sigue ? `siguiente = ${e(paso.j)}` : `la suma terminó: continuacion = ${numCorto(paso.cont, 4)}`;
    case "prob": return `probabilidad = matrices[${paso.t}][${paso.a}][${paso.s}, ${paso.j}] = ${numCorto(paso.p, 4)}`;
    case "suma": return `continuacion = ${numCorto(paso.cont - paso.p * res.V[paso.t + 1][paso.j], 4)} + ${numCorto(paso.p, 4)} · ${numP(res.V[paso.t + 1][paso.j], 4)} = ${numCorto(paso.cont, 4)}`;
    case "q": return `Q[${paso.t}, ${paso.s}, ${paso.a}] = ${numCorto(mod.retornos[paso.t][paso.s][paso.a], 4)} + ${numCorto(mod.gamma, 3)} · ${numP(paso.cont, 4)} = ${numCorto(res.Q[paso.t][paso.s][paso.a], 4)}`;
    case "argmax": return `politica[${paso.t}, ${paso.s}] = ${res.politica[paso.t][paso.s]} (${nomA(res.politica[paso.t][paso.s])})`;
    case "max": return `V[${paso.t}, ${paso.s}] = ${numCorto(res.V[paso.t][paso.s], 4)}`;
    default: return `V[0] = (${res.V[0].map((v) => numCorto(v, 3)).join("; ")}); politica[0] = (${res.politica[0].map((a) => corto(a)).join(", ")})`;
  }
}
function narrar(paso) {
  const t = paso.t, nS = (s) => nomS(s);
  switch (paso.id) {
    case "inicio": return enc("La función") + `Recibe una matriz de transición por época y por decisión, los retornos r<sub>t</sub>(s, a), la condición de contorno g(s) y γ. Devuelve V<sub>t</sub>(s), la política π<sub>t</sub>(s) y todos los Q<sub>t</sub>(s, a), para poder compararlos con las cuentas a mano.`;
    case "tam": return enc("Tamaños") + `Los tres números salen de la forma del arreglo de retornos: ${T()} épocas, ${S()} estados y ${A()} decisiones.`;
    case "crea": return enc("Las tablas vacías") + `V tiene una fila más que épocas, porque también guarda V<sub>${T() + 1}</sub>, el valor después de la última época. Q empieza lleno de NaN («no es un número»): las casillas de las decisiones no factibles se quedan así.`;
    case "contorno": return enc("La condición de contorno") + `La inducción empieza por el final: después de la última época el valor es g(s), y no hay nada que decidir. ${caso === "venta" ? "Si la máquina no se vendió, vale la chatarra; si se vendió, nada." : caso === "embalse" ? "El agua que queda vale lo que se fijó por unidad." : caso === "vuelo" ? "Un cupo sin vender no vale nada." : ""}`;
    case "epoca": return paso.sigue
      ? enc(`Época ${t + 1}`) + `El ciclo de las épocas va hacia atrás: ${t + 1 === T() ? "empieza por la última" : `después de la época ${t + 2} viene la ${t + 1}`}. Lo que se necesita de la época siguiente, ${Vt(t + 1)}, ya está en la tabla, en la columna t = ${t + 2}.`
      : enc("Terminó") + "Se recorrieron todas las épocas, de la última a la primera.";
    case "estado": return paso.sigue ? enc(`Época ${t + 1}, ${nS(paso.s)}`) + `Para el estado ${nS(paso.s)} se calculará el valor de cada decisión y se escogerá la mejor.`
      : enc(`Fin de la época ${t + 1}`) + `La columna t = ${t + 1} de la tabla de V y π está completa. El principio de optimalidad garantiza que no hay que volver a ella: la decisión óptima de la época ${t} solo necesita ${Vt(t)}.`;
    case "accion": return paso.sigue ? enc(`${nS(paso.s)}, ${nomA(paso.a)}`) + `Se evalúa la decisión ${nomA(paso.a)} en ${nS(paso.s)}.`
      : enc(`${nS(paso.s)}: todas las decisiones`) + "Ya están todos los Q de este estado; falta escoger el mayor.";
    case "factible": return paso.ok ? enc("¿Es factible?") + `r<sub>${t + 1}</sub>(${mod.estados[paso.s]}, ${corto(paso.a)}) = ${numCorto(mod.retornos[t][paso.s][paso.a], 4)} es un número, así que la decisión es factible y se calcula su Q.`
      : enc("No factible") + `${caso === "embalse" ? `No se pueden turbinar ${paso.a} unidades con el embalse en ${paso.s}.` : "Esta decisión no está permitida en este estado."} Su retorno es NaN, y <code>continue</code> salta a la decisión siguiente sin calcular nada; en la tabla de Q queda el guion.`;
    case "cont0": return enc("La continuación") + `El valor esperado de la época siguiente se acumula en una suma que empieza en 0: un término por cada estado s′ al que se puede llegar.`;
    case "siguiente": return paso.sigue ? enc(`s′ = ${mod.estados[paso.j]}`) + `Se agrega el término del estado siguiente ${nS(paso.j)}.`
      : enc("La suma terminó") + `El valor esperado de lo que viene, si hoy se decide ${nomA(paso.a)}, es ${numCorto(paso.cont, 4)}.`;
    case "prob": return enc(`P(${mod.estados[paso.j]} | ${mod.estados[paso.s]}, ${corto(paso.a)})`) + `La probabilidad de pasar de ${nS(paso.s)} a ${nS(paso.j)} con ${nomA(paso.a)} es ${numCorto(paso.p, 4)}: la casilla (${mod.estados[paso.s]}, ${mod.estados[paso.j]}) de la matriz de esa decisión.` +
      (Math.abs(paso.p) < 1e-12 ? " Vale 0, así que el término no suma nada, pero el código lo recorre igual." : "");
    case "suma": return enc("Un término más") + `Se suma ${numCorto(paso.p, 4)} · ${numP(res.V[t + 1][paso.j], 4)}: la probabilidad de llegar a ${nS(paso.j)} por el valor de estar ahí en la época ${t + 2}, ${Vt(t + 1)}(${mod.estados[paso.j]}) = ${numCorto(res.V[t + 1][paso.j], 4)}.`;
    case "q": return enc(`Q${String(t + 1).replace(/\d/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[c])}(${mod.estados[paso.s]}, ${corto(paso.a)})`) + `El valor de decidir ${nomA(paso.a)} en ${nS(paso.s)} y decidir bien de ahí en adelante es el retorno de hoy, ${numCorto(mod.retornos[t][paso.s][paso.a], 4)}, más ${mod.gamma === 1 ? "" : "γ por "}la continuación, ${numCorto(paso.cont, 4)}: ${numCorto(res.Q[t][paso.s][paso.a], 4)}.`;
    case "argmax": {
      const pa = res.politica[t][paso.s];
      return enc("La mejor decisión") + `En ${nS(paso.s)}, época ${t + 1}, conviene ${nomA(pa)}. ${explicarDecision(t, paso.s, pa)}`;
    }
    case "max": return enc(`${Vt(t).replace(/<[^>]+>/g, "")}(${mod.estados[paso.s]})`) + `El valor óptimo es el mayor Q, ${numCorto(res.V[t][paso.s], 4)}. Esta casilla se usará en la época ${t}${t === 0 ? ", que no existe: es el valor del problema completo" : ""}.`;
    default: return enc("Resultado") + lecturaFinal();
  }
}
function explicarDecision(t, s, a) {
  if (caso === "venta" && s < 3) {
    const seguir = res.Q[t][s][1];
    return a === 0 ? `Aceptar ${mod.estados[s]} vale más que rechazar y seguir esperando (${numCorto(seguir, 4)}).` : `Rechazar y esperar vale ${numCorto(seguir, 4)}, más que los ${mod.estados[s]} de la oferta.`;
  }
  if (caso === "embalse") return a < s ? `Guardar ${s - a} ${s - a === 1 ? "unidad" : "unidades"} rinde más que venderlas a ${datos.precios[t]} esta semana.` : a === 0 ? "No hay agua que turbinar." : "Con este precio conviene turbinar todo.";
  if (caso === "vuelo" && s > 0) {
    const u = umbralVuelo(mod), d = res.V[t + 1][s] - res.V[t + 1][s - 1];
    return u === null ? "" : `El valor marginal de un cupo en la época siguiente es Δ = ${numCorto(d, 3)}; el precio alto conviene si Δ ≥ ${numCorto(u, 3)}.`;
  }
  return "";
}

// ----------------------------------------------------------------------
// 2. La política óptima
// ----------------------------------------------------------------------
function pintarPolitica() {
  const Tn = T();
  let h = `<div class="nota" style="margin:0 0 2px">π<sub>t</sub>(s) y V<sub>t</sub>(s) en cada época${caso === "venta" ? " (en «vendida» las dos decisiones dan lo mismo)" : ""}.</div><table class="tabla-traza compacta"><thead><tr><th>s</th>` +
    Array.from({length: Tn}, (_, t) => `<th>t = ${t + 1}</th>`).join("") + "</tr></thead><tbody>";
  for (let s = 0; s < S(); s++) {
    h += `<tr><td>${nomS(s)}</td>` + Array.from({length: Tn}, (_, t) => {
      const a = res.politica[t][s];
      return `<td style="background:${FONDO_A[a % 4]}"><b>${corto(a)}</b><br>${numCorto(res.V[t][s], 2)}</td>`;
    }).join("") + "</tr>";
  }
  h += "</tbody></table>" + `<div class="leyenda" style="margin-top:4px">${mod.acciones.map((_, a) => `<span><span class="muestra" style="background:${FONDO_A[a % 4]};border:1px solid ${COLOR_A[a % 4]}"></span>${nomA(a)}</span>`).join("")}</div>`;
  $("politica").innerHTML = h;
  const sem = Array.from({length: Tn}, (_, t) => t + 1);
  if (caso === "venta") {
    const u = umbralVenta(res.politica, mod.ofertas), puntos = [];
    u.forEach((v, t) => { puntos.push([t + 0.55, v]); puntos.push([t + 1.45, v]); });
    graficoLineas($("g-politica"), {series: [{nombre: "Oferta mínima aceptada", color: COLOR_A[0], puntos}], x: {etiqueta: "semana", dominio: [0.5, Tn + 0.5]},
      y: {etiqueta: "Oferta mínima aceptada", dominio: [5, 11]}, formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => numCorto(v, 1), alto: 200});
  } else if (caso === "embalse") {
    const va = valorDelAgua(res.V, mod.matrices), precio = [];
    datos.precios.forEach((p, t) => { precio.push([t + 0.6, p]); precio.push([t + 1.4, p]); });
    graficoLineas($("g-politica"), {series: [...va.map((f, s) => ({nombre: `Guardar la unidad ${s + 1}`, color: COLOR_A[s], puntos: f.map((v, t) => [t + 1, v])})),
      {nombre: "Precio de la semana", color: GRIS, guion: "5 4", ancho: 1.5, puntos: precio}],
    x: {etiqueta: "semana", dominio: [0.5, Tn + 0.5]}, y: {etiqueta: "Valor de guardar cada unidad de agua, W_t(y) − W_t(y − 1)"}, formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => numCorto(v, 1), alto: 220});
  } else if (caso === "vuelo") {
    const u = umbralVuelo(mod);
    const series = Array.from({length: S() - 1}, (_, c) => ({nombre: `Cupo ${c + 1}`, color: COLOR_A[c % 4], guion: c >= 4 ? "4 3" : undefined, puntos: sem.map((t) => [t, res.V[t][c + 1] - res.V[t][c]])}));
    graficoLineas($("g-politica"), {series, x: {etiqueta: "período t", dominio: [1, Math.max(Tn, 2)]}, y: {etiqueta: "Valor marginal del cupo c en la época siguiente, V_{t+1}(c) − V_{t+1}(c − 1)", desdeCero: true},
      referencias: u !== null ? [{y: u, texto: `umbral ${numCorto(u, 2)}`}] : [], formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => numCorto(v, 1), alto: 220});
  } else {
    graficoLineas($("g-politica"), {series: mod.estados.map((e, s) => ({nombre: `s = ${e}`, color: COLOR_A[s % 4], puntos: Array.from({length: Tn + 1}, (_, t) => [t + 1, res.V[t][s]])})),
      x: {etiqueta: "época t", dominio: [1, Tn + 1]}, y: {etiqueta: "V_t(s)"}, formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => numCorto(v, 2), alto: 200});
  }
  $("lectura").innerHTML = enc("Lectura") + lecturaFinal();
}
function lecturaFinal() {
  const Tn = T();
  if (caso === "venta") {
    const u = umbralVenta(res.politica, mod.ofertas), tramos = [];
    u.forEach((v, t) => { const ult = tramos[tramos.length - 1]; if (ult && ult.v === v) ult.hasta = t + 1; else tramos.push({v, desde: t + 1, hasta: t + 1}); });
    const txt = tramos.map((x) => `${x.desde === x.hasta ? `en la semana ${x.desde}` : `de la semana ${x.desde} a la ${x.hasta}`} ${x.v === null ? "no acepta ninguna" : x.v === 10 ? "acepta solo 10" : `acepta desde ${x.v}`}`);
    return `La empresa ${txt.join("; ")}. El umbral baja a medida que se acaba el tiempo, porque cada semana de espera vale menos. Antes de ver la primera oferta, el valor esperado es Σ p<sub>i</sub> V<sub>1</sub>(i) = ${numCorto(valorInicialVenta(res.V, mod.probs), 4)} millones.`;
  }
  if (caso === "embalse") {
    return `Desde el embalse lleno la política óptima vale V<sub>1</sub>(3) = ${numCorto(res.V[0][3], 2)}. La gráfica muestra el valor de cada unidad de agua: se turbina una unidad cuando el precio de la semana es al menos lo que vale guardarla. La primera unidad casi nunca se turbina antes de la última semana; la tercera, la que se vertería si llueve, se turbina antes.`;
  }
  if (caso === "vuelo") {
    const u = umbralVuelo(mod);
    return `Con ${datos.cupos} ${datos.cupos === 1 ? "cupo" : "cupos"} y ${Tn} ${Tn === 1 ? "período" : "períodos"}, el ingreso esperado es V<sub>1</sub>(${datos.cupos}) = ${numCorto(res.V[0][datos.cupos], 2)}. ` +
      (u === null ? "Los dos precios se venden con la misma probabilidad, así que gana el más alto." : mod.q[1] > mod.q[0]
        ? `El precio alto conviene cuando el valor marginal del cupo en la época siguiente es al menos ${numCorto(u, 2)}: los cupos escasos o el tiempo largo hacen que valga la pena esperar a un cliente que pague más.`
        : "El precio bajo se vende con menos probabilidad que el alto, así que nunca conviene.");
  }
  return `Con γ = ${numCorto(mod.gamma, 2)}, V<sub>1</sub> = (${res.V[0].map((v) => numCorto(v, 3)).join("; ")}). Si la política cambia de una época a otra es porque el tiempo que falta cambia el valor de lo que viene.`;
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function armarFlujo() {
  flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
}
function recalcular() {
  detener();
  mod = armarModelo();
  pintarModelo();
  const zonas = ["tabla-q", "tabla-v", "grafo-paso", "politica", "g-politica"];
  if (!valido) {
    zonas.forEach((id) => { $(id).replaceChildren(); });
    $("narracion").innerHTML = enc("Las probabilidades no suman 1") + "Corrija la distribución o la matriz (o use «normalizar») para hacer la inducción.";
    $("lectura").innerHTML = ""; $("cuenta").innerHTML = "";
    return;
  }
  res = induccionHaciaAtras(mod.matrices, mod.retornos, mod.contorno, mod.gamma);
  traza = armarTraza(); k = 0;
  armarFlujo();
  pintarPaso(); pintarPolitica();
}
function cargarCaso() {
  datos = datosIniciales(caso);
  $("nota-caso").textContent = CASOS[caso].nota;
  aVista = 0; epocaVista = 0;
  construirParametros();
  recalcular();
}

$("caso").innerHTML = Object.entries(CASOS).map(([c, x]) => `<option value="${c}">${x.titulo}</option>`).join("");
$("caso").addEventListener("change", () => { caso = $("caso").value; cargarCaso(); });
$("restaurar").addEventListener("click", cargarCaso);
$("epoca-modelo").addEventListener("change", () => { epocaVista = Number($("epoca-modelo").value); pintarModelo(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintarPaso(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintarPaso(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarPaso(); });
$("final").addEventListener("click", () => { detener(); k = traza.length - 1; pintarPaso(); });
$("reproducir").addEventListener("click", reproducir);
for (const b of document.querySelectorAll("[data-modo]")) b.addEventListener("click", () => {
  modo = b.dataset.modo;
  for (const c of document.querySelectorAll("[data-modo]")) c.setAttribute("aria-pressed", c === b);
});
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${VELOCIDADES[$("velocidad").value]} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido || !res) return;
  anchoPrevio = window.innerWidth;
  pintarMatrizModelo(); armarFlujo(); pintarPaso(); pintarPolitica();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
cargarCaso();
avisarAltura();
