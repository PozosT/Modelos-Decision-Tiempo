// herramienta_q.js — página «Q-learning, herramienta por herramienta» (capítulo 10, ejemplo 1).
import {generador, fuenteUniformes, intervalos, num, numCorto, numP, avisarAltura} from "./comun.js";
import {ESTADOS_H, DECISIONES_H, TERMINAL_H, P_USO_H, U_LIBRO_H, Q_ESTRELLA_H, GAMMA_H, aprenderHerramienta} from "./rl_control.js";
import {graficoLineas, el} from "./graficos.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo, cadenaEpisodio} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const FASES = ["decisión", "transición", "actualización"];
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];

const CODIGO = [
  "def aprender_herramienta(metodo, n_episodios, epsilon, w=1.0, alfa_fijo=None):",
  "    '''metodo: \"q\" o \"sarsa\". Devuelve Q, N y la historia de Q[N, usar] por episodio.'''",
  "    Q = np.zeros((4, 2))                   # la fila 3 (terminal) se queda en cero",
  "    N = np.zeros((4, 2))",
  "    historia = np.zeros(n_episodios)",
  "    for e in range(n_episodios):",
  "        estado = 0                         # cada herramienta empieza nueva",
  "        decision = elegir_herramienta(Q, estado, epsilon)",
  "        while estado != TERMINAL:",
  "            retorno, siguiente = paso_herramienta(estado, decision)",
  "            if metodo == \"sarsa\":",
  "                decision_sig = elegir_herramienta(Q, siguiente, epsilon)",
  "                objetivo = retorno + GAMMA * Q[siguiente, decision_sig]",
  "            else:",
  "                objetivo = retorno + GAMMA * Q[siguiente].max()",
  "            N[estado, decision] = N[estado, decision] + 1",
  "            if alfa_fijo is None:",
  "                alfa = 1 / N[estado, decision] ** w",
  "            else:",
  "                alfa = alfa_fijo",
  "            Q[estado, decision] = Q[estado, decision] + alfa * (objetivo - Q[estado, decision])",
  "            if metodo == \"q\":",
  "                decision_sig = elegir_herramienta(Q, siguiente, epsilon)",
  "            estado = siguiente",
  "            decision = decision_sig",
  "        historia[e] = Q[0, 0]",
  "    return Q, N, historia",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "aprender_herramienta(metodo, n_episodios, epsilon, w, alfa_fijo)", lineas: [0], formula: "Entran el método (q o sarsa), cuántas herramientas, ε y el paso; sale Q̂"},
  {id: "ceros", tipo: "proceso", texto: "Q ← 0; N ← 0", lineas: [2, 3, 4], formula: "Q̂(s, a) = 0 y N(s, a) = 0 para todo par"},
  {id: "herramientas", tipo: "ciclo", texto: "¿queda alguna herramienta e?", lineas: [5], formula: "cada herramienta es un episodio",
    cuerpo: [
      {id: "nueva", tipo: "proceso", texto: "estado ← N (nueva)", lineas: [6], formula: "s<sub>0</sub> = N"},
      {id: "elige0", tipo: "proceso", texto: "decision ← elegir_herramienta(Q, estado, ε)", lineas: [7], formula: "a ε-voraz en Q̂(s, ·): la voraz con probabilidad 1 − ε/2, la otra con ε/2"},
      {id: "dias", tipo: "ciclo", texto: "¿estado ≠ R?", lineas: [8], formula: "la herramienta sigue mientras no esté rota ni retirada",
        cuerpo: [
          {id: "paso", tipo: "proceso", texto: "retorno, siguiente ← paso_herramienta(estado, decision)", lineas: [9], formula: "usar: s′ = el tramo de la fila de P en el que cae U′, r = utilidad (− 20 si se rompe); retirar: r = 0, s′ = R"},
          {id: "metodo", tipo: "si", texto: "¿metodo es sarsa?", lineas: [10, 13], formula: "SARSA usa la decisión que tomará mañana; Q-learning, la mejor",
            entonces: [
              {id: "eligeS", tipo: "proceso", texto: "decision_sig ← elegir_herramienta(Q, siguiente, ε)", lineas: [11], formula: "a′ ε-voraz en Q̂(s′, ·), sorteada ya"},
              {id: "objS", tipo: "proceso", texto: "objetivo ← retorno + γ·Q[siguiente, decision_sig]", lineas: [12], formula: "r + γ·Q̂(s′, a′)"},
            ],
            sino: [{id: "objQ", tipo: "proceso", texto: "objetivo ← retorno + γ·máx Q[siguiente]", lineas: [14], formula: "r + γ·máx<sub>a′</sub> Q̂(s′, a′)"}]},
          {id: "cuenta", tipo: "proceso", texto: "N[estado, decision] ← N[estado, decision] + 1", lineas: [15], formula: "N(s, a): cuántas veces se ha actualizado el par"},
          {id: "alfa", tipo: "si", texto: "¿alfa_fijo es None?", lineas: [16, 18], formula: "paso que baja con las visitas o paso fijo",
            entonces: [{id: "alfaN", tipo: "proceso", texto: "alfa ← 1 / N^w", lineas: [17], formula: "α = 1/N(s, a)<sup>w</sup>"}],
            sino: [{id: "alfaF", tipo: "proceso", texto: "alfa ← alfa_fijo", lineas: [19], formula: "α fijo"}]},
          {id: "actualiza", tipo: "proceso", texto: "Q[estado, decision] ← Q + alfa·(objetivo − Q)", lineas: [20], formula: "Q̂(s, a) ← Q̂(s, a) + α·(objetivo − Q̂(s, a))"},
          {id: "metodoQ", tipo: "si", texto: "¿metodo es q?", lineas: [21], formula: "Q-learning escoge la decisión de mañana después de actualizar",
            entonces: [{id: "eligeQ", tipo: "proceso", texto: "decision_sig ← elegir_herramienta(Q, siguiente, ε)", lineas: [22], formula: "a′ ε-voraz en Q̂(s′, ·), con la tabla ya actualizada"}], sino: []},
          {id: "avanza", tipo: "proceso", texto: "estado ← siguiente; decision ← decision_sig", lineas: [23, 24], formula: "mañana empieza en s′ con la decisión a′"},
        ]},
      {id: "historia", tipo: "proceso", texto: "historia[e] ← Q[N, usar]", lineas: [25], formula: "una foto de Q̂(N, usar) por herramienta, para la gráfica"},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver Q, N, historia", lineas: [26], formula: "Q̂ después de todas las herramientas"},
];
let flujo = null;
const armarFlujo = () => { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); };
const COLORES_E = ["#2a78d6", "#1baf7a", "#eda100", "#eb6834"];
const COLOR_USAR = "#2a78d6", COLOR_RETIRAR = "#eb6834";

let libro = true, metodo = "q", porFase = true, reloj = null;
let par = null, res = null, dias = [], inicioEp = [], pos = -1;

function leer() {
  const paso = $("paso").value;
  return {
    epsilon: Math.min(Math.max(Number($("epsilon").value), 0), 1),
    w: paso.startsWith("w") ? Number(paso.slice(1)) : 1,
    alfaFijo: paso.startsWith("w") ? null : Number(paso),
    episodios: Math.min(Math.max(Math.round(Number($("episodios").value) || 3000), 2), 10000),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function recalcular() {
  detener();
  if (libro) { metodo = "q"; fijar(["metodo-q", "metodo-s"], "metodo-q"); $("epsilon").value = "0.2"; $("paso").value = "0.5"; }
  for (const id of ["metodo-q", "metodo-s", "epsilon", "paso"]) $(id).disabled = libro;
  par = leer();
  const uniforme = libro ? fuenteUniformes(U_LIBRO_H, par.semilla) : generador(par.semilla);
  res = aprenderHerramienta({metodo, episodios: par.episodios, epsilon: par.epsilon, w: par.w, alfaFijo: par.alfaFijo, uniforme, trazar: par.episodios});
  dias = []; inicioEp = [];
  res.traza.forEach((ep, e) => { inicioEp.push(dias.length); ep.forEach((d, k) => dias.push({...d, e, k})); });
  pos = -1;
  $("nota-fuente").innerHTML = libro
    ? "Con «Los del libro», las dos primeras herramientas usan los números del cálculo a mano (Q-learning, ε = 0,2, α = 0,5 y la tabla en cero); desde la tercera, los números salen del generador con la semilla escogida. En el estado terminal no se sortea nada."
    : `Los números salen de un generador con semilla. ${par.epsilon >= 1 ? "Con ε = 1, el jefe de taller decide al azar: así se ve si el algoritmo aprende de una política que no es la suya." : ""}`;
  pintar();
}

// ----------------------------------------------------------------------
// Navegación: tres fases por día
// ----------------------------------------------------------------------
const total = () => dias.length * 3;
function adelante() {
  if (pos >= total() - 1) return false;
  if (porFase) pos++;
  else if (pos < 0) pos = 2;                       // por día: saltar al final del día siguiente
  else pos = pos % 3 === 2 ? pos + 3 : Math.floor(pos / 3) * 3 + 2;
  pos = Math.min(pos, total() - 1);
  return true;
}
function atras() {
  if (pos < 0) return false;
  if (porFase) pos--; else pos = pos % 3 === 2 ? pos - 3 : Math.floor(pos / 3) * 3 - 1;
  if (pos < -1) pos = -1;
  return true;
}
function saltar(n) {
  detener();
  const e = pos < 0 ? -1 : dias[Math.floor(pos / 3)].e;
  const destino = Math.min(e + n, res.traza.length - 1);
  pos = (inicioEp[destino] + res.traza[destino].length - 1) * 3 + 2;
  pintar();
}
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (pos >= total() - 1) pos = -1;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
function pintar() {
  const i = pos < 0 ? -1 : Math.floor(pos / 3), fase = pos < 0 ? -1 : pos % 3, d = i >= 0 ? dias[i] : null;
  $("i-ep").textContent = d ? `${d.e + 1}` : "—";
  $("i-fase").textContent = d ? `día ${d.k}: ${FASES[fase]}` : "antes de empezar";
  $("i-alfa").textContent = d && fase === 2 ? numCorto(d.alfa, 4) : "—";
  $("i-n").textContent = d && fase === 2 ? `actualización número ${d.n} de Q̂(${ESTADOS_H[d.estado]}, ${DECISIONES_H[d.decision]})` : "";
  pintarFlujo(d, fase);
  pintarBarras(d, fase);
  // Cadena del episodio actual
  if (d) {
    const ep = res.traza[d.e], hasta = fase >= 1 ? d.k + 1 : d.k;
    cadenaEpisodio($("cadena"), ep.map((x) => ({estado: x.estado, retorno: x.retorno, siguiente: x.siguiente})), ESTADOS_H, {hasta, terminal: TERMINAL_H});
  } else $("cadena").innerHTML = `<span class="nota">Cada herramienta empieza nueva (N).</span>`;
  $("narracion").innerHTML = narrar(d, fase);
  pintarTabla(d, fase);
  const completas = !d ? 0 : (fase === 2 && d.k === res.traza[d.e].length - 1 ? d.e + 1 : d.e);
  pintarVoraz(completas);
  pintarQ(completas);
  $("atras").disabled = pos < 0;
  $("adelante").disabled = pos >= total() - 1;
}

function pintarFlujo(d, fase) {
  const paso = par.alfaFijo === null ? `α = 1/N${par.w === 1 ? "" : "^" + numCorto(par.w)}` : `α = ${numCorto(par.alfaFijo)}`;
  if (!d) { flujo.activar(["inicio", "ceros"], `metodo = "${metodo}", ε = ${numCorto(par.epsilon)}, ${paso}; Q = 0, N = 0`); return; }
  const est = ESTADOS_H[d.estado], dec = DECISIONES_H[d.decision], ultimo = d.siguiente === TERMINAL_H;
  if (fase === 0) {
    const sorteo = d.u !== null ? `U = ${numCorto(d.u, 3)} → decision = ${dec}${d.explora ? " (exploración)" : " (voraz)"}` : `decision = ${dec}`;
    if (d.k === 0) flujo.activar(["nueva", "elige0"], `estado = ${est}; ${sorteo}`);
    else if (metodo === "q") flujo.activar(["eligeQ", "avanza"], `estado = ${est}; ${sorteo}`);
    else flujo.activar("avanza", `estado = ${est}; decision = ${dec}, la que se sorteó ayer como decision_sig`);
    return;
  }
  if (fase === 1) {
    flujo.activar("paso", d.decision === 1 ? "retirar: retorno = 0, siguiente = R" : `U′ = ${numCorto(d.uT, 3)} → siguiente = ${ESTADOS_H[d.siguiente]}, retorno = ${numCorto(d.retorno)}`);
    return;
  }
  const ids = ["metodo", ...(metodo === "sarsa" ? ["eligeS", "objS"] : ["objQ"]), "cuenta", "alfa", par.alfaFijo === null ? "alfaN" : "alfaF", "actualiza"];
  if (ultimo) ids.push(...(metodo === "q" ? ["metodoQ", "eligeQ"] : []), "avanza", "historia");
  flujo.activar(ids, `objetivo = ${num(d.objetivo, 4)}; N = ${d.n}, alfa = ${numCorto(d.alfa, 4)}; Q[${est}, ${dec}] pasa de ${num(d.antes, 4)} a ${num(d.despues, 4)}` +
    (ultimo ? "; la herramienta terminó" : ""), "", metodo === "sarsa" ? ["eligeS", "objS", "actualiza"] : ["objQ", "actualiza"]);
}

function pintarBarras(d, fase) {
  if (!d) {
    $("barra-dec").replaceChildren(); $("barra-tr").replaceChildren();
    $("nota-barras").textContent = "Avance para ver el primer día.";
    return;
  }
  if (d.tramos) {
    barraSorteo($("barra-dec"), {etiquetas: d.tramos.map((t) => DECISIONES_H[t.accion] + (t.voraz ? " (voraz)" : "")), probabilidades: d.tramos.map((t) => t.hasta - t.desde),
      colores: d.tramos.map((t) => (t.accion === 0 ? "#9fb6e6" : "#f5b38f")), u: d.u, elegido: d.tramos.findIndex((t) => t.accion === d.decision), alto: 84});
  } else $("barra-dec").innerHTML = `<p class="nota">La decisión de SARSA se sorteó el día anterior.</p>`;
  if (fase >= 1 && d.decision === 0) {
    barraSorteo($("barra-tr"), {etiquetas: ESTADOS_H, probabilidades: P_USO_H[d.estado], colores: COLORES_E, u: d.uT, elegido: d.siguiente, alto: 84});
  } else if (fase >= 1) $("barra-tr").innerHTML = `<p class="nota">Retirar no necesita sorteo: la herramienta termina.</p>`;
  else $("barra-tr").replaceChildren();
  const tramosTr = intervalos(P_USO_H[d.estado]).map(([a, b], j) => (b - a > 0 ? `${ESTADOS_H[j]} en [${numCorto(a)}; ${numCorto(b)})` : null)).filter(Boolean).join(", ");
  $("nota-barras").innerHTML = (d.u !== null ? `La voraz ocupa el primer tramo, de largo 1 − ε + ε/2 = ${numCorto(1 - par.epsilon / 2, 3)}; U = ${numCorto(d.u, 3)} ${d.explora ? "cae en el otro tramo: es una exploración" : "cae en el tramo de la voraz"}. ` : "") +
    (fase >= 1 && d.decision === 0 ? `Desde ${ESTADOS_H[d.estado]}: ${tramosTr}; U′ = ${numCorto(d.uT, 3)} da ${ESTADOS_H[d.siguiente]}.` : "");
}

function narrar(d, fase) {
  if (!d) return `<span class="fase">Inicio</span>La tabla empieza en cero. Con ε = ${numCorto(par.epsilon)}, la decisión voraz tiene probabilidad ${numCorto(1 - par.epsilon / 2, 3)} y la otra ${numCorto(par.epsilon / 2, 3)}. En caso de empate, la voraz es usar.`;
  const enc = `<span class="fase">Herramienta ${d.e + 1}, día ${d.k} · ${FASES[fase]}</span>`;
  if (fase === 0) return enc + `La herramienta está ${ESTADOS_H[d.estado]}. Se ${metodo === "sarsa" && d.k > 0 ? "aplica la decisión sorteada ayer" : "sortea la decisión"}: <b>${DECISIONES_H[d.decision]}</b>${d.explora ? ", una exploración" : ""}.`;
  if (fase === 1) return enc + (d.decision === 1 ? "Se retira la herramienta: el retorno es 0 y el episodio termina." :
    `La herramienta ${d.siguiente === TERMINAL_H ? "se rompe" : `amanece ${ESTADOS_H[d.siguiente]}`}; el retorno del día es ${numCorto(d.retorno)}.`);
  const fila = d.siguiente === TERMINAL_H ? "0 (terminal)" : `máx{${numCorto(d.filaSig[0], 4)}; ${numCorto(d.filaSig[1], 4)}}`;
  const obj = metodo === "sarsa"
    ? `${d.siguiente === TERMINAL_H ? "" : `SARSA sortea ya la decisión de mañana: ${DECISIONES_H[d.decisionSig]}${d.uSig !== null ? ` (U = ${numCorto(d.uSig, 3)})` : ""}. `}<span class="formula">objetivo = ${numP(d.retorno)} + 0,9·${numP(d.valorSig, 4)} = ${num(d.objetivo, 4)}</span>`
    : `<span class="formula">objetivo = ${numP(d.retorno)} + 0,9·${fila} = ${num(d.objetivo, 4)}</span>`;
  return enc + obj + `<br><span class="formula">Q̂(${ESTADOS_H[d.estado]}, ${DECISIONES_H[d.decision]}) ← ${numCorto(d.antes, 4)} + ${numCorto(d.alfa, 4)}·(${num(d.objetivo, 4)} − ${numP(d.antes, 4)}) = ${num(d.despues, 4)}</span>`;
}

function pintarTabla(d, fase) {
  const i = pos < 0 ? -1 : Math.floor(pos / 3);
  const Q = !d ? [[0, 0], [0, 0], [0, 0]] : fase === 2 ? d.Q : i > 0 ? dias[i - 1].Q : [[0, 0], [0, 0], [0, 0]];
  const filas = [`<thead><tr><th>Estado</th><th>usar</th><th>retirar</th><th>Q*(s, usar)</th><th>Voraz</th></tr></thead><tbody>`];
  for (let s = 0; s < 3; s++) {
    const g = Q[s][0] >= Q[s][1] ? 0 : 1;
    filas.push(`<tr><td>${ESTADOS_H[s]}</td>${[0, 1].map((a) => `<td class="${d && fase === 2 && d.estado === s && d.decision === a ? "celda-cambio" : ""}" style="${a === g ? "font-weight:700" : ""}">${num(Q[s][a], 3)}</td>`).join("")}` +
      `<td>${num(Q_ESTRELLA_H[s][0], 3)}</td><td>${DECISIONES_H[g]}</td></tr>`);
  }
  $("tabla-q").innerHTML = filas.join("") + "</tbody>";
}

function pintarVoraz(completas) {
  const cont = $("g-voraz");
  cont.replaceChildren();
  cont.classList.add("grafico");
  const n = Math.max(completas, 1), mostrar = Math.min(n, 200), desde = n - mostrar;
  const ancho = Math.max(260, cont.clientWidth || 600), m = {izq: 24, der: 6, arr: 4, aba: 18}, filaAlto = 16;
  const alto = m.arr + m.aba + 3 * filaAlto, celda = (ancho - m.izq - m.der) / Math.max(mostrar, 20);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto}, cont);
  for (let s = 0; s < 3; s++) {
    el("text", {x: m.izq - 6, y: m.arr + filaAlto * (s + 0.5) + 4, "text-anchor": "end", class: "marca"}, svg).textContent = ESTADOS_H[s];
    for (let k = 0; k < mostrar && completas > 0; k++) {
      const Q = res.historia[desde + k][s];
      el("rect", {x: m.izq + k * celda, y: m.arr + filaAlto * s + 1, width: Math.max(celda - (celda > 4 ? 1 : 0), 0.6), height: filaAlto - 2, fill: Q[0] >= Q[1] ? COLOR_USAR : COLOR_RETIRAR}, svg);
    }
  }
  el("text", {x: m.izq, y: alto - 4, class: "marca"}, svg).textContent = completas ? `herramienta ${desde + 1}` : "";
  el("text", {x: ancho - m.der, y: alto - 4, "text-anchor": "end", class: "marca"}, svg).textContent = completas ? `herramienta ${completas}` : "";
}

function pintarQ(completas) {
  const paso = Math.max(1, Math.floor(completas / 400)), xMax = Math.max(10, completas), series = [];
  for (let s = 0; s < 3; s++) {
    const puntos = [[0, 0]];
    for (let k = 0; k < completas; k += paso) puntos.push([k + 1, res.historia[k][s][0]]);
    if (completas) puntos.push([completas, res.historia[completas - 1][s][0]]);
    series.push({nombre: `Q̂(${ESTADOS_H[s]}, usar)`, color: COLORES_E[s], puntos});
  }
  for (let s = 0; s < 3; s++) series.push({nombre: `Q* ${ESTADOS_H[s]}`, color: COLORES_E[s], guion: "4 4", ancho: 1.2, puntos: [[0, Q_ESTRELLA_H[s][0]], [xMax, Q_ESTRELLA_H[s][0]]]});
  graficoLineas($("g-q"), {series, alto: 220, x: {etiqueta: "herramientas", dominio: [0, xMax]}, y: {etiqueta: "Q̂(s, usar)"}, formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 0)});
  $("nota-q").innerHTML = metodo === "q"
    ? `Las líneas punteadas son los valores de Q*, calculados con el modelo. Q-learning aprende Q* aunque decida al azar (ε = 1), porque su objetivo supone que mañana se decide lo mejor.`
    : `Las líneas punteadas son Q*. SARSA aprende el valor de la política que ejecuta: con ε grande, su tabla queda lejos de Q*; con ε = 1 aprende el valor de decidir al azar.`;
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
function fijar(ids, activo) { ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo)); }
$("metodo-q").addEventListener("click", () => { metodo = "q"; fijar(["metodo-q", "metodo-s"], "metodo-q"); recalcular(); });
$("metodo-s").addEventListener("click", () => { metodo = "sarsa"; fijar(["metodo-q", "metodo-s"], "metodo-s"); recalcular(); });
for (const id of ["epsilon", "paso", "episodios", "semilla"]) $(id).addEventListener("change", recalcular);
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; recalcular(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); pos = -1; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => saltar(10));
$("mas100").addEventListener("click", () => saltar(100));
$("mas1000").addEventListener("click", () => saltar(1000));
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-dia"], f ? "por-fase" : "por-dia"); if (!f && pos >= 0) { pos = Math.floor(pos / 3) * 3 + 2; pintar(); } };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-dia").addEventListener("click", () => fijarModo(false));
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${VELOCIDADES[$("velocidad").value]} pasos por segundo`; };
$("velocidad").addEventListener("input", () => { mostrarVelocidad(); if (reloj) { detener(); reproducir(); } });
document.addEventListener("keydown", (ev) => {
  if (ev.target.tagName === "INPUT" || ev.target.tagName === "SELECT") return;
  if (ev.key === "ArrowRight") { detener(); adelante(); pintar(); ev.preventDefault(); }
  else if (ev.key === "ArrowLeft") { detener(); atras(); pintar(); ev.preventDefault(); }
  else if (ev.key === " ") { reproducir(); ev.preventDefault(); }
});
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; armarFlujo(); pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";
void GAMMA_H;

mostrarVelocidad();
armarFlujo();
recalcular();
avisarAltura();
