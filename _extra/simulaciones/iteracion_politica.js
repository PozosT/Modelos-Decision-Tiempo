// iteracion_politica.js — página «Iteración de política: evaluar y mejorar» (capítulo 6).
import {numCorto, numP, avisarAltura} from "./comun.js";
import {iteracionPolitica, iteracionValor, evaluarPolitica} from "./mdp_infinito.js";
import {crearPanel, COLOR_A} from "./panel_mdp_infinito.js";
import {dibujarGrafo} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [1, 2, 4, 8, 16, 40];
const sub = (n) => String(n).replace(/\d/g, (c) => "₀₁₂₃₄₅₆₇₈₉"[c]);

// ----------------------------------------------------------------------
// Las funciones del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO = [
  "def valor_decision(matrices, retornos, gamma, V, s, a):",
  "    '''r(s, a) + gamma * sum_s' P(s'|s, a) V(s').'''",
  "    continuacion = 0.0",
  "    for siguiente in range(len(V)):",
  "        continuacion = continuacion + matrices[a][s, siguiente] * V[siguiente]",
  "    return retornos[s, a] + gamma * continuacion",
  "",
  "def evaluar_politica(matrices, retornos, gamma, politica):",
  "    '''Resuelve (I - gamma P^pi) V = r^pi.'''",
  "    n = len(politica)",
  "    P_pi = np.zeros((n, n))",
  "    r_pi = np.zeros(n)",
  "    for s in range(n):",
  "        P_pi[s] = matrices[politica[s]][s]",
  "        r_pi[s] = retornos[s, politica[s]]",
  "    return np.linalg.solve(np.eye(n) - gamma * P_pi, r_pi)",
  "",
  "def iteracion_politica(matrices, retornos, gamma, politica_inicial):",
  "    '''Devuelve la política óptima, su valor y la lista de (política, valor) de cada iteración.'''",
  "    n_estados, n_acciones = retornos.shape",
  "    politica = np.array(politica_inicial)",
  "    pasos = []",
  "    while True:",
  "        V = evaluar_politica(matrices, retornos, gamma, politica)",
  "        pasos.append((politica.copy(), V.copy()))",
  "        nueva = politica.copy()",
  "        for s in range(n_estados):",
  "            mejor = valor_decision(matrices, retornos, gamma, V, s, politica[s])",
  "            for a in range(n_acciones):",
  "                if np.isnan(retornos[s, a]):",
  "                    continue",
  "                q = valor_decision(matrices, retornos, gamma, V, s, a)",
  "                if q > mejor + 1e-10:",
  "                    mejor, nueva[s] = q, a",
  "        if np.array_equal(nueva, politica):",
  "            return politica, V, pasos",
  "        politica = nueva",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "iteracion_politica(matrices, retornos, γ, π₀)", lineas: [17], formula: "Entran P(s′ | s, a), r(s, a), γ y la política inicial; salen π*, V* y cada (π<sub>k</sub>, V<sup>π<sub>k</sub></sup>)"},
  {id: "tam", tipo: "proceso", texto: "S, A ← tamaño de retornos", lineas: [19], formula: "S estados y A decisiones"},
  {id: "pol0", tipo: "proceso", texto: "politica ← π₀; pasos ← []", lineas: [20, 21], formula: "π<sub>0</sub>, una decisión factible por estado"},
  {id: "mientras", tipo: "ciclo", texto: "repetir (while True)", lineas: [22], formula: "cada vuelta es una iteración: evaluar π<sub>k</sub> y mejorarla",
    cuerpo: [
      {id: "fila", tipo: "ciclo", texto: "evaluar_politica: ¿queda estado s?", lineas: [23, 9, 10, 11, 12], formula: "se arma la cadena de la política, fila por fila",
        cuerpo: [{id: "copia", tipo: "proceso", texto: "P_pi[s] ← fila s de P^π(s); r_pi[s] ← r(s, π(s))", lineas: [13, 14], formula: "la fila s de P<sup>π</sup> es la fila s de la matriz de la decisión π(s)"}]},
      {id: "resuelve", tipo: "proceso", texto: "V ← solve(I − γ P_pi, r_pi)", lineas: [15, 23], formula: "(I − γP<sup>π</sup>) V<sup>π</sup> = r<sup>π</sup>"},
      {id: "guarda", tipo: "proceso", texto: "pasos.append((π, V)); nueva ← π", lineas: [24, 25], formula: "la mejora parte de la política actual"},
      {id: "estado", tipo: "ciclo", texto: "¿queda estado s?", lineas: [26], formula: "para cada s ∈ 𝒮",
        cuerpo: [
          {id: "actual", tipo: "proceso", texto: "mejor ← valor_decision(V, s, π(s))", lineas: [27, 0, 2, 3, 4, 5], formula: "el valor de la decisión actual: Q(s, π(s)) = V<sup>π</sup>(s)"},
          {id: "accion", tipo: "ciclo", texto: "¿queda decisión a?", lineas: [28], formula: "para cada decisión a",
            cuerpo: [
              {id: "factible", tipo: "si", texto: "¿a es factible? (r no es NaN)", lineas: [29, 30], formula: "a ∈ 𝒜(s)",
                entonces: [
                  {id: "q", tipo: "proceso", texto: "q ← valor_decision(V, s, a)", lineas: [31, 0, 2, 3, 4, 5], formula: "Q(s, a) = r(s, a) + γ Σ<sub>s′</sub> P(s′ | s, a) V<sup>π</sup>(s′)"},
                  {id: "compara", tipo: "si", texto: "¿q > mejor + 10⁻¹⁰?", lineas: [32], formula: "solo se cambia si la mejora es estricta: en un empate se conserva la decisión actual",
                    entonces: [{id: "mejora", tipo: "proceso", texto: "mejor ← q; nueva[s] ← a", lineas: [33], formula: "π<sub>k+1</sub>(s) = a, por ahora"}], sino: []},
                ], sino: []},
            ]},
        ]},
      {id: "igual", tipo: "si", texto: "¿nueva = politica?", lineas: [34], formula: "si la mejora no cambió nada, π<sub>k</sub> es óptima",
        entonces: [{id: "devolver", tipo: "proceso", texto: "return politica, V, pasos", lineas: [35], formula: "π* = π<sub>k</sub> y V* = V<sup>π<sub>k</sub></sup>"}],
        sino: [{id: "cambia", tipo: "proceso", texto: "politica ← nueva", lineas: [36], formula: "π<sub>k+1</sub>, que vale al menos lo mismo en todos los estados"}]},
    ]},
  {id: "fin", tipo: "fin", texto: "fin", lineas: [35], formula: "la política óptima, su valor y la lista de iteraciones"},
];

// ----------------------------------------------------------------------
// Estado de la página
// ----------------------------------------------------------------------
let qIdx = [];
let mod = null, res = null, flujo = null, traza = [], k = 0, reloj = null, modo = "linea", valido = true, inicial = null, nVI = 0;
const panel = crearPanel({alCambiar: recalcular});
const S = () => mod.estados.length, A = () => mod.acciones.length;
const est = (s) => mod.estados[s];
const pol = (p) => `(${p.map((a) => panel.corto(a)).join(", ")})`;
const vec = (V, d = 4) => `(${V.map((v) => numCorto(v, d)).join("; ")})`;
const Vpi = (it) => `V<sup>π${sub(it)}</sup>`;
const factibles = (s) => mod.acciones.map((_, a) => a).filter((a) => panel.factible(s, a));

function inicialPorOmision() {
  const c = panel.caso();
  if (c === "cafe") return [0, 0];
  if (c === "ferreteria") return mod.estados.map((_, s) => (s === 0 ? S() - 1 : 0));
  if (c === "transformador") return [0, 0, 0, 1];
  return mod.estados.map(() => 0);
}
function pintarInicial() {
  $("inicial").innerHTML = mod.estados.map((e, s) => `<label style="display:flex;align-items:center;gap:4px;font-weight:400">${e}:<select data-s="${s}">${factibles(s).map((a) => `<option value="${a}" ${a === inicial[s] ? "selected" : ""}>${panel.corto(a)}</option>`).join("")}</select></label>`).join("");
  for (const sel of $("inicial").querySelectorAll("select")) sel.addEventListener("change", () => { inicial[+sel.dataset.s] = Number(sel.value); resolverYPintar(); });
}

// ----------------------------------------------------------------------
// 1. La traza de iteracion_politica
// ----------------------------------------------------------------------
function armarTraza() {
  const tr = [], push = (o) => { tr.push(o); return tr.length - 1; };
  push({id: "inicio"}); push({id: "tam"}); push({id: "pol0"});
  qIdx = res.pasos.map(() => mod.estados.map(() => new Array(A()).fill(Infinity)));
  res.pasos.forEach((p, it) => {
    push({id: "mientras", k: it});
    for (let s = 0; s < S(); s++) { push({id: "fila", k: it, s, sigue: true}); push({id: "copia", k: it, s, parada: "estado"}); }
    push({id: "fila", k: it, s: S(), sigue: false});
    push({id: "resuelve", k: it, parada: "fase"});
    push({id: "guarda", k: it});
    const nueva = [...p.politica];
    for (let s = 0; s < S(); s++) {
      push({id: "estado", k: it, s, sigue: true, nueva: [...nueva]});
      let mejor = p.Q[s][p.politica[s]];
      qIdx[it][s][p.politica[s]] = push({id: "actual", k: it, s, mejor, nueva: [...nueva]});
      for (let a = 0; a < A(); a++) {
        push({id: "accion", k: it, s, a, sigue: true, mejor, nueva: [...nueva]});
        const ok = panel.factible(s, a);
        push({id: "factible", k: it, s, a, ok, mejor, nueva: [...nueva]});
        if (!ok) continue;
        const iq = push({id: "q", k: it, s, a, q: p.Q[s][a], mejor, nueva: [...nueva]});
        if (a !== p.politica[s]) qIdx[it][s][a] = iq;
        const mejora = p.Q[s][a] > mejor + 1e-10;
        push({id: "compara", k: it, s, a, q: p.Q[s][a], mejor, mejora, nueva: [...nueva]});
        if (mejora) { mejor = p.Q[s][a]; nueva[s] = a; push({id: "mejora", k: it, s, a, mejor, nueva: [...nueva]}); }
      }
      push({id: "accion", k: it, s, a: A(), sigue: false, mejor, nueva: [...nueva], parada: "estado"});
    }
    push({id: "estado", k: it, s: S(), sigue: false, nueva: [...nueva]});
    const igual = nueva.every((a, s) => a === p.politica[s]);
    push({id: "igual", k: it, igual, nueva: [...nueva], parada: "fase"});
    push({id: igual ? "devolver" : "cambia", k: it, nueva: [...nueva], parada: "iteracion"});
  });
  push({id: "fin"});
  return tr;
}
const NIVEL = {linea: 0, estado: 1, fase: 2, iteracion: 3};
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
/** ¿En qué fase va la iteración del paso? 0: armando la cadena, 1: resuelta, mejorando. */
const FASE_EVAL = new Set(["mientras", "fila", "copia"]);
const filasCopiadas = (paso) => (paso.id === "fila" ? paso.s : paso.id === "copia" ? paso.s + 1 : paso.id === "mientras" ? 0 : S());

function ecuaciones(it) {
  const p = res.pasos[it], g = numCorto(mod.gamma, 3);
  return mod.estados.map((e, s) => {
    const a = p.politica[s], fila = mod.matrices[a][s];
    const terminos = fila.map((v, j) => (Math.abs(v) < 1e-12 ? null : `${numCorto(v, 4)} V(${est(j)})`)).filter(Boolean).join(" + ");
    return `V(${e}) = ${numP(mod.retornos[s][a], 4)} + ${g} · [${terminos}]`;
  }).join("<br>");
}
function cuentaQ(it, s, a, q) {
  const V = res.pasos[it].V, r = mod.retornos[s][a], g = mod.gamma, M = mod.matrices[a][s];
  const terminos = M.map((p, j) => `<span style="${Math.abs(p) < 1e-12 ? "color:var(--tinta-3)" : ""}">${numCorto(p, 4)} · ${numP(V[j], 4)}</span>`);
  const cont = M.reduce((t, p, j) => t + p * V[j], 0);
  return `Q(${est(s)}, ${panel.corto(a)}) = r(${est(s)}, ${panel.corto(a)}) + γ Σ<sub>s′</sub> P(s′ | ${est(s)}, ${panel.corto(a)}) ${Vpi(it)}(s′)<br>= ${numP(r, 4)} + ${numCorto(g, 3)} · (${terminos.join(" + ")})<br>= ${numP(r, 4)} + ${numCorto(g, 3)} · ${numP(cont, 4)} = <b>${numCorto(q, 4)}</b>`;
}
function pintarPaso() {
  if (!valido) return;
  const paso = traza[k], it = paso.k;
  $("atras").disabled = k <= 0; $("adelante").disabled = $("final").disabled = k >= traza.length - 1;
  const tieneK = it !== undefined, tieneS = tieneK && paso.s !== undefined && paso.s < S(), tieneA = tieneS && paso.a !== undefined && paso.a < A();
  const p = tieneK ? res.pasos[it] : null;
  $("i-k").textContent = tieneK ? it + 1 : "—";
  $("i-k-det").innerHTML = tieneK ? `π${sub(it)} = ${pol(p.politica)}` : "";
  $("i-s").textContent = tieneS ? est(paso.s) : "—";
  $("i-s-det").textContent = tieneS ? `s = ${paso.s}` : "";
  $("i-a").textContent = tieneA ? panel.corto(paso.a) : tieneS && paso.id === "copia" ? panel.corto(p.politica[paso.s]) : "—";
  $("i-a-det").textContent = tieneA ? `a = ${paso.a}${panel.factible(paso.s, paso.a) ? "" : ", no factible"}` : tieneS && paso.id === "copia" ? `la decisión de π${sub(it)}` : "";
  // Cuenta
  let cuenta;
  if (paso.id === "copia") {
    const a = p.politica[paso.s];
    cuenta = `fila ${est(paso.s)} de P<sup>π</sup> = fila ${est(paso.s)} de P<sup>${panel.corto(a)}</sup> = (${mod.matrices[a][paso.s].map((v) => numCorto(v, 4)).join("; ")})<br>r<sup>π</sup>(${est(paso.s)}) = r(${est(paso.s)}, ${panel.corto(a)}) = ${numCorto(mod.retornos[paso.s][a], 4)}`;
  } else if (paso.id === "resuelve" || paso.id === "guarda") cuenta = `${ecuaciones(it)}<br>⇒ ${Vpi(it)} = <b>${vec(p.V)}</b>`;
  else if (paso.id === "actual") cuenta = cuentaQ(it, paso.s, p.politica[paso.s], paso.mejor) + `<br>que es ${Vpi(it)}(${est(paso.s)}): la decisión actual cumple la ecuación de evaluación`;
  else if (paso.id === "q" || paso.id === "compara" || paso.id === "mejora") {
    cuenta = cuentaQ(it, paso.s, paso.a, p.Q[paso.s][paso.a]);
    if (paso.id === "compara") cuenta += `<br>¿${numCorto(paso.q, 4)} > ${numCorto(paso.mejor, 4)} + 10⁻¹⁰? <b>${paso.mejora ? "sí" : "no"}</b>`;
  } else if (paso.id === "factible" && !paso.ok) cuenta = `${panel.nomA(paso.a)} no es factible en ${panel.nomS(paso.s)}.`;
  else if (paso.id === "igual" || paso.id === "devolver" || paso.id === "cambia") cuenta = `nueva = ${pol(paso.nueva)}; política = ${pol(p.politica)}: <b>${paso.nueva.every((a, s) => a === p.politica[s]) ? "iguales" : "distintas"}</b>`;
  else if (paso.id === "fin") cuenta = `π* = ${pol(res.politica)}, V* = ${vec(res.V)}`;
  else cuenta = "Evaluar: (I − γP<sup>π</sup>) V<sup>π</sup> = r<sup>π</sup>. Mejorar: π<sub>k+1</sub>(s) ∈ arg máx<sub>a</sub> {r(s, a) + γ Σ<sub>s′</sub> P(s′ | s, a) V<sup>π<sub>k</sub></sup>(s′)}";
  $("cuenta").innerHTML = cuenta;
  pintarGrafo(paso); pintarCadena(paso); pintarQ(paso);
  flujo.activar(paso.id, valoresPuente(paso));
  $("narracion").innerHTML = narrar(paso);
}
/** El grafo de la cadena de la política; en la mejora, la fila del estado en curso con la decisión que se prueba. */
function pintarGrafo(paso) {
  const it = paso.k;
  if (it === undefined) { $("grafo-pol").replaceChildren(); $("nota-grafo-pol").textContent = ""; return; }
  const p = res.pasos[it], enEval = FASE_EVAL.has(paso.id), hechas = filasCopiadas(paso);
  const prueba = !enEval && paso.s !== undefined && paso.s < S() && paso.a !== undefined && paso.a < A() && panel.factible(paso.s, paso.a) ? paso.a : null;
  const P = mod.estados.map((_, s) => {
    const a = prueba !== null && s === paso.s ? prueba : p.politica[s];
    return enEval && s >= hechas ? new Array(S()).fill(0) : [...mod.matrices[a][s]];
  });
  const arcos = P.flatMap((f, i) => {
    const a = prueba !== null && i === paso.s ? prueba : p.politica[i];
    return f.map((v, j) => (v > 1e-12 ? [i, j, COLOR_A[a % COLOR_A.length]] : null)).filter(Boolean);
  });
  const marcas = enEval ? {} : Object.fromEntries(mod.estados.map((_, j) => [j, `V=${numCorto(p.V[j], 2)}`]));
  dibujarGrafo($("grafo-pol"), P, {nombres: mod.estados, activo: paso.s !== undefined && paso.s < S() ? paso.s : null, arcosResaltados: arcos, marcas, ...panel.disposicion()});
  $("nota-grafo-pol").innerHTML = enEval
    ? `La cadena de Markov de π${sub(it)} = ${pol(p.politica)}: cada estado usa las flechas de su decisión (el color es la decisión). Se dibujan las filas que ya se copiaron.`
    : prueba !== null ? `Las flechas que salen de ${est(paso.s)} son las de ${panel.nomA(prueba)}, la decisión que se prueba; las demás son las de π${sub(it)}. Junto a cada nodo, ${Vpi(it)}(s′).`
      : `La cadena de π${sub(it)} = ${pol(p.politica)}, con ${Vpi(it)} junto a cada nodo.`;
}
function pintarCadena(paso) {
  const it = paso.k;
  if (it === undefined) { $("tabla-cadena").innerHTML = ""; return; }
  const p = res.pasos[it], hechas = filasCopiadas(paso), resuelto = !FASE_EVAL.has(paso.id);
  let h = `<div class="nota" style="margin:2px 0">La cadena de π${sub(it)}: la fila s de P<sup>π</sup> sale de la matriz de la decisión π(s).${resuelto ? ` La última columna es ${Vpi(it)}, la solución del sistema.` : ""}</div><table class="tabla-traza compacta"><thead><tr><th>s</th><th>π(s)</th>${mod.estados.map((e) => `<th>${e}</th>`).join("")}<th>r<sup>π</sup>(s)</th>${resuelto ? `<th>${Vpi(it)}(s)</th>` : ""}</tr></thead><tbody>`;
  for (let s = 0; s < S(); s++) {
    const a = p.politica[s], lista = s < hechas, actual = paso.id === "copia" && paso.s === s;
    h += `<tr style="${actual ? "background:var(--resaltado)" : ""}"><td>${est(s)}</td><td style="color:${COLOR_A[a % COLOR_A.length]};font-weight:650">${panel.corto(a)}</td>` +
      mod.matrices[a][s].map((v) => `<td class="${!lista || Math.abs(v) < 1e-12 ? "gris" : ""}">${lista ? numCorto(v, 4) : "·"}</td>`).join("") +
      `<td class="${lista ? "" : "gris"}">${lista ? numCorto(mod.retornos[s][a], 4) : "·"}</td>${resuelto ? `<td><b>${numCorto(p.V[s], 4)}</b></td>` : ""}</tr>`;
  }
  $("tabla-cadena").innerHTML = h + "</tbody></table>";
}
function pintarQ(paso) {
  const it = paso.k;
  if (it === undefined || FASE_EVAL.has(paso.id) || paso.id === "resuelve") { $("tabla-q").innerHTML = ""; return; }
  const p = res.pasos[it], nueva = paso.nueva || (paso.id === "guarda" ? p.politica : res.pasos[it].politica);
  const listo = (s, a) => k >= qIdx[it][s][a];
  let h = `<div class="nota" style="margin:2px 0">La mejora con ${Vpi(it)}: el valor de cada decisión; el recuadro es la decisión de π${sub(it)} y la última columna, π${sub(it + 1)}.</div><table class="tabla-traza compacta"><thead><tr><th>s</th>${mod.acciones.map((_, a) => `<th style="color:${COLOR_A[a % COLOR_A.length]}">${panel.corto(a)}</th>`).join("")}<th>π${sub(it + 1)}(s)</th></tr></thead><tbody>`;
  for (let s = 0; s < S(); s++) {
    h += `<tr><td>${est(s)}</td>` + mod.acciones.map((_, a) => {
      const actual = paso.s === s && paso.a === a, marco = a === p.politica[s] ? "outline:2px solid #1f1e1c;outline-offset:-3px;" : "";
      const estilo = `${actual ? "background:var(--resaltado);" : ""}${marco}`;
      if (!panel.factible(s, a)) return `<td class="gris" style="${estilo}">—</td>`;
      if (!listo(s, a)) return `<td class="gris" style="${estilo}">·</td>`;
      return `<td style="${estilo}">${numCorto(p.Q[s][a], 4)}</td>`;
    }).join("") + `<td style="font-weight:650;color:${COLOR_A[nueva[s] % COLOR_A.length]}">${k >= qIdx[it][s][p.politica[s]] ? panel.corto(nueva[s]) : "·"}</td></tr>`;
  }
  $("tabla-q").innerHTML = h + "</tbody></table>";
}
function valoresPuente(paso) {
  const it = paso.k, p = it !== undefined ? res.pasos[it] : null;
  switch (paso.id) {
    case "inicio": return `${S()} estados, ${A()} decisiones, gamma = ${numCorto(mod.gamma, 3)}, politica_inicial = ${pol(inicial)}`;
    case "tam": return `n_estados = ${S()}, n_acciones = ${A()}`;
    case "pol0": return `politica = ${pol(inicial)}`;
    case "mientras": return `iteración ${it + 1}: politica = ${pol(p.politica)}`;
    case "fila": return paso.sigue ? `s = ${paso.s} (${est(paso.s)}), politica[s] = ${p.politica[paso.s]} (${panel.corto(p.politica[paso.s])})` : `P_pi y r_pi completos`;
    case "copia": return `P_pi[${paso.s}] = matrices[${p.politica[paso.s]}][${paso.s}] = (${mod.matrices[p.politica[paso.s]][paso.s].map((v) => numCorto(v, 3)).join(", ")}); r_pi[${paso.s}] = ${numCorto(mod.retornos[paso.s][p.politica[paso.s]], 4)}`;
    case "resuelve": return `V = ${vec(p.V)}`;
    case "guarda": return `pasos tiene ${it + 1} ${it ? "elementos" : "elemento"}; nueva = ${pol(p.politica)}`;
    case "estado": return paso.sigue ? `s = ${paso.s} (${est(paso.s)})` : `nueva = ${pol(paso.nueva)}`;
    case "actual": return `mejor = ${numCorto(paso.mejor, 4)}`;
    case "accion": return paso.sigue ? `a = ${paso.a} (${panel.corto(paso.a)})` : `nueva[${paso.s}] = ${paso.nueva[paso.s]} (${panel.corto(paso.nueva[paso.s])})`;
    case "factible": return paso.ok ? "sí" : "no: continue";
    case "q": return `q = ${numCorto(paso.q, 4)}`;
    case "compara": return `${numCorto(paso.q, 4)} > ${numCorto(paso.mejor, 4)} + 1e-10: ${paso.mejora ? "True" : "False"}`;
    case "mejora": return `mejor = ${numCorto(paso.mejor, 4)}, nueva[${paso.s}] = ${paso.a}`;
    case "igual": return `${pol(paso.nueva)} = ${pol(p.politica)}: ${paso.igual ? "True" : "False"}`;
    case "devolver": return `π* = ${pol(p.politica)}, V* = ${vec(p.V)}`;
    case "cambia": return `politica = ${pol(paso.nueva)}`;
    default: return `${res.pasos.length} iteraciones`;
  }
}
function narrar(paso) {
  const it = paso.k, nS = (s) => panel.nomS(s), p = it !== undefined ? res.pasos[it] : null;
  switch (paso.id) {
    case "inicio": return enc("La función") + "Recibe las matrices, los retornos, γ y una política inicial. En lugar de mejorar el valor poco a poco, como la iteración de valor, trabaja con políticas completas: calcula exactamente lo que vale cada una y la cambia por otra mejor.";
    case "tam": return enc("Tamaños") + `${S()} estados y ${A()} decisiones.`;
    case "pol0": return enc("La política inicial") + `π${sub(0)} = ${pol(inicial)}. Puede cambiarla arriba; cualquier política factible sirve como punto de partida.`;
    case "mientras": return enc(`Iteración ${it + 1}`) + `Se evalúa π${sub(it)} = ${pol(p.politica)} y después se mejora.`;
    case "fila": return paso.sigue ? enc("Evaluación") + `Fijada la política, el sistema es una cadena de Markov con retornos: en ${nS(paso.s)} siempre se toma ${panel.nomA(p.politica[paso.s])}.` : enc("La cadena de la política") + "P<sup>π</sup> y r<sup>π</sup> están completos; es una cadena de Markov como las de la primera parte del libro.";
    case "copia": return enc(`Fila de ${est(paso.s)}`) + `Como π(${est(paso.s)}) = ${panel.corto(p.politica[paso.s])}, la fila de ${est(paso.s)} en P<sup>π</sup> es la de la matriz de ${panel.nomA(p.politica[paso.s])}, y su retorno es r(${est(paso.s)}, ${panel.corto(p.politica[paso.s])}).`;
    case "resuelve": return enc("El sistema lineal") + `Cada estado aporta una ecuación: su valor es el retorno de hoy más γ por el promedio de los valores a donde lleva la política. Son ${S()} ecuaciones lineales con ${S()} incógnitas, y como γ &lt; 1 tienen solución única: ${Vpi(it)} = ${vec(p.V)}.`;
    case "guarda": return enc("Se guarda") + "La política y su valor entran a la lista de pasos, y la política nueva empieza siendo una copia de la actual.";
    case "estado": return paso.sigue ? enc(`Mejora en ${est(paso.s)}`) + `¿Hay una decisión mejor que ${panel.nomA(p.politica[paso.s])} en ${nS(paso.s)}, si de ahí en adelante se sigue usando π${sub(it)}?` : enc("Fin de la mejora") + `π${sub(it + 1)} = ${pol(paso.nueva)}.`;
    case "actual": return enc("El valor de la decisión actual") + `Con ${Vpi(it)}, la decisión actual vale exactamente ${numCorto(paso.mejor, 4)} = ${Vpi(it)}(${est(paso.s)}), porque ${Vpi(it)} cumple la ecuación de evaluación. Para cambiarla, otra decisión tiene que valer más.`;
    case "accion": return paso.sigue ? enc(`${est(paso.s)}, ${panel.nomA(paso.a)}`) + `Se prueba ${panel.nomA(paso.a)}.` : enc(`${est(paso.s)} decidido`) + `π${sub(it + 1)}(${est(paso.s)}) = ${panel.nomA(paso.nueva[paso.s])}${paso.nueva[paso.s] === p.politica[paso.s] ? ", la misma de antes" : `, en lugar de ${panel.nomA(p.politica[paso.s])}`}.`;
    case "factible": return paso.ok ? enc("¿Es factible?") + "Sí; se calcula su valor." : enc("No factible") + "Se salta.";
    case "q": return enc("valor_decision") + `Si hoy se decide ${panel.nomA(paso.a)} en ${est(paso.s)} y después se sigue π${sub(it)}, el valor es ${numCorto(paso.q, 4)}.`;
    case "compara": return paso.mejora ? enc("Mejora") + `${numCorto(paso.q, 4)} supera a ${numCorto(paso.mejor, 4)}: conviene cambiar.`
      : enc("No mejora") + `${numCorto(paso.q, 4)} no supera a ${numCorto(paso.mejor, 4)}${Math.abs(paso.q - paso.mejor) < 1e-9 ? "; en un empate se conserva la decisión actual, y así el método no da vueltas entre políticas que valen lo mismo" : ""}.`;
    case "mejora": return enc("Nueva decisión") + `${panel.nomA(paso.a)} pasa a ser la decisión de π${sub(it + 1)} en ${est(paso.s)}.`;
    case "igual": return paso.igual ? enc("La política no cambió") + `Ninguna decisión mejora a π${sub(it)} en ningún estado: ${Vpi(it)} cumple la ecuación de optimalidad y π${sub(it)} es óptima.`
      : enc("La política cambió") + `π${sub(it + 1)} = ${pol(paso.nueva)}. El teorema de mejora garantiza que vale al menos lo mismo que π${sub(it)} en todos los estados.`;
    case "devolver": return enc("Fin") + `Se devuelve π* = ${pol(p.politica)} con V* = ${vec(p.V)}, después de ${it + 1} ${it ? "iteraciones" : "iteración"}.`;
    case "cambia": return enc("Otra vuelta") + `Se repite con π${sub(it + 1)}.`;
    default: return enc("Resultado") + lectura();
  }
}

// ----------------------------------------------------------------------
// 2. Las iteraciones
// ----------------------------------------------------------------------
function lectura() {
  const n = res.pasos.length;
  return `La iteración de política llegó a π* = ${pol(res.politica)} en ${n} ${n === 1 ? "iteración" : "iteraciones"}, es decir, resolvió ${n} ${n === 1 ? "sistema" : "sistemas"} de ${S()} ecuaciones. ` +
    `Desde V<sub>0</sub> = 0 y con ε = 0,01, la iteración de valor necesita ${nVI} iteraciones para acercarse a V*, sin llegar exactamente. ` +
    (n > 1 ? "De una iteración a la siguiente el valor de la política no bajó en ningún estado, como garantiza el teorema de mejora; las flechas de la tabla marcan dónde subió." : "La política inicial ya era la óptima: la primera mejora no encontró ninguna decisión mejor.");
}
function pintarIteraciones() {
  const n = res.pasos.length;
  let h = `<table class="tabla-traza compacta"><thead><tr><th>k</th><th>π<sub>k</sub></th>${mod.estados.map((e) => `<th>V<sup>π<sub>k</sub></sup>(${e})</th>`).join("")}</tr></thead><tbody>`;
  res.pasos.forEach((p, it) => {
    h += `<tr><td>${it}</td><td>${pol(p.politica)}</td>${p.V.map((v, s) => `<td>${numCorto(v, 4)}${it && v > res.pasos[it - 1].V[s] + 1e-9 ? ' <span style="color:var(--tinta-3)">↑</span>' : ""}</td>`).join("")}</tr>`;
  });
  $("tabla-iteraciones").innerHTML = h + "</tbody></table>";
  graficoLineas($("g-valores"), {series: mod.estados.map((e, s) => ({nombre: `V(${e})`, color: COLOR_A[s % COLOR_A.length], puntos: res.pasos.map((p, it) => [it, p.V[s]])})),
    x: {etiqueta: "iteración k", dominio: [0, Math.max(n - 1, 1)]}, y: {etiqueta: "Valor de la política π_k en cada estado"},
    formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => numCorto(v, 2), alto: 220});
  $("lectura").innerHTML = enc("Lectura") + lectura();
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function armarFlujo() { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); }
function resolverYPintar() {
  detener();
  res = iteracionPolitica(mod.matrices, mod.retornos, mod.gamma, inicial);
  nVI = iteracionValor(mod.matrices, mod.retornos, mod.gamma, 0.01).historia.length - 1;
  traza = armarTraza(); k = 0;
  armarFlujo();
  pintarPaso(); pintarIteraciones();
}
function recalcular() {
  detener();
  const antes = mod ? mod.estados.length + panel.caso() : null;
  mod = panel.modelo(); valido = panel.valido();
  if (!valido) {
    ["tabla-cadena", "tabla-q", "grafo-pol", "tabla-iteraciones", "g-valores"].forEach((id) => $(id).replaceChildren());
    $("narracion").innerHTML = enc("Las probabilidades no suman 1") + "Corrija la distribución o la matriz (o use «normalizar») para resolver el problema.";
    $("lectura").innerHTML = ""; $("cuenta").innerHTML = "";
    return;
  }
  if (!inicial || antes !== mod.estados.length + panel.caso() || inicial.some((a, s) => !panel.factible(s, a))) inicial = inicialPorOmision();
  pintarInicial();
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
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido || !res) return;
  anchoPrevio = window.innerWidth;
  panel.repintar(); armarFlujo(); pintarPaso(); pintarIteraciones();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
panel.cargar("ferreteria");
avisarAltura();
