// tope_laboratorio.js — página «Laboratorio: un tope a las fallas del transformador» (capítulo 7).
import {numCorto, numP, avisarAltura, generador} from "./comun.js";
import {todasLasPoliticas} from "./mdp_infinito.js";
import {lpDual, paresFactibles, ocupacionPolitica, politicaDeX, simularPolitica} from "./lp_mdp.js";
import {crearPanel, COLOR_A} from "./panel_mdp_infinito.js";
import {crearFlujograma} from "./flujograma.js";
import {el, graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [1, 2, 4, 8, 16, 40];
const GRIS = "#52514e";
const MESES = 200;

// ----------------------------------------------------------------------
// La función del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO = [
  "def lp_dual(matrices, retornos, gamma, pesos, restricciones_extra=()):",
  "    '''max sum r x s. a. flujo por estado; restricciones_extra = [(d[s, a], tope)].'''",
  "    n_estados, n_acciones = retornos.shape",
  "    problema = pulp.LpProblem(\"dual\", pulp.LpMaximize)",
  "    x = {}",
  "    for s in range(n_estados):",
  "        for a in range(n_acciones):",
  "            if not np.isnan(retornos[s, a]):",
  "                x[s, a] = pulp.LpVariable(f\"x_{s}_{a}\", lowBound=0)",
  "    problema += pulp.lpSum(retornos[s, a] * x[s, a] for (s, a) in x)",
  "    for j in range(n_estados):",
  "        sale = pulp.lpSum(x[j, a] for a in range(n_acciones) if (j, a) in x)",
  "        entra = pulp.lpSum(matrices[a][s, j] * x[s, a] for (s, a) in x)",
  "        problema += sale - gamma * entra == pesos[j], f\"flujo_{j}\"",
  "    for k, (d, tope) in enumerate(restricciones_extra):",
  "        problema += pulp.lpSum(d[s, a] * x[s, a] for (s, a) in x) <= tope, f\"extra_{k}\"",
  "    problema.solve(pulp.PULP_CBC_CMD(msg=0))",
  "    estado = pulp.LpStatus[problema.status]",
  "    X = np.zeros((n_estados, n_acciones))",
  "    for (s, a), var in x.items():",
  "        X[s, a] = var.value()",
  "    precios = [problema.constraints[f\"extra_{k}\"].pi for k in range(len(restricciones_extra))]",
  "    return X, pulp.value(problema.objective), estado, precios",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "lp_dual(matrices, retornos, γ, c, extras)", lineas: [0], formula: "Entran P(s′ | s, a), r(s, a), γ, la distribución inicial c y las restricciones extra (d, tope); salen X, el valor, el estado y los precios"},
  {id: "tam", tipo: "proceso", texto: "S, A ← tamaño de retornos", lineas: [2], formula: "S estados y A decisiones"},
  {id: "problema", tipo: "proceso", texto: "problema ← LpProblem(maximizar)", lineas: [3], formula: "un programa lineal de maximización, todavía vacío"},
  {id: "x0", tipo: "proceso", texto: "x ← diccionario vacío", lineas: [4], formula: "aquí se guardan las variables x(s, a)"},
  {id: "estado", tipo: "ciclo", texto: "¿queda estado s?", lineas: [5], formula: "para cada s ∈ 𝒮",
    cuerpo: [
      {id: "accion", tipo: "ciclo", texto: "¿queda decisión a?", lineas: [6], formula: "para cada decisión a",
        cuerpo: [
          {id: "factible", tipo: "si", texto: "¿a es factible? (r no es NaN)", lineas: [7], formula: "a ∈ 𝒜(s)",
            entonces: [{id: "variable", tipo: "proceso", texto: "x[s, a] ← variable ≥ 0", lineas: [8], formula: "x(s, a) ≥ 0, las visitas descontadas al par (s, a)"}], sino: []},
        ]},
    ]},
  {id: "objetivo", tipo: "proceso", texto: "objetivo: máx Σ r(s, a) x(s, a)", lineas: [9], formula: "máx Σ<sub>s, a</sub> r(s, a) x(s, a), el retorno descontado esperado"},
  {id: "flujo", tipo: "ciclo", texto: "¿queda estado j?", lineas: [10], formula: "una ecuación de flujo por estado",
    cuerpo: [
      {id: "sale", tipo: "proceso", texto: "sale ← Σ_a x(j, a)", lineas: [11], formula: "las visitas descontadas a j, con cualquier decisión"},
      {id: "entra", tipo: "proceso", texto: "entra ← Σ P(j | s, a) x(s, a)", lineas: [12], formula: "lo que llega a j un período después desde todos los pares"},
      {id: "restr", tipo: "proceso", texto: "agregar sale − γ · entra = c(j)", lineas: [13], formula: "Σ<sub>a</sub> x(j, a) − γ Σ<sub>s, a</sub> P(j | s, a) x(s, a) = c(j)"},
    ]},
  {id: "extra", tipo: "ciclo", texto: "¿queda restricción extra k?", lineas: [14], formula: "las restricciones que el primal no admite",
    cuerpo: [{id: "restrExtra", tipo: "proceso", texto: "agregar Σ d(s, a) x(s, a) ≤ tope", lineas: [15], formula: "Σ<sub>s, a</sub> d(s, a) x(s, a) ≤ D, un tope a una cantidad descontada"}]},
  {id: "resolver", tipo: "proceso", texto: "problema.solve() (CBC)", lineas: [16], formula: "el máximo del retorno sobre las medidas de ocupación que cumplen todo"},
  {id: "estadoLp", tipo: "proceso", texto: "estado ← Optimal, Infeasible…", lineas: [17], formula: "si el programa tiene solución"},
  {id: "matrizX", tipo: "proceso", texto: "X ← matriz de ceros S × A", lineas: [18], formula: "X(s, a) = 0 en las decisiones no factibles"},
  {id: "parX", tipo: "ciclo", texto: "¿queda par (s, a)?", lineas: [19], formula: "para cada variable",
    cuerpo: [{id: "copiaX", tipo: "proceso", texto: "X[s, a] ← valor de x[s, a]", lineas: [20], formula: "x*(s, a)"}]},
  {id: "precios", tipo: "proceso", texto: "precios ← precio dual de cada extra", lineas: [21], formula: "cuánto sube el valor óptimo por unidad de tope"},
  {id: "fin", tipo: "fin", texto: "return X, valor, estado, precios", lineas: [22], formula: "π(a | s) = X(s, a) / Σ<sub>a</sub> X(s, a)"},
];

// ----------------------------------------------------------------------
// Estado de la página
// ----------------------------------------------------------------------
let mod = null, pares = [], d = null, c = null, tope = 0.1, sol = null, sinTope = null, enCero = null, politicas = [], grupos = [], frontera = [];
let flujo = null, traza = [], k = 0, reloj = null, modo = "linea", valido = true, ventana = "cerca", sim = null, curva = null;
const panel = crearPanel({alCambiar: recalcular, casoInicial: "transformador", casos: ["transformador"]});
const S = () => mod.estados.length, A = () => mod.acciones.length;
const est = (s) => mod.estados[s];
const nomPar = (s, a) => `(${est(s)}, ${panel.corto(a)})`;
const xPar = (s, a) => `x${nomPar(s, a)}`;
const pol = (p) => `(${p.map((a) => panel.corto(a)).join(", ")})`;
const indicePar = (s, a) => pares.findIndex(([t, b]) => t === s && b === a);
const fallasDe = (X) => pares.reduce((t, [s, a]) => t + d[s][a] * X[s][a], 0);
const coefFlujo = (j, s, a) => (s === j ? 1 : 0) - mod.gamma * mod.matrices[a][s][j];
const cero = (v) => (Math.abs(v) < 1e-9 ? 0 : v);
/** Una suma lineal «3 x(0, O) − 0,9 x(1, O)…» con los términos no nulos. */
const sumaLineal = (coefs) => {
  const t = coefs.filter(({v}) => Math.abs(v) > 1e-12);
  if (!t.length) return "0";
  return t.map(({v, s, a}, n) => `${n ? (v < 0 ? " − " : " + ") : v < 0 ? "−" : ""}${Math.abs(Math.abs(v) - 1) < 1e-12 ? "" : numCorto(Math.abs(v), 4) + " "}${xPar(s, a)}`).join("");
};

// ----------------------------------------------------------------------
// 1. La traza de lp_dual
// ----------------------------------------------------------------------
function armarTraza() {
  const tr = [], push = (o) => tr.push(o);
  let v = 0, r = 0;
  push({id: "inicio", v, r}); push({id: "tam", v, r}); push({id: "problema", v, r}); push({id: "x0", v, r});
  for (let s = 0; s < S(); s++) {
    push({id: "estado", s, sigue: true, v, r});
    for (let a = 0; a < A(); a++) {
      push({id: "accion", s, a, sigue: true, v, r});
      const ok = panel.factible(s, a);
      push({id: "factible", s, a, ok, v, r});
      if (ok) { v++; push({id: "variable", s, a, v, r, parada: "restriccion"}); }
    }
    push({id: "accion", s, a: A(), sigue: false, v, r});
  }
  push({id: "estado", s: S(), sigue: false, v, r, parada: "fase"});
  push({id: "objetivo", v, r, obj: true, parada: "fase"});
  for (let j = 0; j < S(); j++) {
    push({id: "flujo", j, sigue: true, v, r, obj: true});
    push({id: "sale", j, v, r, obj: true});
    push({id: "entra", j, v, r, obj: true});
    r++;
    push({id: "restr", j, v, r, obj: true, parada: "restriccion"});
  }
  push({id: "flujo", j: S(), sigue: false, v, r, obj: true});
  push({id: "extra", kx: 0, sigue: true, v, r, obj: true});
  r++;
  push({id: "restrExtra", kx: 0, v, r, obj: true, extra: true, parada: "restriccion"});
  push({id: "extra", kx: 1, sigue: false, v, r, obj: true, extra: true, parada: "fase"});
  const base = {v, r, obj: true, extra: true, resuelto: true};
  push({id: "resolver", ...base, parada: "fase"});
  push({id: "estadoLp", ...base});
  push({id: "matrizX", ...base, copiados: 0});
  pares.forEach(([s, a], i) => { push({id: "parX", i, sigue: true, ...base, copiados: i}); push({id: "copiaX", i, s, a, ...base, copiados: i + 1}); });
  push({id: "parX", i: pares.length, sigue: false, ...base, copiados: pares.length});
  push({id: "precios", ...base, copiados: pares.length, parada: "fase"});
  push({id: "fin", ...base, copiados: pares.length});
  return tr;
}
const NIVEL = {linea: 0, restriccion: 1, fase: 2};
const esParada = (j) => {
  if (modo === "linea" || j === 0 || j === traza.length - 1) return true;
  const p = traza[j].parada;
  return !!p && NIVEL[p] >= NIVEL[modo];
};
function adelante() { if (k >= traza.length - 1) return false; let j = k + 1; while (j < traza.length - 1 && !esParada(j)) j++; k = j; return true; }
function atras() { if (k <= 0) return false; let j = k - 1; while (j > 0 && !esParada(j)) j--; k = j; return true; }
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (k >= traza.length - 1) k = 0;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintarPaso(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}
const optimo = () => sol.estado === "Optimal";

function pintarPaso() {
  if (!valido) return;
  const paso = traza[k];
  $("atras").disabled = k <= 0; $("adelante").disabled = $("final").disabled = k >= traza.length - 1;
  $("i-v").textContent = `${paso.v}`;
  $("i-v-det").textContent = paso.id === "variable" ? `la última, ${xPar(paso.s, paso.a)}` : paso.v === pares.length ? "x(s, a) ≥ 0, todas creadas" : "creadas";
  $("i-r").textContent = paso.r <= S() ? `${paso.r}` : `${S()} + 1`;
  $("i-r-det").textContent = paso.r <= S() ? "de flujo" : "de flujo y el tope";
  $("i-valor").textContent = paso.resuelto && optimo() ? numCorto(sol.valor, 4) : "—";
  $("i-valor-det").textContent = paso.resuelto ? (optimo() ? `sin tope: ${numCorto(sinTope.valor, 4)}` : sol.estado) : "";
  $("cuenta").innerHTML = cuenta(paso);
  pintarTablaPrograma(paso);
  flujo.activar(paso.id, valoresPuente(paso));
  $("narracion").innerHTML = narrar(paso);
}
function objetivoTexto() { return `máx ${sumaLineal(pares.map(([s, a]) => ({v: mod.retornos[s][a], s, a})))}`; }
function cuenta(paso) {
  const j = paso.j;
  switch (paso.id) {
    case "factible": return paso.ok ? `r${nomPar(paso.s, paso.a)} = ${numP(mod.retornos[paso.s][paso.a], 4)}: la decisión es factible` : `r${nomPar(paso.s, paso.a)} = NaN: en el estado ${est(paso.s)} solo se puede ${panel.nomA(1 - paso.a).toLowerCase()}; no hay variable`;
    case "variable": return `${xPar(paso.s, paso.a)} ≥ 0: visitas descontadas al estado ${est(paso.s)} con la decisión ${panel.corto(paso.a)}`;
    case "objetivo": return objetivoTexto();
    case "sale": return `sale(${est(j)}) = ${sumaLineal(pares.filter(([s]) => s === j).map(([s, a]) => ({v: 1, s, a})))}`;
    case "entra": return `entra(${est(j)}) = ${sumaLineal(pares.map(([s, a]) => ({v: mod.matrices[a][s][j], s, a})))}`;
    case "restr": return `sale(${est(j)}) − ${numCorto(mod.gamma, 3)} · entra(${est(j)}) = c(${est(j)})<br>⇔ <b>${sumaLineal(pares.map(([s, a]) => ({v: coefFlujo(j, s, a), s, a})))} = ${numCorto(c[j], 4)}</b>`;
    case "restrExtra": return `meses de falla descontados: Σ d(s, a) x(s, a) = <b>${sumaLineal(pares.map(([s, a]) => ({v: d[s][a], s, a})))} ≤ ${numCorto(tope, 4)}</b>`;
    case "resolver": case "estadoLp": case "matrizX": case "parX":
      if (!optimo()) return `estado = ${sol.estado}`;
      return `x* = ${pares.filter(([s, a]) => sol.X[s][a] > 1e-9).map(([s, a]) => `${xPar(s, a)} = ${numCorto(sol.X[s][a], 4)}`).join(", ")}<br>valor = ${numCorto(sol.valor, 4)}; fallas = ${numCorto(fallasDe(sol.X), 4)} ${fallasDe(sol.X) > tope - 1e-7 ? "= D: el tope está activo" : "&lt; D: el tope no está activo"}`;
    case "copiaX": return `X[${paso.s}, ${paso.a}] = ${numCorto(sol.X[paso.s][paso.a], 4)}`;
    case "precios": return optimo() ? `precio del tope = <b>${numCorto(cero(sol.precios[0]), 4)}</b>: si D sube de ${numCorto(tope, 4)} a ${numCorto(tope + 0.01, 4)}, el valor óptimo sube cerca de ${numCorto(0.01 * cero(sol.precios[0]), 4)}` : "sin solución";
    case "fin": {
      if (!optimo()) return "sin solución";
      const pi = politicaDeX(sol.X);
      return pi.map((f, s) => (f ? `π(·| ${est(s)}) = (${f.map((q, a) => (panel.factible(s, a) ? `${panel.corto(a)}: ${numCorto(q, 4)}` : null)).filter(Boolean).join("; ")})` : `π(·| ${est(s)}): no se visita`)).join("<br>");
    }
    default: return `${objetivoTexto()}<br>s. a. Σ<sub>a</sub> x(j, a) − γ Σ<sub>s, a</sub> P(j | s, a) x(s, a) = c(j) para cada j; Σ d(s, a) x(s, a) ≤ D; x ≥ 0`;
  }
}
function pintarTablaPrograma(paso) {
  const vis = pares.map((_, i) => i < paso.v), res = paso.resuelto && optimo();
  const iCol = paso.id === "variable" || paso.id === "factible" || paso.id === "copiaX" ? indicePar(paso.s, paso.a) : -1;
  const celda = (i, txt, extra = "") => `<td style="${i === iCol ? "background:var(--resaltado);" : ""}${extra}">${vis[i] ? txt : ""}</td>`;
  let h = `<table class="tabla-traza compacta"><thead><tr><th></th>${pares.map(([s, a], i) => `<th style="${i === iCol ? "background:var(--resaltado)" : ""}">${vis[i] ? xPar(s, a) : ""}</th>`).join("")}<th></th><th>derecho</th></tr></thead><tbody>`;
  if (paso.obj) h += `<tr style="${paso.id === "objetivo" ? "background:var(--resaltado)" : ""}"><td>máx</td>${pares.map(([s, a], i) => celda(i, numCorto(mod.retornos[s][a], 4))).join("")}<td></td><td></td></tr>`;
  for (let j = 0; j < S(); j++) {
    const hecha = paso.r > j, actual = paso.j === j && ["sale", "entra", "restr"].includes(paso.id);
    if (!hecha && !actual) continue;
    const parcial = actual && paso.id === "sale";
    h += `<tr style="${actual ? "background:var(--resaltado)" : ""}"><td>flujo ${est(j)}</td>${pares.map(([s, a], i) => {
      const v = parcial ? (s === j ? 1 : 0) : coefFlujo(j, s, a);
      return celda(i, Math.abs(v) < 1e-12 ? "·" : numCorto(v, 4), Math.abs(v) < 1e-12 ? "color:var(--tinta-3)" : "");
    }).join("")}<td>=</td><td>${numCorto(c[j], 4)}</td></tr>`;
  }
  if (paso.extra) h += `<tr style="${paso.id === "restrExtra" ? "background:var(--resaltado)" : ""}"><td>fallas</td>${pares.map(([s, a], i) => celda(i, d[s][a] ? numCorto(d[s][a], 4) : "·", d[s][a] ? "" : "color:var(--tinta-3)")).join("")}<td>≤</td><td>${numCorto(tope, 4)}</td></tr>`;
  if (res) h += `<tr style="border-top:2px solid var(--tinta-3)"><td><b>x*</b></td>${pares.map(([s, a], i) => celda(i, numCorto(sol.X[s][a], 4), sol.X[s][a] > 1e-9 ? "font-weight:700" : "color:var(--tinta-3)")).join("")}<td></td><td>${numCorto(sol.valor, 4)}</td></tr>`;
  $("tabla-programa").innerHTML = `<div class="nota" style="margin:2px 0">El programa en forma de tabla: una columna por variable y una fila por restricción, con los coeficientes que arma el código.</div>` + h + "</tbody></table>";
}
function valoresPuente(paso) {
  switch (paso.id) {
    case "inicio": return `${S()} estados, gamma = ${numCorto(mod.gamma, 3)}, pesos = (${c.join(", ")}), restricciones_extra = [(fallas, ${numCorto(tope, 4)})]`;
    case "tam": return `n_estados = ${S()}, n_acciones = ${A()}`;
    case "problema": return "problema = LpProblem(\"dual\", LpMaximize)";
    case "x0": return "x = {}";
    case "estado": return paso.sigue ? `s = ${paso.s}` : `${paso.v} variables`;
    case "accion": return paso.sigue ? `s = ${paso.s}, a = ${paso.a}` : `fin de las decisiones de ${paso.s}`;
    case "factible": return `retornos[${paso.s}, ${paso.a}] = ${paso.ok ? numCorto(mod.retornos[paso.s][paso.a], 4) : "nan"} → ${paso.ok ? "sí" : "no"}`;
    case "variable": return `x[${paso.s}, ${paso.a}] = LpVariable("x_${paso.s}_${paso.a}", lowBound=0)`;
    case "objetivo": return `${pares.length} términos`;
    case "flujo": return paso.sigue ? `j = ${paso.j}` : `${S()} ecuaciones de flujo`;
    case "sale": return `sale = ${pares.filter(([s]) => s === paso.j).map(([s, a]) => `x[${s}, ${a}]`).join(" + ")}`;
    case "entra": return `entra = ${pares.filter(([s, a]) => mod.matrices[a][s][paso.j] > 1e-12).map(([s, a]) => `${numCorto(mod.matrices[a][s][paso.j], 3)}·x[${s}, ${a}]`).join(" + ") || "0"}`;
    case "restr": return `flujo_${paso.j}: sale − ${numCorto(mod.gamma, 3)}·entra == ${numCorto(c[paso.j], 4)}`;
    case "extra": return paso.sigue ? "k = 0, (d, tope) = (fallas, " + numCorto(tope, 4) + ")" : "1 restricción extra";
    case "restrExtra": return `extra_0: ${pares.filter(([s, a]) => d[s][a]).map(([s, a]) => `x[${s}, ${a}]`).join(" + ")} <= ${numCorto(tope, 4)}`;
    case "resolver": return optimo() ? `objetivo = ${numCorto(sol.valor, 4)}` : sol.estado;
    case "estadoLp": return `estado = "${sol.estado}"`;
    case "matrizX": return `X = ceros(${S()}, ${A()})`;
    case "parX": return paso.sigue ? `(s, a) = (${pares[paso.i][0]}, ${pares[paso.i][1]})` : "X completa";
    case "copiaX": return `X[${paso.s}, ${paso.a}] = ${numCorto(sol.X[paso.s][paso.a], 4)}`;
    case "precios": return `precios = [${optimo() ? numCorto(cero(sol.precios[0]), 4) : "nan"}]`;
    default: return `valor = ${optimo() ? numCorto(sol.valor, 4) : "nan"}, estado = "${sol.estado}"`;
  }
}
function narrar(paso) {
  switch (paso.id) {
    case "inicio": return enc("La función") + "Es el programa dual del capítulo con una novedad: una lista de restricciones extra, cada una con un coeficiente d(s, a) por par y un tope. Aquí d(s, a) = 1 en el estado 3 (fallado) y 0 en los demás, así que Σ d x son los meses de falla descontados, y el tope es D. La distribución inicial es c = (1, 0, 0, 0): el transformador empieza nuevo.";
    case "tam": return enc("Tamaño") + `${S()} estados y ${A()} decisiones.`;
    case "problema": return enc("El programa") + "Se maximiza, porque las variables son visitas y el objetivo es el retorno que dejan.";
    case "x0": return enc("Las variables") + "Se guardarán en un diccionario con la clave (s, a), solo para los pares factibles.";
    case "estado": return paso.sigue ? enc(`Estado ${est(paso.s)}`) + `Se recorren sus decisiones.` : enc("Variables listas") + `${paso.v} variables, una por par factible.`;
    case "accion": return paso.sigue ? enc(nomPar(paso.s, paso.a)) + `¿Se puede ${panel.nomA(paso.a).toLowerCase()} en ${panel.nomS(paso.s)}?` : enc(`Fin del estado ${est(paso.s)}`) + "Siguiente estado.";
    case "factible": return enc(paso.ok ? "Factible" : "No factible") + (paso.ok ? "El retorno es un número, así que el par tiene variable." : "El retorno es NaN: un transformador fallado no puede operar.");
    case "variable": return enc(`La variable ${xPar(paso.s, paso.a)}`) + `Cuenta, en valor esperado y descontado, cuántos meses el transformador está en ${panel.nomS(paso.s)} y se decide ${panel.nomA(paso.a).toLowerCase()}. Es una medida de ocupación, como en la página anterior, pero ahora la política no está fija: el programa la escoge.`;
    case "objetivo": return enc("El objetivo") + "Cada visita al par (s, a) deja r(s, a); la suma ponderada por las visitas es el retorno descontado esperado de la política.";
    case "flujo": return paso.sigue ? enc(`Flujo en ${est(paso.j)}`) + "Las visitas a un estado tienen que cuadrar con lo que llega a él." : enc("Ecuaciones de flujo listas") + "Con solo estas restricciones el óptimo es el del capítulo 6, determinista.";
    case "sale": return enc("Lo que sale") + `Las visitas al estado ${est(paso.j)}, sumadas sobre las decisiones.`;
    case "entra": return enc("Lo que entra") + `Cada visita al par (s, a) manda una fracción P(${est(paso.j)} | s, a) de visita a ${est(paso.j)} el período siguiente.`;
    case "restr": return enc(`Ecuación de flujo de ${est(paso.j)}`) + `Visitas a ${est(paso.j)} = las del período 0, c(${est(paso.j)}), más las que llegan descontadas por γ. La fila de la tabla tiene el coeficiente de cada variable: 1 − γP en los pares de ${est(paso.j)} y −γP en los demás.`;
    case "extra": return paso.sigue ? enc("La restricción del regulador") + "Esta es la parte que la iteración de valor y la de política no pueden hacer." : enc("Programa completo") + `${pares.length} variables y ${S()} + 1 restricciones.`;
    case "restrExtra": return enc("Tope a las fallas") + `Los meses de falla descontados son las visitas al estado 3, y no pueden pasar de ${numCorto(tope, 4)}. Es lineal en x, así que cabe en el mismo programa; no se descompone estado por estado, y por eso Bellman no la maneja.`;
    case "resolver": return optimo()
      ? enc("La solución") + `Valor ${numCorto(sol.valor, 4)}, frente a ${numCorto(sinTope.valor, 4)} sin el tope. ` + (fallasDe(sol.X) > tope - 1e-7 ? "La restricción está activa: las fallas llegan justo al tope." : "La restricción no está activa: la política óptima del capítulo 6 ya cumple.")
      : enc("Sin solución") + `El programa quedó ${sol.estado}.`;
    case "estadoLp": return enc("Estado") + `PuLP devuelve "${sol.estado}".`;
    case "matrizX": return enc("La matriz X") + "Una fila por estado y una columna por decisión.";
    case "parX": return paso.sigue ? enc("Copiar") + `El par ${nomPar(...pares[paso.i])}.` : enc("X completa") + "Las visitas óptimas a cada par.";
    case "copiaX": return enc(`X${nomPar(paso.s, paso.a)}`) + (sol.X[paso.s][paso.a] > 1e-9 ? "Positiva: la política óptima usa este par." : "Cero: la política óptima nunca usa este par.");
    case "precios": return enc("El precio del tope") + (cero(sol.precios[0]) > 0 ? `${numCorto(sol.precios[0], 4)} por unidad de tope: es la pendiente de la curva de la sección 3 en D = ${numCorto(tope, 4)}, lo que el operador ganaría si el regulador aflojara el tope.` : "Cero: el tope no restringe, y aflojarlo no cambia nada.");
    default: {
      if (!optimo()) return enc("Resultado") + "Sin solución.";
      const aleat = politicaDeX(sol.X).map((f, s) => (f && f.filter((q) => q > 1e-9).length > 1 ? s : null)).filter((s) => s !== null);
      return enc("Resultado") + (aleat.length ? `La política se lee dividiendo cada fila de X por su suma. En ${aleat.map((s) => panel.nomS(s)).join(" y ")} hay dos decisiones con visitas positivas: la política óptima es aleatorizada. Con una restricción extra basta aleatorizar en un estado.` : "La política se lee dividiendo cada fila de X por su suma, y aquí es determinista: el tope cae justo en una política determinista o no está activo.");
    }
  }
}

// ----------------------------------------------------------------------
// 2. El plano de fallas y valor
// ----------------------------------------------------------------------
/** Las políticas deterministas, agrupadas por su punto (fallas, valor): varias pueden tener la misma medida de ocupación. */
function armarPoliticas() {
  politicas = todasLasPoliticas(mod.retornos).map((p) => {
    const y = ocupacionPolitica(mod.matrices, mod.gamma, p, c);
    return {p, valor: p.reduce((t, a, s) => t + mod.retornos[s][a] * y[s], 0), fallas: p.reduce((t, a, s) => t + d[s][a] * y[s], 0)};
  });
  grupos = [];
  for (const q of politicas) {
    const g = grupos.find((h) => Math.abs(h.valor - q.valor) < 1e-7 && Math.abs(h.fallas - q.fallas) < 1e-7);
    if (g) g.lista.push(q.p); else grupos.push({valor: q.valor, fallas: q.fallas, lista: [q.p]});
  }
  // Envolvente convexa (cadena monótona) y su parte superior hasta el punto de mayor valor
  const pts = [...grupos].sort((u, v) => u.fallas - v.fallas || u.valor - v.valor);
  const giro = (o, a, b) => (a.fallas - o.fallas) * (b.valor - o.valor) - (a.valor - o.valor) * (b.fallas - o.fallas);
  const inf = [], sup = [];
  for (const p of pts) { while (inf.length >= 2 && giro(inf[inf.length - 2], inf[inf.length - 1], p) <= 1e-12) inf.pop(); inf.push(p); }
  for (const p of [...pts].reverse()) { while (sup.length >= 2 && giro(sup[sup.length - 2], sup[sup.length - 1], p) <= 1e-12) sup.pop(); sup.push(p); }
  const casco = [...inf.slice(0, -1), ...sup.slice(0, -1)];
  const arriba = [...sup].reverse(); // de izquierda a derecha por arriba
  const iMax = arriba.reduce((m, p, i) => (p.valor > arriba[m].valor + 1e-9 ? i : m), 0);
  // Sin el tramo vertical del inicio: con las mismas fallas solo cuenta el punto de mayor valor
  frontera = arriba.slice(0, iMax + 1).filter((p, i, f) => !(i + 1 < f.length && Math.abs(f[i + 1].fallas - p.fallas) < 1e-9));
  return casco;
}
const nombreGrupo = (g) => g.lista.map(pol).join(" o ");
const enFrontera = (g) => frontera.includes(g);
/** El tramo de la frontera donde cae el óptimo con tope: {A, B, alfa} con alfa el peso de A, la de más fallas. */
function mezcla() {
  const f = fallasDe(sol.X);
  for (let i = 0; i + 1 < frontera.length; i++) {
    const B = frontera[i], A_ = frontera[i + 1];
    if (f > B.fallas + 1e-7 && f < A_.fallas - 1e-7) return {A: A_, B, alfa: (f - B.fallas) / (A_.fallas - B.fallas)};
  }
  return null;
}
function pintarPlano(casco) {
  const cont = $("plano");
  cont.replaceChildren(); cont.classList.add("grafico");
  const fOpt = fallasDe(sol.X), fin = frontera[frontera.length - 1];
  let x0 = 0, x1, y0, y1;
  if (ventana === "cerca") {
    const vmin = Math.min(...frontera.map((g) => g.valor)), span = Math.max(fin.valor - vmin, 0.5);
    x1 = Math.max(fin.fallas, tope, 0.02) * 1.3; y0 = vmin - 0.6 * span; y1 = fin.valor + 0.35 * span;
  } else {
    const vs = grupos.map((g) => g.valor), fs = grupos.map((g) => g.fallas), h = (Math.max(...vs) - Math.min(...vs)) * 0.08 || 1;
    x1 = Math.max(...fs, tope) * 1.1 || 0.1; y0 = Math.min(...vs) - h; y1 = Math.max(...vs) + h;
  }
  const ancho = Math.max(280, cont.clientWidth || 420), alto = Math.min(ancho * 0.72, 380), m = {izq: 54, der: 14, arr: 12, aba: 36};
  const X = (v) => m.izq + ((v - x0) / (x1 - x0)) * (ancho - m.izq - m.der), Y = (v) => m.arr + (1 - (v - y0) / (y1 - y0)) * (alto - m.arr - m.aba);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Plano de fallas y valor de las políticas deterministas"}, cont);
  const clip = el("clipPath", {id: "plano-clip"}, el("defs", {}, svg));
  el("rect", {x: m.izq, y: m.arr, width: ancho - m.izq - m.der, height: alto - m.arr - m.aba}, clip);
  const g = el("g", {"clip-path": "url(#plano-clip)"}, svg);
  // Zona que cumple el tope
  el("rect", {x: X(0), y: m.arr, width: Math.max(0, X(tope) - X(0)), height: alto - m.arr - m.aba, fill: COLOR_A[1], "fill-opacity": 0.07}, g);
  // Envolvente convexa: lo que se alcanza mezclando políticas
  if (casco.length > 2) el("polygon", {points: casco.map((p) => `${X(p.fallas).toFixed(1)},${Y(p.valor).toFixed(1)}`).join(" "), fill: GRIS, "fill-opacity": 0.13, stroke: GRIS, "stroke-opacity": 0.35}, g);
  // Ejes
  const ge = el("g", {class: "ejes"}, svg);
  const marcas = (a, b) => { const paso = 10 ** Math.floor(Math.log10((b - a) / 4)), q = [1, 2, 5].map((f) => f * paso).find((f) => (b - a) / f <= 6) || paso * 10; const r = []; for (let v = Math.ceil(a / q) * q; v <= b + 1e-12; v += q) r.push(v); return r; };
  for (const v of marcas(x0, x1)) { el("line", {x1: X(v), x2: X(v), y1: alto - m.aba, y2: alto - m.aba + 4, class: "eje"}, ge); el("text", {x: X(v), y: alto - m.aba + 16, "text-anchor": "middle", class: "marca"}, ge).textContent = numCorto(v, 3); }
  for (const v of marcas(y0, y1)) { el("line", {x1: m.izq, x2: ancho - m.der, y1: Y(v), y2: Y(v), class: "rejilla"}, ge); el("text", {x: m.izq - 6, y: Y(v) + 4, "text-anchor": "end", class: "marca"}, ge).textContent = numCorto(v, 2); }
  el("rect", {x: m.izq, y: m.arr, width: ancho - m.izq - m.der, height: alto - m.arr - m.aba, fill: "none", stroke: "#c9c7c1"}, svg);
  el("text", {x: ancho - m.der, y: alto - 3, "text-anchor": "end", class: "etiqueta-eje"}, ge).textContent = "meses de falla descontados";
  el("text", {x: m.izq + 4, y: m.arr + 12, class: "etiqueta-eje"}, ge).textContent = "valor";
  // Tope
  el("line", {x1: X(tope), x2: X(tope), y1: m.arr, y2: alto - m.aba, stroke: COLOR_A[1], "stroke-width": 1.6, "stroke-dasharray": "6 4"}, g);
  el("text", {x: Math.min(X(tope) + 4, ancho - m.der - 60), y: alto - m.aba - 6, class: "marca", fill: COLOR_A[1], "font-weight": 650}, svg).textContent = `D = ${numCorto(tope, 3)}`;
  // Frontera
  if (frontera.length > 1) el("polyline", {points: frontera.map((p) => `${X(p.fallas).toFixed(1)},${Y(p.valor).toFixed(1)}`).join(" "), fill: "none", stroke: COLOR_A[0], "stroke-width": 3, "stroke-linejoin": "round"}, g);
  // Puntos
  const fuera = [];
  for (const q of grupos) {
    if (q.fallas < x0 - 1e-9 || q.fallas > x1 || q.valor < y0 || q.valor > y1) { fuera.push(q); continue; }
    const cumple = q.fallas <= tope + 1e-9;
    const p = el("circle", {cx: X(q.fallas), cy: Y(q.valor), r: 5, fill: cumple ? "#1f1e1c" : "#fff", stroke: "#1f1e1c", "stroke-width": 1.5}, svg);
    el("title", {}, p).textContent = `${nombreGrupo(q)}: valor ${numCorto(q.valor, 4)}, fallas ${numCorto(q.fallas, 4)}`;
    if (enFrontera(q)) {
      const izq = X(q.fallas) > ancho * 0.6;
      el("text", {x: X(q.fallas) + (izq ? -9 : 9), y: Y(q.valor) + (q === frontera[frontera.length - 1] ? -9 : 16), "text-anchor": izq ? "end" : "start", class: "marca", "font-weight": 650}, svg).textContent = q.lista.length > 1 ? `${pol(q.lista[0])} y ${q.lista.length - 1} más` : pol(q.lista[0]);
    }
  }
  // Óptimo con tope
  if (optimo()) {
    const cx = X(fOpt), cy = Y(sol.valor);
    const estrella = Array.from({length: 10}, (_, i) => { const r = i % 2 ? 4 : 9, a = -Math.PI / 2 + (i * Math.PI) / 5; return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`; }).join(" ");
    el("polygon", {points: estrella, fill: COLOR_A[1], stroke: "#fff", "stroke-width": 1}, svg);
  }
  $("nota-plano").innerHTML = "Puntos negros: políticas que cumplen el tope; blancos: las que no. La zona gris es la envolvente convexa de los puntos, lo que se alcanza mezclando políticas; la línea azul es su borde superior, la frontera. La estrella es el óptimo del programa con el tope, la franja anaranjada la zona permitida." +
    (fuera.length ? ` Fuera de la ventana: ${fuera.map((q) => `${nombreGrupo(q)} (valor ${numCorto(q.valor, 4)}, fallas ${numCorto(q.fallas, 4)})`).join("; ")}.` : "");
}
function pintarTablaPoliticas() {
  const mz = mezcla(), orden = [...politicas].sort((u, v) => v.valor - u.valor || u.fallas - v.fallas);
  const enMezcla = (p) => mz && [mz.A, mz.B].some((g) => g.lista.includes(p.p) || g.lista.some((q) => q.every((a, s) => a === p.p[s])));
  let h = `<table class="tabla-traza compacta"><thead><tr><th>política</th><th>valor</th><th>fallas</th><th>¿cumple?</th></tr></thead><tbody>`;
  for (const q of orden) {
    const cumple = q.fallas <= tope + 1e-9;
    h += `<tr style="${enMezcla(q) ? "background:var(--resaltado)" : ""}"><td>${pol(q.p)}</td><td>${numCorto(q.valor, 4)}</td><td>${numCorto(q.fallas, 4)}</td><td>${cumple ? "sí" : "no"}</td></tr>`;
  }
  if (optimo()) h += `<tr style="border-top:2px solid var(--tinta-3)"><td><b>óptimo con tope</b></td><td><b>${numCorto(sol.valor, 4)}</b></td><td><b>${numCorto(fallasDe(sol.X), 4)}</b></td><td>sí</td></tr>`;
  $("tabla-politicas").innerHTML = (mz ? `<div class="nota" style="margin:2px 0">Resaltadas, las dos políticas que se mezclan.</div>` : "") + h + "</tbody></table>";
  const cumplen = politicas.filter((q) => q.fallas <= tope + 1e-9), mejorDet = cumplen.reduce((b, q) => (q.valor > b.valor + 1e-9 ? q : b), cumplen[0]);
  const fOpt = fallasDe(sol.X), grupoDe = (q) => nombreGrupo(grupos.find((g) => g.lista.includes(q.p)));
  let t;
  if (!optimo()) t = "El programa no tiene solución.";
  else if (fOpt < tope - 1e-7) t = `El tope no está activo. La política óptima sin restricción, ${grupoDe(politicas.find((q) => Math.abs(q.valor - sinTope.valor) < 1e-7))}, tiene ${numCorto(fallasDe(sinTope.X), 4)} meses de falla descontados, menos que D = ${numCorto(tope, 4)}, y ningún punto de la zona permitida está más arriba.`;
  else if (mz) {
    t = `La mejor política determinista que cumple el tope es ${grupoDe(mejorDet)}, con valor ${numCorto(mejorDet.valor, 4)}. El óptimo está más arriba, sobre el segmento de la frontera entre ${nombreGrupo(mz.B)} (fallas ${numCorto(mz.B.fallas, 4)}) y ${nombreGrupo(mz.A)} (fallas ${numCorto(mz.A.fallas, 4)}). ` +
      `Para que las fallas lleguen justo a D, la medida de ocupación mezcla ${numCorto(mz.alfa, 4)} de la segunda con ${numCorto(1 - mz.alfa, 4)} de la primera: α = (D − ${numCorto(mz.B.fallas, 4)}) / (${numCorto(mz.A.fallas, 4)} − ${numCorto(mz.B.fallas, 4)}) = ${numCorto(mz.alfa, 4)}, ` +
      `y el valor es ${numCorto(mz.alfa, 4)} · ${numCorto(mz.A.valor, 4)} + ${numCorto(1 - mz.alfa, 4)} · ${numCorto(mz.B.valor, 4)} = ${numCorto(sol.valor, 4)}. La pendiente del segmento, ${numCorto((mz.A.valor - mz.B.valor) / (mz.A.fallas - mz.B.fallas), 4)}, es el precio dual del tope.`;
  } else t = `El tope cae justo en una política determinista de la frontera, ${grupoDe(mejorDet)}, que es la óptima con valor ${numCorto(sol.valor, 4)}.`;
  $("lectura-plano").innerHTML = enc("Lectura") + t;
}

// ----------------------------------------------------------------------
// 3. La curva del tope
// ----------------------------------------------------------------------
function armarCurva() {
  const max = Number($("tope").max), topes = Array.from({length: 61}, (_, i) => (max * i) / 60);
  return topes.map((D) => {
    const r = lpDual(mod.matrices, mod.retornos, mod.gamma, c, [{d, tope: D}]);
    const pi = r.estado === "Optimal" ? politicaDeX(r.X) : mod.estados.map(() => null);
    return {D, valor: r.valor, precio: r.precios[0], pM: pi.map((f, s) => (f && panel.factible(s, 0) && panel.factible(s, 1) ? f[1] : NaN))};
  });
}
function pintarCurva() {
  const max = Number($("tope").max), precio = cero(sol.precios[0]), h = 0.12 * max;
  const gV = graficoLineas($("g-valor"), {series: [
    {nombre: "valor óptimo con el tope", color: COLOR_A[0], puntos: curva.map((q) => [q.D, q.valor])},
    {nombre: `pendiente = precio dual = ${numCorto(precio, 4)}`, color: "#1f1e1c", guion: "4 4", ancho: 1.5, puntos: [[Math.max(0, tope - h), sol.valor - precio * (tope - Math.max(0, tope - h))], [Math.min(max, tope + h), sol.valor + precio * (Math.min(max, tope + h) - tope)]]},
  ], x: {etiqueta: "tope D", dominio: [0, max]}, y: {etiqueta: "Valor óptimo desde un transformador nuevo"}, formatoX: (v) => numCorto(v, 3), formatoY: (v) => numCorto(v, 2), alto: 230});
  gV.marcarX(tope);
  const estados = [0, 1, 2].filter((s) => s < S() && panel.factible(s, 0) && panel.factible(s, 1));
  const gP = graficoLineas($("g-prob"), {series: estados.map((s) => ({nombre: `π(M | ${est(s)})`, color: COLOR_A[s], puntos: curva.map((q) => [q.D, q.pM[s]])})),
    x: {etiqueta: "tope D", dominio: [0, max]}, y: {etiqueta: "Probabilidad de hacer mantenimiento", dominio: [-0.04, 1.04]}, formatoX: (v) => numCorto(v, 3), formatoY: (v) => numCorto(v, 2), alto: 230});
  gP.marcarX(tope);
  $("nota-valor").innerHTML = "La curva resuelve el programa con 61 topes entre 0 y el máximo del deslizador. La línea punteada pasa por el punto del tope escogido con pendiente igual al precio dual.";
  $("nota-prob").innerHTML = "La probabilidad de mantenimiento en cada estado, π(M | s) = X(s, M) / (X(s, O) + X(s, M)). Se interrumpe donde el estado no se visita.";
  // Tabla de la solución
  const pi = optimo() ? politicaDeX(sol.X) : null;
  let t = `<table class="tabla-traza compacta"><thead><tr><th>s</th>${mod.acciones.map((_, a) => `<th>X(s, ${panel.corto(a)})</th>`).join("")}<th>y(s) = Σ<sub>a</sub> X(s, a)</th>${mod.acciones.map((_, a) => `<th>π(${panel.corto(a)} | s)</th>`).join("")}</tr></thead><tbody>`;
  mod.estados.forEach((e, s) => {
    const y = sol.X[s].reduce((u, v) => u + v, 0);
    t += `<tr><td>${panel.nomS(s)}</td>${mod.acciones.map((_, a) => (panel.factible(s, a) ? `<td style="${sol.X[s][a] > 1e-9 ? "font-weight:700" : "color:var(--tinta-3)"}">${numCorto(sol.X[s][a], 4)}</td>` : `<td class="gris">—</td>`)).join("")}<td>${numCorto(y, 4)}</td>` +
      mod.acciones.map((_, a) => (!panel.factible(s, a) ? `<td class="gris">—</td>` : pi && pi[s] ? `<td>${numCorto(pi[s][a], 4)}</td>` : `<td class="gris">no se visita</td>`)).join("") + "</tr>";
  });
  $("tabla-solucion").innerHTML = t + "</tbody></table>";
  const umbral = fallasDe(sinTope.X), activo = tope < umbral - 1e-7;
  if (umbral < 1e-9) {
    $("lectura-curva").innerHTML = enc("Lectura") + `Con estos datos la política óptima sin restricción nunca deja que el transformador falle, así que el tope no cambia nada: el valor es ${numCorto(sinTope.valor, 4)} con cualquier D y el precio dual es 0. Suba el costo del mantenimiento o baje la probabilidad de falla para que operar con desgaste valga la pena y el tope empiece a costar.`;
    return;
  }
  $("lectura-curva").innerHTML = enc("Lectura") + `Con D = ${numCorto(tope, 4)} el valor óptimo es ${numCorto(sol.valor, 4)} y el precio dual ${numCorto(precio, 4)}` +
    (precio > 1e-9 ? `: cada centésima adicional de tope vale cerca de ${numCorto(0.01 * precio, 4)}. ` : ". ") +
    `Desde D = ${numCorto(umbral, 4)}, los meses de falla de la política óptima sin restricción, el tope deja de estar activo, el precio es 0 y el valor se queda en ${numCorto(sinTope.valor, 4)}. ` +
    `Con D = 0 el valor es ${numCorto(enCero.valor, 4)}, el de la mejor política que nunca falla. ` +
    (activo ? "Entre esos dos extremos la curva es lineal por tramos y cóncava, porque es la frontera de la sección 2 vista de lado: cada tramo es la mezcla de dos políticas deterministas." : "Mueva el tope por debajo del umbral para ver el tramo donde la política se aleatoriza.");
}

// ----------------------------------------------------------------------
// 4. Simulación
// ----------------------------------------------------------------------
function politicaSimulable() {
  const pi = politicaDeX(sol.X);
  return pi.map((f, s) => f || mod.acciones.map((_, a) => (a === mod.acciones.findIndex((__, b) => panel.factible(s, b)) ? 1 : 0)));
}
function reiniciarSim() { sim = {azar: generador(2026), n: 0, r: 0, r2: 0, f: 0, f2: 0}; pintarSim(); }
function simular(n) {
  if (!optimo()) return;
  const res = simularPolitica(politicaSimulable(), n, sim.azar, mod, MESES);
  res.retornos.forEach((v) => { sim.r += v; sim.r2 += v * v; });
  res.fallas.forEach((v) => { sim.f += v; sim.f2 += v * v; });
  sim.n += n;
  pintarSim();
}
function pintarSim() {
  if (!optimo()) { $("tabla-sim").innerHTML = ""; $("lectura-sim").innerHTML = ""; return; }
  const n = sim.n, med = (s) => s / n, ee = (s, s2) => Math.sqrt(Math.max(s2 / n - (s / n) ** 2, 0) / Math.max(n - 1, 1));
  const filas = [["retorno descontado", sol.valor, sim.r, sim.r2], ["meses de falla descontados", fallasDe(sol.X), sim.f, sim.f2]];
  let h = `<table class="tabla-traza compacta"><thead><tr><th></th><th>programa lineal</th><th>promedio de ${n} transformadores</th><th>error estándar</th><th>¿dentro de 2 errores estándar?</th></tr></thead><tbody>`;
  for (const [nombre, exacto, s, s2] of filas) {
    h += n ? `<tr><td>${nombre}</td><td>${numCorto(exacto, 4)}</td><td>${numCorto(med(s), 4)}</td><td>${numCorto(ee(s, s2), 4)}</td><td>${Math.abs(med(s) - exacto) <= 2 * ee(s, s2) + 1e-9 ? "sí" : "no"}</td></tr>`
      : `<tr><td>${nombre}</td><td>${numCorto(exacto, 4)}</td><td>—</td><td>—</td><td>—</td></tr>`;
  }
  $("tabla-sim").innerHTML = h + "</tbody></table>";
  $("lectura-sim").innerHTML = n
    ? enc("Lectura") + `Con ${n} transformadores el promedio de los meses de falla es ${numCorto(med(sim.f), 4)}, frente al tope de ${numCorto(tope, 4)}. El tope se cumple en valor esperado: un transformador puede fallar mucho más, y otro nunca; lo que el regulador limita es el promedio descontado. El error estándar baja como 1/√n.`
    : enc("Lectura") + "Simule transformadores para comparar el promedio con las cifras del programa lineal.";
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function armarFlujo() { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); }
function resolver() {
  sol = lpDual(mod.matrices, mod.retornos, mod.gamma, c, [{d, tope}]);
  const casco = armarPoliticas();
  traza = armarTraza(); k = Math.min(k, traza.length - 1);
  armarFlujo(); pintarPaso();
  pintarPlano(casco); pintarTablaPoliticas();
  pintarCurva();
  reiniciarSim();
}
function recalcular() {
  detener();
  mod = panel.modelo(); valido = panel.valido();
  if (!valido) {
    ["tabla-programa", "plano", "tabla-politicas", "g-valor", "g-prob", "tabla-solucion", "tabla-sim"].forEach((id) => $(id).replaceChildren());
    $("narracion").innerHTML = enc("Las probabilidades no suman 1") + "Corrija el deterioro desde el estado 1.";
    ["cuenta", "lectura-plano", "lectura-curva", "lectura-sim"].forEach((id) => { $(id).innerHTML = ""; });
    return;
  }
  pares = paresFactibles(mod.retornos);
  c = mod.estados.map((_, s) => (s === 0 ? 1 : 0));
  d = mod.estados.map((_, s) => mod.acciones.map(() => (s === S() - 1 ? 1 : 0)));
  sinTope = lpDual(mod.matrices, mod.retornos, mod.gamma, c);
  enCero = lpDual(mod.matrices, mod.retornos, mod.gamma, c, [{d, tope: 0}]);
  // El deslizador llega hasta un poco más allá de las fallas de la óptima sin tope
  const max = Math.max(0.3, Math.ceil(fallasDe(sinTope.X) * 1.25 * 100) / 100);
  $("tope").max = max;
  if (tope > max) { tope = max; $("tope").value = max; }
  mostrarTope();
  curva = armarCurva();
  resolver();
}
const mostrarTope = () => { $("tope-valor").textContent = numCorto(tope, 3); };

$("adelante").addEventListener("click", () => { detener(); adelante(); pintarPaso(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintarPaso(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarPaso(); });
$("final").addEventListener("click", () => { detener(); k = traza.length - 1; pintarPaso(); });
$("reproducir").addEventListener("click", reproducir);
for (const b of document.querySelectorAll("[data-modo]")) b.addEventListener("click", () => {
  modo = b.dataset.modo;
  for (const q of document.querySelectorAll("[data-modo]")) q.setAttribute("aria-pressed", q === b);
});
for (const b of document.querySelectorAll("[data-ventana]")) b.addEventListener("click", () => {
  ventana = b.dataset.ventana;
  for (const q of document.querySelectorAll("[data-ventana]")) q.setAttribute("aria-pressed", q === b);
  if (valido) pintarPlano(armarPoliticas());
});
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${VELOCIDADES[$("velocidad").value]} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
$("tope").addEventListener("input", () => { tope = Number($("tope").value); mostrarTope(); if (valido) { detener(); resolver(); } });
$("sim-1000").addEventListener("click", () => simular(1000));
$("sim-10000").addEventListener("click", () => simular(10000));
$("sim-reiniciar").addEventListener("click", reiniciarSim);
$("restaurar").addEventListener("click", () => { tope = 0.1; $("tope").value = 0.1; mostrarTope(); if (valido) { detener(); resolver(); } });
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido || !sol) return;
  anchoPrevio = window.innerWidth;
  panel.repintar(); armarFlujo(); pintarPaso(); pintarPlano(armarPoliticas()); pintarCurva();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
panel.cargar("transformador");
avisarAltura();
