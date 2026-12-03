// pagerank_laboratorio.js — laboratorio de PageRank (capítulo 2, ejemplo 1): enlaces editables y salto aleatorio α.
import {num, numCorto, avisarAltura} from "./comun.js";
import {matrizEnlaces, matrizPagerank, estacionaria, distribuciones, distancia, clasificar} from "./cadenas.js";
import {dibujarGrafo, COLORES_CLASE, MAX_GRAFO} from "./grafo.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const LETRAS = "ABCDEFGH".split("");

const CODIGO = [
  "def matriz_pagerank(P, alfa):",
  "    '''Matriz G = alfa P + (1 - alfa)/N con todas las entradas iguales a (1 - alfa)/N en el segundo término.'''",
  "    N = len(P)",
  "    return alfa * P + (1 - alfa) / N * np.ones((N, N))",
];

/** Redes de partida: para cada página, la lista de páginas a las que enlaza. */
const REDES = {
  ejemplo: {titulo: "Las cuatro páginas del ejemplo 1", enlaces: [[1, 2], [2], [0], [0, 1, 2]],
    nota: "A enlaza a B y C; B a C; C a A; D a A, B y C. Ninguna página enlaza a D."},
  ciclo: {titulo: "Un ciclo A → B → C → A", enlaces: [[1], [2], [0]],
    nota: "Sin salto, el navegante recorre las páginas siempre en el mismo orden: la cadena tiene período 3."},
  dosGrupos: {titulo: "Dos grupos que no se enlazan", enlaces: [[1], [0], [3], [2]],
    nota: "A y B se enlazan entre sí, y C y D también, pero ningún enlace cruza de un grupo al otro."},
  seis: {titulo: "Seis páginas: un ciclo y un grupo que se escapa", enlaces: [[1], [2], [0], [2, 4], [5], [3]],
    nota: "A → B → C → A forman un ciclo. D, E y F se enlazan en círculo, pero D también enlaza a C, y por ahí el navegante se va."},
};

let red = "ejemplo", enlaces = [], alfa = 0.85, origen = null, celda = [0, 1], aviso = "";

const nombres = () => enlaces.map((_, i) => LETRAS[i]);
const sub = (i) => `<sub>${LETRAS[i]}</sub>`;
function cargarRed() {
  const N = REDES[red].enlaces.length;
  enlaces = REDES[red].enlaces.map((lista) => Array.from({length: N}, (_, j) => lista.includes(j)));
  origen = null; aviso = ""; celda = [0, REDES[red].enlaces[0][0]];
  $("nota-red").textContent = REDES[red].nota;
  llenarPartida(N - 1 < 3 ? 0 : red === "ejemplo" ? 3 : 0);
  pintar();
}
function llenarPartida(sel) {
  $("partida").innerHTML = nombres().map((n, i) => `<option value="${i}">la página ${n}</option>`).join("");
  $("partida").value = String(Math.min(sel, enlaces.length - 1));
}

// ----------------------------------------------------------------------
// Editar los enlaces
// ----------------------------------------------------------------------
function alternar(i, j) {
  const salientes = enlaces[i].filter(Boolean).length;
  if (enlaces[i][j] && salientes === 1) { aviso = `La página ${LETRAS[i]} tiene un solo enlace y no se le puede quitar: sin enlaces, su fila de P no sumaría 1.`; return; }
  enlaces[i][j] = !enlaces[i][j];
  aviso = "";
}
function pulsar(i) {
  if (origen === null) origen = i;
  else if (origen === i) origen = null;
  else alternar(origen, i);
  pintar();
}
function agregar() {
  const N = enlaces.length;
  if (N >= MAX_GRAFO) return;
  enlaces = enlaces.map((f) => [...f, false]);
  enlaces.push(Array.from({length: N + 1}, (_, j) => j === 0));
  aviso = `La página nueva, ${LETRAS[N]}, enlaza a A y nadie la enlaza todavía.`;
  llenarPartida(Number($("partida").value));
  pintar();
}
function quitar() {
  const N = enlaces.length;
  if (N <= 2) return;
  enlaces = enlaces.slice(0, -1).map((f) => f.slice(0, -1));
  const huerfanas = [];
  enlaces.forEach((f, i) => { if (!f.some(Boolean)) { f[i === 0 ? 1 : 0] = true; huerfanas.push(i); } });
  aviso = huerfanas.map((i) => `${LETRAS[i]} se quedó sin enlaces y ahora enlaza a ${i === 0 ? "B" : "A"}.`).join(" ");
  if (origen !== null && origen >= N - 1) origen = null;
  if (celda[0] >= N - 1 || celda[1] >= N - 1) celda = [0, 1];
  llenarPartida(Number($("partida").value));
  pintar();
}

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
function pintar() {
  const N = enlaces.length, P = matrizEnlaces(enlaces), G = matrizPagerank(P, alfa);
  const conSalto = estacionaria(G), sinSalto = estacionaria(P), pi = conSalto.pi;
  $("alfa-valor").textContent = `${num(alfa, 2)}${alfa < 1 ? ` (salto con ${num(1 - alfa, 2)})` : " (sin salto)"}`;
  $("mas").disabled = N >= MAX_GRAFO; $("menos").disabled = N <= 2;

  // La red: los enlaces, con el PageRank como tamaño de cada página
  $("instruccion").innerHTML = origen === null
    ? "Haga clic en una página para escogerla como origen; después, en otra para poner o quitar el enlace."
    : `Origen: <b>${LETRAS[origen]}</b>. Haga clic en otra página para poner o quitar el enlace de ${LETRAS[origen]} a ella, o de nuevo en ${LETRAS[origen]} para soltarla.` + (aviso ? ` <span style="color:#b42318">${aviso}</span>` : "");
  if (origen === null && aviso) $("instruccion").innerHTML += ` <span style="color:#b42318">${aviso}</span>`;
  dibujarGrafo($("grafo"), P, {nombres: nombres(), tamanos: pi, activo: origen, alPulsar: pulsar,
    marcas: pi ? Object.fromEntries(pi.map((v, j) => [j, numCorto(v, 3)])) : {},
    colores: P.map((_, i) => (i === origen ? "#fff4c2" : "#cfe0f6"))});
  $("tabla-enlaces").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>de \\ a</th>${nombres().map((n) => `<th>${n}</th>`).join("")}</tr></thead><tbody>` +
    enlaces.map((f, i) => `<tr><td>${LETRAS[i]}</td>${f.map((e, j) => `<td><input type="checkbox" data-i="${i}" data-j="${j}" ${e ? "checked" : ""} ${i === j ? "disabled" : ""} aria-label="enlace de ${LETRAS[i]} a ${LETRAS[j]}"></td>`).join("")}</tr>`).join("") + "</tbody></table>";
  for (const c of $("tabla-enlaces").querySelectorAll("input")) c.addEventListener("change", () => { alternar(Number(c.dataset.i), Number(c.dataset.j)); pintar(); });

  // El puntaje y el orden
  const recibe = P.map((_, j) => enlaces.filter((f) => f[j]).length), da = enlaces.map((f) => f.filter(Boolean).length);
  const orden = pi ? [...pi.keys()].sort((a, b) => pi[b] - pi[a]) : [];
  const puesto = new Array(N).fill(null);
  orden.forEach((j, q) => { puesto[j] = q > 0 && Math.abs(pi[j] - pi[orden[q - 1]]) < 1e-9 ? puesto[orden[q - 1]] : q + 1; });
  $("ranking").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>Puesto y página</th><th>Recibe</th><th>Da</th><th>PageRank</th><th>Sin salto</th></tr></thead><tbody>` +
    (pi ? orden : [...Array(N).keys()]).map((j) => `<tr><td><span class="muestra" style="background:${COLORES_CLASE[j % 8]}"></span>${puesto[j] ? puesto[j] + ". " : ""}${LETRAS[j]}</td><td>${recibe[j]}</td><td>${da[j]}</td>` +
      `<td>${pi ? num(pi[j], 4) : "—"}</td><td>${sinSalto.pi ? num(Math.abs(sinSalto.pi[j]) < 5e-13 ? 0 : sinSalto.pi[j], 4) : "no única"}</td></tr>`).join("") + "</tbody></table>" +
    `<div class="nota" style="margin-top:4px">Recibe y Da cuentan los enlaces que llegan a la página y los que salen de ella. Las páginas empatadas comparten el puesto.</div>`;

  // Qué dice la teoría
  let texto;
  if (alfa < 1) {
    texto = `Con α = ${num(alfa, 2)}, cada entrada de G vale por lo menos (1 − α)/N = ${numCorto((1 - alfa) / N, 4)}. Desde cualquier página se llega a cualquier otra en un clic, así que la cadena es irreducible y aperiódica: π* existe, es única y es el límite de π(n).`;
    if (!sinSalto.pi) texto += " Sin el salto, en cambio, π* no sería única: la columna «Sin salto» lo muestra.";
  } else {
    const cl = clasificar(P), cerradas = cl.clases.filter((c) => c.cerrada), conj = (c) => `{${c.miembros.map((i) => LETRAS[i]).join(", ")}}`;
    if (cerradas.length > 1) texto = `Sin salto hay ${cerradas.length} clases cerradas, ${cerradas.map(conj).join(" y ")}. El navegante se queda en la primera a la que entra, así que π* no es única y el sistema de <code>estacionaria</code> es singular: <code>np.linalg.solve</code> se detiene con <code>LinAlgError</code>. Baje α un poco y el salto une las clases.`;
    else {
      const fuera = cl.irreducible ? "" : `, y las páginas que no están en ella quedan con PageRank cero`;
      texto = (cl.irreducible ? "Sin salto, la cadena es irreducible" : `Sin salto, la cadena tiene una sola clase cerrada, ${conj(cerradas[0])}${fuera}`) + ". " +
        (cerradas[0].periodo > 1 ? `${cl.irreducible ? "Tiene" : "Esa clase tiene"} período ${cerradas[0].periodo}: π* es única, pero π(n) oscila y no converge. Baje α y vea qué pasa con la oscilación.`
          : `${cl.irreducible ? "Es" : "Esa clase es"} aperiódica: π* es única y π(n) converge a ella.`);
    }
  }
  $("veredicto").innerHTML = enc("Qué dice la teoría") + texto;

  pintarConvergencia(P, G, pi);
  pintarG(P, G);
}

function pintarConvergencia(P, G, pi) {
  const N = P.length, x0 = Number($("partida").value), pasos = Math.min(Math.max(Math.round(Number($("pasos").value) || 40), 5), 200);
  const filas = distribuciones(G, Array.from({length: N}, (_, j) => (j === x0 ? 1 : 0)), pasos);
  const series = P.map((_, j) => ({nombre: LETRAS[j], color: COLORES_CLASE[j % 8], puntos: filas.map((f, n) => [n, f[j]])}));
  if (pi) P.forEach((_, j) => series.push({nombre: `π* de ${LETRAS[j]}`, color: COLORES_CLASE[j % 8], puntos: [[0, pi[j]], [pasos, pi[j]]], guion: "5 4", ancho: 1.2, sinLeyenda: true, sinCursor: true}));
  graficoLineas($("g-dist"), {series, alto: 230, x: {etiqueta: "clic n", dominio: [0, pasos]}, y: {etiqueta: `P(Xₙ = j | X₀ = ${LETRAS[x0]})`, dominio: [0, 1]},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  if (!pi) {
    $("g-error").innerHTML = `<div class="nota" style="padding:20px 6px">Sin una π* única no hay una distancia que medir: el límite de π(n) depende de la página de partida.</div>`;
    $("nota-conv").innerHTML = "Sin una π* única, lo que pasa a largo plazo depende de la página de partida: el navegante nunca sale de la clase cerrada en la que cae. Cambie la página de partida y compare las curvas de la izquierda.";
    return;
  }
  const errores = filas.map((f) => distancia(f, pi)), e0 = errores[0];
  const piso = 1e-12;
  const serieError = {nombre: "Σⱼ |πⱼ(n) − π*ⱼ|", color: "#2a78d6", puntos: errores.map((e, n) => [n, Math.max(e, piso)])};
  const cota = {nombre: `${numCorto(e0, 3)} · αⁿ`, color: "#52514e", guion: "5 4", ancho: 1.4, puntos: errores.map((_, n) => [n, Math.max(e0 * alfa ** n, piso)])};
  const minimo = Math.max(Math.min(...errores.filter((e) => e > 0), e0 * alfa ** pasos), piso);
  graficoLineas($("g-error"), {series: [serieError, cota], alto: 230, x: {etiqueta: "clic n", dominio: [0, pasos]},
    y: {etiqueta: "distancia entre π(n) y π* (escala logarítmica)", log: true, dominio: [minimo / 2, 3]},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? v.toExponential(2).replace(".", ",") : v >= 0.01 ? numCorto(v, 2) : v.toExponential(0))});
  const final = errores[pasos];
  $("nota-conv").innerHTML = alfa < 1
    ? `Después de ${pasos} clics, la distancia es ${final < 1e-10 ? "menor que 10⁻¹⁰" : final.toExponential(2).replace(".", ",")}. La línea gris es la cota ${numCorto(e0, 3)} · αⁿ: como π(n) − π* = α (π(n − 1) − π*) P, la distancia se multiplica por α o por menos en cada clic. Con α más pequeño, la cadena olvida antes la página de partida.`
    : `Sin salto la cota es ${numCorto(e0, 3)} · 1ⁿ, que no baja. ${final > 1e-3 ? `Aquí la distancia sigue en ${numCorto(final, 3)} después de ${pasos} clics: π(n) oscila alrededor de π* sin acercarse.` : "Aquí, aun así, la distancia baja, porque la clase cerrada es aperiódica."}`;
}

function pintarG(P, G) {
  const N = P.length;
  $("tabla-g").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>de \\ a</th>${nombres().map((n) => `<th>${n}</th>`).join("")}</tr></thead><tbody>` +
    G.map((f, i) => `<tr><td>${LETRAS[i]}</td>${f.map((v, j) => `<td class="${i === celda[0] && j === celda[1] ? "celda-cambio" : ""}" data-i="${i}" data-j="${j}" style="cursor:pointer">${numCorto(v, 4)}</td>`).join("")}</tr>`).join("") + "</tbody></table>";
  for (const td of $("tabla-g").querySelectorAll("td[data-i]")) td.addEventListener("click", () => { celda = [Number(td.dataset.i), Number(td.dataset.j)]; pintarG(P, G); });
  const [i, j] = celda, k = enlaces[i].filter(Boolean).length, p = P[i][j];
  const deEnlace = p > 0 ? `${LETRAS[i]} tiene ${k} ${k === 1 ? "enlace" : "enlaces"} y uno va a ${LETRAS[j]}, así que p${sub(i)}${sub(j)} = 1/${k}` : `${LETRAS[i]} no enlaza a ${LETRAS[j]}, así que p${sub(i)}${sub(j)} = 0`;
  $("puente").innerHTML = `<div><span class="puente-nombre">Fórmula</span><span>G${sub(i)}${sub(j)} = α p${sub(i)}${sub(j)} + (1 − α)/N</span></div>` +
    `<div><span class="puente-nombre">Código</span><code>return alfa * P + (1 - alfa) / N * np.ones((N, N))</code></div>` +
    `<div><span class="puente-nombre">Valores</span><span>${num(alfa, 2)} · ${numCorto(p, 4)} + ${num(1 - alfa, 2)}/${N} = ${numCorto(G[i][j], 4)}</span></div>` +
    `<div><span class="puente-nombre">Por qué</span><span>${deEnlace}. Con probabilidad α el navegante sigue un enlace y con 1 − α salta a una de las ${N} páginas, incluida la misma ${LETRAS[i]}.</span></div>`;
  $("codigo").innerHTML = `<ol class="seudocodigo codigo-py">${CODIGO.map((l, q) => `<li class="${q === 3 ? "activa" : ""}">${l.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</li>`).join("")}</ol>`;
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
$("red").innerHTML = Object.entries(REDES).map(([k, r]) => `<option value="${k}">${r.titulo}</option>`).join("");
$("red").addEventListener("change", () => { red = $("red").value; cargarRed(); });
$("restaurar").addEventListener("click", cargarRed);
$("alfa").addEventListener("input", () => { alfa = Number($("alfa").value); pintar(); });
$("a085").addEventListener("click", () => { alfa = 0.85; $("alfa").value = "0.85"; pintar(); });
$("a1").addEventListener("click", () => { alfa = 1; $("alfa").value = "1"; pintar(); });
$("mas").addEventListener("click", agregar);
$("menos").addEventListener("click", quitar);
for (const id of ["partida", "pasos"]) $(id).addEventListener("change", pintar);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

cargarRed();
avisarAltura();
