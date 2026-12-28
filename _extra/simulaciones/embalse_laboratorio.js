// embalse_laboratorio.js — «Laboratorio: el embalse, la política óptima frente a otra» (capítulo 5, ejemplo 2).
import {generador, num, numCorto, avisarAltura} from "./comun.js";
import {induccionHaciaAtras, evaluarPolitica, modeloEmbalse, politicaMiope, simularEmbalse, valorDelAgua, vectorValido, EMBALSE} from "./mdp.js";
import {editorVector} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo, histograma} from "./dibujos.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const AZUL = "#2a78d6", NARANJA = "#eb6834", VERDE = "#1baf7a", AMARILLO = "#eda100", GRIS = "#52514e";
const FONDO = ["#f6f7f9", "#dbe8f8", "#bcd4f2", "#94b9ea"];
const VELOCIDAD = 2.5;

const CODIGO = [
  "def simular_embalse(politica, nivel_inicial, n_sim):",
  "    ingresos = np.zeros(n_sim)",
  "    vertido = np.zeros(n_sim)",
  "    for k in range(n_sim):",
  "        s = nivel_inicial",
  "        for t in range(SEMANAS):",
  "            a = politica[t, s]",
  "            ingresos[k] += precios[t] * a",
  "            i = np.random.choice(3, p=aportes[t])",
  "            vertido[k] += max(s - a + i - CAPACIDAD, 0)",
  "            s = min(s - a + i, CAPACIDAD)",
  "        ingresos[k] += VALOR_FINAL * s",
  "    return ingresos, vertido",
];
const CODIGO_EVAL = [
  "def evaluar_politica(matrices, retornos, contorno, politica, gamma=1.0):",
  "    '''V^pi con la recursión hacia atrás para una política fija politica[epoca, estado].'''",
  "    numero_epocas, numero_estados, _ = retornos.shape",
  "    V = np.zeros((numero_epocas + 1, numero_estados))",
  "    V[numero_epocas] = contorno",
  "    for epoca in range(numero_epocas - 1, -1, -1):",
  "        for estado in range(numero_estados):",
  "            a = politica[epoca, estado]",
  "            continuacion = 0.0",
  "            for siguiente in range(numero_estados):",
  "                continuacion += matrices[epoca][a][estado, siguiente] * V[epoca + 1, siguiente]",
  "            V[epoca, estado] = retornos[epoca, estado, a] + gamma * continuacion",
  "    return V",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "simular_embalse(politica, nivel_inicial, n_sim)", lineas: [0], formula: "Entran la política π<sub>t</sub>(s), el nivel inicial y el número de temporadas; salen el ingreso y el agua vertida de cada una"},
  {id: "ceros", tipo: "proceso", texto: "ingresos ← 0; vertido ← 0", lineas: [1, 2], formula: "un acumulador por temporada"},
  {id: "temporada", tipo: "ciclo", texto: "¿queda temporada k?", lineas: [3], formula: "aquí n_sim = 1: una sola temporada",
    cuerpo: [
      {id: "s0", tipo: "proceso", texto: "s ← nivel_inicial", lineas: [4], formula: "s<sub>1</sub>, el nivel al comenzar"},
      {id: "semana", tipo: "ciclo", texto: "¿queda semana t?", lineas: [5], formula: "t = 1, 2, 3, 4",
        cuerpo: [
          {id: "decide", tipo: "proceso", texto: "a ← politica[t, s]", lineas: [6], formula: "a<sub>t</sub> = π<sub>t</sub>(s<sub>t</sub>): la política dice cuánto turbinar"},
          {id: "ingreso", tipo: "proceso", texto: "ingresos += precio[t] · a", lineas: [7], formula: "r<sub>t</sub>(s, a) = p<sub>t</sub> · a"},
          {id: "sorteo", tipo: "proceso", texto: "i ← sortear el aporte con U", lineas: [8], formula: "el primer i con U &lt; P(aporte ≤ i)"},
          {id: "vierte", tipo: "proceso", texto: "vertido += máx(s − a + i − 3, 0)", lineas: [9], formula: "lo que no cabe en el embalse se pierde"},
          {id: "nivel", tipo: "proceso", texto: "s ← mín(s − a + i, 3)", lineas: [10], formula: "s<sub>t+1</sub> = mín(s<sub>t</sub> − a<sub>t</sub> + aporte, 3)"},
        ]},
      {id: "final", tipo: "proceso", texto: "ingresos += valor final · s", lineas: [11], formula: "g(s<sub>5</sub>): el agua que queda vale por unidad"},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver ingresos, vertido", lineas: [12], formula: "los ingresos ya incluyen el valor del agua final"},
];

let datos = null, mod = null, opt = null, polOtra = null, Vopt = null, Votra = null, valido = true, inicial = 3;
let flujo = null, traza = [], k = 0, reloj = null, porLinea = true, simA = null, simB = null;

function datosIniciales() { return {lluvia: [...EMBALSE.lluvia], seca: [...EMBALSE.seca], precios: [...EMBALSE.precios], valorFinal: EMBALSE.valorFinal}; }
const esPropia = () => $("otra-politica").value === "propia";
const nombreOtra = () => (esPropia() ? "Mi política" : "Miope");
const laOtra = () => (esPropia() ? "su política" : "la miope");

// ----------------------------------------------------------------------
// 1. Las dos políticas
// ----------------------------------------------------------------------
function tablaPolitica(pol, V, titulo, editable) {
  let h = `<div class="nota" style="margin:0 0 2px"><b>${titulo}</b>: unidades que se turbinan, π<sub>t</sub>(s), y debajo V<sub>t</sub>(s).${editable ? " Haga clic en una casilla para cambiar la decisión." : ""}</div>` +
    `<table class="tabla-traza compacta"><thead><tr><th>nivel s</th>${[1, 2, 3, 4].map((t) => `<th>semana ${t}<br><span class="gris">precio ${numCorto(datos.precios[t - 1], 1)}</span></th>`).join("")}</tr></thead><tbody>`;
  for (let s = 0; s <= 3; s++) {
    h += `<tr><td>${s}</td>` + [0, 1, 2, 3].map((t) => `<td style="background:${FONDO[pol[t][s]]};${editable ? "cursor:pointer" : ""}" ${editable ? `data-t="${t}" data-s="${s}" class="editable"` : ""}><b>${pol[t][s]}</b><br>${num(V[t][s], 1)}</td>`).join("") + "</tr>";
  }
  return h + "</tbody></table>";
}
function pintarPoliticas() {
  $("pol-optima").innerHTML = tablaPolitica(opt.politica, Vopt, "Óptima", false);
  $("pol-otra").innerHTML = tablaPolitica(polOtra, Votra, nombreOtra(), esPropia());
  for (const c of $("pol-otra").querySelectorAll(".editable")) c.addEventListener("click", () => {
    const t = Number(c.dataset.t), s = Number(c.dataset.s);
    polOtra[t][s] = (polOtra[t][s] + 1) % (s + 1);
    evaluar(); pintarTodo();
  });
  const va = valorDelAgua(Vopt, mod.matrices), precio = [];
  datos.precios.forEach((p, t) => { precio.push([t + 0.6, p]); precio.push([t + 1.4, p]); });
  graficoLineas($("g-agua"), {series: [...va.map((f, s) => ({nombre: `Guardar la unidad ${s + 1}`, color: [AZUL, NARANJA, VERDE][s], puntos: f.map((v, t) => [t + 1, v])})),
    {nombre: "Precio", color: GRIS, guion: "5 4", ancho: 1.5, puntos: precio}],
  x: {etiqueta: "semana", dominio: [0.5, 4.5]}, y: {etiqueta: "Valor de guardar cada unidad de agua, W_t(y) − W_t(y − 1)"}, formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => numCorto(v, 1), alto: 210});
  const a = Vopt[0][inicial], b = Votra[0][inicial], dif = a - b;
  $("comparacion").innerHTML = enc(`Desde el nivel ${inicial}`) + `La política óptima vale V<sub>1</sub>(${inicial}) = ${num(a, 2)} y ${laOtra()}, ${num(b, 2)}` +
    (Math.abs(dif) < 1e-9 ? ": valen lo mismo." : `: la óptima gana ${num(dif, 2)}${Math.abs(b) > 1e-9 ? ` (${num((100 * dif) / Math.abs(b), 1)} %)` : ""}.`) +
    ` La gráfica dice cuánto vale guardar cada unidad: en una semana se turbina una unidad cuando el precio la paga. ` +
    (esPropia() ? "Su política no puede valer más que la óptima: la inducción hacia atrás escoge en cada casilla la mejor decisión dado lo que viene." : "La miope vende todo de inmediato, sin mirar que el agua vale más en las semanas secas.");
}
function evaluar() {
  Votra = evaluarPolitica(mod.matrices, mod.retornos, mod.contorno, polOtra);
}

// ----------------------------------------------------------------------
// 2. Una temporada, semana por semana
// ----------------------------------------------------------------------
const leerSemilla = (id) => Math.max(Math.round(Number($(id).value) || 1), 1);
function armarTraza() {
  // Los mismos U para las dos políticas: se guardan y se reparten
  const azar = generador(leerSemilla("semilla")), us = [0, 1, 2, 3].map(() => azar());
  const deLista = () => { let j = 0; return () => us[j++]; };
  simA = simularEmbalse(opt.politica, inicial, deLista(), mod);
  simB = simularEmbalse(polOtra, inicial, deLista(), mod);
  const t = [{id: "inicio"}, {id: "ceros"}, {id: "temporada", sigue: true}, {id: "s0"}];
  for (let w = 0; w < 4; w++) {
    t.push({id: "semana", w, sigue: true}); t.push({id: "decide", w}); t.push({id: "ingreso", w}); t.push({id: "sorteo", w}); t.push({id: "vierte", w}); t.push({id: "nivel", w});
  }
  t.push({id: "semana", w: 4, sigue: false}); t.push({id: "final"}); t.push({id: "temporada", sigue: false}); t.push({id: "fin"});
  return t;
}
const ultimo = () => traza.length - 1;
function adelante() {
  if (k >= ultimo()) return false;
  if (porLinea) { k++; return true; }
  let j = k + 1;
  while (j < ultimo() && traza[j].id !== "nivel" && traza[j].id !== "final") j++;
  k = j; return true;
}
function atras() {
  if (k <= 0) return false;
  if (porLinea) { k--; return true; }
  let j = k - 1;
  while (j > 0 && traza[j].id !== "nivel") j--;
  k = j; return true;
}
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (k >= ultimo()) k = 0;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintarPaso(); }, 1000 / VELOCIDAD);
}
/** Estado de una simulación hasta el paso actual: ingreso, vertido y nivel. */
function hasta(sim, paso) {
  const w = paso.w === undefined ? (["final", "fin"].includes(paso.id) || (paso.id === "temporada" && !paso.sigue) ? 4 : -1) : paso.w;
  const orden = ["semana", "decide", "ingreso", "sorteo", "vierte", "nivel"], fase = orden.indexOf(paso.id);
  let ingreso = 0, vertido = 0, s = inicial;
  for (let x = 0; x < Math.min(w, 4); x++) { ingreso += sim.semanas[x].ingreso; vertido += sim.semanas[x].vertido; s = sim.semanas[x].siguiente; }
  if (w >= 0 && w < 4) {
    const sm = sim.semanas[w];
    if (fase >= 2) ingreso += sm.ingreso;
    if (fase >= 4) vertido += sm.vertido;
    if (fase >= 5) s = sm.siguiente;
  }
  const conFinal = paso.id === "fin" || (paso.id === "temporada" && !paso.sigue) || (paso.id === "final");
  if (conFinal) ingreso += datos.valorFinal * sim.final;
  return {ingreso, vertido, s};
}
function pintarPaso() {
  const paso = traza[k], w = paso.w;
  $("atras").disabled = k <= 0; $("adelante").disabled = k >= ultimo();
  const A = hasta(simA, paso), B = hasta(simB, paso);
  $("i-t").textContent = w !== undefined && w < 4 ? w + 1 : "—";
  $("i-t-det").textContent = w !== undefined && w < 4 ? `t = ${w} en el código; ${w < EMBALSE.semanasLluvia ? "lluvia" : "seca"}` : "";
  $("i-ing").innerHTML = `${num(A.ingreso, 0)} <span style="font-size:0.8em;color:var(--tinta-2)">vs</span> ${num(B.ingreso, 0)}`;
  $("i-ing-det").textContent = `óptima vs ${nombreOtra().toLowerCase()}${["final", "fin"].includes(paso.id) || (paso.id === "temporada" && !paso.sigue) ? ", con el agua final" : ""}`;
  // Barra del sorteo
  if (w !== undefined && w < 4 && ["sorteo", "vierte", "nivel"].includes(paso.id)) {
    const u = simA.semanas[w].u;
    barraSorteo($("barra"), {etiquetas: ["aporte 0", "aporte 1", "aporte 2"], probabilidades: mod.aportes[w], colores: [NARANJA, AZUL, VERDE], u, elegido: simA.semanas[w].aporte, alto: 84});
  } else if (w !== undefined && w < 4) {
    barraSorteo($("barra"), {etiquetas: ["aporte 0", "aporte 1", "aporte 2"], probabilidades: mod.aportes[w], colores: [NARANJA, AZUL, VERDE], alto: 84});
  } else $("barra").replaceChildren();
  // Nivel del embalse semana a semana
  const nivelHasta = (sim, P) => { const pts = [[1, inicial]]; const n = P.w === undefined ? (["final", "fin"].includes(P.id) || (P.id === "temporada" && !P.sigue) ? 4 : 0) : P.id === "nivel" ? P.w + 1 : P.w; for (let x = 0; x < n; x++) pts.push([x + 2, sim.semanas[x].siguiente]); return pts; };
  graficoLineas($("g-nivel"), {series: [{nombre: "Óptima", color: AZUL, puntos: nivelHasta(simA, paso)}, {nombre: nombreOtra(), color: NARANJA, guion: "6 4", puntos: nivelHasta(simB, paso)}],
    x: {etiqueta: "comienzo de la semana (5 = al final)", dominio: [1, 5]}, y: {etiqueta: "Nivel del embalse", dominio: [-0.2, 3.2]}, formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => (Number.isInteger(v) ? String(v) : ""), alto: 170, cursor: false});
  // Tabla de las semanas
  const filas = [0, 1, 2, 3].map((x) => {
    const visible = w === undefined ? ["final", "fin"].includes(paso.id) || (paso.id === "temporada" && !paso.sigue) : x < w || (x === w && paso.id === "nivel");
    const a = simA.semanas[x], b = simB.semanas[x], act = x === w ? "actual" : "";
    const celda = (m) => `${m.s} → ${m.siguiente}<br><span class="gris">turbina ${m.a}${m.vertido ? `, vierte ${m.vertido}` : ""}</span>`;
    if (!visible) return `<tr class="${act}"><td>${x + 1}</td><td class="gris" colspan="4">${x === w ? "en curso" : ""}</td></tr>`;
    return `<tr class="${act}"><td>${x + 1}</td><td>${numCorto(a.u, 3)}</td><td>${a.aporte}</td><td>${celda(a)}</td><td>${celda(b)}</td></tr>`;
  }).join("");
  $("tabla-semanas").innerHTML = `<table class="tabla-traza compacta" style="margin-top:6px"><thead><tr><th>semana</th><th>U</th><th>aporte</th><th>nivel, óptima</th><th>nivel, ${nombreOtra().toLowerCase()}</th></tr></thead><tbody>${filas}</tbody></table>`;
  flujo.activar(paso.id, valores(paso, A, B));
  $("narracion").innerHTML = narrar(paso, A, B);
}
function valores(paso, A, B) {
  const w = paso.w, sa = w !== undefined && w < 4 ? simA.semanas[w] : null, sb = w !== undefined && w < 4 ? simB.semanas[w] : null;
  switch (paso.id) {
    case "inicio": return `nivel_inicial = ${inicial}, n_sim = 1`;
    case "ceros": return "ingresos = [0.], vertido = [0.]";
    case "temporada": return paso.sigue ? "k = 0" : "terminó la única temporada";
    case "s0": return `s = ${inicial}`;
    case "semana": return paso.sigue ? `t = ${w} (semana ${w + 1}); s = ${sa.s} y ${sb.s}` : "terminaron las 4 semanas";
    case "decide": return `óptima: a = politica[${w}, ${sa.s}] = ${sa.a}; ${nombreOtra().toLowerCase()}: a = politica[${w}, ${sb.s}] = ${sb.a}`;
    case "ingreso": return `óptima: ingresos += ${numCorto(datos.precios[w], 2)} · ${sa.a} = ${numCorto(sa.ingreso, 2)} → ${num(A.ingreso, 2)}; ${nombreOtra().toLowerCase()}: += ${numCorto(sb.ingreso, 2)} → ${num(B.ingreso, 2)}`;
    case "sorteo": return `U = ${numCorto(sa.u, 4)}: i = ${sa.aporte} (el mismo para las dos)`;
    case "vierte": return `óptima: máx(${sa.s} − ${sa.a} + ${sa.aporte} − 3, 0) = ${sa.vertido}; ${nombreOtra().toLowerCase()}: máx(${sb.s} − ${sb.a} + ${sb.aporte} − 3, 0) = ${sb.vertido}`;
    case "nivel": return `óptima: s = mín(${sa.s} − ${sa.a} + ${sa.aporte}, 3) = ${sa.siguiente}; ${nombreOtra().toLowerCase()}: s = ${sb.siguiente}`;
    case "final": return `óptima: += ${numCorto(datos.valorFinal, 2)} · ${simA.final}; ${nombreOtra().toLowerCase()}: += ${numCorto(datos.valorFinal, 2)} · ${simB.final}`;
    default: return `óptima: (${num(simA.ingresos, 2)}, ${simA.vertido}); ${nombreOtra().toLowerCase()}: (${num(simB.ingresos, 2)}, ${simB.vertido})`;
  }
}
function narrar(paso, A, B) {
  const w = paso.w, sa = w !== undefined && w < 4 ? simA.semanas[w] : null, sb = w !== undefined && w < 4 ? simB.semanas[w] : null, otra = nombreOtra().toLowerCase();
  switch (paso.id) {
    case "inicio": return enc("La función") + "Simula temporadas del embalse con una política fija. Las decisiones salen de la tabla de la política; el azar está solo en el aporte de agua.";
    case "ceros": return enc("Acumuladores") + "Un ingreso y un vertimiento por temporada, que empiezan en cero.";
    case "temporada": return paso.sigue ? enc("La temporada") + "Con n_sim = 1 el ciclo de temporadas da una sola vuelta." : enc("Terminó") + "No hay más temporadas.";
    case "s0": return enc("Nivel inicial") + `Las dos políticas empiezan con el embalse en ${inicial}.`;
    case "semana": return paso.sigue ? enc(`Semana ${w + 1}`) + `Precio ${numCorto(datos.precios[w], 2)}, semana ${w < EMBALSE.semanasLluvia ? "de lluvia" : "seca"}. La óptima tiene el embalse en ${sa.s} y ${laOtra()}, en ${sb.s}.` : enc("Fin de las semanas") + "Falta sumar el valor del agua que quedó.";
    case "decide": return enc("La decisión") + `La óptima turbina ${sa.a} ${sa.a === 1 ? "unidad" : "unidades"}${sa.a < sa.s ? ` y guarda ${sa.s - sa.a}` : ""}; ${laOtra()} turbina ${sb.a}. No hay que pensar en este paso: la decisión ya está en la tabla.`;
    case "ingreso": return enc("El ingreso de la semana") + `Cada unidad turbinada se vende a ${numCorto(datos.precios[w], 2)}.`;
    case "sorteo": return enc("El aporte") + `Se sortea U = ${numCorto(sa.u, 3)} y cae en el tramo del aporte ${sa.aporte}. Las dos políticas reciben la misma agua.`;
    case "vierte": return enc("El vertimiento") + (sa.vertido || sb.vertido ? `Lo que no cabe se pierde: la óptima vierte ${sa.vertido} y ${laOtra()}, ${sb.vertido}.${sa.vertido > sb.vertido ? " Guardar agua tiene ese riesgo: si llueve más de lo esperado, el embalse se rebosa." : ""}` : "El agua cabe en el embalse: no se vierte nada.");
    case "nivel": return enc("El nivel de la semana siguiente") + `La óptima queda en ${sa.siguiente} y ${laOtra()}, en ${sb.siguiente}.`;
    case "final": return enc("El agua que queda") + `Cada unidad vale ${numCorto(datos.valorFinal, 2)}: la óptima termina con ${simA.final} y ${laOtra()} con ${simB.final}.`;
    default: return enc("Resultado") + `En esta temporada la óptima obtuvo ${num(simA.ingresos, 2)} y ${laOtra()}, ${num(simB.ingresos, 2)}${simA.ingresos < simB.ingresos ? ". Esta vez ganó la otra: la óptima maximiza el valor esperado, no el de cada temporada; vea la sección 3." : "."}`;
  }
}

// ----------------------------------------------------------------------
// 3. Muchas temporadas
// ----------------------------------------------------------------------
function pintarMuchas() {
  const n = Number($("temporadas").value), azar = generador(leerSemilla("semilla-muchas"));
  const ia = new Float64Array(n), ib = new Float64Array(n);
  let va = 0, vb = 0, ra = 0, rb = 0;
  for (let j = 0; j < n; j++) {
    const us = [azar(), azar(), azar(), azar()];
    const f = () => { let q = 0; return () => us[q++]; };
    const a = simularEmbalse(opt.politica, inicial, f(), mod), b = simularEmbalse(polOtra, inicial, f(), mod);
    ia[j] = a.ingresos; ib[j] = b.ingresos; va += a.vertido; vb += b.vertido;
    if (a.vertido > 0) ra++; if (b.vertido > 0) rb++;
  }
  const media = (x) => x.reduce((s, v) => s + v, 0) / x.length;
  const de = (x, m) => Math.sqrt(x.reduce((s, v) => s + (v - m) ** 2, 0) / (x.length - 1));
  const ma = media(ia), mb = media(ib), lo = Math.min(...ia, ...ib), hi = Math.max(...ia, ...ib);
  let gana = 0;
  for (let j = 0; j < n; j++) if (ia[j] > ib[j] + 1e-9) gana++;
  histograma($("h-optima"), {valores: [...ia], cajas: 24, dominio: [lo, hi], etiquetaX: "ingreso de la temporada, óptima", referencias: [{x: Vopt[0][inicial], texto: "V₁ exacto", color: AZUL}], formatoX: (v) => num(v, 0)});
  histograma($("h-otra"), {valores: [...ib], cajas: 24, dominio: [lo, hi], etiquetaX: `ingreso de la temporada, ${nombreOtra().toLowerCase()}`, referencias: [{x: Votra[0][inicial], texto: "V₁ exacto", color: NARANJA}], formatoX: (v) => num(v, 0)});
  const fila = (nom, m, d, V, vert, r) => `<tr><td>${nom}</td><td>${num(m, 2)}</td><td>± ${num((1.96 * d) / Math.sqrt(n), 2)}</td><td>${num(V, 2)}</td><td>${num(vert / n, 3)}</td><td>${num((100 * r) / n, 1)} %</td></tr>`;
  $("tabla-muchas").innerHTML = `<table class="tabla-config"><thead><tr><th>Política</th><th>Ingreso medio simulado</th><th>Margen (95 %)</th><th>Valor exacto V<sub>1</sub>(${inicial})</th><th>Agua vertida media</th><th>Temporadas con vertimiento</th></tr></thead><tbody>` +
    fila("Óptima", ma, de(ia, ma), Vopt[0][inicial], va, ra) + fila(nombreOtra(), mb, de(ib, mb), Votra[0][inicial], vb, rb) + "</tbody></table>";
  $("nota-muchas").innerHTML = `Con los mismos aportes, la óptima obtuvo más que ${laOtra()} en ${num((100 * gana) / n, 1)} % de las temporadas. El promedio simulado se acerca al valor exacto de <code>evaluar_politica</code> a medida que aumentan las temporadas.`;
}

// ----------------------------------------------------------------------
// Recalcular y controles
// ----------------------------------------------------------------------
function armarFlujo() { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); }
function rehacerTemporada() { detener(); traza = armarTraza(); k = 0; pintarPaso(); }
function pintarTodo() {
  pintarPoliticas();
  traza = armarTraza(); if (k > ultimo()) k = 0; pintarPaso();
  pintarMuchas();
}
function recalcular(reiniciarPropia = false) {
  detener();
  valido = vectorValido(datos.lluvia) && vectorValido(datos.seca);
  if (!valido) {
    for (const id of ["pol-optima", "pol-otra", "g-agua", "barra", "g-nivel", "tabla-semanas", "h-optima", "h-otra", "tabla-muchas"]) $(id).replaceChildren();
    $("comparacion").innerHTML = enc("Las probabilidades no suman 1") + "Corrija la distribución del aporte o use «normalizar».";
    return;
  }
  mod = modeloEmbalse(datos);
  opt = induccionHaciaAtras(mod.matrices, mod.retornos, mod.contorno);
  Vopt = opt.V;
  if (!esPropia()) polOtra = politicaMiope(4);
  else if (reiniciarPropia || !polOtra) polOtra = opt.politica.map((f) => [...f]);
  evaluar();
  k = 0;
  pintarTodo();
}
function construirControles() {
  editorVector($("ed-lluvia"), {p: datos.lluvia, etiquetas: ["0", "1", "2"], alCambiar: (v) => { datos.lluvia = v; recalcular(); }});
  editorVector($("ed-seca"), {p: datos.seca, etiquetas: ["0", "1", "2"], alCambiar: (v) => { datos.seca = v; recalcular(); }});
  $("precios").innerHTML = [0, 1, 2, 3].map((t) => `<div class="control" style="min-width:130px"><label for="p${t}">Precio semana ${t + 1}: <span class="valor" id="p${t}-valor"></span></label><input type="range" id="p${t}" min="0" max="120" step="5" value="${datos.precios[t]}"></div>`).join("");
  [0, 1, 2, 3].forEach((t) => {
    const e = $(`p${t}`), mostrar = () => { $(`p${t}-valor`).textContent = e.value; };
    mostrar();
    e.addEventListener("input", mostrar);
    e.addEventListener("change", () => { datos.precios[t] = Number(e.value); recalcular(); });
  });
  $("final").value = datos.valorFinal; $("final-valor").textContent = datos.valorFinal;
}
function cargar() { datos = datosIniciales(); polOtra = null; construirControles(); recalcular(true); }

$("final").addEventListener("input", () => { $("final-valor").textContent = $("final").value; });
$("final").addEventListener("change", () => { datos.valorFinal = Number($("final").value); recalcular(); });
$("inicial").addEventListener("change", () => { inicial = Number($("inicial").value); if (valido) pintarTodo(); });
$("otra-politica").addEventListener("change", () => recalcular(true));
$("restaurar").addEventListener("click", cargar);
$("semilla").addEventListener("change", () => { if (valido) rehacerTemporada(); });
$("otra").addEventListener("click", () => { $("semilla").value = leerSemilla("semilla") + 1; if (valido) rehacerTemporada(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintarPaso(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintarPaso(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarPaso(); });
$("reproducir").addEventListener("click", reproducir);
const fijarModo = (l) => { porLinea = l; $("por-linea").setAttribute("aria-pressed", l); $("por-semana").setAttribute("aria-pressed", !l); };
$("por-linea").addEventListener("click", () => fijarModo(true));
$("por-semana").addEventListener("click", () => fijarModo(false));
for (const id of ["temporadas", "semilla-muchas"]) $(id).addEventListener("change", () => { if (valido) pintarMuchas(); });
$("otra-muchas").addEventListener("click", () => { $("semilla-muchas").value = leerSemilla("semilla-muchas") + 1; if (valido) pintarMuchas(); });
$("codigo-eval").innerHTML = `<ol class="seudocodigo codigo-py">${CODIGO_EVAL.map((l) => `<li>${l.replace(/&/g, "&amp;").replace(/</g, "&lt;") || " "}</li>`).join("")}</ol>`;
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valido || !mod) return;
  anchoPrevio = window.innerWidth;
  armarFlujo(); pintarTodo();
});
if (window.parent === window) $("abrir").style.display = "none";

armarFlujo();
cargar();
avisarAltura();
