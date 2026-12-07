// ocupacion.js — página «Medidas de ocupación: dónde pasa el tiempo el sistema» (capítulo 7).
import {numCorto, numP, avisarAltura, generador} from "./comun.js";
import {iteracionPolitica, evaluarPolitica} from "./mdp_infinito.js";
import {ocupacionPolitica, lpDual, visitasDescontadas} from "./lp_mdp.js";
import {vectorValido} from "./mdp.js";
import {crearPanel, COLOR_A} from "./panel_mdp_infinito.js";
import {dibujarGrafo, editorVector} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas, graficoBarras} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [1, 2, 4, 8, 16, 40];
const GRIS = "#52514e";

// ----------------------------------------------------------------------
// La función del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO = [
  "def ocupacion_politica(matrices, gamma, politica, inicial):",
  "    '''Medida de ocupación de una política determinista: resuelve el flujo y = c + gamma y P^pi.'''",
  "    n = len(politica)",
  "    P_pi = np.zeros((n, n))",
  "    for s in range(n):",
  "        P_pi[s] = matrices[politica[s]][s]",
  "    y = np.linalg.solve((np.eye(n) - gamma * P_pi).T, inicial)",
  "    return y",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "ocupacion_politica(matrices, γ, π, c)", lineas: [0], formula: "Entran P(s′ | s, a), γ, la política y la distribución inicial c; sale y(s), las visitas descontadas a cada estado"},
  {id: "n", tipo: "proceso", texto: "n ← número de estados", lineas: [2], formula: "n = |𝒮|"},
  {id: "ppi", tipo: "proceso", texto: "P_pi ← matriz de ceros n × n", lineas: [3], formula: "la matriz de la cadena de la política, todavía vacía"},
  {id: "fila", tipo: "ciclo", texto: "¿queda estado s?", lineas: [4], formula: "para cada s ∈ 𝒮",
    cuerpo: [{id: "copia", tipo: "proceso", texto: "P_pi[s] ← fila s de P^π(s)", lineas: [5], formula: "la fila s de P<sup>π</sup> es la fila s de la matriz de la decisión π(s)"}]},
  {id: "resuelve", tipo: "proceso", texto: "y ← solve((I − γ P_pi)ᵀ, c)", lineas: [6], formula: "y(j) = c(j) + γ Σ<sub>s</sub> P<sup>π</sup>(s, j) y(s) para cada j: balance de flujo"},
  {id: "fin", tipo: "fin", texto: "return y", lineas: [7], formula: "y(s) = Σ<sub>t</sub> γ<sup>t</sup> P(s<sub>t</sub> = s), y x(s, π(s)) = y(s)"},
];

// ----------------------------------------------------------------------
// Estado de la página
// ----------------------------------------------------------------------
let mod = null, politica = null, inicial = null, y = null, optima = null, flujo = null, traza = [], k = 0, reloj = null, modo = "linea", valido = true, clave = "";
let sim = null;
const panel = crearPanel({alCambiar: recalcular});
const S = () => mod.estados.length;
const est = (s) => mod.estados[s];
const pol = (p) => `(${p.map((a) => panel.corto(a)).join(", ")})`;
const vec = (v, d = 4) => `(${v.map((x) => numCorto(x, d)).join("; ")})`;
const factibles = (s) => mod.acciones.map((_, a) => a).filter((a) => panel.factible(s, a));
const Ppi = (p) => p.map((a, s) => mod.matrices[a][s]);
const esCosto = () => panel.caso() === "ferreteria";

function porOmision() {
  const c = panel.caso(), n = S();
  if (c === "cafe") return {p: [0, 0], c: [0.5, 0.5]};
  if (c === "ferreteria") return {p: mod.estados.map((_, s) => (s === 0 ? n - 1 : 0)), c: mod.estados.map((_, s) => (s === n - 1 ? 1 : 0))};
  if (c === "transformador") return {p: [0, 0, 0, 1], c: [1, 0, 0, 0]};
  return {p: mod.estados.map(() => 0), c: mod.estados.map(() => 1 / n)};
}
function pintarControles() {
  $("politica").innerHTML = mod.estados.map((e, s) => `<label style="display:flex;align-items:center;gap:4px;font-weight:400">${e}:<select data-s="${s}">${factibles(s).map((a) => `<option value="${a}" ${a === politica[s] ? "selected" : ""}>${panel.corto(a)}</option>`).join("")}</select></label>`).join("");
  for (const sel of $("politica").querySelectorAll("select")) sel.addEventListener("change", () => { politica[+sel.dataset.s] = Number(sel.value); resolverYPintar(); });
  $("inicial").replaceChildren();
  editorVector($("inicial"), {p: inicial, etiquetas: mod.estados, alCambiar: (v) => { inicial = v; resolverYPintar(); }});
}

// ----------------------------------------------------------------------
// 1. La traza de ocupacion_politica
// ----------------------------------------------------------------------
function armarTraza() {
  const tr = [];
  tr.push({id: "inicio"}, {id: "n"}, {id: "ppi"});
  for (let s = 0; s < S(); s++) { tr.push({id: "fila", s, sigue: true}); tr.push({id: "copia", s, parada: "estado"}); }
  tr.push({id: "fila", s: S(), sigue: false});
  for (let j = 0; j < S(); j++) tr.push({id: "resuelve", j, parada: "estado"});
  tr.push({id: "resuelve", resuelto: true, parada: "estado"});
  tr.push({id: "fin", resuelto: true});
  return tr;
}
const esParada = (j) => modo === "linea" || j === 0 || j === traza.length - 1 || !!traza[j].parada;
function adelante() { if (k >= traza.length - 1) return false; let j = k + 1; while (j < traza.length - 1 && !esParada(j)) j++; k = j; return true; }
function atras() { if (k <= 0) return false; let j = k - 1; while (j > 0 && !esParada(j)) j--; k = j; return true; }
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (k >= traza.length - 1) k = 0;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintarPaso(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}
const filasHechas = (paso) => (paso.id === "fila" ? paso.s : paso.id === "copia" ? paso.s + 1 : ["inicio", "n", "ppi"].includes(paso.id) ? 0 : S());
/** La ecuación de flujo del estado j, con los coeficientes de P^π; si `conValores`, también con y. */
function ecuacion(j, conValores) {
  const P = Ppi(politica), g = numCorto(mod.gamma, 3);
  const terminos = mod.estados.map((_, s) => (P[s][j] > 1e-12 ? {s, p: P[s][j]} : null)).filter(Boolean);
  const lado = terminos.length ? terminos.map(({s, p}) => `${numCorto(p, 4)} y(${est(s)})`).join(" + ") : "0";
  let txt = `y(${est(j)}) = c(${est(j)}) + γ · [${lado}], con c(${est(j)}) = ${numCorto(inicial[j], 4)} y γ = ${g}`;
  if (conValores) {
    const llega = terminos.reduce((t, {s, p}) => t + p * y[s], 0);
    txt += `<br>= ${numCorto(inicial[j], 4)} + ${g} · [${terminos.map(({s, p}) => `${numCorto(p, 4)} · ${numCorto(y[s], 4)}`).join(" + ") || "0"}] = ${numCorto(inicial[j], 4)} + ${g} · ${numCorto(llega, 4)} = <b>${numCorto(y[j], 4)}</b>`;
  }
  return txt;
}
function pintarPaso() {
  if (!valido) return;
  const paso = traza[k], hechas = filasHechas(paso), resuelto = !!paso.resuelto;
  $("atras").disabled = k <= 0; $("adelante").disabled = $("final").disabled = k >= traza.length - 1;
  const s = paso.id === "copia" || (paso.id === "fila" && paso.sigue) ? paso.s : paso.j;
  $("i-s").textContent = s !== undefined ? est(s) : "—";
  $("i-s-det").textContent = s !== undefined ? (paso.j !== undefined ? `ecuación de ${est(s)}` : `s = ${s}`) : "";
  $("i-a").textContent = s !== undefined ? panel.corto(politica[s]) : "—";
  $("i-a-det").textContent = s !== undefined ? panel.nomA(politica[s]) : "";
  const suma = y.reduce((t, v) => t + v, 0);
  $("i-suma").textContent = resuelto ? numCorto(suma, 4) : "—";
  $("i-suma-det").textContent = resuelto ? `= 1 / (1 − ${numCorto(mod.gamma, 3)})` : "";
  let cuenta;
  if (paso.id === "copia") cuenta = `fila ${est(paso.s)} de P<sup>π</sup> = fila ${est(paso.s)} de P<sup>${panel.corto(politica[paso.s])}</sup> = (${mod.matrices[politica[paso.s]][paso.s].map((v) => numCorto(v, 4)).join("; ")})`;
  else if (paso.id === "resuelve" && !resuelto) cuenta = ecuacion(paso.j, false) + "<br><span style=\"color:var(--tinta-3)\">visitas descontadas a " + est(paso.j) + " = las del período 0 + las que llegan un período después desde cada estado</span>";
  else if (resuelto) cuenta = `(I − γP<sup>π</sup>)<sup>T</sup> y = c ⇒ y = <b>${vec(y)}</b><br>` + mod.estados.map((_, j) => ecuacion(j, true).split("<br>")[1].replace(/^= /, `y(${est(j)}) = `)).join("<br>");
  else cuenta = "y(j) = c(j) + γ Σ<sub>s</sub> P<sup>π</sup>(s, j) y(s), una ecuación por estado; en forma de matriz, (I − γP<sup>π</sup>)<sup>T</sup> y = c";
  $("cuenta").innerHTML = cuenta;
  // Grafo: la cadena de la política; en la ecuación de j se resaltan las flechas que llegan a j
  const P = mod.estados.map((_, i) => (i < hechas ? [...mod.matrices[politica[i]][i]] : new Array(S()).fill(0)));
  const flujos = resuelto ? P.map((f, i) => f.map((p) => mod.gamma * p * y[i])) : P;
  const arcos = P.flatMap((f, i) => f.map((v, j2) => {
    if (v <= 1e-12) return null;
    const entra = paso.j !== undefined && j2 === paso.j;
    return [i, j2, paso.j !== undefined && !entra ? "#c9c7c1" : COLOR_A[politica[i] % COLOR_A.length]];
  }).filter(Boolean));
  dibujarGrafo($("grafo-paso"), flujos, {nombres: mod.estados, activo: s !== undefined && s < S() ? s : null, arcosResaltados: arcos, marcas: resuelto ? Object.fromEntries(y.map((v, j) => [j, `y=${numCorto(v, 3)}`])) : {}, ...panel.disposicion()});
  $("nota-grafo-paso").innerHTML = resuelto
    ? "La cadena de la política con el flujo descontado de cada flecha, γ P<sup>π</sup>(s, j) y(s), en lugar de la probabilidad; junto a cada nodo, y(s). Lo que entra a cada estado más su masa inicial es igual a y del estado."
    : paso.j !== undefined ? `Las flechas de color son las que llegan a ${est(paso.j)}: cada una aporta P<sup>π</sup>(s, ${est(paso.j)}) y(s) a su ecuación.`
      : "La cadena de Markov de la política: cada estado usa las flechas de su decisión (el color es la decisión). Se dibujan las filas que ya se copiaron.";
  pintarTabla(paso, hechas, resuelto);
  flujo.activar(paso.id, valoresPuente(paso, resuelto));
  $("narracion").innerHTML = narrar(paso, resuelto);
}
function pintarTabla(paso, hechas, resuelto) {
  let h = `<table class="tabla-traza compacta"><thead><tr><th>s</th><th>π(s)</th>${mod.estados.map((e) => `<th>${e}</th>`).join("")}<th>c(s)</th>${resuelto ? "<th>y(s)</th><th>(1 − γ) y(s)</th>" : ""}</tr></thead><tbody>`;
  for (let s = 0; s < S(); s++) {
    const a = politica[s], lista = s < hechas;
    const fila = paso.id === "copia" && paso.s === s, ecu = paso.j === s;
    h += `<tr style="${fila || ecu ? "background:var(--resaltado)" : ""}"><td>${est(s)}</td><td style="color:${COLOR_A[a % COLOR_A.length]};font-weight:650">${panel.corto(a)}</td>` +
      mod.matrices[a][s].map((v, j) => `<td class="${!lista || Math.abs(v) < 1e-12 ? "gris" : ""}" style="${paso.j === j && lista && v > 1e-12 ? "font-weight:700" : ""}">${lista ? numCorto(v, 4) : "·"}</td>`).join("") +
      `<td>${numCorto(inicial[s], 4)}</td>${resuelto ? `<td><b>${numCorto(y[s], 4)}</b></td><td>${numCorto((1 - mod.gamma) * y[s], 4)}</td>` : ""}</tr>`;
  }
  $("tabla-cadena").innerHTML = `<div class="nota" style="margin:2px 0">La matriz P<sup>π</sup>, fila por fila; la columna ${paso.j !== undefined ? `de ${est(paso.j)} da los coeficientes de su ecuación` : "j da los coeficientes de la ecuación de j"}.</div>` + h + "</tbody></table>";
}
function valoresPuente(paso, resuelto) {
  switch (paso.id) {
    case "inicio": return `${S()} estados, gamma = ${numCorto(mod.gamma, 3)}, politica = ${pol(politica)}, inicial = ${vec(inicial, 3)}`;
    case "n": return `n = ${S()}`;
    case "ppi": return `P_pi = ceros(${S()}, ${S()})`;
    case "fila": return paso.sigue ? `s = ${paso.s} (${est(paso.s)}), politica[s] = ${politica[paso.s]}` : "P_pi completa";
    case "copia": return `P_pi[${paso.s}] = matrices[${politica[paso.s]}][${paso.s}] = (${mod.matrices[politica[paso.s]][paso.s].map((v) => numCorto(v, 3)).join(", ")})`;
    case "resuelve": return resuelto ? `y = ${vec(y)}` : `ecuación ${paso.j}: columna ${paso.j} de (I − gamma P_pi)`;
    default: return `y = ${vec(y)}`;
  }
}
function narrar(paso, resuelto) {
  switch (paso.id) {
    case "inicio": return enc("La función") + "Recibe las matrices, γ, una política determinista y la distribución del estado inicial. Devuelve y(s) = Σ<sub>t</sub> γ<sup>t</sup> P(s<sub>t</sub> = s): cuántas veces, en valor esperado y descontado, el sistema pasa por cada estado. Como la decisión de s es π(s), la medida de ocupación del par (s, π(s)) es y(s) y la de los demás pares es 0.";
    case "n": return enc("Tamaño") + `${S()} estados.`;
    case "ppi": return enc("La cadena de la política") + "Con la política fija, el MDP es una cadena de Markov, como las de la primera parte del libro.";
    case "fila": return paso.sigue ? enc(`Fila de ${est(paso.s)}`) + `En ${panel.nomS(paso.s)} la política decide ${panel.nomA(politica[paso.s])}.` : enc("Cadena completa") + "P<sup>π</sup> está lista.";
    case "copia": return enc(`Fila de ${est(paso.s)}`) + `Se copia la fila ${est(paso.s)} de la matriz de ${panel.nomA(politica[paso.s])}.`;
    case "resuelve": return resuelto
      ? enc("La solución") + `y = ${vec(y)}. Las visitas suman ${numCorto(y.reduce((t, v) => t + v, 0), 4)} = 1/(1 − γ), porque en cada período el sistema está en algún estado y Σ γ<sup>t</sup> = 1/(1 − γ). Multiplicadas por 1 − γ son una distribución: la fracción descontada del tiempo en cada estado.`
      : enc(`Balance de flujo en ${est(paso.j)}`) + `Las visitas descontadas a ${est(paso.j)} son las del período 0, c(${est(paso.j)}), más las que llegan un período después desde cada estado s, descontadas por γ: γ P<sup>π</sup>(s, ${est(paso.j)}) y(s). Es la ecuación de flujo del programa dual con la política fija, y se parece a la de la distribución estacionaria del capítulo 2, con c y γ de más.`;
    default: return enc("Resultado") + `${esCosto() ? "Costo" : "Retorno"} descontado esperado de la política: ${esCosto() ? "−" : ""}Σ r(s, π(s)) y(s) = ${numCorto(Math.abs(retornoDe(politica, y)), 4)}, el mismo que ${esCosto() ? "−" : ""}Σ c(s) V<sup>π</sup>(s) con la evaluación del capítulo 6. La sección 3 lo compara con la política óptima.`;
  }
}
const retornoDe = (p, yy) => p.reduce((t, a, s) => t + mod.retornos[s][a] * yy[s], 0);

// ----------------------------------------------------------------------
// 2. Simulación
// ----------------------------------------------------------------------
const horizonte = () => Math.min(1000, Math.ceil(Math.log(1e-6) / Math.log(mod.gamma)));
function reiniciarSim() {
  sim = {azar: generador(2026), n: 0, suma: new Array(S()).fill(0), cuad: new Array(S()).fill(0), historia: [], ultima: null};
  pintarSim();
}
function simular(cuantas) {
  const T = horizonte();
  for (let r = 0; r < cuantas; r++) {
    const pasos = visitasDescontadas(mod.matrices, mod.gamma, politica, inicial, sim.azar, T);
    const visitas = new Array(S()).fill(0);
    for (const p of pasos) visitas[p.s] += p.peso;
    visitas.forEach((v, s) => { sim.suma[s] += v; sim.cuad[s] += v * v; });
    sim.n++;
    sim.ultima = pasos;
    const n = sim.n;
    if (n <= 20 || n % Math.max(1, Math.round(n / 40)) === 0) sim.historia.push([n, sim.suma.map((v) => v / n)]);
  }
  pintarSim();
}
function pintarSim() {
  const T = horizonte();
  $("nota-horizonte").innerHTML = `Cada trayectoria empieza en un estado sorteado con c y dura ${T} períodos: después, γ<sup>t</sup> &lt; 10<sup>−6</sup> y lo que falta no cambia las cifras. Una visita en el período t cuenta γ<sup>t</sup>.`;
  if (!sim.ultima) {
    $("tabla-trayectoria").innerHTML = "<div class=\"nota\">Simule una trayectoria para ver cómo se cuentan sus visitas.</div>";
    $("g-estimacion").replaceChildren(); $("tabla-estimacion").innerHTML = ""; $("lectura-sim").innerHTML = "";
    return;
  }
  const pasos = sim.ultima, acum = new Array(S()).fill(0), filas = [];
  pasos.forEach((p, t) => { acum[p.s] += p.peso; if (t < 12) filas.push({...p, acum: [...acum]}); });
  let h = `<div class="nota" style="margin:2px 0">La trayectoria número ${sim.n}: en cada período se suma γ<sup>t</sup> a la cuenta del estado en que está.</div><table class="tabla-traza compacta"><thead><tr><th>t</th><th>s<sub>t</sub></th><th>π(s<sub>t</sub>)</th><th>γ<sup>t</sup></th>${mod.estados.map((e) => `<th>cuenta de ${e}</th>`).join("")}</tr></thead><tbody>`;
  for (const f of filas) h += `<tr><td>${f.t}</td><td>${est(f.s)}</td><td>${panel.corto(f.a)}</td><td>${numCorto(f.peso, 4)}</td>${f.acum.map((v, s) => `<td style="${s === f.s ? "font-weight:700" : ""}">${numCorto(v, 3)}</td>`).join("")}</tr>`;
  h += `<tr><td>…</td><td></td><td></td><td></td>${mod.estados.map(() => "<td></td>").join("")}</tr><tr><td>total</td><td></td><td></td><td>${numCorto(pasos.reduce((t, p) => t + p.peso, 0), 3)}</td>${acum.map((v) => `<td><b>${numCorto(v, 3)}</b></td>`).join("")}</tr>`;
  $("tabla-trayectoria").innerHTML = h + "</tbody></table>";
  const est_ = sim.suma.map((v) => v / sim.n), ee = sim.cuad.map((q, s) => (sim.n > 1 ? Math.sqrt(Math.max(q / sim.n - est_[s] ** 2, 0) / (sim.n - 1)) : NaN));
  graficoLineas($("g-estimacion"), {series: mod.estados.map((e, s) => ({nombre: `promedio de ${e}`, color: COLOR_A[s % COLOR_A.length], puntos: sim.historia.map(([n, v]) => [n, v[s]])})),
    referencias: y.map((v) => ({y: v, texto: ""})),
    x: {etiqueta: "trayectorias simuladas", log: sim.n > 20, dominio: [1, Math.max(sim.n, 2)]}, y: {etiqueta: "Promedio de las visitas descontadas", desdeCero: true},
    formatoX: (v) => numCorto(v, 0), formatoY: (v) => numCorto(v, 2), alto: 230});
  let t = `<table class="tabla-traza compacta"><thead><tr><th>s</th><th>y(s) exacto</th><th>promedio de ${sim.n}</th><th>error estándar</th></tr></thead><tbody>`;
  mod.estados.forEach((e, s) => { t += `<tr><td>${e}</td><td>${numCorto(y[s], 4)}</td><td>${numCorto(est_[s], 4)}</td><td>${Number.isFinite(ee[s]) ? numCorto(ee[s], 4) : "—"}</td></tr>`; });
  $("tabla-estimacion").innerHTML = "<div class=\"nota\" style=\"margin:2px 0 6px\">Las líneas punteadas grises del gráfico son los valores exactos y(s) de la función del cuaderno.</div>" + t + "</tbody></table>";
  const peor = Math.max(...est_.map((v, s) => Math.abs(v - y[s])));
  $("lectura-sim").innerHTML = enc("Lectura") + `Con ${sim.n} ${sim.n === 1 ? "trayectoria" : "trayectorias"}, el promedio de las visitas descontadas se aleja de y como mucho ${numCorto(peor, 3)}. ` +
    (sim.n < 50 ? "Una sola trayectoria puede pasar mucho más o mucho menos tiempo en un estado; y es el promedio de muchas, el valor esperado de la definición." : "El error baja como 1/√n: para dividirlo por 10 hacen falta 100 veces más trayectorias. La función del cuaderno da el valor exacto resolviendo un sistema de " + S() + " ecuaciones.");
}

// ----------------------------------------------------------------------
// 3. Comparación con la óptima
// ----------------------------------------------------------------------
function pintarComparacion() {
  const yo = ocupacionPolitica(mod.matrices, mod.gamma, optima, inicial);
  const V = evaluarPolitica(mod.matrices, mod.retornos, mod.gamma, politica).V, Vo = evaluarPolitica(mod.matrices, mod.retornos, mod.gamma, optima).V;
  const misma = optima.every((a, s) => a === politica[s]);
  const series = [{nombre: `π = ${pol(politica)}`, color: COLOR_A[1], valores: y.map((v) => (1 - mod.gamma) * v)}];
  if (!misma) series.push({nombre: `π* = ${pol(optima)}`, color: COLOR_A[0], valores: yo.map((v) => (1 - mod.gamma) * v)});
  graficoBarras($("g-barras"), {categorias: mod.estados, series, x: {etiqueta: "estado"}, y: {etiqueta: "(1 − γ) y(s)"}, formatoY: (v) => numCorto(v, 2), alto: 220});
  $("nota-barras").innerHTML = "La altura de cada barra es (1 − γ) y(s), la fracción descontada del tiempo que el sistema pasa en el estado, empezando con la distribución c.";
  const fila = (nombre, p, yy, VV) => {
    const r = retornoDe(p, yy), cv = VV.reduce((t, v, s) => t + inicial[s] * v, 0);
    return `<tr><td>${nombre}</td><td>${pol(p)}</td><td>${numCorto(esCosto() ? -r : r, 4)}</td><td>${numCorto(esCosto() ? -cv : cv, 4)}</td></tr>`;
  };
  const dual = lpDual(mod.matrices, mod.retornos, mod.gamma, inicial), X = dual.X;
  let h = `<table class="tabla-traza compacta"><thead><tr><th></th><th>política</th><th>${esCosto() ? "costo" : "retorno"} descontado: ${esCosto() ? "−" : ""}Σ r y</th><th>${esCosto() ? "−" : ""}Σ c(s) V<sup>π</sup>(s)</th></tr></thead><tbody>` +
    fila("escogida", politica, y, V) + (misma ? "" : fila("óptima", optima, yo, Vo)) + "</tbody></table>";
  h += `<div class="nota" style="margin:8px 0 2px">Las variables x(s, a) del programa dual con estos pesos c, resuelto con el simplex. Coinciden con la medida de ocupación de la política óptima: y(s) en la decisión óptima y 0 en las demás.</div><table class="tabla-traza compacta"><thead><tr><th>s</th>${mod.acciones.map((_, a) => `<th>x(s, ${panel.corto(a)})</th>`).join("")}<th>y<sup>π*</sup>(s)</th></tr></thead><tbody>`;
  mod.estados.forEach((e, s) => { h += `<tr><td>${e}</td>${mod.acciones.map((_, a) => (panel.factible(s, a) ? `<td style="${X[s][a] > 1e-9 ? "font-weight:700" : "color:var(--tinta-3)"}">${numCorto(X[s][a], 4)}</td>` : `<td class="gris">—</td>`)).join("")}<td>${numCorto(yo[s], 4)}</td></tr>`; });
  $("tabla-comparacion").innerHTML = h + "</tbody></table>";
  const rp = retornoDe(politica, y), ro = retornoDe(optima, yo), mayor = (v) => v.indexOf(Math.max(...v));
  $("lectura").innerHTML = enc("Lectura") + (misma
    ? `La política escogida es la óptima. Pasa la mayor parte del tiempo descontado en el estado «${panel.nomS(mayor(y))}» (${numCorto(100 * (1 - mod.gamma) * Math.max(...y), 1)} %). `
    : `Con la política escogida el sistema pasa la mayor parte del tiempo descontado en el estado «${panel.nomS(mayor(y))}» (${numCorto(100 * (1 - mod.gamma) * Math.max(...y), 1)} %); con la óptima, en «${panel.nomS(mayor(yo))}» (${numCorto(100 * (1 - mod.gamma) * Math.max(...yo), 1)} %). ` +
      `El ${esCosto() ? "costo" : "retorno"} descontado esperado es ${numCorto(Math.abs(rp), 4)} con la escogida y ${numCorto(Math.abs(ro), 4)} con la óptima. `) +
    "Cada cifra se puede calcular de dos maneras, con las visitas, Σ r(s, π(s)) y(s), o con los valores, Σ c(s) V<sup>π</sup>(s): las dos columnas de la tabla coinciden porque la medida de ocupación y la evaluación de una política son dos formas del mismo cálculo.";
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function armarFlujo() { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); }
function resolverYPintar() {
  detener();
  if (!vectorValido(inicial)) {
    $("narracion").innerHTML = enc("La distribución inicial no suma 1") + "Corríjala (o use «normalizar»).";
    return;
  }
  y = ocupacionPolitica(mod.matrices, mod.gamma, politica, inicial);
  optima = iteracionPolitica(mod.matrices, mod.retornos, mod.gamma, mod.estados.map((_, s) => factibles(s)[0])).politica;
  traza = armarTraza(); k = Math.min(k, traza.length - 1);
  armarFlujo();
  pintarPaso();
  reiniciarSim();
  pintarComparacion();
}
function recalcular() {
  detener();
  mod = panel.modelo(); valido = panel.valido();
  if (!valido) {
    ["grafo-paso", "tabla-cadena", "tabla-trayectoria", "g-estimacion", "tabla-estimacion", "g-barras", "tabla-comparacion"].forEach((id) => $(id).replaceChildren());
    $("narracion").innerHTML = enc("Las probabilidades no suman 1") + "Corrija la distribución o la matriz (o use «normalizar»).";
    $("lectura").innerHTML = ""; $("lectura-sim").innerHTML = ""; $("cuenta").innerHTML = "";
    return;
  }
  const nueva = panel.caso() + S();
  if (nueva !== clave || politica.some((a, s) => !panel.factible(s, a))) { const o = porOmision(); politica = o.p; inicial = o.c; clave = nueva; k = 0; }
  pintarControles();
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
$("usar-optima").addEventListener("click", () => { politica = [...optima]; pintarControles(); resolverYPintar(); });
$("sim-1").addEventListener("click", () => simular(1));
$("sim-100").addEventListener("click", () => simular(100));
$("sim-1000").addEventListener("click", () => simular(1000));
$("sim-reiniciar").addEventListener("click", reiniciarSim);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido || !y) return;
  anchoPrevio = window.innerWidth;
  panel.repintar(); armarFlujo(); pintarPaso(); pintarSim(); pintarComparacion();
});
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
panel.cargar("ferreteria");
avisarAltura();
