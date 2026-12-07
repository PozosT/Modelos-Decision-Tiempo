// panel_mdp_infinito.js — el panel «El modelo de decisión» de las páginas del capítulo 6: escoge el ejemplo,
// construye los controles de sus datos, escribe los seis elementos, la tabla de retornos y una matriz con su
// grafo por decisión. Lo usan iteracion_valor.js e iteracion_politica.js con los mismos id en el HTML.
import {numCorto} from "./comun.js";
import {modeloCafe, modeloFerreteria, modeloTransformador, CAFE, FERRETERIA, TRANSFORMADOR, costoBodegaFaltante} from "./mdp_infinito.js";
import {matricesValidas, vectorValido} from "./mdp.js";
import {dibujarGrafo, editorMatriz, editorVector} from "./grafo.js";

const $ = (id) => document.getElementById(id);
/** Los cuatro estados del transformador en un cuadrado, para que ningún arco pase por detrás de otro nodo. */
export const DISPOSICION_TRAFO = {posiciones: [[0, 0], [1, 0], [1, 1], [0, 1]], proporcion: 0.5};
export const COLOR_A = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#8a63d2", "#52514e"];
export const FONDO_A = ["#dbe8f8", "#fbe1d6", "#d3f0e5", "#fbedc7", "#e6dcf5", "#e4e3e0"];

const PROPIO = {
  estados: ["1", "2", "3"], acciones: ["A", "B"], gamma: 0.9,
  retornos: [[5, 2], [1, 4], [0, 3]],
  matrices: [[[0.6, 0.4, 0], [0.1, 0.6, 0.3], [0, 0.2, 0.8]], [[0.2, 0.3, 0.5], [0.5, 0.5, 0], [0.7, 0, 0.3]]],
};
/** El modelo propio con dos estados, para las páginas que dibujan el programa lineal en el plano. */
const PROPIO2 = {
  estados: ["1", "2"], acciones: ["A", "B"], gamma: 0.9,
  retornos: [[5, 2], [1, 4]],
  matrices: [[[0.6, 0.4], [0.3, 0.7]], [[0.2, 0.8], [0.5, 0.5]]],
};
export const CASOS = {
  cafe: {titulo: "Publicidad en una cafetería (ej. 1)", nota: "Ventas altas (A) o bajas (B); cada mes se decide no hacer publicidad (N) o hacerla (P). Escriba las utilidades en la tabla de retornos y cambie las probabilidades en las matrices."},
  ferreteria: {titulo: "La ferretería (ej. 2)", nota: "Inventario al abrir, de 0 a la capacidad; se decide cuántas unidades pedir. Cambie la distribución de la demanda, los costos y la capacidad."},
  transformador: {titulo: "Mantenimiento de un transformador (ej. 3)", nota: "Nuevo (0), desgaste leve (1), desgaste alto (2) o fallado (3); se decide operar (O) o hacer mantenimiento (M), que en el estado 3 es la reparación. Cambie los costos y las probabilidades de deterioro."},
  propio: {titulo: "Mi propio modelo", nota: "Escriba los retornos y una matriz por decisión; la pestaña escoge cuál se edita. Puede usar de 2 a 4 estados."},
};

/**
 * Crea el panel. `alCambiar()` se llama cada vez que cambia el modelo; `conEpsilon` agrega la tolerancia ε.
 * Devuelve {modelo(), valido(), caso(), nomS(s), nomA(a), corto(a), disposicion(), cargar(caso)}.
 */
export function crearPanel({alCambiar, conEpsilon = false, casoInicial = "cafe", casos = Object.keys(CASOS), maxEstados = 4}) {
  let caso = casoInicial, datos = null, mod = null, valido = true, aVista = 0;

  function datosIniciales(c) {
    if (c === "cafe") return {retornos: CAFE.retornos.map((f) => [...f]), matrices: JSON.parse(JSON.stringify(CAFE.matrices)), gamma: CAFE.gamma, epsilon: 0.01};
    if (c === "ferreteria") return {...FERRETERIA, demanda: [...FERRETERIA.demanda], epsilon: 0.01};
    if (c === "transformador") return {...TRANSFORMADOR, utilidades: [...TRANSFORMADOR.utilidades], deterioro: TRANSFORMADOR.deterioro.map((f) => [...f]), epsilon: 0.01};
    return {...JSON.parse(JSON.stringify(maxEstados <= 2 ? PROPIO2 : PROPIO)), epsilon: 0.01};
  }
  function armar() {
    valido = true;
    const d = datos;
    if (caso === "cafe") { valido = matricesValidas([d.matrices]); return modeloCafe(d); }
    if (caso === "ferreteria") { valido = vectorValido(d.demanda); return modeloFerreteria(d); }
    if (caso === "transformador") {
      const fila = (p) => p.every((v) => v >= -1e-12) && p.reduce((x, y) => x + y, 0) <= 1 + 1e-12;
      valido = fila([d.deterioro[1][2], d.deterioro[1][3]]);
      return modeloTransformador(d);
    }
    valido = matricesValidas([d.matrices]);
    return {estados: d.estados, acciones: d.acciones, gamma: d.gamma, retornos: d.retornos.map((f) => [...f]), matrices: d.matrices};
  }
  const S = () => mod.estados.length;
  const nomS = (s) => (caso === "ferreteria" ? `${mod.estados[s]} en bodega` : caso === "transformador" ? ["0 (nuevo)", "1 (leve)", "2 (alto)", "3 (fallado)"][s] : mod.estados[s]);
  const nomA = (a) => (caso === "ferreteria" ? `pedir ${mod.acciones[a]}` : caso === "transformador" ? (a === 0 ? "operar (O)" : "mantenimiento (M)") : caso === "cafe" ? (a === 0 ? "sin publicidad (N)" : "publicidad (P)") : mod.acciones[a]);
  const corto = (a) => mod.acciones[a];
  const factible = (s, a) => !Number.isNaN(mod.retornos[s][a]);
  const disposicion = () => (caso === "transformador" ? DISPOSICION_TRAFO : caso === "ferreteria" ? {lineal: true} : {});
  /** La matriz de a sin las filas en que a no es factible (el cuaderno las llena con un 1 en la diagonal). */
  const matrizReal = (a) => mod.matrices[a].map((f, s) => (factible(s, a) ? f : f.map(() => 0)));

  // Controles
  const deslizador = (id, rotulo, min, max, paso, valor, ancho = 170) =>
    `<div class="control" style="min-width:${ancho}px"><label for="${id}">${rotulo}: <span class="valor" id="${id}-valor"></span></label><input type="range" id="${id}" min="${min}" max="${max}" step="${paso}" value="${valor}"></div>`;
  const caja = (id, rotulo, valor, paso = 1) => `<div class="control"><label for="${id}">${rotulo}</label><input type="number" id="${id}" value="${valor}" step="${paso}" style="width:80px"></div>`;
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
    const comunes = deslizador("gamma", "Factor de descuento γ", 0.5, 0.99, 0.01, d.gamma, 170) +
      (conEpsilon ? `<div class="control"><label for="epsilon">Tolerancia ε</label><select id="epsilon">${[0.1, 0.01, 0.001, 0.0001].map((e) => `<option value="${e}" ${e === d.epsilon ? "selected" : ""}>${numCorto(e, 4)}</option>`).join("")}</select></div>` : "");
    if (caso === "cafe") {
      p.innerHTML = comunes;
    } else if (caso === "ferreteria") {
      p.innerHTML = `<div class="control"><label>Probabilidad de cada demanda</label><div id="ed-demanda"></div></div>` +
        deslizador("capacidad", "Capacidad", 2, 5, 1, d.capacidad, 120) +
        caja("c-pedido", "Costo por unidad pedida", d.costoPedido, 0.5) + caja("c-bodega", "Costo por unidad guardada", d.costoBodega, 0.5) +
        caja("c-faltante", "Costo por venta perdida", d.costoFaltante, 0.5) + comunes;
      editorVector($("ed-demanda"), {p: d.demanda, etiquetas: d.demanda.map((_, i) => String(i)), alCambiar: (v) => { d.demanda = v; recalcular(); }});
      enlazarDeslizador("capacidad", (v) => { d.capacidad = v; aVista = 0; }, String);
      enlazarCaja("c-pedido", (v) => { d.costoPedido = v; });
      enlazarCaja("c-bodega", (v) => { d.costoBodega = v; });
      enlazarCaja("c-faltante", (v) => { d.costoFaltante = v; });
    } else if (caso === "transformador") {
      p.innerHTML = deslizador("c-mant", "Costo del mantenimiento", 0, 20, 0.5, d.costoMantenimiento) + deslizador("c-rep", "Costo de la reparación", 0, 30, 0.5, d.costoReparacion) +
        [0, 1, 2].map((s) => caja(`u${s}`, `Utilidad en ${s}`, d.utilidades[s], 0.5)).join("") +
        deslizador("p01", "Desgaste de 0 a 1", 0, 1, 0.05, d.deterioro[0][1], 140) + deslizador("p12", "Desgaste de 1 a 2", 0, 1, 0.05, d.deterioro[1][2], 140) +
        deslizador("p13", "Falla desde 1", 0, 1, 0.05, d.deterioro[1][3], 130) + deslizador("p23", "Falla desde 2", 0, 1, 0.05, d.deterioro[2][3], 130) + comunes;
      enlazarDeslizador("c-mant", (v) => { d.costoMantenimiento = v; });
      enlazarDeslizador("c-rep", (v) => { d.costoReparacion = v; });
      [0, 1, 2].forEach((s) => enlazarCaja(`u${s}`, (v) => { d.utilidades[s] = v; }));
      const D = d.deterioro;
      enlazarDeslizador("p01", (v) => { D[0] = [1 - v, v, 0, 0]; });
      enlazarDeslizador("p12", (v) => { D[1] = [0, 1 - v - D[1][3], v, D[1][3]]; });
      enlazarDeslizador("p13", (v) => { D[1] = [0, 1 - D[1][2] - v, D[1][2], v]; });
      enlazarDeslizador("p23", (v) => { D[2] = [0, 0, 1 - v, v]; });
    } else {
      p.innerHTML = comunes + (maxEstados > 2 ? `<div class="botones"><button id="mas-estado">Agregar un estado</button><button id="menos-estado">Quitar el último</button></div>` : "");
      if (maxEstados <= 2) { enlazarDeslizador("gamma", (v) => { d.gamma = v; }); return; }
      $("mas-estado").disabled = d.estados.length >= maxEstados; $("menos-estado").disabled = d.estados.length <= 2;
      $("mas-estado").addEventListener("click", () => {
        const n = d.estados.length;
        d.estados.push(String(n + 1)); d.retornos.push([0, 0]);
        d.matrices = d.matrices.map((M) => { const N = M.map((f) => [...f, 0]); const fila = new Array(n + 1).fill(0); fila[n] = 1; N.push(fila); return N; });
        construirParametros(); recalcular();
      });
      $("menos-estado").addEventListener("click", () => {
        const n = d.estados.length;
        d.estados.pop(); d.retornos.pop();
        d.matrices = d.matrices.map((M) => M.slice(0, -1).map((f) => { const g = f.slice(0, -1); g[0] += f[n - 1]; return g; }));
        construirParametros(); recalcular();
      });
    }
    enlazarDeslizador("gamma", (v) => { d.gamma = v; });
    if (conEpsilon) $("epsilon").addEventListener("change", () => { d.epsilon = Number($("epsilon").value); recalcular(); });
  }

  // Los seis elementos
  function textoElementos() {
    const lista = (items) => `<ul style="margin:0 0 4px; padding-left:1.2em">${items.map((x) => `<li>${x}</li>`).join("")}</ul>`;
    const est = `{${mod.estados.join(", ")}}`, g = numCorto(mod.gamma, 2);
    if (caso === "cafe") return lista([
      "<b>Épocas:</b> los meses t = 0, 1, 2, …, sin final.", "<b>Variable de estado:</b> el nivel de ventas del mes.", `<b>Espacio de estados:</b> 𝒮 = ${est}.`,
      "<b>Decisiones:</b> N (sin publicidad) o P (publicidad) en los dos estados.", "<b>Retornos:</b> la utilidad del mes, en la tabla; escríbala ahí.",
      "<b>Transiciones:</b> una matriz por decisión, a la derecha.", `<b>Factor de descuento:</b> γ = ${g}.`]);
    if (caso === "ferreteria") {
      const o = mod.datos;
      return lista([
        "<b>Épocas:</b> los días t = 0, 1, 2, …, sin final.", "<b>Variable de estado:</b> las unidades en bodega al abrir.", `<b>Espacio de estados:</b> 𝒮 = ${est}.`,
        `<b>Decisiones:</b> las unidades que se piden, 𝒜(s) = {0, …, ${o.capacidad} − s}.`,
        `<b>Retornos:</b> r(s, a) = −(${numCorto(o.costoPedido, 2)} a + L(s + a)), con L(y) el costo esperado de ${numCorto(o.costoBodega, 2)} por unidad guardada y ${numCorto(o.costoFaltante, 2)} por venta perdida: ` +
          Array.from({length: o.capacidad + 1}, (_, y) => `L(${y}) = ${numCorto(costoBodegaFaltante(y, o), 3)}`).join(", ") + ".",
        "<b>Transiciones:</b> el inventario siguiente es (s + a − D)<sup>+</sup>.", `<b>Factor de descuento:</b> γ = ${g}.`]);
    }
    if (caso === "transformador") return lista([
      "<b>Épocas:</b> los meses t = 0, 1, 2, …, sin final.", "<b>Variable de estado:</b> la condición del transformador.", `<b>Espacio de estados:</b> 𝒮 = ${est}.`,
      "<b>Decisiones:</b> O (operar) o M (mantenimiento) en 0, 1 y 2; en 3 solo M, la reparación.",
      `<b>Retornos:</b> operar deja la utilidad del estado; el mantenimiento cuesta ${numCorto(mod.datos.costoMantenimiento, 2)} y la reparación ${numCorto(mod.datos.costoReparacion, 2)}.`,
      "<b>Transiciones:</b> operar deteriora según P<sup>O</sup>; M devuelve al estado 0.", `<b>Factor de descuento:</b> γ = ${g}.`]);
    return lista([
      "<b>Épocas:</b> t = 0, 1, 2, …, sin final.", `<b>Espacio de estados:</b> 𝒮 = ${est}.`, `<b>Decisiones:</b> ${mod.acciones.join(" y ")} en todos los estados.`,
      "<b>Retornos:</b> la tabla de abajo; escríbalos ahí.", "<b>Transiciones:</b> una matriz por decisión, a la derecha.", `<b>Factor de descuento:</b> γ = ${g}.`]);
  }
  const editable = () => caso === "cafe" || caso === "propio";
  function pintarModelo() {
    $("elementos").innerHTML = textoElementos();
    let h = `<div class="nota" style="margin:4px 0 2px">Retornos inmediatos r(s, a). El guion marca una decisión no factible.</div><table class="tabla-traza compacta"><thead><tr><th>s</th>` +
      mod.acciones.map((_, a) => `<th>${corto(a)}</th>`).join("") + "</tr></thead><tbody>";
    for (let s = 0; s < S(); s++) {
      h += `<tr><td>${nomS(s)}</td>` + mod.acciones.map((_, a) => {
        if (editable()) return `<td><input type="number" step="0.5" value="${datos.retornos[s][a]}" data-s="${s}" data-a="${a}" class="ret" style="width:60px"></td>`;
        return factible(s, a) ? `<td>${numCorto(mod.retornos[s][a], 3)}</td>` : `<td class="gris">—</td>`;
      }).join("") + "</tr>";
    }
    $("retornos").innerHTML = h + "</tbody></table>";
    if (editable()) for (const inp of $("retornos").querySelectorAll("input.ret")) inp.addEventListener("change", () => {
      const v = Number(inp.value); if (Number.isFinite(v)) { datos.retornos[+inp.dataset.s][+inp.dataset.a] = v; recalcular(); }
    });
    aVista = Math.min(aVista, mod.acciones.length - 1);
    $("pestanas").innerHTML = mod.acciones.map((_, a) => `<button data-a="${a}" aria-pressed="${a === aVista}"><span style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px;background:${COLOR_A[a % COLOR_A.length]}"></span>P con ${corto(a)}</button>`).join("");
    for (const b of $("pestanas").querySelectorAll("button")) b.addEventListener("click", () => { aVista = Number(b.dataset.a); pintarModelo(); });
    pintarMatriz();
  }
  function pintarMatriz() {
    const a = aVista;
    if (editable()) {
      $("matriz").replaceChildren();
      editorMatriz($("matriz"), {P: datos.matrices[a], nombres: mod.estados, alCambiar: (M) => { datos.matrices[a] = M; recalcular(); }});
    } else {
      const M = mod.matrices[a];
      let h = `<div class="nota" style="margin:0 0 2px">P<sup>${corto(a)}</sup>: de s (filas) a s′ (columnas).</div><table class="tabla-traza compacta"><thead><tr><th>de \\ a</th>${mod.estados.map((e) => `<th>${e}</th>`).join("")}</tr></thead><tbody>`;
      for (let s = 0; s < S(); s++) {
        const ok = factible(s, a);
        h += `<tr><td>${mod.estados[s]}</td>` + M[s].map((v) => `<td class="${!ok || Math.abs(v) < 1e-12 ? "gris" : ""}">${Math.abs(v) < 1e-12 ? "0" : numCorto(v, 4)}</td>`).join("") +
          (ok ? "" : `<td class="gris" style="text-align:left">no factible</td>`) + "</tr>";
      }
      $("matriz").innerHTML = h + "</tbody></table>";
    }
    if (!valido) { $("grafo").replaceChildren(); $("nota-grafo").textContent = "Alguna fila no suma 1: corríjala para ver el diagrama y resolver el problema."; return; }
    const P = matrizReal(a), sinFilas = P.some((f) => f.every((v) => v === 0));
    dibujarGrafo($("grafo"), P, {nombres: mod.estados, arcosResaltados: P.flatMap((f, i) => f.map((v, j) => (v > 1e-12 ? [i, j, COLOR_A[a % COLOR_A.length]] : null)).filter(Boolean)), ...disposicion()});
    $("nota-grafo").textContent = `Diagrama de transición con la decisión ${nomA(a)}` + (sinFilas ? ". Los estados en que esta decisión no es factible no tienen flechas: el cuaderno llena su fila con un 1 en la diagonal solo para que la matriz quede completa." : ".");
  }
  function recalcular() {
    mod = armar();
    pintarModelo();
    alCambiar();
  }
  function cargar(c = caso) {
    caso = c; datos = datosIniciales(caso); aVista = 0;
    $("caso").value = caso;
    $("nota-caso").textContent = caso === "propio" && maxEstados <= 2 ? "Escriba los retornos y una matriz por decisión; la pestaña escoge cuál se edita. El modelo tiene dos estados para que el programa lineal se pueda dibujar en el plano." : CASOS[caso].nota;
    construirParametros();
    recalcular();
  }
  $("caso").innerHTML = Object.entries(CASOS).filter(([c]) => casos.includes(c)).map(([c, x]) => `<option value="${c}" ${c === caso ? "selected" : ""}>${x.titulo}</option>`).join("");
  $("caso").addEventListener("change", () => cargar($("caso").value));
  $("restaurar").addEventListener("click", () => cargar());

  return {
    modelo: () => mod, valido: () => valido, caso: () => caso, epsilon: () => datos.epsilon,
    nomS, nomA, corto, factible, disposicion, matrizReal, cargar, repintar: pintarMatriz,
  };
}
