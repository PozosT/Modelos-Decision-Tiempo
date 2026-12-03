// mc_pasada.js — página «Monte Carlo, episodio por episodio» (capítulo 9, ejemplo 1).
import {generador, fuenteUniformes, intervalos, num, numCorto, numP, avisarAltura} from "./comun.js";
import {ESTADOS_H, TERMINAL, P_USO, UTILIDAD, POLITICAS_H, U_LIBRO_H, GAMMA, generarEpisodio, actualizarMC, valorExactoHerramienta} from "./mc_td.js";
import {graficoLineas} from "./graficos.js";
import {crearFlujograma} from "./flujograma.js";
import {barraSorteo, histograma, cadenaEpisodio} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const MAX_EP = 3000;
const COLORES_ESTADO = ["#2a78d6", "#1baf7a", "#eda100", "#eb6834"];   // N, U, G, R
const COLORES_V = ["#2a78d6", "#1baf7a", "#eda100"];
const NOMBRE_DECISION = ["usar", "retirar"];
const VELOCIDADES = [1, 2, 4, 8, 15, 30, 60];

const CODIGO = [
  "def generar_episodio(politica, estado_inicial):",
  "    estados = []",
  "    retornos = []",
  "    estado = estado_inicial",
  "    while estado != TERMINAL:",
  "        retorno, siguiente = paso_herramienta(estado, politica[estado])",
  "        estados.append(estado)",
  "        retornos.append(retorno)",
  "        estado = siguiente",
  "    return estados, retornos",
  "",
  "def retornos_acumulados(retornos, gamma=GAMMA):",
  "    '''G_t = r_{t+1} + gamma G_{t+1}, calculado desde el final.'''",
  "    T = len(retornos)",
  "    G = np.zeros(T + 1)",
  "    for t in range(T - 1, -1, -1):",
  "        G[t] = retornos[t] + gamma * G[t + 1]",
  "    return G[:T]",
  "",
  "def evaluar_mc(lista_episodios, primera_visita=True, n_estados=3):",
  "    V = np.zeros(n_estados)",
  "    N = np.zeros(n_estados)",
  "    historia = np.zeros((len(lista_episodios), n_estados))",
  "    for k in range(len(lista_episodios)):",
  "        estados, retornos = lista_episodios[k]",
  "        G = retornos_acumulados(retornos)",
  "        visitado = np.zeros(n_estados, dtype=bool)",
  "        for t in range(len(estados)):",
  "            s = estados[t]",
  "            if primera_visita and visitado[s]:",
  "                continue",
  "            visitado[s] = True",
  "            N[s] = N[s] + 1",
  "            V[s] = V[s] + (G[t] - V[s]) / N[s]",
  "        historia[k] = V",
  "    return V, N, historia",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "evaluar_mc(lista_episodios, primera_visita)", lineas: [19], formula: "Entran los episodios simulados con la política π; sale V̂<sup>π</sup>"},
  {id: "ceros", tipo: "proceso", texto: "V ← 0; N ← 0 en los 3 estados", lineas: [20, 21, 22], formula: "V̂(s) = 0 y N(s) = 0: todavía no hay retornos"},
  {id: "episodios", tipo: "ciclo", texto: "¿queda algún episodio k?", lineas: [23], formula: "k = 1, 2, …",
    cuerpo: [
      {id: "nuevo", tipo: "proceso", texto: "estado ← N (nueva); estados y retornos vacíos", lineas: [24, 1, 2, 3], formula: "s<sub>0</sub> = N: el episodio k lo genera generar_episodio(politica, N)"},
      {id: "dias", tipo: "ciclo", texto: "¿estado ≠ R?", lineas: [4], formula: "el episodio sigue mientras la herramienta no esté rota ni retirada",
        cuerpo: [
          {id: "paso", tipo: "proceso", texto: "retorno, siguiente ← paso_herramienta(estado, politica[estado])", lineas: [5], formula: "a<sub>t</sub> = π(s<sub>t</sub>); s<sub>t+1</sub> = el tramo de la fila de P en el que cae U<sub>t</sub>"},
          {id: "anota", tipo: "proceso", texto: "anotar estado y retorno; estado ← siguiente", lineas: [6, 7, 8], formula: "se guardan s<sub>t</sub> y r<sub>t+1</sub>, y el día t + 1 empieza en s<sub>t+1</sub>"},
        ]},
      {id: "retornos", tipo: "proceso", texto: "G ← retornos_acumulados(retornos)", lineas: [25, 13, 14, 15, 16, 17], formula: "G<sub>T</sub> = 0; G<sub>t</sub> = r<sub>t+1</sub> + γ·G<sub>t+1</sub>, desde el final"},
      {id: "visitado", tipo: "proceso", texto: "visitado ← falso en los 3 estados", lineas: [26], formula: "ningún estado se ha visto en este episodio"},
      {id: "visitas", tipo: "ciclo", texto: "¿queda algún día t del episodio?", lineas: [27], formula: "t = 0, 1, …, T − 1",
        cuerpo: [
          {id: "s", tipo: "proceso", texto: "s ← estados[t]", lineas: [28], formula: "s = s<sub>t</sub>"},
          {id: "repetida", tipo: "si", texto: "¿primera visita y s ya visitado?", lineas: [29], formula: "con primera visita, un estado usa solo el retorno de su primera visita",
            entonces: [{id: "salta", tipo: "proceso", texto: "pasar al siguiente t", lineas: [30], formula: "el retorno de una visita repetida no se usa"}],
            sino: [
              {id: "cuenta", tipo: "proceso", texto: "visitado[s] ← verdadero; N[s] ← N[s] + 1", lineas: [31, 32], formula: "N(s) cuenta los retornos de s usados hasta ahora"},
              {id: "promedio", tipo: "proceso", texto: "V[s] ← V[s] + (G[t] − V[s]) / N[s]", lineas: [33], formula: "V̂(s) ← V̂(s) + (G<sub>t</sub> − V̂(s))/N(s): el promedio de los retornos, al día"},
            ]},
        ]},
      {id: "historia", tipo: "proceso", texto: "historia[k] ← V", lineas: [34], formula: "una foto de V̂ por episodio, para la gráfica"},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver V, N, historia", lineas: [35], formula: "V̂<sup>π</sup> estimado con todos los episodios"},
];
let flujo = null;
const armarFlujo = () => { flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")}); };
const NIVEL = [3, 2, 1, 0];                                             // altura de N, U, G y R en el gráfico de caminos

let libro = true, primeraVisita = true, porFase = true, reloj = null;
let episodios = [], fases = [], finEp = [], exacto = [0, 0, 0], pos = -1, dominioG = [0, 1];

// ----------------------------------------------------------------------
// Corrida
// ----------------------------------------------------------------------
function recalcular() {
  detener();
  if (libro) $("politica").value = "0";
  $("politica").disabled = libro;
  const decisiones = POLITICAS_H[Number($("politica").value)].decisiones;
  const semilla = Math.max(Math.round(Number($("semilla").value) || 1), 1);
  const uniforme = libro ? fuenteUniformes(U_LIBRO_H.flat(), semilla) : generador(semilla);
  const V = [0, 0, 0], N = [0, 0, 0];
  episodios = []; fases = []; finEp = [];
  for (let k = 0; k < MAX_EP; k++) {
    const pasos = generarEpisodio(decisiones, uniforme);
    const antesV = [...V], antesN = [...N];
    const {G, detalle} = actualizarMC(V, N, pasos, primeraVisita);
    episodios.push({pasos, G, detalle, antesV, antesN, despuesV: [...V], despuesN: [...N]});
    pasos.forEach((p, t) => { if (p.u !== null) fases.push({k, tipo: "sorteo", t}); fases.push({k, tipo: "dia", t}); });
    fases.push({k, tipo: "retornos"});
    fases.push({k, tipo: "actualizacion"});
    finEp.push(fases.length - 1);
  }
  exacto = valorExactoHerramienta(decisiones);
  const todosG = episodios.map((e) => e.G[0]);
  dominioG = [Math.floor(Math.min(...todosG) / 5) * 5, Math.ceil(Math.max(...todosG) / 5) * 5];
  $("nota-fuente").innerHTML = libro
    ? "Los tres primeros episodios usan números escogidos para reproducir los del cálculo a mano del capítulo 9 (N N U U G, N U G G y N N N U U U), con la política «usar hasta que se rompa». Desde el cuarto episodio, los números salen del generador con la semilla escogida."
    : "Los números salen de un generador con semilla: la misma semilla repite exactamente los mismos caminos y otra semilla da caminos nuevos. Es un generador distinto del de numpy, así que no reproduce las cifras del cuaderno, que también usan otra semilla.";
  pintar();
}

// ----------------------------------------------------------------------
// Navegación
// ----------------------------------------------------------------------
const episodioActual = () => (pos < 0 ? -1 : fases[pos].k);
function adelante() {
  if (pos >= fases.length - 1) return false;
  if (porFase) { pos++; return true; }
  const k = episodioActual();
  pos = pos < 0 ? finEp[0] : pos === finEp[k] ? finEp[Math.min(k + 1, MAX_EP - 1)] : finEp[k];
  return true;
}
function atras() {
  if (pos < 0) return false;
  if (porFase) { pos--; return true; }
  const k = episodioActual();
  pos = pos === finEp[k] ? (k > 0 ? finEp[k - 1] : -1) : (k > 0 ? finEp[k - 1] : -1);
  return true;
}
function saltar(n) {
  detener();
  const k = episodioActual(), completos = pos >= 0 && pos === finEp[k] ? k + 1 : k;
  pos = finEp[Math.min(Math.max(completos, 0) + n - 1, MAX_EP - 1)];
  pintar();
}
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (pos >= fases.length - 1) pos = -1;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (!adelante()) detener(); pintar(); }, 1000 / VELOCIDADES[$("velocidad").value]);
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
function pintar() {
  const f = pos >= 0 ? fases[pos] : null;
  const k = f ? f.k : 0, ep = episodios[k];
  const completos = f ? (f.tipo === "actualizacion" ? k + 1 : k) : 0;
  const V = f && f.tipo === "actualizacion" ? ep.despuesV : ep.antesV;
  const Ncont = f && f.tipo === "actualizacion" ? ep.despuesN : ep.antesN;
  const finalizado = f && (f.tipo === "retornos" || f.tipo === "actualizacion");
  const dias = !f ? 0 : finalizado ? ep.pasos.length : f.tipo === "dia" ? f.t + 1 : f.t;

  // Indicadores
  $("i-ep").textContent = f ? `${k + 1}` : "—";
  $("i-fase").textContent = !f ? "antes de empezar" : f.tipo === "sorteo" ? `día ${f.t}: sorteo` : f.tipo === "dia" ? `día ${f.t}: resultado` : f.tipo === "retornos" ? "retornos del episodio" : "actualización";
  $("i-G").textContent = finalizado ? num(ep.G[0], 4) : "—";

  // Seudocódigo
  pintarFlujo(f, ep);

  pintarSorteo(f, ep);
  cadenaEpisodio($("cadena"), ep.pasos, ESTADOS_H, {hasta: f ? dias : 0, terminal: TERMINAL});
  if (!f) $("cadena").innerHTML = `<span class="nota">El primer episodio empieza con una herramienta nueva (N).</span>`;
  pintarTablaEpisodio(f, ep, dias);
  $("narracion").innerHTML = narrar(f, ep);
  pintarTablaV(V, Ncont, f && f.tipo === "actualizacion" ? ep.detalle : []);
  pintarCaminos(k, dias, completos, f);
  pintarHistograma(completos);
  pintarEstimaciones(completos);
  $("atras").disabled = pos < 0;
  $("adelante").disabled = pos >= fases.length - 1;
}

function pintarFlujo(f, ep) {
  const vec = (v) => `[${v.map((x) => numCorto(x, 4)).join("; ")}]`;
  if (!f) { flujo.activar(["inicio", "ceros"], "V = [0; 0; 0], N = [0; 0; 0]"); return; }
  if (f.tipo === "sorteo" || f.tipo === "dia") {
    const p = ep.pasos[f.t], dec = NOMBRE_DECISION[p.decision];
    if (f.tipo === "sorteo") flujo.activar(f.t === 0 ? ["nuevo", "paso"] : "paso", `estado = ${ESTADOS_H[p.estado]}, decisión = ${dec}, U = ${numCorto(p.u, 3)} → siguiente = ${ESTADOS_H[p.siguiente]}`);
    else flujo.activar(p.u === null ? (f.t === 0 ? ["nuevo", "paso", "anota"] : ["paso", "anota"]) : "anota",
      `retorno = ${numCorto(p.retorno)}; estado = ${ESTADOS_H[p.siguiente]}${p.siguiente === TERMINAL ? ": el episodio termina" : ""}`);
    return;
  }
  if (f.tipo === "retornos") { flujo.activar("retornos", `G = ${vec(ep.G.slice(0, 6))}${ep.G.length > 6 ? " …" : ""}`); return; }
  const repetidas = ep.detalle.some((d) => !d.usada);
  flujo.activar(["visitado", "s", "repetida", ...(repetidas ? ["salta"] : []), "cuenta", "promedio", "historia"],
    `V = ${vec(ep.despuesV)}, N = [${ep.despuesN.join("; ")}]${repetidas ? "; las visitas repetidas se saltan" : ""}`, "", ["repetida", "promedio"]);
}

function pintarSorteo(f, ep) {
  const paso = f && (f.tipo === "sorteo" || f.tipo === "dia") ? ep.pasos[f.t] : null;
  if (!paso) {
    $("barra").replaceChildren();
    $("nota-barra").innerHTML = f ? "El episodio terminó: no hay más sorteos. Ahora se calculan los retornos y se actualizan las estimaciones." : "Avance para ver el primer sorteo.";
    return;
  }
  if (paso.u === null) {
    $("barra").replaceChildren();
    $("nota-barra").innerHTML = `La política dice <b>retirar</b> la herramienta ${ESTADOS_H[paso.estado]}: no hay nada que sortear y el episodio termina.`;
    return;
  }
  const fila = P_USO[paso.estado];
  barraSorteo($("barra"), {etiquetas: ESTADOS_H, probabilidades: fila, colores: COLORES_ESTADO, u: paso.u, elegido: paso.siguiente});
  const tramos = intervalos(fila).map(([a, b], j) => (b - a > 0 ? `${ESTADOS_H[j]} en [${numCorto(a, 3)}; ${numCorto(b, 3)})` : null)).filter(Boolean);
  $("nota-barra").innerHTML = `Fila ${ESTADOS_H[paso.estado]} de P<sup>usar</sup>: ${tramos.join(", ")}. U = ${numCorto(paso.u, 3)} cae en el tramo de <b>${ESTADOS_H[paso.siguiente]}</b>.`;
}

function pintarTablaEpisodio(f, ep, dias) {
  if (!f) { $("tabla-episodio").innerHTML = `<tr><td colspan="8" style="text-align:left;color:var(--tinta-2)">Todavía no hay días.</td></tr>`; return; }
  const conG = f.tipo === "retornos" || f.tipo === "actualizacion", conUso = f.tipo === "actualizacion";
  const filas = [];
  const hasta = f.tipo === "sorteo" ? f.t + 1 : dias;
  for (let t = 0; t < hasta; t++) {
    const p = ep.pasos[t], d = ep.detalle[t];
    const conocido = !(f.tipo === "sorteo" && t === f.t);
    const actual = (f.tipo === "sorteo" || f.tipo === "dia") && t === f.t;
    const uso = conUso ? (d.usada ? "sí" : "no, repetida") : "";
    filas.push(`<tr class="${actual ? "actual" : ""}"><td>${t}</td><td>${ESTADOS_H[p.estado]}</td><td>${NOMBRE_DECISION[p.decision]}</td>` +
      `<td>${p.u === null ? "—" : numCorto(p.u, 3)}</td><td>${conocido ? ESTADOS_H[p.siguiente] : ""}</td><td>${conocido ? numCorto(p.retorno) : ""}</td>` +
      `<td>${conG ? num(ep.G[t], 4) : ""}</td><td class="${uso ? (d.usada ? "si" : "no") : ""}">${uso}</td></tr>`);
  }
  $("tabla-episodio").innerHTML = filas.join("");
}

function narrar(f, ep) {
  if (!f) return `<span class="fase">Inicio</span>Todas las estimaciones empiezan en 0, sin retornos. Cada episodio simula una herramienta desde nueva. Avance para ver el primer día.`;
  const p = f.t !== undefined ? ep.pasos[f.t] : null;
  const enc = (txt) => `<span class="fase">Episodio ${f.k + 1} · ${txt}</span>`;
  if (f.tipo === "sorteo")
    return enc(`día ${f.t}, sorteo`) + `La herramienta está ${ESTADOS_H[p.estado]} y la política dice usarla. Se sortea un uniforme: U = ${numCorto(p.u, 3)}. ` +
      `Cae en el tramo de ${ESTADOS_H[p.siguiente]}, así que mañana la herramienta ${p.siguiente === TERMINAL ? "estará rota" : `amanece ${ESTADOS_H[p.siguiente]}`}.`;
  if (f.tipo === "dia") {
    if (p.decision === 1) return enc(`día ${f.t}`) + `La política dice retirar: el retorno del día es 0 y el episodio termina en R.`;
    return enc(`día ${f.t}, resultado`) + `El día deja la utilidad de una herramienta ${ESTADOS_H[p.estado]}, ${UTILIDAD[p.estado]}` +
      (p.siguiente === TERMINAL ? `, menos 20 porque se rompió: <span class="formula">r = ${UTILIDAD[p.estado]} − 20 = ${p.retorno}</span>. El episodio termina.` : `: <span class="formula">r = ${p.retorno}</span>.`);
  }
  if (f.tipo === "retornos") {
    const T = ep.pasos.length, lineas = [`G<sub>${T}</sub> = 0`];
    for (let t = T - 1; t >= 0; t--) {
      if (T > 9 && t < T - 6 && t > 1) { if (t === T - 7) lineas.push("…"); continue; }
      lineas.push(`G<sub>${t}</sub> = ${numP(ep.pasos[t].retorno)} + 0,9 · ${numP(ep.G[t + 1] ?? 0)} = ${num(ep.G[t], 4)}`);
    }
    return enc("retornos") + `El episodio duró ${T} ${T === 1 ? "día" : "días"}. Los retornos acumulados se calculan desde el final:<br><span class="formula">${lineas.join("<br>")}</span>`;
  }
  const lineas = [];
  for (const d of ep.detalle) {
    if (!d.usada) { lineas.push(`t = ${d.t}: visita repetida a ${ESTADOS_H[d.estado]}, no se usa`); continue; }
    lineas.push(`V̂(${ESTADOS_H[d.estado]}) ← ${numCorto(d.antes, 4)} + (1/${d.n})·(${num(d.G, 4)} − ${numP(d.antes, 4)}) = ${num(d.despues, 4)}`);
  }
  const mostradas = lineas.length > 8 ? [...lineas.slice(0, 7), `… (${lineas.length - 7} más)`] : lineas;
  return enc("actualización") + (primeraVisita ? "Primera visita: cada estado usa solo el retorno de su primera visita en el episodio." : "Cada visita: se usan los retornos de todas las visitas, en orden.") +
    `<br><span class="formula">${mostradas.join("<br>")}</span>`;
}

function pintarTablaV(V, Ncont, detalle) {
  const cambiados = new Set(detalle.filter((d) => d.usada).map((d) => d.estado));
  $("tabla-v").innerHTML = [0, 1, 2].map((s) =>
    `<tr class="${cambiados.has(s) ? "cambio" : ""}"><td>${ESTADOS_H[s]}</td><td>${Ncont[s] ? num(V[s], 4) : "—"}</td><td>${Ncont[s]}</td><td>${num(exacto[s], 4)}</td></tr>`).join("");
}

function pintarCaminos(k, dias, completos, f) {
  const series = [];
  const desde = Math.max(0, k - 30);
  let tMax = 5;
  const linea = (pasos, hasta, j) => {
    const sacudida = ((j * 37) % 11 - 5) * 0.018;
    const puntos = [];
    for (let t = 0; t < hasta; t++) puntos.push([t, NIVEL[pasos[t].estado] + sacudida]);
    if (hasta > 0) puntos.push([hasta, NIVEL[pasos[hasta - 1].siguiente] + sacudida]);
    tMax = Math.max(tMax, hasta);
    return puntos;
  };
  for (let j = desde; j < completos && j < k; j++) series.push({nombre: `Episodio ${j + 1}`, color: "#b9bcc6", ancho: 1.2, puntos: linea(episodios[j].pasos, episodios[j].pasos.length, j)});
  if (f) series.push({nombre: `Episodio ${k + 1}`, color: "#eb6834", ancho: 3, puntos: dias > 0 ? linea(episodios[k].pasos, dias, k) : [[0, NIVEL[0]]]});
  if (!series.length) series.push({nombre: "", color: "#ffffff", puntos: [[0, 3]]});
  graficoLineas($("g-caminos"), {
    series, alto: 200, leyenda: false, cursor: false,
    x: {etiqueta: "día t", dominio: [0, tMax]}, y: {etiqueta: "Estado de la herramienta", dominio: [-0.3, 3.3]},
    formatoX: (v) => num(v, 0), formatoY: (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? ["R", "G", "U", "N"][Math.round(v)] ?? "" : ""),
  });
}

function pintarHistograma(completos) {
  const valores = episodios.slice(0, completos).map((e) => e.G[0]);
  const media = valores.length ? valores.reduce((a, b) => a + b, 0) / valores.length : null;
  const refs = [{x: exacto[0], texto: `exacto ${num(exacto[0], 2)}`, color: "#52514e", guion: "4 3"}];
  if (media !== null) refs.unshift({x: media, texto: `promedio ${num(media, 2)}`, color: "#eb6834"});
  histograma($("g-histograma"), {valores, referencias: refs, etiquetaX: "G₀, retorno desde N", dominio: dominioG, cajas: 26});
  if (!valores.length) { $("nota-histograma").textContent = ""; return; }
  const sd = Math.sqrt(valores.reduce((a, v) => a + (v - media) ** 2, 0) / Math.max(valores.length - 1, 1));
  $("nota-histograma").innerHTML = `${valores.length} ${valores.length === 1 ? "episodio" : "episodios"}. El promedio de los retornos desde N es la estimación de primera visita de V(N)` +
    (valores.length > 1 ? `; los retornos tienen desviación estándar ${num(sd, 1)}, así que el error típico del promedio es ${num(sd, 1)}/√${valores.length} = ${num(sd / Math.sqrt(valores.length), 2)}.` : ".");
}

function pintarEstimaciones(completos) {
  const series = [];
  for (let s = 0; s < 3; s++) {
    const puntos = [];
    for (let j = 0; j < completos; j++) if (episodios[j].despuesN[s] > 0) puntos.push([j + 1, episodios[j].despuesV[s]]);
    series.push({nombre: `V̂(${ESTADOS_H[s]})`, color: COLORES_V[s], puntos});
  }
  const xMax = Math.max(10, completos);
  for (let s = 0; s < 3; s++) series.push({nombre: `exacto ${ESTADOS_H[s]}`, color: COLORES_V[s], guion: "4 4", ancho: 1.2, puntos: [[0, exacto[s]], [xMax, exacto[s]]]});
  graficoLineas($("g-estimaciones"), {
    series, alto: 210, x: {etiqueta: "episodios", dominio: [0, xMax]}, y: {etiqueta: "Estimación"},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 3 : 0),
  });
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
const fijar = (ids, activo) => ids.forEach((id) => $(id).setAttribute("aria-pressed", id === activo));
$("primera").addEventListener("click", () => { primeraVisita = true; fijar(["primera", "cada"], "primera"); const p = pos; recalcular(); pos = p; pintar(); });
$("cada").addEventListener("click", () => { primeraVisita = false; fijar(["primera", "cada"], "cada"); const p = pos; recalcular(); pos = p; pintar(); });
$("libro").addEventListener("click", () => { libro = true; fijar(["libro", "semilla-modo"], "libro"); pos = -1; recalcular(); });
$("semilla-modo").addEventListener("click", () => { libro = false; fijar(["libro", "semilla-modo"], "semilla-modo"); pos = -1; recalcular(); });
$("politica").addEventListener("change", () => { pos = -1; recalcular(); });
$("semilla").addEventListener("change", () => { pos = -1; recalcular(); });
$("otra").addEventListener("click", () => { $("semilla").value = Math.max(Math.round(Number($("semilla").value) || 1), 1) + 1; pos = -1; recalcular(); });
$("adelante").addEventListener("click", () => { detener(); adelante(); pintar(); });
$("atras").addEventListener("click", () => { detener(); atras(); pintar(); });
$("reiniciar").addEventListener("click", () => { detener(); pos = -1; pintar(); });
$("reproducir").addEventListener("click", reproducir);
$("mas10").addEventListener("click", () => saltar(10));
$("mas100").addEventListener("click", () => saltar(100));
$("mas1000").addEventListener("click", () => saltar(1000));
const fijarModo = (f) => { porFase = f; fijar(["por-fase", "por-episodio"], f ? "por-fase" : "por-episodio"); };
$("por-fase").addEventListener("click", () => fijarModo(true));
$("por-episodio").addEventListener("click", () => fijarModo(false));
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
