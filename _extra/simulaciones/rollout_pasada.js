// rollout_pasada.js — página «Rollout por simulación, trayectoria por trayectoria» (capítulo 8, ejemplo 3).
import {generador, fuenteUniformes, num, numCorto, avisarAltura} from "./comun.js";
import {PROB_DEMANDA} from "./mc_td.js";
import {ESTADOS_2, ACCIONES_2, texto2, factible2, POLITICA_BASE_2, rolloutSimulado, simularTrayectoria, referencias2, qVentana, indice2} from "./hr_rollout.js";
import {graficoLineas} from "./graficos.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const FASES = ["sorteo", "simulación", "promedios"];
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];

const CODIGO = [
  "def simular_retorno(estado, accion, demandas, gamma=GAMMA):",
  "    '''Retorno descontado medio de M trayectorias: decisión `accion` hoy y política base después.'''",
  "    M, H, _ = demandas.shape",
  "    s1 = np.full(M, estado[0])",
  "    s2 = np.full(M, estado[1])",
  "    a1 = np.full(M, accion[0])",
  "    a2 = np.full(M, accion[1])",
  "    retorno = np.zeros(M)",
  "    for k in range(H):",
  "        if k > 0:                                    # desde el segundo día, política base",
  "            a1 = np.where(s1 == 0, CAP2, 0)",
  "            a2 = np.where(s2 == 0, CAP2, 0)",
  "        y1, y2 = s1 + a1, s2 + a2",
  "        d1, d2 = demandas[:, k, 0], demandas[:, k, 1]",
  "        retorno -= gamma**k * costo_dia(y1, y2, a1 + a2, d1, d2)",
  "        s1, s2 = np.maximum(y1 - d1, 0), np.maximum(y2 - d2, 0)",
  "    return retorno.mean()",
  "",
  "def rollout_simulado(estado, M, H, comunes=True):",
  "    '''Decisión del rollout por simulación en un estado.'''",
  "    demandas = np.random.choice(3, size=(M, H, 2), p=prob_demanda)",
  "    mejor, mejor_valor = None, -np.inf",
  "    for accion in acciones_2:",
  "        if estado[0] + accion[0] > CAP2 or estado[1] + accion[1] > CAP2:",
  "            continue",
  "        if not comunes:",
  "            demandas = np.random.choice(3, size=(M, H, 2), p=prob_demanda)",
  "        valor = simular_retorno(estado, accion, demandas)",
  "        if valor > mejor_valor:",
  "            mejor, mejor_valor = accion, valor",
  "    return mejor",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "rollout_simulado(estado, M, H, comunes)", lineas: [18], formula: "Entran el estado de hoy, M trayectorias y H días; sale la decisión de hoy"},
  {id: "sorteo", tipo: "proceso", texto: "demandas ← sortear M × H × 2 demandas", lineas: [20], formula: "en cada trayectoria m y cada día, una demanda por producto: 0, 1 o 2 con probabilidades 0,3, 0,5 y 0,2"},
  {id: "mejor0", tipo: "proceso", texto: "mejor ← ninguna; mejor_valor ← −∞", lineas: [21], formula: "todavía no se ha probado ninguna decisión"},
  {id: "acciones", tipo: "ciclo", texto: "¿queda alguna decisión?", lineas: [22], formula: "cada pedido (a<sub>1</sub>, a<sub>2</sub>) posible",
    cuerpo: [
      {id: "factible", tipo: "si", texto: "¿se pasa de la capacidad?", lineas: [23], formula: "s<sub>i</sub> + a<sub>i</sub> ≤ 3 en los dos productos",
        entonces: [{id: "salta", tipo: "proceso", texto: "saltarla (continue)", lineas: [24], formula: "la decisión no es factible"}],
        sino: [
          {id: "comunes", tipo: "si", texto: "¿números independientes?", lineas: [25], formula: "con números comunes, todas las decisiones usan las mismas demandas",
            entonces: [{id: "otras", tipo: "proceso", texto: "demandas ← sortear otras", lineas: [26], formula: "cada decisión con sus propias demandas"}], sino: []},
          {id: "simula", tipo: "proceso", texto: "G ← simular cada trayectoria: día 1 con la decisión, días 2 a H con la base", lineas: [27, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15], formula: "G<sub>m</sub>(a) = −Σ<sub>k</sub> γ<sup>k</sup>·costo del día k + 1"},
          {id: "promedio", tipo: "proceso", texto: "valor ← promedio de G en las M trayectorias", lineas: [16, 27], formula: "Q̂(a) = (G<sub>1</sub>(a) + … + G<sub>M</sub>(a))/M"},
          {id: "compara", tipo: "si", texto: "¿valor > mejor_valor?", lineas: [28], formula: "se guarda la decisión con mayor Q̂",
            entonces: [{id: "guarda", tipo: "proceso", texto: "mejor ← accion; mejor_valor ← valor", lineas: [29], formula: "la mejor hasta ahora"}], sino: []},
        ]},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver mejor", lineas: [30], formula: "la decisión de hoy: argmax<sub>a</sub> Q̂(a)"},
];
let flujo = null;
const armarFlujo = () => { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); };
const COLORES = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"];
const COLORES_D = ["#d4dcf0", "#9fb6e6", "#5f86d6"];
/** Uniformes que dan las demandas del cálculo a mano: (1, 0) y (2, 1) en la trayectoria 1; (0, 1) y (1, 2) en la 2. */
const U_LIBRO_R = [0.55, 0.12, 0.88, 0.47, 0.21, 0.64, 0.36, 0.93];
const REF = referencias2();

let libro = true, comunes = true, porFase = true, reloj = null;
let par = null, ro = null, qVen = null, base = 0, stats = [];
let m = -1, fase = 2;

for (let s = 0; s < 16; s++) { const o = document.createElement("option"); o.value = s; o.textContent = texto2(ESTADOS_2[s]); $("estado").appendChild(o); }
$("estado").value = "1";

function leer() {
  return {
    estado: Number($("estado").value),
    M: Math.min(Math.max(Math.round(Number($("M").value) || 2), 1), 500),
    H: Math.min(Math.max(Math.round(Number($("H").value) || 2), 1), 60),
    semilla: Math.max(Math.round(Number($("semilla").value) || 1), 1),
  };
}

function recalcular() {
  detener();
  if (libro) {
    $("estado").value = "1"; $("M").value = "2"; $("H").value = "2";
    comunes = true; fijar(["comunes", "independientes"], "comunes");
  }
  for (const id of ["estado", "M", "H", "comunes", "independientes"]) $(id).disabled = libro;
  par = leer();
  const uniforme = libro ? fuenteUniformes(U_LIBRO_R, par.semilla) : generador(par.semilla);
  ro = rolloutSimulado(par.estado, par.M, par.H, comunes, uniforme);
  qVen = qVentana(par.estado, par.H);
  base = POLITICA_BASE_2[par.estado];
  calcularEstadisticas();
  // Decisión que se detalla
  const sel = $("detalle"), previo = sel.value === "" ? null : Number(sel.value);
  sel.replaceChildren();
  for (const a of ro.decisiones) { const o = document.createElement("option"); o.value = a; o.textContent = texto2(ACCIONES_2[a]) + (a === base ? " (base)" : ""); sel.appendChild(o); }
  sel.value = ro.decisiones.includes(previo) ? previo : base;
  m = -1; fase = 2;
  $("nota-fuente").innerHTML = libro
    ? "Con «Los del libro», el estado es (0, 1), hay M = 2 trayectorias de H = 2 días con números comunes y las demandas son las del cálculo a mano: (1, 0) y (2, 1) en la trayectoria 1, (0, 1) y (1, 2) en la 2. Para cambiar los parámetros, pase a «Con semilla»."
    : `Los números salen de un generador con semilla. ${comunes ? "Con números comunes, la trayectoria m usa las mismas demandas para todas las decisiones." : "Con números independientes, cada decisión sortea sus propias demandas."}`;
  pintar();
}

/** Promedios, desviaciones y diferencias con la base después de k trayectorias, para k = 1, …, M. */
function calcularEstadisticas() {
  stats = [];
  for (let k = 1; k <= par.M; k++) {
    const fila = {};
    for (const a of ro.decisiones) {
      const g = ro.trayectorias.slice(0, k).map((tr) => tr.G[a]);
      const media = g.reduce((x, y) => x + y, 0) / k;
      const varianza = k > 1 ? g.reduce((x, y) => x + (y - media) ** 2, 0) / (k - 1) : null;
      let dif = null, icDif = null;
      if (a !== base) {
        const gb = ro.trayectorias.slice(0, k).map((tr) => tr.G[base]);
        const mb = gb.reduce((x, y) => x + y, 0) / k;
        dif = media - mb;
        if (k > 1) {
          if (comunes) {
            const d = g.map((x, i) => x - gb[i]), vd = d.reduce((x, y) => x + (y - dif) ** 2, 0) / (k - 1);
            icDif = 1.96 * Math.sqrt(vd / k);
          } else {
            const vb = gb.reduce((x, y) => x + (y - mb) ** 2, 0) / (k - 1);
            icDif = 1.96 * Math.sqrt(varianza / k + vb / k);
          }
        }
      }
      fila[a] = {media, ic: varianza === null ? null : 1.96 * Math.sqrt(varianza / k), dif, icDif};
    }
    stats.push(fila);
  }
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const M = () => par.M;
function adelante() {
  if (m >= M() - 1 && fase === 2) return false;
  if (m < 0) { m = 0; fase = porFase ? 0 : 2; return true; }
  if (porFase && fase < 2) { fase++; return true; }
  m++; fase = porFase ? 0 : 2; return true;
}
function atras() {
  if (m < 0) return false;
  if (porFase && fase > 0) { fase--; return true; }
  if (m === 0) { m = -1; fase = 2; return true; }
  m--; fase = 2; return true;
}
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (m >= M() - 1 && fase === 2) { m = -1; fase = 2; }
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
const completas = () => (m < 0 ? 0 : fase === 2 ? m + 1 : m);
const mejorEn = (k) => { if (!k) return null; let b = null; for (const a of ro.decisiones) if (b === null || stats[k - 1][a].media > stats[k - 1][b].media) b = a; return b; };
let mejorVentana = null;

function pintar() {
  const k = completas(), detalle = Number($("detalle").value);
  mejorVentana = ro.decisiones.reduce((b, a) => (b === null || qVen[a] > qVen[b] ? a : b), null);
  const mejor = mejorEn(k);
  $("i-m").textContent = m < 0 ? "—" : `${m + 1} de ${M()}`;
  $("i-fase").textContent = m < 0 ? "antes de empezar" : FASES[fase];
  $("i-mejor").textContent = mejor === null ? "—" : texto2(ACCIONES_2[mejor]);
  $("i-exacta").textContent = `con el valor exacto de la ventana: ${texto2(ACCIONES_2[mejorVentana])}`;
  const final = m === M() - 1 && fase === 2;
  pintarFlujo(k, mejor, detalle, final);
  pintarSorteo(detalle);
  pintarTrayectoria(detalle);
  pintarDecisiones(k, mejor, detalle);
  $("narracion").innerHTML = narrar(k, mejor, detalle, final);
  pintarPromedios(k, mejor, detalle);
  pintarDemandas(detalle);
  $("atras").disabled = m < 0;
  $("adelante").disabled = m >= M() - 1 && fase === 2;
}

function pintarFlujo(k, mejor, detalle, final) {
  const dec = texto2(ACCIONES_2[detalle]);
  if (m < 0) { flujo.activar(["inicio", "mejor0"], `estado = ${texto2(ESTADOS_2[par.estado])}, M = ${par.M}, H = ${par.H}; ${ro.decisiones.length} decisiones factibles`); return; }
  if (fase === 0) {
    const ds = sorteoDe(detalle).demandas, mostrar = Math.min(par.H, 4);
    const lista = ds.slice(0, mostrar).map((d) => texto2(d)).join(", ") + (par.H > mostrar ? ", …" : "");
    flujo.activar(comunes ? "sorteo" : ["sorteo", "comunes", "otras"], `trayectoria ${m + 1}: demandas por día ${lista}${comunes ? "" : ` (las de ${dec})`}`);
    return;
  }
  if (fase === 1) {
    flujo.activar(["acciones", "factible", ...(comunes ? [] : ["comunes", "otras"]), "simula"], `trayectoria ${m + 1}: G = ${num(ro.trayectorias[m].G[detalle], 3)} con ${dec}`, "", "simula");
    return;
  }
  const st = stats[k - 1][detalle], ids = ["promedio", "compara"];
  if (final) ids.push("guarda", "fin");
  flujo.activar(ids, `con ${k} ${k === 1 ? "trayectoria" : "trayectorias"}: valor de ${dec} = ${num(st.media, 3)}; ` +
    (final ? `la decisión con mayor valor es ${texto2(ACCIONES_2[mejor])} y la función la devuelve` : `mejor hasta ahora: ${texto2(ACCIONES_2[mejor])}`), "", final ? ["promedio", "fin"] : ["promedio"]);
}

function sorteoDe(a) {
  const tr = ro.trayectorias[m];
  return comunes ? tr : tr.propias[a];
}

function pintarSorteo(detalle) {
  const etiquetas = ["D = 0", "D = 1", "D = 2"];
  if (m < 0) {
    barraSorteo($("barra1"), {etiquetas, probabilidades: PROB_DEMANDA, colores: COLORES_D});
    $("barra2").replaceChildren();
    $("nota-barra").innerHTML = "La demanda de cada producto es 0, 1 o 2 con probabilidades 0,3, 0,5 y 0,2. Cada día se sortean dos números U, uno por producto.";
    return;
  }
  const sorteo = sorteoDe(detalle), mostrar = Math.min(par.H, 8);
  const marcas1 = [], marcas2 = [];
  for (let k = 0; k < mostrar; k++) { marcas1.push({u: sorteo.uniformes[k][0], texto: `d${k + 1}`}); marcas2.push({u: sorteo.uniformes[k][1], texto: `d${k + 1}`}); }
  barraSorteo($("barra1"), {etiquetas, probabilidades: PROB_DEMANDA, colores: COLORES_D, marcas: marcas1, alto: 92});
  barraSorteo($("barra2"), {etiquetas, probabilidades: PROB_DEMANDA, colores: COLORES_D, marcas: marcas2, alto: 92});
  const lista = [];
  for (let k = 0; k < mostrar; k++) lista.push(`día ${k + 1}: U = (${numCorto(sorteo.uniformes[k][0], 3)}; ${numCorto(sorteo.uniformes[k][1], 3)}) → demanda ${texto2(sorteo.demandas[k])}`);
  $("nota-barra").innerHTML = `Arriba, los U del producto 1 (taladros); abajo, los del producto 2 (pulidoras). ` + lista.join("; ") + (par.H > mostrar ? `; … (${par.H} días en total)` : "") + "." +
    (comunes ? "" : ` Con números independientes, estas son las demandas de la decisión ${texto2(ACCIONES_2[detalle])}; cada decisión tiene las suyas.`);
}

function pintarTrayectoria(detalle) {
  if (m < 0 || fase < 1) {
    $("tabla-tray").innerHTML = `<tr><td colspan="6" style="text-align:left;color:var(--tinta-2)">${m < 0 ? "Todavía no hay trayectorias." : "La trayectoria se simula en el paso siguiente."}</td></tr>`;
    return;
  }
  const {dias} = simularTrayectoria(par.estado, detalle, sorteoDe(detalle).demandas);
  const mostrar = dias.slice(0, 12);
  $("tabla-tray").innerHTML = mostrar.map((d, k) => `<tr><td>${k + 1}</td><td>${texto2([d.s1, d.s2])}</td><td>${texto2([d.a1, d.a2])}</td><td>${texto2([d.d1, d.d2])}</td>` +
    `<td>${numCorto(d.costo)}</td><td>${num(d.G, 3)}</td></tr>`).join("") +
    (dias.length > 12 ? `<tr><td colspan="6" style="text-align:left;color:var(--tinta-2)">… ${dias.length - 12} días más; G final = ${num(dias[dias.length - 1].G, 3)}</td></tr>` : "");
}

function pintarDecisiones(k, mejor, detalle) {
  const filas = [];
  for (const a of ro.decisiones) {
    const st = k ? stats[k - 1][a] : null;
    const gAct = m >= 0 && fase >= 1 ? num(ro.trayectorias[m].G[a], 3) : "";
    const cls = [a === mejor ? "cambio" : "", a === detalle ? "actual" : ""].join(" ");
    filas.push(`<tr class="${cls}"><td>${texto2(ACCIONES_2[a])}${a === base ? " base" : ""}${a === mejor ? " ←" : ""}</td><td>${gAct}</td>` +
      `<td>${st ? num(st.media, 3) : ""}</td><td>${st && st.ic !== null ? num(st.ic, 2) : ""}</td>` +
      `<td>${a === base ? "—" : st ? num(st.dif, 2) + (st.icDif !== null ? " ± " + num(st.icDif, 2) : "") : ""}</td>` +
      `<td>${num(qVen[a], 3)}</td><td>${num(REF.Qbase[par.estado][a], 3)}</td></tr>`);
  }
  $("tabla-dec").innerHTML = filas.join("");
  $("nota-dec").innerHTML = `El valor exacto de la ventana es el valor esperado de los H = ${par.H} días (decisión hoy, base después, sin valor terminal), calculado con el modelo; es lo que Q̂ estima. ` +
    `Q<sup>π<sub>b</sub></sup> exacto sigue la base para siempre: el rollout exacto escoge en este estado ${texto2(ACCIONES_2[REF.rollout[par.estado]])}. ` +
    (comunes ? "Con números comunes, la diferencia con la base se calcula trayectoria por trayectoria, y su intervalo es mucho más estrecho que los de cada promedio."
      : "Con números independientes, el intervalo de la diferencia combina la variabilidad de las dos decisiones.");
}

function narrar(k, mejor, detalle, final) {
  if (m < 0) return `<span class="fase">Inicio</span>En el estado ${texto2(ESTADOS_2[par.estado])} hay ${ro.decisiones.length} decisiones factibles. La política base pediría ${texto2(ACCIONES_2[base])}. Cada decisión se probará en ${par.M} ${par.M === 1 ? "trayectoria" : "trayectorias"} de ${par.H} ${par.H === 1 ? "día" : "días"}.`;
  const enc = `<span class="fase">Trayectoria ${m + 1} · ${FASES[fase]}</span>`;
  if (fase === 0) return enc + (comunes ? `Se sortean las demandas de los ${par.H} días. Todas las decisiones van a enfrentar estas mismas demandas.` : `Cada decisión sortea sus propias demandas; arriba se ven las de ${texto2(ACCIONES_2[detalle])}.`);
  if (fase === 1) {
    const g = ro.trayectorias[m].G;
    return enc + `Cada decisión se simula: el primer día con ella y los demás con la base. Para ${texto2(ACCIONES_2[detalle])}${detalle === base ? ", la decisión de la base," : ""} el retorno descontado de esta trayectoria es ${num(g[detalle], 3)}` +
      (detalle === base ? "" : `; para la base, ${num(g[base], 3)}`) + `. La tabla de abajo trae el de todas.`;
  }
  const st = stats[k - 1];
  let txt = enc + `Con ${k} ${k === 1 ? "trayectoria" : "trayectorias"}, la decisión con mayor Q̂ es ${texto2(ACCIONES_2[mejor])} (${num(st[mejor].media, 3)}).`;
  if (final) {
    txt += ` El rollout por simulación decide <b>${texto2(ACCIONES_2[mejor])}</b>.` +
      (mejor === mejorVentana ? " Coincide con la que escogería el valor exacto de la ventana."
        : ` Con el valor exacto de la ventana, la mejor sería ${texto2(ACCIONES_2[mejorVentana])}, que vale ${num(qVen[mejorVentana], 3)} frente a ${num(qVen[mejor], 3)} de la escogida: ` +
          (qVen[mejorVentana] - qVen[mejor] < 0.5 ? `una diferencia de ${num(qVen[mejorVentana] - qVen[mejor], 3)}, demasiado pequeña para que ${par.M} ${par.M === 1 ? "trayectoria la separe" : "trayectorias la separen"} del ruido.` : "la muestra se equivocó por azar."));
  }
  return txt;
}

function pintarPromedios(k, mejor, detalle) {
  const mostrar = [];
  for (const a of [base, mejorVentana, mejor, detalle]) if (a !== null && !mostrar.includes(a)) mostrar.push(a);
  const series = mostrar.slice(0, 4).map((a, j) => {
    const puntos = [], banda = [];
    for (let i = 1; i <= k; i++) { const st = stats[i - 1][a]; puntos.push([i, st.media]); if (st.ic !== null) banda.push([i, st.media - st.ic, st.media + st.ic]); }
    return {nombre: texto2(ACCIONES_2[a]) + (a === base ? " (base)" : ""), color: COLORES[j], puntos, banda};
  });
  const xMax = Math.max(par.M, 2);
  mostrar.slice(0, 4).forEach((a, j) => series.push({nombre: `exacto ${texto2(ACCIONES_2[a])}`, color: COLORES[j], guion: "4 4", ancho: 1.2, puntos: [[1, qVen[a]], [xMax, qVen[a]]]}));
  graficoLineas($("g-promedios"), {series, alto: 230, x: {etiqueta: "trayectorias", dominio: [1, xMax]}, y: {etiqueta: "Q̂ promedio"},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 0)});
}

function pintarDemandas(detalle) {
  if (m < 0) { $("g-demandas").replaceChildren(); $("nota-demandas").textContent = ""; return; }
  const dem = sorteoDe(detalle).demandas;
  graficoLineas($("g-demandas"), {
    series: [{nombre: "Taladros", color: "#2a78d6", puntos: dem.map((d, k) => [k + 1, d[0]])}, {nombre: "Pulidoras", color: "#eb6834", puntos: dem.map((d, k) => [k + 1, d[1]]), guion: "4 3"}],
    alto: 170, x: {etiqueta: "día", dominio: [1, Math.max(par.H, 2)]}, y: {dominio: [-0.2, 2.2]}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0),
  });
  $("nota-demandas").textContent = `El camino aleatorio de la trayectoria ${m + 1}. Con otra semilla o en otra trayectoria, el camino cambia, y con él los retornos.`;
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
function fijar(ids, activo) { ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo)); }
for (const id of ["estado", "M", "H", "semilla"]) $(id).addEventListener("change", recalcular);
$("detalle").addEventListener("change", pintar);
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; recalcular(); });
$("comunes").addEventListener("click", () => { comunes = true; fijar(["comunes", "independientes"], "comunes"); recalcular(); });
$("independientes").addEventListener("click", () => { comunes = false; fijar(["comunes", "independientes"], "independientes"); recalcular(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); m = -1; fase = 2; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => { detener(); m = Math.min(m + 10, M() - 1); fase = 2; pintar(); });
$("final").addEventListener("click", () => { detener(); m = M() - 1; fase = 2; pintar(); });
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-tray"], f ? "por-fase" : "por-tray"); if (!f && m >= 0) { fase = 2; pintar(); } };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-tray").addEventListener("click", () => fijarModo(false));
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

mostrarVelocidad();
armarFlujo();
recalcular();
avisarAltura();
