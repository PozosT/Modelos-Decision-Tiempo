// lp_plano.js — página «El programa lineal en el plano» (capítulo 7).
import {numCorto, numP, avisarAltura} from "./comun.js";
import {lpPrimal, lpDual, verticesPrimal, paresFactibles, filaPrimal} from "./lp_mdp.js";
import {crearPanel, COLOR_A} from "./panel_mdp_infinito.js";
import {crearFlujograma} from "./flujograma.js";
import {el} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [1, 2, 4, 8, 16, 40];
const GRIS = "#52514e";

// ----------------------------------------------------------------------
// La función del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO = [
  "def lp_primal(matrices, retornos, gamma, pesos):",
  "    '''min sum c(s) V(s) s. a. V(s) - gamma sum P V >= r(s, a). Devuelve V, política y precios duales.'''",
  "    n_estados, n_acciones = retornos.shape",
  "    problema = pulp.LpProblem(\"primal\", pulp.LpMinimize)",
  "    V = [pulp.LpVariable(f\"V_{s}\", lowBound=None) for s in range(n_estados)]",
  "    problema += pulp.lpSum(pesos[s] * V[s] for s in range(n_estados))",
  "    for s in range(n_estados):",
  "        for a in range(n_acciones):",
  "            if np.isnan(retornos[s, a]):",
  "                continue",
  "            continuacion = pulp.lpSum(matrices[a][s, j] * V[j] for j in range(n_estados))",
  "            problema += V[s] - gamma * continuacion >= retornos[s, a], f\"r_{s}_{a}\"",
  "    problema.solve(pulp.PULP_CBC_CMD(msg=0))",
  "    assert pulp.LpStatus[problema.status] == \"Optimal\"",
  "    valor = np.array([v.value() for v in V])",
  "    duales = np.full((n_estados, n_acciones), np.nan)",
  "    politica = np.zeros(n_estados, dtype=int)",
  "    for s in range(n_estados):",
  "        mejor_holgura = np.inf",
  "        for a in range(n_acciones):",
  "            if np.isnan(retornos[s, a]):",
  "                continue",
  "            restriccion = problema.constraints[f\"r_{s}_{a}\"]",
  "            duales[s, a] = restriccion.pi",
  "            holgura = restriccion.value()          # lado izquierdo menos lado derecho",
  "            if holgura < mejor_holgura:",
  "                mejor_holgura, politica[s] = holgura, a",
  "    return valor, politica, duales",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "lp_primal(matrices, retornos, γ, pesos)", lineas: [0], formula: "Entran P(s′ | s, a), r(s, a), γ y los pesos c(s); salen V*, la política y los precios duales"},
  {id: "tam", tipo: "proceso", texto: "S, A ← tamaño de retornos", lineas: [2], formula: "S estados y A decisiones"},
  {id: "problema", tipo: "proceso", texto: "problema ← LpProblem(minimizar)", lineas: [3], formula: "un programa lineal de minimización, todavía vacío"},
  {id: "variables", tipo: "proceso", texto: "V(s), una variable libre por estado", lineas: [4], formula: "V(s) ∈ ℝ: sin cota inferior (lowBound=None)"},
  {id: "objetivo", tipo: "proceso", texto: "objetivo: mín Σ c(s) V(s)", lineas: [5], formula: "mín Σ<sub>s</sub> c(s) V(s)"},
  {id: "estado", tipo: "ciclo", texto: "¿queda estado s?", lineas: [6], formula: "para cada s ∈ 𝒮",
    cuerpo: [
      {id: "accion", tipo: "ciclo", texto: "¿queda decisión a?", lineas: [7], formula: "para cada decisión a",
        cuerpo: [
          {id: "factible", tipo: "si", texto: "¿a es factible? (r no es NaN)", lineas: [8, 9], formula: "a ∈ 𝒜(s)",
            entonces: [
              {id: "continuacion", tipo: "proceso", texto: "continuación ← Σ P(j | s, a) V(j)", lineas: [10], formula: "Σ<sub>j</sub> P(j | s, a) V(j), una expresión lineal en las variables"},
              {id: "restriccion", tipo: "proceso", texto: "agregar V(s) − γ · continuación ≥ r(s, a)", lineas: [11], formula: "V(s) − γ Σ<sub>j</sub> P(j | s, a) V(j) ≥ r(s, a), la desigualdad de Bellman"},
            ], sino: []},
        ]},
    ]},
  {id: "resolver", tipo: "proceso", texto: "problema.solve() (CBC)", lineas: [12, 13], formula: "el mínimo de Σ c(s) V(s) sobre la región factible"},
  {id: "valor", tipo: "proceso", texto: "valor ← V(s) óptimos; duales, politica ← vacíos", lineas: [14, 15, 16], formula: "V* = el punto óptimo del programa"},
  {id: "estado2", tipo: "ciclo", texto: "¿queda estado s?", lineas: [17], formula: "la política se lee estado por estado",
    cuerpo: [
      {id: "mejor0", tipo: "proceso", texto: "mejor_holgura ← ∞", lineas: [18], formula: "se busca la restricción de menor holgura del estado"},
      {id: "accion2", tipo: "ciclo", texto: "¿queda decisión a?", lineas: [19], formula: "para cada decisión a",
        cuerpo: [
          {id: "factible2", tipo: "si", texto: "¿a es factible?", lineas: [20, 21], formula: "a ∈ 𝒜(s)",
            entonces: [
              {id: "dual", tipo: "proceso", texto: "duales[s, a] ← precio; holgura ← izquierdo − derecho", lineas: [22, 23, 24], formula: "holgura = V*(s) − r(s, a) − γ Σ<sub>j</sub> P(j | s, a) V*(j) ≥ 0"},
              {id: "compara", tipo: "si", texto: "¿holgura < mejor_holgura?", lineas: [25], formula: "la decisión de holgura cero (activa) es la óptima",
                entonces: [{id: "mejora", tipo: "proceso", texto: "mejor_holgura, politica[s] ← holgura, a", lineas: [26], formula: "π*(s) = a, por ahora"}], sino: []},
            ], sino: []},
        ]},
    ]},
  {id: "fin", tipo: "fin", texto: "return valor, politica, duales", lineas: [27], formula: "V*, la política óptima y los precios duales x(s, a)"},
];

// ----------------------------------------------------------------------
// Estado de la página
// ----------------------------------------------------------------------
let mod = null, sol = null, pares = [], vert = [], dual = null, flujo = null, traza = [], k = 0, reloj = null, modo = "linea", valido = true;
let pesos = [1, 1], ventana = null, marcado = null;
const panel = crearPanel({alCambiar: recalcular, casos: ["cafe", "propio"], maxEstados: 2});
const S = () => mod.estados.length, A = () => mod.acciones.length;
const est = (s) => mod.estados[s];
const par = (i) => `(${est(pares[i][0])}, ${panel.corto(pares[i][1])})`;
const colorPar = (i) => COLOR_A[i % COLOR_A.length];
const vec = (V, d = 4) => `(${V.map((v) => numCorto(v, d)).join("; ")})`;
const pol = (p) => `(${p.map((a) => panel.corto(a)).join(", ")})`;
const indicePar = (s, a) => pares.findIndex(([t, b]) => t === s && b === a);

/** La restricción i escrita como desigualdad de Bellman y en forma lineal. */
function textoRestriccion(i) {
  const [s, a] = pares[i], fila = mod.matrices[a][s], coef = filaPrimal(mod.matrices, mod.gamma, s, a), r = mod.retornos[s][a];
  const bellman = `V(${est(s)}) ≥ ${numCorto(r, 4)} + ${numCorto(mod.gamma, 3)} · [${fila.map((p, j) => (Math.abs(p) < 1e-12 ? null : `${numCorto(p, 4)} V(${est(j)})`)).filter(Boolean).join(" + ")}]`;
  const lineal = coef.map((c, j) => ({c, j})).filter(({c}) => Math.abs(c) > 1e-12).map(({c, j}, n) => `${n ? (c < 0 ? " − " : " + ") : c < 0 ? "−" : ""}${numCorto(Math.abs(c), 4)} V(${est(j)})`).join("") + ` ≥ ${numCorto(r, 4)}`;
  return {bellman, lineal};
}
const ladoIzq = (i, V) => filaPrimal(mod.matrices, mod.gamma, pares[i][0], pares[i][1]).reduce((t, c, j) => t + c * V[j], 0);

// ----------------------------------------------------------------------
// 1. La traza de lp_primal
// ----------------------------------------------------------------------
function armarTraza() {
  const tr = [], push = (o) => { tr.push(o); return tr.length - 1; };
  let hechas = 0;
  push({id: "inicio", hechas}); push({id: "tam", hechas}); push({id: "problema", hechas}); push({id: "variables", hechas}); push({id: "objetivo", hechas, parada: "fase"});
  for (let s = 0; s < S(); s++) {
    push({id: "estado", s, sigue: true, hechas});
    for (let a = 0; a < A(); a++) {
      push({id: "accion", s, a, sigue: true, hechas});
      const ok = panel.factible(s, a);
      push({id: "factible", s, a, ok, hechas});
      if (!ok) continue;
      const i = indicePar(s, a);
      push({id: "continuacion", s, a, i, hechas});
      hechas++;
      push({id: "restriccion", s, a, i, hechas, parada: "restriccion"});
    }
    push({id: "accion", s, a: A(), sigue: false, hechas});
  }
  push({id: "estado", s: S(), sigue: false, hechas, parada: "fase"});
  push({id: "resolver", hechas, resuelto: true, parada: "fase"});
  push({id: "valor", hechas, resuelto: true});
  let leidas = 0;
  for (let s = 0; s < S(); s++) {
    push({id: "estado2", s, sigue: true, hechas, resuelto: true, leidas});
    let mejor = Infinity, elegida = 0;
    push({id: "mejor0", s, hechas, resuelto: true, leidas, mejor});
    for (let a = 0; a < A(); a++) {
      push({id: "accion2", s, a, sigue: true, hechas, resuelto: true, leidas, mejor});
      const ok = panel.factible(s, a);
      push({id: "factible2", s, a, ok, hechas, resuelto: true, leidas, mejor});
      if (!ok) continue;
      const i = indicePar(s, a), h = sol.holguras[s][a];
      leidas++;
      push({id: "dual", s, a, i, h, hechas, resuelto: true, leidas, mejor, parada: "restriccion"});
      const mejora = h < mejor;
      push({id: "compara", s, a, i, h, mejor, mejora, hechas, resuelto: true, leidas});
      if (mejora) { mejor = h; elegida = a; push({id: "mejora", s, a, i, h, mejor, elegida, hechas, resuelto: true, leidas}); }
    }
    push({id: "accion2", s, a: A(), sigue: false, hechas, resuelto: true, leidas, mejor, elegida});
  }
  push({id: "estado2", s: S(), sigue: false, hechas, resuelto: true, leidas, parada: "fase"});
  push({id: "fin", hechas, resuelto: true, leidas});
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

function pintarPaso() {
  if (!valido) return;
  const paso = traza[k];
  $("atras").disabled = k <= 0; $("adelante").disabled = $("final").disabled = k >= traza.length - 1;
  const tieneS = paso.s !== undefined && paso.s < S(), tieneA = tieneS && paso.a !== undefined && paso.a < A();
  $("i-r").textContent = paso.i !== undefined ? `${paso.i + 1} de ${pares.length}` : paso.resuelto ? `${pares.length}` : `${paso.hechas} de ${pares.length}`;
  $("i-r-det").textContent = paso.i !== undefined ? par(paso.i) : paso.resuelto ? "todas agregadas" : "agregadas";
  $("i-s").textContent = tieneS ? est(paso.s) : "—";
  $("i-s-det").textContent = tieneS ? `s = ${paso.s}` : "";
  $("i-a").textContent = tieneA ? panel.corto(paso.a) : "—";
  $("i-a-det").textContent = tieneA ? `a = ${paso.a}${panel.factible(paso.s, paso.a) ? "" : ", no factible"}` : "";
  $("cuenta").innerHTML = cuenta(paso);
  pintarPlanoPaso(paso);
  pintarTablaRestricciones(paso);
  flujo.activar(paso.id, valoresPuente(paso));
  $("narracion").innerHTML = narrar(paso);
}
function cuenta(paso) {
  const objetivo = `mín ${mod.estados.map((e, s) => `${numCorto(pesos[s], 2)} V(${e})`).join(" + ")}`;
  switch (paso.id) {
    case "objetivo": return objetivo;
    case "continuacion": { const [s, a] = pares[paso.i]; return `continuación = ${mod.matrices[a][s].map((p, j) => `${numCorto(p, 4)} V(${est(j)})`).join(" + ")}`; }
    case "restriccion": { const t = textoRestriccion(paso.i); return `${par(paso.i)}: ${t.bellman}<br>⇔ <b>${t.lineal}</b>`; }
    case "resolver": case "valor": return `${objetivo}, sujeto a las ${pares.length} restricciones<br>⇒ V* = <b>${vec(sol.V)}</b>, objetivo = ${numCorto(sol.valor, 4)}`;
    case "dual": case "compara": case "mejora": {
      const i = paso.i, izq = ladoIzq(i, sol.V), r = mod.retornos[paso.s][paso.a], t = textoRestriccion(i);
      let c = `${par(i)}: ${t.lineal}<br>en V*: ${filaPrimal(mod.matrices, mod.gamma, paso.s, paso.a).map((c, j) => `${numCorto(c, 4)} · ${numP(sol.V[j], 4)}`).join(" + ")} = ${numCorto(izq, 4)}<br>holgura = ${numCorto(izq, 4)} − ${numP(r, 4)} = <b>${numCorto(Math.abs(paso.h) < 1e-9 ? 0 : paso.h, 4)}</b>; precio dual x${par(i)} = <b>${numCorto(sol.duales[paso.s][paso.a], 4)}</b>`;
      if (paso.id === "compara") c += `<br>¿${numCorto(Math.abs(paso.h) < 1e-9 ? 0 : paso.h, 4)} &lt; ${paso.mejor === Infinity ? "∞" : numCorto(Math.abs(paso.mejor) < 1e-9 ? 0 : paso.mejor, 4)}? <b>${paso.mejora ? "sí" : "no"}</b>`;
      return c;
    }
    case "fin": return `V* = ${vec(sol.V)}; política = ${pol(sol.politica)}; precios x(s, a) = ${pares.map((p, i) => `${par(i)}: ${numCorto(sol.duales[p[0]][p[1]], 4)}`).join(", ")}`;
    default: return `${objetivo}<br>s. a. V(s) − γ Σ<sub>j</sub> P(j | s, a) V(j) ≥ r(s, a) para cada par (s, a)`;
  }
}
function pintarPlanoPaso(paso) {
  const lineas = [], fase = paso.resuelto;
  const agregadas = Array.from({length: paso.hechas}, (_, i) => i);
  const actual = paso.i !== undefined ? paso.i : null;
  const leidasSet = new Set(fase ? Array.from({length: paso.leidas || 0}, (_, i) => i) : []);
  for (const i of agregadas) lineas.push({i, grueso: i === actual, activa: fase && Math.abs(sol.holguras[pares[i][0]][pares[i][1]]) < 1e-7 && (paso.id === "fin" || leidasSet.has(i))});
  if (actual !== null && !agregadas.includes(actual)) lineas.push({i: actual, grueso: true, punteada: true});
  dibujarPlano($("plano-paso"), {
    lineas, region: agregadas, semiplano: !fase && actual !== null ? actual : null,
    puntos: fase ? [{p: sol.V, tipo: "optimo", etiqueta: "V*"}] : [],
    nivel: fase ? sol.valor : null, holgura: fase && actual !== null ? actual : null,
  });
  $("nota-plano-paso").innerHTML = !paso.hechas && actual === null ? "Todavía no hay restricciones: cualquier punto del plano es un par de valores (V(" + est(0) + "), V(" + est(1) + ")) posible."
    : fase ? `La región gris cumple las ${pares.length} restricciones. La recta punteada es la curva de nivel del objetivo que pasa por V*: todos sus puntos tienen el mismo valor de ${mod.estados.map((e, s) => `${numCorto(pesos[s], 2)} V(${e})`).join(" + ")}, y bajarla más la saca de la región.${actual !== null ? ` La flecha mide la holgura de ${par(actual)} en V*.` : ""}`
      : `Cada restricción es una recta y el lado que la cumple es un semiplano${actual !== null && !agregadas.includes(actual) ? "; el de la restricción que se arma está sombreado con su color" : ""}. La región gris es la intersección de las que ya se agregaron.`;
}
function pintarTablaRestricciones(paso) {
  const fase = paso.resuelto, n = fase ? pares.length : paso.hechas, leidas = fase ? (paso.id === "fin" ? pares.length : paso.leidas || 0) : 0;
  if (!n) { $("tabla-restricciones").innerHTML = ""; return; }
  let h = `<table class="tabla-traza compacta"><thead><tr><th>(s, a)</th><th>restricción</th>${fase ? "<th>holgura en V*</th><th>precio x(s, a)</th><th></th>" : ""}</tr></thead><tbody>`;
  for (let i = 0; i < n; i++) {
    const [s, a] = pares[i], t = textoRestriccion(i), visto = i < leidas, hh = sol.holguras[s][a];
    h += `<tr style="${paso.i === i ? "background:var(--resaltado)" : ""}"><td><span class="muestra" style="background:${colorPar(i)};display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px"></span>${par(i)}</td><td style="text-align:left">${t.lineal}</td>` +
      (fase ? `<td>${visto ? numCorto(Math.abs(hh) < 1e-9 ? 0 : hh, 4) : "·"}</td><td>${visto ? numCorto(sol.duales[s][a], 4) : "·"}</td><td>${visto ? (Math.abs(hh) < 1e-7 ? "<b>activa</b>" : "inactiva") : ""}</td>` : "") + "</tr>";
  }
  $("tabla-restricciones").innerHTML = h + "</tbody></table>";
}
function valoresPuente(paso) {
  switch (paso.id) {
    case "inicio": return `${S()} estados, ${A()} decisiones, gamma = ${numCorto(mod.gamma, 3)}, pesos = (${pesos.map((v) => numCorto(v, 2)).join(", ")})`;
    case "tam": return `n_estados = ${S()}, n_acciones = ${A()}`;
    case "problema": return "problema: minimizar, sin restricciones";
    case "variables": return `V = [V_0, V_1]`;
    case "objetivo": return `objetivo = ${pesos.map((c, s) => `${numCorto(c, 2)}*V_${s}`).join(" + ")}`;
    case "estado": return paso.sigue ? `s = ${paso.s} (${est(paso.s)})` : `${paso.hechas} restricciones agregadas`;
    case "accion": return paso.sigue ? `a = ${paso.a} (${panel.corto(paso.a)})` : `fin de las decisiones de ${est(paso.s)}`;
    case "factible": case "factible2": return paso.ok ? "sí" : "no: continue";
    case "continuacion": { const [s, a] = pares[paso.i]; return `continuacion = ${mod.matrices[a][s].map((p, j) => `${numCorto(p, 4)}*V_${j}`).join(" + ")}`; }
    case "restriccion": return `r_${paso.s}_${paso.a}: ${textoRestriccion(paso.i).lineal.replace(/V\((\w+)\)/g, (m, e) => `V_${mod.estados.indexOf(e)}`)}`;
    case "resolver": return `status = Optimal, objetivo = ${numCorto(sol.valor, 4)}`;
    case "valor": return `valor = ${vec(sol.V)}`;
    case "estado2": return paso.sigue ? `s = ${paso.s} (${est(paso.s)})` : `politica = ${pol(sol.politica)}`;
    case "mejor0": return "mejor_holgura = inf";
    case "accion2": return paso.sigue ? `a = ${paso.a} (${panel.corto(paso.a)})` : `politica[${paso.s}] = ${sol.politica[paso.s]} (${panel.corto(sol.politica[paso.s])})`;
    case "dual": return `duales[${paso.s}, ${paso.a}] = ${numCorto(sol.duales[paso.s][paso.a], 4)}, holgura = ${numCorto(Math.abs(paso.h) < 1e-9 ? 0 : paso.h, 4)}`;
    case "compara": return `${numCorto(Math.abs(paso.h) < 1e-9 ? 0 : paso.h, 4)} < ${paso.mejor === Infinity ? "inf" : numCorto(paso.mejor, 4)}: ${paso.mejora ? "True" : "False"}`;
    case "mejora": return `mejor_holgura = ${numCorto(Math.abs(paso.h) < 1e-9 ? 0 : paso.h, 4)}, politica[${paso.s}] = ${paso.a}`;
    default: return `valor = ${vec(sol.V)}, politica = ${pol(sol.politica)}`;
  }
}
function narrar(paso) {
  switch (paso.id) {
    case "inicio": return enc("La función") + "Recibe las matrices, los retornos, γ y los pesos del objetivo. Escribe la ecuación de Bellman como un programa lineal: como V*(s) es el máximo de los valores de las decisiones, es mayor o igual que cada uno, y esas desigualdades son las restricciones.";
    case "tam": return enc("Tamaños") + `${S()} estados y ${A()} decisiones: el programa tiene ${S()} variables y ${pares.length} restricciones, una por par factible.`;
    case "problema": return enc("El programa") + "PuLP crea un problema de minimización vacío; las variables, el objetivo y las restricciones se le agregan con +=.";
    case "variables": return enc("Las variables") + "Una variable por estado, V(s), sin cota inferior: los valores pueden ser negativos, como los costos de la ferretería. En el plano, cada punto es un par de valores.";
    case "objetivo": return enc("El objetivo") + `Se minimiza ${mod.estados.map((e, s) => `${numCorto(pesos[s], 2)} V(${e})`).join(" + ")}. Con cualquier peso positivo la solución es V*, porque V* es el menor vector que cumple todas las desigualdades; los pesos se cambian en la sección 2.`;
    case "estado": return paso.sigue ? enc(`Restricciones de ${est(paso.s)}`) + `Una por cada decisión factible en ${panel.nomS(paso.s)}.` : enc("Programa completo") + `Las ${pares.length} restricciones están agregadas. La región gris del plano es el conjunto de puntos que las cumple todas.`;
    case "accion": return paso.sigue ? enc(`${est(paso.s)}, ${panel.nomA(paso.a)}`) + "Se prueba la decisión." : enc(`${est(paso.s)} listo`) + `Las restricciones de ${est(paso.s)} ya están en el programa.`;
    case "factible": return paso.ok ? enc("¿Es factible?") + "Sí; se agrega su restricción." : enc("No factible") + "No genera restricción.";
    case "continuacion": return enc("La continuación") + `Si en ${est(paso.s)} se decide ${panel.nomA(paso.a)}, el valor de lo que sigue es el promedio de V sobre los estados siguientes, con las probabilidades de la fila ${est(paso.s)} de P<sup>${panel.corto(paso.a)}</sup>. Es una expresión lineal en las variables.`;
    case "restriccion": return enc("La desigualdad de Bellman") + `V(${est(paso.s)}) debe ser al menos lo que vale decidir ${panel.nomA(paso.a)}: ${textoRestriccion(paso.i).bellman}. Pasando las variables a la izquierda queda la recta ${textoRestriccion(paso.i).lineal.replace("≥", "=")} y el semiplano que la cumple.`;
    case "resolver": return enc("Resolver") + `El mínimo de una función lineal sobre la región está en un vértice, donde la curva de nivel más baja todavía toca la región. Es V* = ${vec(sol.V)}, con objetivo ${numCorto(sol.valor, 4)}. La sección 2 encuentra ese vértice a mano, calculando los cortes de las rectas.`;
    case "valor": return enc("El valor") + `valor = V* = ${vec(sol.V)}. Falta saber qué decisión tomar en cada estado, y eso se lee en las restricciones.`;
    case "estado2": return paso.sigue ? enc(`La política en ${est(paso.s)}`) + `Se busca la restricción de ${est(paso.s)} con menor holgura en V*.` : enc("Política leída") + `π* = ${pol(sol.politica)}.`;
    case "mejor0": return enc("Holgura mínima") + "Empieza en infinito; cualquier holgura la mejora.";
    case "accion2": return paso.sigue ? enc(`${est(paso.s)}, ${panel.nomA(paso.a)}`) + "Se lee su restricción." : enc(`${est(paso.s)} decidido`) + `π*(${est(paso.s)}) = ${panel.nomA(paso.elegida)}, la decisión de holgura ${numCorto(Math.abs(paso.mejor) < 1e-9 ? 0 : paso.mejor, 4)}.`;
    case "factible2": return paso.ok ? enc("¿Es factible?") + "Sí; tiene restricción." : enc("No factible") + "No tiene restricción.";
    case "dual": return Math.abs(paso.h) < 1e-7
      ? enc("Restricción activa") + `En V* la restricción ${par(paso.i)} se cumple con igualdad: V*(${est(paso.s)}) es exactamente lo que vale decidir ${panel.nomA(paso.a)}, así que esa decisión alcanza el máximo de la ecuación de Bellman. Su precio dual es x${par(paso.i)} = ${numCorto(sol.duales[paso.s][paso.a], 4)}.`
      : enc("Restricción inactiva") + `En V* sobra ${numCorto(paso.h, 4)}: decidir ${panel.nomA(paso.a)} en ${est(paso.s)} vale menos que V*(${est(paso.s)}). Por la holgura complementaria su precio dual es 0; mover un poco su lado derecho no cambia el óptimo.`;
    case "compara": return paso.mejora ? enc("Menor holgura") + "Esta decisión es la mejor del estado hasta ahora." : enc("No es menor") + "Se conserva la decisión anterior.";
    case "mejora": return enc("Decisión provisional") + `π*(${est(paso.s)}) = ${panel.nomA(paso.a)}, por ahora.`;
    default: return enc("Resultado") + `V* = ${vec(sol.V)} y π* = ${pol(sol.politica)}: lo mismo que la iteración de valor y la de política del capítulo 6. Los precios duales son las variables x(s, a) del programa dual de la sección 2.`;
  }
}

// ----------------------------------------------------------------------
// El plano
// ----------------------------------------------------------------------
function calcularVentana() {
  const base = vert.filter((v) => v.punto && v.politica).map((v) => v.punto).concat([sol.V]);
  const xs = base.map((p) => p[0]), ys = base.map((p) => p[1]);
  let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const sx = Math.max(x1 - x0, 1), sy = Math.max(y1 - y0, 1);
  for (const v of vert) if (v.punto && !v.politica) {
    const [x, y] = v.punto;
    if (x > x0 - sx && x < x1 + sx && y > y0 - sy && y < y1 + sy) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  }
  // La región factible queda arriba y a la derecha de V*: se deja espacio para verla.
  const extra = 0.6 * Math.max(x1 - x0, y1 - y0, 2);
  x1 = Math.max(x1, sol.V[0] + extra); y1 = Math.max(y1, sol.V[1] + extra);
  const lado = 1.12 * Math.max(x1 - x0, y1 - y0, 2), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return [cx - lado / 2, cx + lado / 2, cy - lado / 2, cy + lado / 2];
}
/** Corta el polígono con el semiplano c · p ≥ r (Sutherland–Hodgman). */
function cortar(poli, c, r) {
  const f = (p) => c[0] * p[0] + c[1] * p[1] - r, out = [];
  for (let i = 0; i < poli.length; i++) {
    const p = poli[i], q = poli[(i + 1) % poli.length], fp = f(p), fq = f(q);
    if (fp >= 0) out.push(p);
    if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]); }
  }
  return out;
}
/** Los dos extremos de la recta c · p = r dentro de la ventana. */
function segmento(c, r, [x0, x1, y0, y1]) {
  const pts = [];
  if (Math.abs(c[1]) > 1e-12) for (const x of [x0, x1]) { const y = (r - c[0] * x) / c[1]; if (y >= y0 - 1e-9 && y <= y1 + 1e-9) pts.push([x, y]); }
  if (Math.abs(c[0]) > 1e-12) for (const y of [y0, y1]) { const x = (r - c[1] * y) / c[0]; if (x >= x0 - 1e-9 && x <= x1 + 1e-9) pts.push([x, y]); }
  if (pts.length < 2) return null;
  pts.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return [pts[0], pts[pts.length - 1]];
}
function dibujarPlano(cont, {lineas = [], region = [], semiplano = null, puntos = [], nivel = null, holgura = null}) {
  cont.replaceChildren(); cont.classList.add("grafico");
  const [x0, x1, y0, y1] = ventana;
  const ancho = Math.max(260, cont.clientWidth || 380), alto = Math.min(ancho * 0.85, 400), m = {izq: 50, der: 12, arr: 10, aba: 34};
  const X = (v) => m.izq + ((v - x0) / (x1 - x0)) * (ancho - m.izq - m.der), Y = (v) => m.arr + (1 - (v - y0) / (y1 - y0)) * (alto - m.arr - m.aba);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Plano de V con las restricciones del primal"}, cont);
  const clip = el("clipPath", {id: `${cont.id}-clip`}, el("defs", {}, svg));
  el("rect", {x: m.izq, y: m.arr, width: ancho - m.izq - m.der, height: alto - m.arr - m.aba}, clip);
  const g = el("g", {"clip-path": `url(#${cont.id}-clip)`}, svg);
  const caja = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const fila = (i) => filaPrimal(mod.matrices, mod.gamma, pares[i][0], pares[i][1]), rr = (i) => mod.retornos[pares[i][0]][pares[i][1]];
  const pintar = (poli, atr) => { if (poli.length > 2) el("polygon", {points: poli.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" "), ...atr}, g); };
  if (semiplano !== null) pintar(cortar(caja, fila(semiplano), rr(semiplano)), {fill: colorPar(semiplano), "fill-opacity": 0.12});
  if (region.length) pintar(region.reduce((p, i) => cortar(p, fila(i), rr(i)), caja), {fill: GRIS, "fill-opacity": 0.16});
  // Ejes
  const ge = el("g", {class: "ejes"}, svg);
  const marcas = (a, b) => { const paso = 10 ** Math.floor(Math.log10((b - a) / 4)), q = [1, 2, 5].map((f) => f * paso).find((f) => (b - a) / f <= 6) || paso * 10; const r = []; for (let v = Math.ceil(a / q) * q; v <= b; v += q) r.push(v); return r; };
  for (const v of marcas(x0, x1)) { el("line", {x1: X(v), x2: X(v), y1: alto - m.aba, y2: alto - m.aba + 4, class: "eje"}, ge); el("text", {x: X(v), y: alto - m.aba + 16, "text-anchor": "middle", class: "marca"}, ge).textContent = numCorto(v, 2); }
  for (const v of marcas(y0, y1)) { el("line", {x1: m.izq - 4, x2: m.izq, y1: Y(v), y2: Y(v), class: "eje"}, ge); el("text", {x: m.izq - 6, y: Y(v) + 4, "text-anchor": "end", class: "marca"}, ge).textContent = numCorto(v, 2); }
  el("rect", {x: m.izq, y: m.arr, width: ancho - m.izq - m.der, height: alto - m.arr - m.aba, fill: "none", stroke: "#c9c7c1"}, svg);
  el("text", {x: ancho - m.der, y: alto - 3, "text-anchor": "end", class: "etiqueta-eje"}, ge).textContent = `V(${est(0)})`;
  el("text", {x: m.izq + 4, y: m.arr + 12, class: "etiqueta-eje"}, ge).textContent = `V(${est(1)})`;
  // Curva de nivel del objetivo
  if (nivel !== null) {
    const sgm = segmento(pesos, nivel, ventana);
    if (sgm) el("line", {x1: X(sgm[0][0]), y1: Y(sgm[0][1]), x2: X(sgm[1][0]), y2: Y(sgm[1][1]), stroke: GRIS, "stroke-width": 1.5, "stroke-dasharray": "2 4"}, g);
  }
  // Rectas
  for (const {i, grueso, activa, punteada} of lineas) {
    const sgm = segmento(fila(i), rr(i), ventana);
    if (!sgm) continue;
    el("line", {x1: X(sgm[0][0]), y1: Y(sgm[0][1]), x2: X(sgm[1][0]), y2: Y(sgm[1][1]), stroke: colorPar(i), "stroke-width": grueso ? 3.2 : activa ? 2.4 : 1.6, "stroke-dasharray": punteada ? "6 4" : null, "stroke-opacity": grueso || activa ? 1 : 0.75}, g);
    const [p, q] = sgm, t = 0.94, lx = X(p[0] + t * (q[0] - p[0])), ly = Y(p[1] + t * (q[1] - p[1]));
    const txt = el("text", {x: Math.min(lx + 4, ancho - m.der - 40), y: Math.max(ly - 5, m.arr + 22), class: "marca", fill: colorPar(i), "font-weight": 650}, svg);
    txt.textContent = par(i);
  }
  // Holgura de una restricción en V*: el segmento desde V* hasta la recta, en la dirección de V(s)
  if (holgura !== null) {
    const c = fila(holgura), r = rr(holgura), [s] = pares[holgura], h = c[0] * sol.V[0] + c[1] * sol.V[1] - r;
    if (h > 1e-7 && Math.abs(c[s]) > 1e-9) {
      const destino = [...sol.V]; destino[s] -= h / c[s];
      el("line", {x1: X(sol.V[0]), y1: Y(sol.V[1]), x2: X(destino[0]), y2: Y(destino[1]), stroke: colorPar(holgura), "stroke-width": 2, "marker-end": "none"}, g);
      el("circle", {cx: X(destino[0]), cy: Y(destino[1]), r: 3.5, fill: colorPar(holgura)}, g);
    }
  }
  // Puntos
  for (const pt of puntos) {
    if (pt.p[0] < x0 || pt.p[0] > x1 || pt.p[1] < y0 || pt.p[1] > y1) continue;
    const [cx, cy] = [X(pt.p[0]), Y(pt.p[1])];
    if (pt.tipo === "optimo") {
      const estrella = Array.from({length: 10}, (_, i) => { const r = i % 2 ? 4 : 9, a = -Math.PI / 2 + (i * Math.PI) / 5; return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`; }).join(" ");
      el("polygon", {points: estrella, fill: "#1f1e1c", stroke: "#fff", "stroke-width": 1}, svg);
    } else {
      const c = el("circle", {cx, cy, r: pt.resaltado ? 6.5 : 4.5, fill: pt.tipo === "factible" ? "#1f1e1c" : "#fff", stroke: pt.resaltado ? COLOR_A[1] : "#1f1e1c", "stroke-width": pt.resaltado ? 2.5 : 1.4, style: pt.alPulsar ? "cursor:pointer" : null}, svg);
      if (pt.titulo) el("title", {}, c).textContent = pt.titulo;
      if (pt.alPulsar) c.addEventListener("click", pt.alPulsar);
    }
    if (pt.etiqueta) el("text", {x: cx + 9, y: cy - 7, class: "marca", "font-weight": 700}, svg).textContent = pt.etiqueta;
  }
}

// ----------------------------------------------------------------------
// 2. Los vértices y el dual
// ----------------------------------------------------------------------
function pintarVertices() {
  const puntos = vert.map((v, n) => (v.punto ? {p: v.punto, tipo: v.violadas.length ? "infactible" : "factible", resaltado: marcado === n, etiqueta: v.politica ? pol(v.politica) : "",
    titulo: `${par(v.pares[0])} y ${par(v.pares[1])}: ${vec(v.punto)}`, alPulsar: () => { marcado = marcado === n ? null : n; pintarVertices(); }} : null)).filter(Boolean);
  dibujarPlano($("plano-vertices"), {lineas: pares.map((_, i) => ({i, activa: Math.abs(sol.holguras[pares[i][0]][pares[i][1]]) < 1e-7})), region: pares.map((_, i) => i), puntos, nivel: sol.valor});
  $("nota-plano-vertices").innerHTML = "Los puntos son los cortes de cada par de rectas: negros los factibles, blancos los que violan alguna restricción; junto a cada uno, la política cuyo valor es ese punto. Haga clic en un punto o en una fila de la tabla para resaltarlo. La recta punteada es la curva de nivel óptima con los pesos escogidos.";
  let h = `<table class="tabla-traza compacta"><thead><tr><th>rectas que se cortan</th><th>punto (V(${est(0)}); V(${est(1)}))</th><th>qué es</th><th>¿factible?</th><th>${pesos.map((c, s) => `${numCorto(c, 2)}V(${est(s)})`).join(" + ")}</th></tr></thead><tbody>`;
  vert.forEach((v, n) => {
    const nom = `${par(v.pares[0])} y ${par(v.pares[1])}`;
    if (!v.punto) { h += `<tr><td>${nom}</td><td colspan="4" class="gris">rectas paralelas: no se cortan</td></tr>`; return; }
    h += `<tr data-n="${n}" style="cursor:pointer;${marcado === n ? "background:var(--resaltado)" : ""}"><td>${nom}</td><td>${vec(v.punto)}</td><td>${v.politica ? `valor de la política ${pol(v.politica)}` : "dos decisiones del mismo estado"}</td>` +
      `<td>${v.violadas.length ? `no, viola ${v.violadas.map(par).join(", ")}` : "<b>sí</b>"}</td><td>${numCorto(v.objetivo, 4)}</td></tr>`;
  });
  $("tabla-vertices").innerHTML = h + "</tbody></table>";
  for (const tr of $("tabla-vertices").querySelectorAll("tr[data-n]")) tr.addEventListener("click", () => { const n = Number(tr.dataset.n); marcado = marcado === n ? null : n; pintarVertices(); });
  pintarDual();
}
function pintarDual() {
  const p = sol.politica, g = mod.gamma, M = mod.matrices;
  const i0 = indicePar(0, p[0]), i1 = indicePar(1, p[1]);
  const a11 = 1 - g * M[p[0]][0][0], a12 = -g * M[p[1]][1][0], a21 = -g * M[p[0]][0][1], a22 = 1 - g * M[p[1]][1][1];
  const det = a11 * a22 - a12 * a21, x0 = (pesos[0] * a22 - a12 * pesos[1]) / det, x1 = (a11 * pesos[1] - a21 * pesos[0]) / det;
  const xn = (i) => `x${par(i)}`, otros = pares.map((_, i) => i).filter((i) => i !== i0 && i !== i1);
  const objetivoDual = mod.retornos[0][p[0]] * x0 + mod.retornos[1][p[1]] * x1, total = dual.X.flat().reduce((t, v) => t + v, 0);
  $("cuenta-dual").innerHTML = `<b>El dual.</b> máx Σ r(s, a) x(s, a) con una ecuación de flujo por estado. Por la holgura complementaria, ${otros.map(xn).join(" = ")} = 0, y quedan dos ecuaciones:<br>` +
    `${numCorto(a11, 4)} ${xn(i0)} ${a12 < 0 ? "−" : "+"} ${numCorto(Math.abs(a12), 4)} ${xn(i1)} = ${numCorto(pesos[0], 2)}<br>` +
    `${a21 < 0 ? "−" : ""}${numCorto(Math.abs(a21), 4)} ${xn(i0)} + ${numCorto(a22, 4)} ${xn(i1)} = ${numCorto(pesos[1], 2)}<br>` +
    `determinante ${numCorto(det, 4)}; por la regla de Cramer ${xn(i0)} = <b>${numCorto(x0, 4)}</b> y ${xn(i1)} = <b>${numCorto(x1, 4)}</b>.<br>` +
    `Objetivo dual: ${numP(mod.retornos[0][p[0]], 4)} · ${numCorto(x0, 4)} + ${numP(mod.retornos[1][p[1]], 4)} · ${numCorto(x1, 4)} = <b>${numCorto(objetivoDual, 4)}</b>, igual al primal.<br>` +
    `Σ x = ${numCorto(total, 4)} = (${pesos.map((c) => numCorto(c, 2)).join(" + ")}) / (1 − ${numCorto(g, 3)}).`;
  const cortes = vert.filter((v) => v.punto), fact = cortes.filter((v) => !v.violadas.length), factPol = fact.filter((v) => v.politica);
  const mismos = fact.length - factPol.length;
  $("lectura").innerHTML = enc("Lectura") + `De los ${cortes.length} cortes, ${fact.length === 1 ? "solo uno es factible" : `${fact.length} son factibles`}. ` +
    "Cuando las dos rectas son de estados distintos, el corte es el valor de una política. Si ese punto cumple todas las restricciones, ninguna decisión mejora la política y la política es óptima; si viola alguna, esa decisión la mejora. " +
    (factPol.length ? `Por eso, entre los valores de políticas, el único factible es el de ${pol(factPol[0].politica)}, la óptima, y es V*. ` : "") +
    (mismos ? `${mismos === 1 ? "El otro corte factible es" : "Los otros cortes factibles son"} de dos decisiones del mismo estado: ${mismos === 1 ? "es un vértice" : "son vértices"} de la región que ${mismos === 1 ? "queda" : "quedan"} arriba de V*, con un objetivo mayor, y el programa no ${mismos === 1 ? "lo" : "los"} escoge. ` : "") +
    `Con pesos (${pesos.map((c) => numCorto(c, 2)).join(", ")}), V* = ${vec(sol.V)}. Cambiar los pesos gira la curva de nivel, pero el vértice óptimo no cambia mientras los pesos sean positivos. Lo que cambia es el dual: ${xn(i0)} = ${numCorto(x0, 4)} y ${xn(i1)} = ${numCorto(x1, 4)} son las visitas descontadas a cada par cuando la masa inicial de cada estado es su peso; divididas por su suma, ${numCorto((100 * x0) / (x0 + x1), 1)} % y ${numCorto((100 * x1) / (x0 + x1), 1)} %, son la fracción del tiempo descontado que se pasa en cada uno.`;
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function armarFlujo() { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); }
function resolverYPintar() {
  detener();
  sol = lpPrimal(mod.matrices, mod.retornos, mod.gamma, pesos);
  dual = lpDual(mod.matrices, mod.retornos, mod.gamma, pesos);
  vert = verticesPrimal(mod.matrices, mod.retornos, mod.gamma, pesos);
  ventana = calcularVentana();
  traza = armarTraza(); k = Math.min(k, traza.length - 1);
  armarFlujo();
  pintarPaso(); pintarVertices();
}
function recalcular() {
  detener();
  mod = panel.modelo(); valido = panel.valido();
  pares = paresFactibles(mod.retornos);
  document.querySelectorAll(".nombre-0").forEach((e) => { e.textContent = mod.estados[0]; });
  document.querySelectorAll(".nombre-1").forEach((e) => { e.textContent = mod.estados[1]; });
  if (!valido) {
    ["plano-paso", "tabla-restricciones", "plano-vertices", "tabla-vertices"].forEach((id) => $(id).replaceChildren());
    $("narracion").innerHTML = enc("Las probabilidades no suman 1") + "Corrija la matriz (o use «normalizar») para resolver el problema.";
    $("lectura").innerHTML = ""; $("cuenta").innerHTML = ""; $("cuenta-dual").innerHTML = "";
    return;
  }
  k = 0; marcado = null;
  resolverYPintar();
}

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
for (const s of [0, 1]) {
  const e = $(`peso${s}`), mostrar = () => { $(`peso${s}-valor`).textContent = numCorto(Number(e.value), 2); };
  mostrar();
  e.addEventListener("input", mostrar);
  e.addEventListener("change", () => { pesos[s] = Number(e.value); if (valido) resolverYPintar(); });
}
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido || !sol) return;
  anchoPrevio = window.innerWidth;
  panel.repintar(); armarFlujo(); pintarPaso(); pintarVertices();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
panel.cargar("cafe");
avisarAltura();
