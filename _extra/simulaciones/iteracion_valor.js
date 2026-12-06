// iteracion_valor.js — página «Iteración de valor, iteración por iteración» (capítulo 6).
import {numCorto, numP, avisarAltura} from "./comun.js";
import {iteracionValor, iteracionPolitica, codiciosa} from "./mdp_infinito.js";
import {crearPanel, COLOR_A, FONDO_A} from "./panel_mdp_infinito.js";
import {dibujarGrafo} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas, el} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [1, 2, 4, 8, 16, 40];
const GRIS = "#52514e";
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
  "def iteracion_valor(matrices, retornos, gamma, epsilon, max_iter=10000):",
  "    '''Devuelve el último V, la política codiciosa y la historia de V_k.'''",
  "    n_estados, n_acciones = retornos.shape",
  "    V = np.zeros(n_estados)",
  "    historia = [V.copy()]",
  "    umbral = epsilon * (1 - gamma) / (2 * gamma)",
  "    for k in range(max_iter):",
  "        V_nuevo = np.zeros(n_estados)",
  "        politica = np.zeros(n_estados, dtype=int)",
  "        for s in range(n_estados):",
  "            mejor = -np.inf",
  "            for a in range(n_acciones):",
  "                if np.isnan(retornos[s, a]):",
  "                    continue",
  "                q = valor_decision(matrices, retornos, gamma, V, s, a)",
  "                if q > mejor:",
  "                    mejor, politica[s] = q, a",
  "            V_nuevo[s] = mejor",
  "        diferencia = np.max(np.abs(V_nuevo - V))",
  "        V = V_nuevo",
  "        historia.append(V.copy())",
  "        if diferencia < umbral:",
  "            break",
  "    return V, politica, np.array(historia)",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "iteracion_valor(matrices, retornos, γ, ε)", lineas: [7], formula: "Entran P(s′ | s, a), r(s, a), γ y ε; salen V, la política codiciosa y la historia de V<sub>k</sub>"},
  {id: "tam", tipo: "proceso", texto: "S, A ← tamaño de retornos", lineas: [9], formula: "S estados y A decisiones"},
  {id: "v0", tipo: "proceso", texto: "V ← ceros; historia ← [V]", lineas: [10, 11], formula: "V<sub>0</sub>(s) = 0 para todo s"},
  {id: "umbral", tipo: "proceso", texto: "umbral ← ε (1 − γ) / (2γ)", lineas: [12], formula: "se para cuando ‖V<sub>k+1</sub> − V<sub>k</sub>‖<sub>∞</sub> &lt; ε (1 − γ) / (2γ)"},
  {id: "iter", tipo: "ciclo", texto: "¿queda iteración? (k < max_iter)", lineas: [13], formula: "k = 0, 1, 2, …: la iteración k calcula V<sub>k+1</sub> = 𝒯V<sub>k</sub>",
    cuerpo: [
      {id: "nuevo", tipo: "proceso", texto: "V_nuevo ← ceros; politica ← ceros", lineas: [14, 15], formula: "V<sub>k+1</sub> se llena estado por estado"},
      {id: "estado", tipo: "ciclo", texto: "¿queda estado s?", lineas: [16], formula: "para cada s ∈ 𝒮",
        cuerpo: [
          {id: "mejor0", tipo: "proceso", texto: "mejor ← −∞", lineas: [17], formula: "el máximo sobre a empieza en −∞"},
          {id: "accion", tipo: "ciclo", texto: "¿queda decisión a?", lineas: [18], formula: "para cada decisión a",
            cuerpo: [
              {id: "factible", tipo: "si", texto: "¿a es factible? (r no es NaN)", lineas: [19, 20], formula: "a ∈ 𝒜(s); si no, <code>continue</code> salta a la decisión siguiente",
                entonces: [
                  {id: "q", tipo: "proceso", texto: "q ← valor_decision(V, s, a)", lineas: [21, 0, 2, 3, 4, 5], formula: "q = r(s, a) + γ Σ<sub>s′</sub> P(s′ | s, a) V<sub>k</sub>(s′)"},
                  {id: "compara", tipo: "si", texto: "¿q > mejor?", lineas: [22], formula: "¿supera a las decisiones anteriores?",
                    entonces: [{id: "mejora", tipo: "proceso", texto: "mejor ← q; politica[s] ← a", lineas: [23], formula: "por ahora, a es la mejor decisión en s"}], sino: []},
                ], sino: []},
            ]},
          {id: "guarda", tipo: "proceso", texto: "V_nuevo[s] ← mejor", lineas: [24], formula: "V<sub>k+1</sub>(s) = máx<sub>a</sub> {r(s, a) + γ Σ<sub>s′</sub> P(s′ | s, a) V<sub>k</sub>(s′)}"},
        ]},
      {id: "dif", tipo: "proceso", texto: "diferencia ← máx |V_nuevo − V|", lineas: [25], formula: "‖V<sub>k+1</sub> − V<sub>k</sub>‖<sub>∞</sub>"},
      {id: "actualiza", tipo: "proceso", texto: "V ← V_nuevo; historia.append(V)", lineas: [26, 27], formula: "V<sub>k+1</sub> pasa a ser el V de la iteración siguiente"},
      {id: "parada", tipo: "si", texto: "¿diferencia < umbral?", lineas: [28], formula: "criterio de parada",
        entonces: [{id: "romper", tipo: "proceso", texto: "break: salir del ciclo", lineas: [29], formula: "‖V<sub>k+1</sub> − V*‖<sub>∞</sub> &lt; ε/2"}], sino: []},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver V, politica, historia", lineas: [30], formula: "el último V<sub>k</sub>, la política codiciosa respecto a él y V<sub>0</sub>, V<sub>1</sub>, …"},
];

// ----------------------------------------------------------------------
// Estado de la página
// ----------------------------------------------------------------------
let mod = null, vi = null, Vs = null, polOpt = null, flujo = null, traza = [], k = 0, reloj = null, modo = "linea", indices = null, valido = true;
const panel = crearPanel({alCambiar: recalcular, conEpsilon: true});
const S = () => mod.estados.length, A = () => mod.acciones.length, K = () => vi.historia.length - 1;
const est = (s) => mod.estados[s];
const pol = (p) => `(${p.map((a) => panel.corto(a)).join(", ")})`;
const vec = (V, d = 4) => `(${V.map((v) => numCorto(v, d)).join("; ")})`;
const normaInf = (a, b) => Math.max(...a.map((v, i) => Math.abs(v - b[i])));
const Vk = (k) => `V<sub>${k}</sub>`;

// ----------------------------------------------------------------------
// 1. La traza de iteracion_valor
// ----------------------------------------------------------------------
function armarTraza() {
  const tr = [], push = (o) => { tr.push(o); return tr.length - 1; };
  indices = {q: [], guarda: [], actualiza: []};
  push({id: "inicio"}); push({id: "tam"}); push({id: "v0"}); push({id: "umbral"});
  for (let it = 0; it < K(); it++) {
    const Q = codiciosa(mod.matrices, mod.retornos, mod.gamma, vi.historia[it]).Q;
    indices.q[it] = []; indices.guarda[it] = [];
    push({id: "iter", k: it, sigue: true});
    push({id: "nuevo", k: it});
    for (let s = 0; s < S(); s++) {
      indices.q[it][s] = [];
      push({id: "estado", k: it, s, sigue: true});
      let mejor = -Infinity, elegida = 0;
      push({id: "mejor0", k: it, s, mejor, elegida});
      for (let a = 0; a < A(); a++) {
        push({id: "accion", k: it, s, a, sigue: true, mejor, elegida});
        const ok = panel.factible(s, a);
        push({id: "factible", k: it, s, a, ok, mejor, elegida});
        if (!ok) continue;
        indices.q[it][s][a] = push({id: "q", k: it, s, a, q: Q[s][a], mejor, elegida});
        const mejora = Q[s][a] > mejor;
        push({id: "compara", k: it, s, a, q: Q[s][a], mejor, elegida, mejora});
        if (mejora) { mejor = Q[s][a]; elegida = a; push({id: "mejora", k: it, s, a, mejor, elegida}); }
      }
      push({id: "accion", k: it, s, a: A(), sigue: false, mejor, elegida});
      indices.guarda[it][s] = push({id: "guarda", k: it, s, mejor, elegida, parada: "estado"});
    }
    push({id: "estado", k: it, s: S(), sigue: false});
    push({id: "dif", k: it});
    indices.actualiza[it] = push({id: "actualiza", k: it});
    const para = vi.diferencias[it] < vi.umbral;
    push({id: "parada", k: it, para, parada: para ? null : "iteracion"});
    if (para) push({id: "romper", k: it, parada: "iteracion"});
  }
  push({id: "fin"});
  return tr;
}
const NIVEL = {linea: 0, estado: 1, iteracion: 2};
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
/** ¿Cuántas iteraciones terminaron en el paso actual? (V_0, …, V_n están en la historia). */
const iteracionesHechas = () => indices.actualiza.filter((j) => k >= j).length;

function cuentaQ(paso) {
  const {k: it, s, a} = paso, V = vi.historia[it], r = mod.retornos[s][a], g = mod.gamma, M = mod.matrices[a][s];
  const terminos = M.map((p, j) => `<span style="${Math.abs(p) < 1e-12 ? "color:var(--tinta-3)" : ""}">${numCorto(p, 4)} · ${numP(V[j], 4)}</span>`);
  const cont = M.reduce((t, p, j) => t + p * V[j], 0);
  return `q = r(${est(s)}, ${panel.corto(a)}) + γ Σ<sub>s′</sub> P(s′ | ${est(s)}, ${panel.corto(a)}) ${Vk(it)}(s′)<br>= ${numP(r, 4)} + ${numCorto(g, 3)} · (${terminos.join(" + ")})<br>= ${numP(r, 4)} + ${numCorto(g, 3)} · ${numP(cont, 4)} = <b>${numCorto(paso.q, 4)}</b>`;
}
function cuentaMax(it, s) {
  const Q = codiciosa(mod.matrices, mod.retornos, mod.gamma, vi.historia[it]).Q[s];
  const partes = Q.map((q, a) => (Number.isNaN(q) ? null : `${panel.corto(a)}: ${numCorto(q, 4)}`)).filter(Boolean);
  return `${Vk(it + 1)}(${est(s)}) = máx{${partes.join("; ")}} = <b>${numCorto(vi.historia[it + 1][s], 4)}</b>`;
}
function pintarPaso() {
  if (!valido) return;
  const paso = traza[k], it = paso.k;
  $("atras").disabled = k <= 0; $("adelante").disabled = $("final").disabled = k >= traza.length - 1;
  const tieneK = it !== undefined, tieneS = tieneK && paso.s !== undefined && paso.s < S(), tieneA = tieneS && paso.a !== undefined && paso.a < A();
  $("i-k").textContent = tieneK ? it + 1 : "—";
  $("i-k-det").innerHTML = tieneK ? `calcula ${Vk(it + 1)} con ${Vk(it)} (k = ${it} en el código)` : "";
  $("i-s").textContent = tieneS ? est(paso.s) : "—";
  $("i-s-det").textContent = tieneS ? `s = ${paso.s}` : "";
  $("i-a").textContent = tieneA ? panel.corto(paso.a) : "—";
  $("i-a-det").textContent = tieneA ? `a = ${paso.a}${panel.factible(paso.s, paso.a) ? "" : ", no factible"}` : "";
  // Cuenta
  let cuenta;
  if (paso.id === "q" || paso.id === "compara" || paso.id === "mejora") {
    cuenta = cuentaQ({...paso, q: codiciosa(mod.matrices, mod.retornos, mod.gamma, vi.historia[it]).Q[paso.s][paso.a]});
    if (paso.id === "compara") cuenta += `<br>¿${numCorto(paso.q, 4)} > mejor = ${paso.mejor === -Infinity ? "−∞" : numCorto(paso.mejor, 4)}? <b>${paso.mejora ? "sí" : "no"}</b>`;
  } else if (paso.id === "guarda") cuenta = cuentaMax(it, paso.s);
  else if (paso.id === "factible" && !paso.ok) cuenta = `r(${est(paso.s)}, ${panel.corto(paso.a)}) no existe: ${panel.nomA(paso.a)} no es factible en ${panel.nomS(paso.s)}.`;
  else if (paso.id === "umbral") cuenta = `umbral = ε (1 − γ) / (2γ) = ${numCorto(panel.epsilon(), 4)} · ${numCorto(1 - mod.gamma, 3)} / ${numCorto(2 * mod.gamma, 3)} = <b>${numCorto(vi.umbral, 6)}</b>`;
  else if (paso.id === "dif" || paso.id === "actualiza" || paso.id === "parada" || paso.id === "romper") {
    const a = vi.historia[it + 1], b = vi.historia[it];
    cuenta = `‖${Vk(it + 1)} − ${Vk(it)}‖<sub>∞</sub> = máx{${a.map((v, s) => numCorto(Math.abs(v - b[s]), 4)).join("; ")}} = <b>${numCorto(vi.diferencias[it], 6)}</b>` +
      (paso.id === "parada" || paso.id === "romper" ? `<br>¿${numCorto(vi.diferencias[it], 6)} &lt; ${numCorto(vi.umbral, 6)}? <b>${vi.diferencias[it] < vi.umbral ? "sí: se para" : "no: otra iteración"}</b>` : "");
  } else if (paso.id === "fin") cuenta = `V = ${vec(vi.V)}, política codiciosa ${pol(vi.politica)}; V* = ${vec(Vs)}`;
  else cuenta = "V<sub>k+1</sub>(s) = máx<sub>a</sub> {r(s, a) + γ Σ<sub>s′</sub> P(s′ | s, a) V<sub>k</sub>(s′)}, desde V<sub>0</sub> = 0";
  $("cuenta").innerHTML = cuenta;
  // Diagrama de la decisión en curso, con V_k en los nodos
  if (tieneK && paso.id !== "fin") {
    const a = tieneA && panel.factible(paso.s, paso.a) ? paso.a : tieneS && paso.elegida !== undefined && paso.mejor !== -Infinity ? paso.elegida : null;
    const aDib = a === null ? 0 : a, P = panel.matrizReal(aDib);
    const arcos = a !== null && tieneS ? P[paso.s].map((v, j) => (v > 1e-12 ? [paso.s, j, COLOR_A[aDib % COLOR_A.length]] : null)).filter(Boolean) : [];
    const marcas = Object.fromEntries(mod.estados.map((_, j) => [j, `V=${numCorto(vi.historia[it][j], 2)}`]));
    dibujarGrafo($("grafo-paso"), P, {nombres: mod.estados, activo: tieneS ? paso.s : null, arcosResaltados: arcos, marcas, ...panel.disposicion()});
    $("nota-grafo-paso").innerHTML = a === null ? `Junto a cada nodo, ${Vk(it)}(s′), el valor de la iteración anterior.`
      : `Las flechas de color salen de ${est(paso.s)} con la decisión ${panel.nomA(a)}; junto a cada nodo está ${Vk(it)}(s′). q es el retorno más γ por el promedio de esos valores, ponderado por las probabilidades de las flechas.`;
  } else { $("grafo-paso").replaceChildren(); $("nota-grafo-paso").textContent = ""; }
  pintarTablaQ(paso); pintarHistoria(paso);
  flujo.activar(paso.id, valoresPuente(paso));
  $("narracion").innerHTML = narrar(paso);
}
function pintarTablaQ(paso) {
  const it = paso.k;
  if (it === undefined) { $("tabla-q").innerHTML = ""; return; }
  const Q = codiciosa(mod.matrices, mod.retornos, mod.gamma, vi.historia[it]).Q;
  let h = `<div class="nota" style="margin:2px 0">Valor de cada decisión con ${Vk(it)}; en negrita, el máximo de cada fila, que es ${Vk(it + 1)}(s).</div><table class="tabla-traza compacta"><thead><tr><th>s</th>${mod.acciones.map((_, a) => `<th style="color:${COLOR_A[a % COLOR_A.length]}">${panel.corto(a)}</th>`).join("")}<th>${Vk(it + 1)}(s)</th></tr></thead><tbody>`;
  for (let s = 0; s < S(); s++) {
    const listo = k >= indices.guarda[it][s];
    h += `<tr><td>${panel.nomS(s)}</td>` + mod.acciones.map((_, a) => {
      const actual = paso.s === s && paso.a === a, estilo = actual ? "background:var(--resaltado)" : "";
      if (!panel.factible(s, a)) return `<td class="gris" style="${estilo}">—</td>`;
      if (k < indices.q[it][s][a]) return `<td class="gris" style="${estilo}">·</td>`;
      const mejor = listo && vi.politicas[it][s] === a;
      return `<td style="${estilo}${mejor ? ";font-weight:700" : ""}">${numCorto(Q[s][a], 4)}</td>`;
    }).join("") + `<td style="${paso.id === "guarda" && paso.s === s ? "background:var(--resaltado)" : ""}">${listo ? numCorto(vi.historia[it + 1][s], 4) : "·"}</td></tr>`;
  }
  $("tabla-q").innerHTML = h + "</tbody></table>";
}
function pintarHistoria(paso) {
  const n = paso.id === "fin" ? K() : iteracionesHechas();
  const filas = [];
  const fila = (j) => `<tr${j === n && paso.k !== undefined ? ' class="col-actual"' : ""}><td>${j}</td>${vi.historia[j].map((v) => `<td>${numCorto(v, 4)}</td>`).join("")}<td>${j ? numCorto(vi.diferencias[j - 1], 5) : "—"}</td><td>${j ? pol(vi.politicas[j - 1]) : "—"}</td></tr>`;
  const ks = [];
  for (let j = 0; j <= n; j++) if (j <= 3 || j > n - 4) ks.push(j);
  ks.forEach((j, i) => { if (i && j !== ks[i - 1] + 1) filas.push(`<tr><td>⋮</td>${mod.estados.map(() => "<td></td>").join("")}<td></td><td></td></tr>`); filas.push(fila(j)); });
  $("tabla-historia").innerHTML = `<div class="nota" style="margin:2px 0">La historia: V<sub>k</sub>, la distancia a la iteración anterior (umbral ${numCorto(vi.umbral, 6)}) y la política codiciosa que calculó la iteración.</div><table class="tabla-traza compacta"><thead><tr><th>k</th>${mod.estados.map((e) => `<th>V<sub>k</sub>(${e})</th>`).join("")}<th>‖V<sub>k</sub> − V<sub>k−1</sub>‖</th><th>política</th></tr></thead><tbody>${filas.join("")}</tbody></table>`;
}
function valoresPuente(paso) {
  const it = paso.k;
  switch (paso.id) {
    case "inicio": return `${S()} estados, ${A()} decisiones, gamma = ${numCorto(mod.gamma, 3)}, epsilon = ${numCorto(panel.epsilon(), 4)}`;
    case "tam": return `n_estados = ${S()}, n_acciones = ${A()}`;
    case "v0": return `V = ${vec(vi.historia[0], 2)}`;
    case "umbral": return `umbral = ${numCorto(vi.umbral, 6)}`;
    case "iter": return `k = ${it}`;
    case "nuevo": return `V_nuevo = ${vec(new Array(S()).fill(0), 1)}`;
    case "estado": return paso.sigue ? `s = ${paso.s} (${est(paso.s)})` : `ya se recorrieron los ${S()} estados`;
    case "mejor0": return "mejor = −inf";
    case "accion": return paso.sigue ? `a = ${paso.a} (${panel.corto(paso.a)})` : `ya se recorrieron las ${A()} decisiones de ${est(paso.s)}`;
    case "factible": return paso.ok ? `retornos[${paso.s}, ${paso.a}] = ${numCorto(mod.retornos[paso.s][paso.a], 4)}: sí` : `retornos[${paso.s}, ${paso.a}] = nan: no, continue`;
    case "q": return `q = ${numCorto(paso.q, 4)}`;
    case "compara": return `${numCorto(paso.q, 4)} > ${paso.mejor === -Infinity ? "−inf" : numCorto(paso.mejor, 4)}: ${paso.mejora ? "True" : "False"}`;
    case "mejora": return `mejor = ${numCorto(paso.mejor, 4)}, politica[${paso.s}] = ${paso.a}`;
    case "guarda": return `V_nuevo[${paso.s}] = ${numCorto(vi.historia[it + 1][paso.s], 4)}`;
    case "dif": return `diferencia = ${numCorto(vi.diferencias[it], 6)}`;
    case "actualiza": return `V = ${vec(vi.historia[it + 1], 3)}; la historia tiene ${it + 2} vectores`;
    case "parada": return `${numCorto(vi.diferencias[it], 6)} < ${numCorto(vi.umbral, 6)}: ${paso.para ? "True" : "False"}`;
    case "romper": return `se sale del ciclo después de ${it + 1} iteraciones`;
    default: return `V = ${vec(vi.V, 4)}, politica = ${pol(vi.politica)}`;
  }
}
function narrar(paso) {
  const it = paso.k, nS = (s) => panel.nomS(s);
  switch (paso.id) {
    case "inicio": return enc("La función") + "Recibe una matriz por decisión, los retornos r(s, a), el factor de descuento γ y la tolerancia ε. A diferencia de la inducción hacia atrás, no hay épocas ni condición de contorno: se aplica la misma ecuación de Bellman una y otra vez hasta que el valor deja de cambiar.";
    case "tam": return enc("Tamaños") + `Los dos números salen de la forma del arreglo de retornos: ${S()} estados y ${A()} decisiones.`;
    case "v0": return enc("El punto de partida") + "V<sub>0</sub> = 0. El teorema del punto fijo dice que se llega a V* desde cualquier punto de partida; el cero es el más simple. La historia guarda cada V<sub>k</sub> para dibujar después la convergencia.";
    case "umbral": return enc("El criterio de parada") + `Si dos iteraciones seguidas difieren en menos de ${numCorto(vi.umbral, 6)}, la contracción garantiza que el último V está a menos de ε/2 = ${numCorto(panel.epsilon() / 2, 5)} de V* en cada estado.`;
    case "iter": return enc(`Iteración ${it + 1}`) + `Se calcula ${Vk(it + 1)} a partir de ${Vk(it)} = ${vec(vi.historia[it], 3)}. Cada iteración es un paso de inducción hacia atrás, con los valores de la iteración anterior en el papel de la época siguiente.`;
    case "nuevo": return enc("Vectores nuevos") + `${Vk(it + 1)} se arma en un vector aparte: todos los estados usan ${Vk(it)}, que no cambia durante la iteración.`;
    case "estado": return paso.sigue ? enc(nS(paso.s)) + `Para el estado ${nS(paso.s)} se calcula el valor de cada decisión y se escoge el mayor.` : enc("Todos los estados") + `${Vk(it + 1)} está completo.`;
    case "mejor0": return enc("El máximo empieza en −∞") + "Así, la primera decisión factible siempre lo supera.";
    case "accion": return paso.sigue ? enc(`${nS(paso.s)}, ${panel.nomA(paso.a)}`) + `Se evalúa la decisión ${panel.nomA(paso.a)}.` : enc("Todas las decisiones") + `La mejor decisión en ${nS(paso.s)} fue ${panel.nomA(paso.elegida)}.`;
    case "factible": return paso.ok ? enc("¿Es factible?") + "Su retorno es un número, así que se calcula su valor." : enc("No factible") + "Su retorno es NaN y <code>continue</code> la salta.";
    case "q": return enc("valor_decision") + `La función suma, para cada estado siguiente, la probabilidad de llegar a él por ${Vk(it)}(s′), multiplica la suma por γ = ${numCorto(mod.gamma, 3)} y le agrega el retorno de hoy: q = ${numCorto(paso.q, 4)}.`;
    case "compara": return enc("¿Es la mejor hasta ahora?") + (paso.mejora ? `Sí: ${numCorto(paso.q, 4)} supera a ${paso.mejor === -Infinity ? "−∞" : numCorto(paso.mejor, 4)}.` : `No: ${numCorto(paso.q, 4)} no supera a ${numCorto(paso.mejor, 4)}${Math.abs(paso.q - paso.mejor) < 1e-12 ? "; en un empate se queda la primera decisión" : ""}.`);
    case "mejora": return enc("Nueva mejor decisión") + `${panel.nomA(paso.a)} pasa a ser la mejor en ${nS(paso.s)}, con ${numCorto(paso.mejor, 4)}.`;
    case "guarda": return enc(`V${sub(it + 1)}(${est(paso.s)})`) + `El valor nuevo de ${nS(paso.s)} es el mayor de los q: ${numCorto(vi.historia[it + 1][paso.s], 4)}, con la decisión ${panel.nomA(paso.elegida)}.`;
    case "dif": return enc("¿Cuánto cambió?") + `La mayor diferencia entre ${Vk(it + 1)} y ${Vk(it)} es ${numCorto(vi.diferencias[it], 6)}. Por la contracción, esta diferencia se multiplica por a lo sumo γ = ${numCorto(mod.gamma, 3)} en cada iteración.`;
    case "actualiza": return enc("Se guarda") + `${Vk(it + 1)} reemplaza a ${Vk(it)} y entra a la historia.`;
    case "parada": return paso.para ? enc("Se cumple el criterio") + `${numCorto(vi.diferencias[it], 6)} es menor que el umbral ${numCorto(vi.umbral, 6)}.`
      : enc("Todavía no") + `${numCorto(vi.diferencias[it], 6)} no es menor que ${numCorto(vi.umbral, 6)}: hace falta otra iteración.`;
    case "romper": return enc("Fin del ciclo") + `<code>break</code> sale del ciclo después de ${it + 1} iteraciones.`;
    default: return enc("Resultado") + lectura();
  }
}

// ----------------------------------------------------------------------
// 2. La convergencia
// ----------------------------------------------------------------------
function primeraCodiciosaOptima() {
  let ultima = 0;
  vi.politicas.forEach((p, j) => { if (p.some((a, s) => a !== polOpt[s])) ultima = j + 1; });
  return ultima + 1;
}
function lectura() {
  const e = normaInf(vi.V, Vs), j = primeraCodiciosaOptima();
  return `La iteración de valor para en la iteración ${K()}, cuando ‖${Vk(K())} − ${Vk(K() - 1)}‖<sub>∞</sub> = ${numCorto(vi.diferencias[K() - 1], 6)} queda por debajo del umbral ${numCorto(vi.umbral, 6)}. ` +
    `Su último V difiere del valor exacto V* = ${vec(Vs)} en ${numCorto(e, 5)}, menos que ε/2 = ${numCorto(panel.epsilon() / 2, 5)}. ` +
    (j <= K() ? `La política codiciosa es la óptima, ${pol(polOpt)}, desde la iteración ${j}; lo que tarda es el valor, cuyo error se multiplica por a lo sumo γ = ${numCorto(mod.gamma, 3)} en cada iteración.`
      : `La política codiciosa de la última iteración, ${pol(vi.politica)}, todavía no es la óptima, ${pol(polOpt)}, aunque su valor está a menos de ε del óptimo.`);
}
function pintarConvergencia() {
  const n = K(), kp = Number($("k-plano").value);
  $("k-plano-valor").textContent = `${kp} de ${n}`;
  pintarPlano(kp);
  const e0 = normaInf(vi.historia[0], Vs), pos = (v) => (v > 1e-13 ? v : null), ks = vi.historia.map((_, j) => j);
  const g = graficoLineas($("g-error"), {series: [
    {nombre: "‖Vₖ − V*‖∞", color: COLOR_A[0], puntos: ks.map((j) => [j, pos(normaInf(vi.historia[j], Vs))])},
    {nombre: "cota γᵏ ‖V₀ − V*‖∞", color: GRIS, guion: "5 4", ancho: 1.5, puntos: ks.map((j) => [j, pos(mod.gamma ** j * e0)])},
    {nombre: "‖Vₖ − Vₖ₋₁‖∞", color: COLOR_A[1], puntos: ks.slice(1).map((j) => [j, pos(vi.diferencias[j - 1])])}],
  referencias: [{y: vi.umbral, texto: `umbral ε(1 − γ)/(2γ) = ${numCorto(vi.umbral, 6)}`}],
  x: {etiqueta: "iteración k", dominio: [0, Math.max(n, 1)]}, y: {etiqueta: "Distancia, en escala logarítmica", log: true},
  formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => numCorto(v, 6), alto: 260});
  g.marcarX(kp);
  $("nota-error").innerHTML = `En escala logarítmica las distancias bajan en línea recta: cada iteración resta log<sub>10</sub>(1/γ) = ${numCorto(-Math.log10(mod.gamma), 4)} al logaritmo, de modo que el error se divide por 10 cada ${numCorto(Math.log(10) / -Math.log(mod.gamma), 1)} iteraciones. La línea gris es la cota de la contracción; el error real puede bajar más rápido, pero nunca más lento.`;
  $("lectura").innerHTML = enc("Lectura") + lectura();
}
function pintarPlano(kp) {
  const cont = $("plano"); cont.replaceChildren(); cont.classList.add("grafico");
  const n = S(), ix = n === 2 ? 0 : Number($("eje-x").value), iy = n === 2 ? 1 : Number($("eje-y").value);
  const e0 = normaInf(vi.historia[0], Vs), rad = mod.gamma ** kp * e0;
  const ancho = Math.max(260, cont.clientWidth || 360), alto = Math.min(ancho, 380), m = {izq: 54, der: 12, arr: 10, aba: 36};
  const pts = vi.historia.map((V) => [V[ix], V[iy]]);
  const lado = 1.08 * Math.max(e0, ...pts.map(([x, y]) => Math.max(Math.abs(x - Vs[ix]), Math.abs(y - Vs[iy]))));
  const [x0, x1, y0, y1] = [Vs[ix] - lado, Vs[ix] + lado, Vs[iy] - lado, Vs[iy] + lado];
  const X = (v) => m.izq + ((v - x0) / (x1 - x0)) * (ancho - m.izq - m.der), Y = (v) => m.arr + (1 - (v - y0) / (y1 - y0)) * (alto - m.arr - m.aba);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Plano de V"}, cont);
  // Regiones de la política codiciosa (solo con dos estados: el plano es todo el espacio de V)
  const politicas = new Map();
  if (n === 2) {
    const N = 64, dx = (x1 - x0) / N, dy = (y1 - y0) / N;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const V = [x0 + (i + 0.5) * dx, y0 + (j + 0.5) * dy], p = codiciosa(mod.matrices, mod.retornos, mod.gamma, V).politica, clave = p.join(",");
      if (!politicas.has(clave)) politicas.set(clave, {p, color: FONDO_A[politicas.size % FONDO_A.length]});
      el("rect", {x: X(V[0] - dx / 2), y: Y(V[1] + dy / 2), width: X(x0 + dx) - X(x0) + 0.6, height: Y(y0) - Y(y0 + dy) + 0.6, fill: politicas.get(clave).color}, svg);
    }
  }
  // Ejes
  const g = el("g", {class: "ejes"}, svg);
  const marcas = (a, b) => { const paso = 10 ** Math.floor(Math.log10((b - a) / 4)), q = [1, 2, 5].map((f) => f * paso).find((f) => (b - a) / f <= 6) || paso * 10; const r = []; for (let v = Math.ceil(a / q) * q; v <= b; v += q) r.push(v); return r; };
  for (const v of marcas(x0, x1)) { el("line", {x1: X(v), x2: X(v), y1: alto - m.aba, y2: alto - m.aba + 4, class: "eje"}, g); el("text", {x: X(v), y: alto - m.aba + 16, "text-anchor": "middle", class: "marca"}, g).textContent = numCorto(v, 2); }
  for (const v of marcas(y0, y1)) { el("line", {x1: m.izq - 4, x2: m.izq, y1: Y(v), y2: Y(v), class: "eje"}, g); el("text", {x: m.izq - 6, y: Y(v) + 4, "text-anchor": "end", class: "marca"}, g).textContent = numCorto(v, 2); }
  el("rect", {x: m.izq, y: m.arr, width: ancho - m.izq - m.der, height: alto - m.arr - m.aba, fill: "none", stroke: "#c9c7c1"}, svg);
  el("text", {x: ancho - m.der, y: alto - 3, "text-anchor": "end", class: "etiqueta-eje"}, g).textContent = `V(${est(ix)})`;
  el("text", {x: 4, y: m.arr + 10, class: "etiqueta-eje"}, g).textContent = `V(${est(iy)})`;
  // Cuadrado de la contracción
  el("rect", {x: X(Vs[ix] - rad), y: Y(Vs[iy] + rad), width: X(Vs[ix] + rad) - X(Vs[ix] - rad), height: Y(Vs[iy] - rad) - Y(Vs[iy] + rad), fill: "none", stroke: GRIS, "stroke-dasharray": "5 4", "stroke-width": 1.5}, svg);
  // Camino de V_0, V_1, …
  el("polyline", {points: pts.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(" "), fill: "none", stroke: COLOR_A[0], "stroke-width": 1.5}, svg);
  pts.forEach(([x, y], j) => el("circle", {cx: X(x), cy: Y(y), r: j === kp ? 6 : 2.6, fill: j === kp ? COLOR_A[1] : COLOR_A[0], stroke: "#fff", "stroke-width": j === kp ? 2 : 0.8}, svg));
  [0].filter((j) => j !== kp).forEach((j) => { el("text", {x: X(pts[j][0]) + 6, y: Y(pts[j][1]) - 6, class: "marca"}, svg).textContent = `V${sub(j)}`; });
  el("text", {x: X(pts[kp][0]) + 8, y: Y(pts[kp][1]) + 14, class: "marca", "font-weight": 700}, svg).textContent = `V${sub(kp)}`;
  // V*
  const [sx, sy] = [X(Vs[ix]), Y(Vs[iy])], estrella = Array.from({length: 10}, (_, i) => { const r = i % 2 ? 4 : 9, a = -Math.PI / 2 + (i * Math.PI) / 5; return `${sx + r * Math.cos(a)},${sy + r * Math.sin(a)}`; }).join(" ");
  el("polygon", {points: estrella, fill: "#1f1e1c", stroke: "#fff", "stroke-width": 1}, svg);
  el("text", {x: sx + 10, y: sy - 8, class: "marca", "font-weight": 700}, svg).textContent = "V*";
  const ley = n === 2 ? `<div class="leyenda" style="margin-top:4px">${[...politicas.values()].map(({p, color}) => `<span><span class="muestra" style="background:${color};border:1px solid #c9c7c1"></span>codiciosa ${pol(p)}</span>`).join("")}</div>` : "";
  $("nota-plano").innerHTML = ley + `Cada punto es un V<sub>k</sub>; la estrella es V*, calculado con la iteración de política. El cuadrado punteado son los V con ‖V − V*‖<sub>∞</sub> ≤ γ<sup>${kp}</sup> ‖V<sub>0</sub> − V*‖<sub>∞</sub> = ${numCorto(rad, 4)}: la contracción garantiza que ${Vk(kp)} está adentro.` +
    (n === 2 ? " El color de fondo es la política codiciosa respecto a cada punto del plano; V* cae en la región de la política óptima, y la iteración de valor encuentra esa política cuando V<sub>k</sub> entra a la región." : ` Con ${n} estados el plano muestra solo dos coordenadas de cada V<sub>k</sub>; escoja cuáles arriba.`);
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function armarFlujo() { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); }
function recalcular() {
  detener();
  mod = panel.modelo(); valido = panel.valido();
  const zonas = ["tabla-q", "tabla-historia", "grafo-paso", "plano", "g-error"];
  if (!valido) {
    zonas.forEach((id) => $(id).replaceChildren());
    $("narracion").innerHTML = enc("Las probabilidades no suman 1") + "Corrija la distribución o la matriz (o use «normalizar») para resolver el problema.";
    $("lectura").innerHTML = ""; $("cuenta").innerHTML = ""; $("nota-plano").innerHTML = ""; $("nota-error").innerHTML = "";
    return;
  }
  vi = iteracionValor(mod.matrices, mod.retornos, mod.gamma, panel.epsilon());
  const inicial = mod.retornos.map((f) => f.findIndex((v) => !Number.isNaN(v)));
  const pi = iteracionPolitica(mod.matrices, mod.retornos, mod.gamma, inicial);
  Vs = pi.V; polOpt = pi.politica;
  traza = armarTraza(); k = 0;
  armarFlujo();
  // Ejes del plano
  const n = S();
  $("bloque-ejes").style.display = n === 2 ? "none" : "";
  if (n > 2) {
    const opciones = mod.estados.map((e, s) => `<option value="${s}">V(${e})</option>`).join("");
    const vx = Math.min(Number($("eje-x").value) || 0, n - 1), vy = Math.min(Number($("eje-y").value) || 1, n - 1);
    $("eje-x").innerHTML = opciones; $("eje-y").innerHTML = opciones;
    $("eje-x").value = String(vx); $("eje-y").value = String(vy === vx ? (vx + 1) % n : vy);
  }
  $("k-plano").max = String(K()); $("k-plano").value = String(Math.min(3, K()));
  pintarPaso(); pintarConvergencia();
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
$("k-plano").addEventListener("input", () => { if (valido) pintarConvergencia(); });
$("eje-x").addEventListener("change", () => { if (valido) pintarConvergencia(); });
$("eje-y").addEventListener("change", () => { if (valido) pintarConvergencia(); });
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido || !vi) return;
  anchoPrevio = window.innerWidth;
  panel.repintar(); armarFlujo(); pintarPaso(); pintarConvergencia();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
panel.cargar();
avisarAltura();
