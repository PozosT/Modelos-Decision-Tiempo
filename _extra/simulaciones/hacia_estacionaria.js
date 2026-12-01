// hacia_estacionaria.js — página «Hacia la distribución estacionaria» (capítulo 2).
import {generador, num, numCorto, avisarAltura} from "./comun.js";
import {CASOS, esValida, validar, distribuciones, simularCadena, estacionaria, clasificar} from "./cadenas.js";
import {dibujarGrafo, editorMatriz, COLORES_CLASE} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;

// ----------------------------------------------------------------------
// La función del cuaderno, como código y como flujograma
// ----------------------------------------------------------------------
const CODIGO = [
  "def estacionaria(P):",
  "    '''Resuelve pi P = pi con sum(pi) = 1, reemplazando la última ecuación por la normalización.'''",
  "    n = len(P)",
  "    A = P.T - np.eye(n)        # fila j: sum_i pi_i p_ij - pi_j = 0",
  "    A[-1, :] = 1.0             # última fila: sum_j pi_j = 1",
  "    b = np.zeros(n)",
  "    b[-1] = 1.0",
  "    return np.linalg.solve(A, b)",
];
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "estacionaria(P)", lineas: [0], formula: "Entra la matriz P; sale π* con π*P = π* y π*<sub>0</sub> + … + π*<sub>n−1</sub> = 1"},
  {id: "n", tipo: "proceso", texto: "n ← número de estados", lineas: [2], formula: "n = |𝒮| ecuaciones y n incógnitas"},
  {id: "ciclo", tipo: "ciclo", texto: "¿falta la ecuación de algún estado j?", lineas: [3], formula: "una ecuación por estado, j = 0, 1, …, n − 1",
    cuerpo: [{id: "fila", tipo: "proceso", texto: "fila j de A ← columna j de P, con −1 en la diagonal", lineas: [3],
      formula: "π<sub>j</sub> = Σ<sub>i</sub> π<sub>i</sub> p<sub>ij</sub>, es decir, Σ<sub>i</sub> p<sub>ij</sub> π<sub>i</sub> − π<sub>j</sub> = 0"}]},
  {id: "unos", tipo: "proceso", texto: "última fila de A ← unos", lineas: [4], formula: "la última ecuación sobra; en su lugar va π<sub>0</sub> + π<sub>1</sub> + … + π<sub>n−1</sub> = 1"},
  {id: "b", tipo: "proceso", texto: "b ← (0, …, 0, 1)", lineas: [5, 6], formula: "lado derecho: 0 en las ecuaciones de balance y 1 en la normalización"},
  {id: "resolver", tipo: "proceso", texto: "resolver el sistema A π = b", lineas: [7], formula: "eliminación gaussiana, como a mano: despejar y reemplazar"},
  {id: "fin", tipo: "fin", texto: "devolver π*", lineas: [7], formula: "π* = (π*<sub>0</sub>, …, π*<sub>n−1</sub>)"},
];

// ----------------------------------------------------------------------
// Estado de la página
// ----------------------------------------------------------------------
const LIBRE = {titulo: "Mi propia cadena", estados: ["1", "2", "3"], matriz: () => [[0.5, 0.5, 0], [0.25, 0.5, 0.25], [0, 0.5, 0.5]], inicial: 0,
  nota: "Escriba las probabilidades. Puede agregar o quitar estados (hasta 8)."};
const CASOS_PAGINA = {ferreteria: CASOS.ferreteria, ferreteria1: CASOS.ferreteria1, markov: CASOS.markov, navegante: CASOS.navegante, ciclo: CASOS.ciclo,
  ehrenfest: CASOS.ehrenfest, taller: CASOS.taller, dosClases: CASOS.dosClases, libre: LIBRE};
let caso = "ferreteria", P = CASOS.ferreteria.matriz(), nombres = [...CASOS.ferreteria.estados], valida = true;
let diag = null, est = null, editor = null, flujo = null, traza = [], k = 0, reloj = null;

const sub = (j) => `<sub>${nombres[j]}</sub>`;
const vector = (v, d = 4) => `(${v.map((x) => numCorto(x, d)).join("; ")})`;
const conjunto = (miembros) => `{${miembros.map((i) => nombres[i]).join(", ")}}`;

// ----------------------------------------------------------------------
// Qué dice la teoría de esta cadena
// ----------------------------------------------------------------------
function diagnosticar() {
  const cl = clasificar(P), cerradas = cl.clases.filter((c) => c.cerrada);
  const transitorios = cl.clases.filter((c) => !c.cerrada).flatMap((c) => c.miembros);
  const unica = cerradas.length === 1, d = unica ? cerradas[0].periodo : null, converge = unica && d === 1;
  let texto;
  if (cl.irreducible && d === 1) texto = "La cadena es irreducible y aperiódica, es decir, ergódica. Por eso π* existe, es única y es el límite de π(n) desde cualquier estado inicial.";
  else if (cl.irreducible) texto = `La cadena es irreducible con período ${d}. π* existe, es única y es la fracción del tiempo en cada estado, pero π(n) no converge: oscila con período ${d}.`;
  else if (unica) texto = `La cadena no es irreducible, pero tiene una sola clase cerrada, ${conjunto(cerradas[0].miembros)}. Por eso π* es única y vale cero en ${transitorios.length === 1 ? "el estado transitorio" : "los estados transitorios"} ${conjunto(transitorios)}. ` +
    (d === 1 ? "Como la clase cerrada es aperiódica, π(n) converge a π*." : `Como la clase cerrada tiene período ${d}, π(n) oscila.`);
  else texto = `La cadena tiene ${cerradas.length} clases cerradas, ${cerradas.map((c) => conjunto(c.miembros)).join(" y ")}. Cada una tiene su propia distribución estacionaria y cualquier mezcla de ellas también lo es, así que π* no es única y el límite de π(n) depende del estado inicial.`;
  return {cl, cerradas, transitorios, unica, d, converge, texto};
}
/** π* de una clase cerrada, completada con ceros, para comparar con una trayectoria que quedó en ella. */
function estacionariaDeClase(miembros) {
  const sub2 = miembros.map((a) => miembros.map((b) => P[a][b])), r = estacionaria(sub2), pi = new Array(P.length).fill(0);
  if (r.pi) miembros.forEach((a, q) => { pi[a] = r.pi[q]; });
  return pi;
}

// ----------------------------------------------------------------------
// 1. π(n) desde cada estado inicial
// ----------------------------------------------------------------------
const leerPasos = () => Math.min(Math.max(Math.round(Number($("pasos").value) || 30), 5), 300);
function pintarDistribuciones() {
  const j = Number($("estado-j").value), N = leerPasos(), promedio = $("promedio").checked, m = P.length;
  const series = P.map((_, i) => {
    const filas = distribuciones(P, Array.from({length: m}, (_, q) => (q === i ? 1 : 0)), N);
    let acum = 0;
    const puntos = filas.map((f, n) => { acum += f[j]; return [n, promedio ? acum / (n + 1) : f[j]]; });
    return {nombre: `desde ${nombres[i]}`, color: COLORES_CLASE[i % 8], puntos};
  });
  const referencias = est.pi ? [{y: est.pi[j], texto: `π* de ${nombres[j]} = ${numCorto(est.pi[j], 4)}`}] : [];
  graficoLineas($("g-dist"), {series, alto: 240, referencias, x: {etiqueta: "período n", dominio: [0, N]},
    y: {etiqueta: promedio ? `promedio de P(X_k = ${nombres[j]} | X₀ = i) para k ≤ n` : `P(Xₙ = ${nombres[j]} | X₀ = i)`, dominio: [0, 1]},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  const finales = series.map((s) => s.puntos[N][1]);
  let nota;
  if (diag.converge) {
    const brecha = Math.max(...finales.map((v) => Math.abs(v - est.pi[j])));
    nota = brecha < 0.01
      ? `Las curvas se juntan en π*${sub(j)} = ${numCorto(est.pi[j], 4)}. En n = ${N}, la mayor distancia entre una curva y π*${sub(j)} es ${brecha < 5e-5 ? "menor que 0,0001" : numCorto(brecha, 4)}.`
      : `Las curvas van hacia π*${sub(j)} = ${numCorto(est.pi[j], 4)}, pero despacio: en n = ${N}, la mayor distancia entre una curva y π*${sub(j)} todavía es ${numCorto(brecha, 4)}. Aumente el número de períodos.`;
  } else if (diag.unica && !promedio) nota = `Las curvas no se juntan, porque π(n) oscila con período ${diag.d}. Marque «Mostrar el promedio»: el promedio de π(0), …, π(n) es la fracción esperada del tiempo, y esa sí converge a π*${sub(j)} = ${numCorto(est.pi[j], 4)}.`;
  else if (diag.unica) nota = `Aunque π(n) oscile, el promedio de π(0), …, π(n) se acerca a π*${sub(j)} = ${numCorto(est.pi[j], 4)} desde cualquier estado inicial.`;
  else nota = "Las curvas que salen de clases cerradas distintas no se juntan, y las que salen de un estado transitorio terminan en una mezcla que depende de en qué clase cae la cadena. No hay una sola π* a la cual converger.";
  $("nota-dist").innerHTML = nota;
}

// ----------------------------------------------------------------------
// 2. La fracción del tiempo en una trayectoria (teorema ergódico)
// ----------------------------------------------------------------------
function leerLargo() { return Math.min(Math.max(Math.round(Number($("largo").value) || 5000), 10), 200000); }
function leerSemilla() { return Math.max(Math.round(Number($("semilla").value) || 1), 1); }
function pintarFraccion() {
  const L = leerLargo(), x0 = Number($("inicial").value), m = P.length;
  const {trayectoria} = simularCadena(P, x0, L, generador(leerSemilla()));
  // Puntos de la curva: todos hasta 60 y después espaciados en escala logarítmica
  const marcas = new Set();
  for (let q = 1; q <= Math.min(60, L + 1); q++) marcas.add(q);
  for (let e = Math.log10(60); e <= Math.log10(L + 1); e += 0.01) marcas.add(Math.round(10 ** e));
  marcas.add(L + 1);
  const cuenta = new Array(m).fill(0), puntos = P.map(() => []);
  trayectoria.forEach((x, n) => { cuenta[x]++; if (marcas.has(n + 1)) for (let j = 0; j < m; j++) puntos[j].push([n + 1, cuenta[j] / (n + 1)]); });
  const fraccion = cuenta.map((c) => c / (L + 1));
  // Referencia: π* si es única; si no, la de la clase cerrada en la que terminó la trayectoria
  const ultimo = trayectoria[trayectoria.length - 1], claseFinal = diag.cl.clases[diag.cl.claseDe[ultimo]];
  const ref = est.pi || (claseFinal.cerrada ? estacionariaDeClase(claseFinal.miembros) : null);
  const series = P.map((_, j) => ({nombre: nombres[j], color: COLORES_CLASE[j % 8], puntos: puntos[j]}));
  if (ref) P.forEach((_, j) => series.push({nombre: `π*${nombres[j]}`, color: COLORES_CLASE[j % 8], puntos: [[1, ref[j]], [L + 1, ref[j]]], guion: "5 4", ancho: 1.2, sinLeyenda: true, sinCursor: true}));
  graficoLineas($("g-fraccion"), {series, alto: 240, x: {etiqueta: "períodos observados (escala logarítmica)", dominio: [1, L + 1], log: true},
    y: {etiqueta: "fracción del tiempo en cada estado", dominio: [0, 1]}, formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
  const titulo = est.pi ? "π*" : "π* de la clase";
  $("tabla-fraccion").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>Estado</th><th>Fracción</th><th>${titulo}</th></tr></thead><tbody>` +
    P.map((_, j) => `<tr><td><span class="muestra" style="background:${COLORES_CLASE[j % 8]}"></span>${nombres[j]}</td><td>${num(fraccion[j], 4)}</td><td>${ref ? num(ref[j], 4) : "—"}</td></tr>`).join("") + "</tbody></table>";
  let nota;
  if (est.pi) {
    const brecha = Math.max(...fraccion.map((v, j) => Math.abs(v - est.pi[j])));
    nota = `Las líneas punteadas son π*. Con ${num(L, 0)} períodos, la mayor diferencia entre la fracción del tiempo y π* es ${brecha < 5e-5 ? "menor que 0,0001" : numCorto(brecha, 4)}. Es el teorema ergódico, que también vale para las cadenas periódicas.`;
    if (diag.transitorios.length) nota += ` Las visitas a ${conjunto(diag.transitorios)} se acaban pronto, y su fracción tiende a cero.`;
  } else nota = claseFinal.cerrada
    ? `La trayectoria quedó en la clase cerrada ${conjunto(claseFinal.miembros)} y de ahí no sale. Su fracción del tiempo se acerca a la distribución estacionaria de esa clase (las líneas punteadas). Cambie la semilla: desde un estado transitorio, la cadena puede caer en otra clase.`
    : "La trayectoria todavía no llegó a una clase cerrada. Aumente el número de períodos.";
  $("nota-fraccion").innerHTML = nota;
}

// ----------------------------------------------------------------------
// 3. La función estacionaria, paso a paso
// ----------------------------------------------------------------------
function trazaEstacionaria() {
  const n = P.length, t = [{id: "inicio", filas: 0}, {id: "n", filas: 0}];
  for (let j = 0; j < n; j++) { t.push({id: "ciclo", filas: j, j, sigue: true}); t.push({id: "fila", filas: j + 1, j}); }
  t.push({id: "ciclo", filas: n, j: n, sigue: false});
  t.push({id: "unos", filas: n, unos: true});
  t.push({id: "b", filas: n, unos: true, b: true});
  t.push({id: "resolver", filas: n, unos: true, b: true, resuelto: true});
  t.push({id: "fin", filas: n, unos: true, b: true, resuelto: true});
  return t;
}
/** La ecuación de balance del estado j escrita como en el libro: π_j = Σ_i p_ij π_i. */
function ecuacion(j) {
  const terminos = P.map((f, i) => (f[j] > 1e-12 ? (Math.abs(f[j] - 1) < 1e-12 ? "" : numCorto(f[j], 3) + "·") + `π${sub(i)}` : null)).filter(Boolean);
  return `π${sub(j)} = ${terminos.length ? terminos.join(" + ") : "0"}`;
}
function pintarSistema(paso) {
  const n = P.length, A = est.A;
  const activa = paso.id === "fila" ? paso.j : paso.id === "unos" ? n - 1 : null;
  const cab = `<tr><th></th>${P.map((_, i) => `<th>π${sub(i)}</th>`).join("")}<th></th><th>b</th></tr>`;
  const filas = P.map((_, j) => {
    if (j >= paso.filas) return `<tr><td class="gris">ecuación de ${nombres[j]}</td>${P.map(() => "<td></td>").join("")}<td></td><td></td></tr>`;
    const coef = j === n - 1 && paso.unos ? A[n - 1] : P.map((f, i) => f[j] - (i === j ? 1 : 0));
    const nombre = j === n - 1 && paso.unos ? "normalización" : `ecuación de ${nombres[j]}`;
    return `<tr class="${j === activa ? "actual" : ""}"><td>${nombre}</td>${coef.map((v) => `<td class="${Math.abs(v) < 1e-12 ? "gris" : ""}">${Math.abs(v) < 1e-12 ? "0" : numCorto(v, 3)}</td>`).join("")}` +
      `<td>=</td><td>${paso.b ? (j === n - 1 ? 1 : 0) : ""}</td></tr>`;
  }).join("");
  let pie = "";
  if (paso.resuelto) pie = est.pi
    ? `<tr><td><b>π*</b></td>${est.pi.map((v) => `<td><b>${numCorto(v, 4)}</b></td>`).join("")}<td></td><td></td></tr>`
    : `<tr><td colspan="${n + 3}" style="color:#b42318">LinAlgError: Singular matrix</td></tr>`;
  $("sistema").innerHTML = `<table class="tabla-traza compacta">${"<thead>" + cab + "</thead>"}<tbody>${filas}${pie}</tbody></table>`;
}
function pintarPaso() {
  const paso = traza[k], n = P.length, ult = nombres[n - 1];
  $("atras").disabled = k <= 0; $("adelante").disabled = k >= traza.length - 1;
  pintarSistema(paso);
  let extra = "", texto = "";
  switch (paso.id) {
    case "inicio":
      texto = enc("Inicio") + "La función recibe la matriz P y devuelve el vector π* que cumple π*P = π* y suma 1. No simula nada: resuelve un sistema de ecuaciones lineales, como en el procedimiento a mano.";
      break;
    case "n":
      extra = `n = ${n}`;
      texto = enc("El tamaño") + `Hay ${n} estados, así que el sistema tiene ${n} ecuaciones y ${n} incógnitas, ${P.map((_, i) => `π${sub(i)}`).join(", ")}.`;
      break;
    case "ciclo":
      extra = paso.sigue ? `falta la ecuación de ${nombres[paso.j]}` : `ya están las ${n} ecuaciones`;
      texto = paso.sigue ? enc(`Estado ${nombres[paso.j]}`) + `Falta la ecuación del estado ${nombres[paso.j]}.`
        : enc("Todas las ecuaciones") + "Ya hay una ecuación por estado, pero una de ellas sobra: si se suman todas, queda 0 = 0, porque cada fila de P suma 1. Con estas ecuaciones solas, cualquier múltiplo de π* también sería solución.";
      break;
    case "fila":
      extra = `${ecuacion(paso.j)}, que pasa a ser la fila ${paso.j} de A`;
      texto = enc(`Estado ${nombres[paso.j]}`) + `Para estar en ${nombres[paso.j]} hay que venir de algún estado i y pasar de i a ${nombres[paso.j]}: ${ecuacion(paso.j)}. ` +
        `Al pasar π${sub(paso.j)} al otro lado queda la fila de A, que es la <b>columna</b> ${nombres[paso.j]} de P con −1 en la diagonal; por eso el código usa la transpuesta <code>P.T</code>.` +
        (paso.j === 0 ? " En el código, la línea <code>A = P.T - np.eye(n)</code> arma todas las filas de una vez; el flujograma la abre en un ciclo para ver cada ecuación." : "");
      break;
    case "unos":
      extra = `la ecuación de ${ult}, ${ecuacion(n - 1)}, se cambia por ${P.map((_, i) => `π${sub(i)}`).join(" + ")} = 1`;
      texto = enc("La normalización") + `La ecuación del último estado, ${ult}, se descarta y en su lugar va la condición de que las probabilidades sumen 1. A mano se descarta la ecuación más larga; el código descarta siempre la última, y el resultado es el mismo.`;
      break;
    case "b":
      extra = `b = (${P.map((_, j) => (j === n - 1 ? 1 : 0)).join("; ")})`;
      texto = enc("El lado derecho") + "Las ecuaciones de balance quedaron igualadas a 0 y la normalización a 1.";
      break;
    case "resolver":
      if (est.pi) {
        const llegada = est.pi.reduce((s, v, i) => s + v * P[i][n - 1], 0);
        extra = `π* = ${vector(est.pi)}`;
        texto = enc("Resolver") + `<code>np.linalg.solve</code> resuelve el sistema por eliminación gaussiana, que es lo mismo que despejar y reemplazar a mano. La ecuación que se descartó sirve de comprobación: Σ<sub>i</sub> π*<sub>i</sub> p<sub>i${ult}</sub> = ${numCorto(llegada, 4)}, igual a π*${sub(n - 1)} = ${numCorto(est.pi[n - 1], 4)}.`;
      } else {
        extra = "LinAlgError: Singular matrix";
        texto = enc("Resolver") + `El sistema no tiene una solución única. La cadena tiene ${diag.cerradas.length} clases cerradas y cada una tiene su propia distribución estacionaria, así que, aun con la normalización, hay infinitas soluciones. Casi siempre <code>np.linalg.solve</code> se detiene con el error <code>LinAlgError: Singular matrix</code>; a veces, por errores de redondeo, devuelve una de esas soluciones sin avisar.`;
      }
      break;
    default:
      extra = est.pi ? `π* = ${vector(est.pi)}` : "no hay resultado";
      texto = enc("Fin") + (est.pi ? `La función devuelve π* = ${vector(est.pi)}. Es la distribución con la que se dibujan los nodos del diagrama.` : "Con el error, la función no devuelve nada y la celda del cuaderno se detiene. Antes de resolver conviene clasificar la cadena: con más de una clase cerrada, π* no es única.");
  }
  flujo.activar(paso.id, extra);
  $("narracion").innerHTML = texto;
}
function detener() { if (reloj) { clearInterval(reloj); reloj = null; } $("reproducir").textContent = "Reproducir"; }
function reproducir() {
  if (reloj) { detener(); return; }
  if (k >= traza.length - 1) k = 0;
  $("reproducir").textContent = "Pausa";
  reloj = setInterval(() => { if (k >= traza.length - 1) { detener(); return; } k++; pintarPaso(); }, 900);
}

// ----------------------------------------------------------------------
// Todo junto
// ----------------------------------------------------------------------
function pintarGrafo() {
  const pi = est && est.pi;
  dibujarGrafo($("grafo"), P.map((f) => f.map((v) => Math.max(v, 0))), {nombres, tamanos: pi || null, marcas: pi ? Object.fromEntries(pi.map((v, j) => [j, numCorto(v, 3)])) : {},
    colores: diag ? P.map((_, i) => (diag.transitorios.includes(i) ? "#f3f3f1" : "#cfe0f6")) : null});
  $("nota-grafo").innerHTML = pi ? "El tamaño de cada estado es su probabilidad estacionaria π*<sub>j</sub>, que aparece al lado del nodo." : (valida ? "Sin una π* única, los nodos se dibujan todos del mismo tamaño." : "");
}
function recalcular() {
  detener();
  valida = esValida(P);
  const controles = ["estado-j", "pasos", "promedio", "inicial", "largo", "semilla", "otra", "reiniciar", "atras", "adelante", "reproducir"];
  controles.forEach((id) => { $(id).disabled = !valida; });
  if (!valida) {
    diag = null; est = null;
    const malas = validar(P).filter((f) => !f.ok).map((f) => nombres[f.fila]);
    $("veredicto").innerHTML = `${enc("La matriz no es de transición")}Las filas de ${malas.join(", ")} no suman 1 o tienen números negativos. Corríjalas o use «normalizar».`;
    pintarGrafo();
    for (const id of ["g-dist", "nota-dist", "g-fraccion", "tabla-fraccion", "nota-fraccion", "sistema", "narracion", "puente"]) $(id).innerHTML = "";
    return;
  }
  diag = diagnosticar();
  est = estacionaria(P);
  $("veredicto").innerHTML = enc("Qué dice la teoría") + diag.texto;
  pintarGrafo();
  pintarDistribuciones();
  pintarFraccion();
  flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
  traza = trazaEstacionaria();
  k = 0;
  pintarPaso();
}
function llenarEstados(inicial) {
  const previoJ = Number($("estado-j").value) || 0;
  $("estado-j").innerHTML = nombres.map((n, i) => `<option value="${i}">${n}</option>`).join("");
  $("estado-j").value = String(previoJ < nombres.length ? previoJ : 0);
  $("inicial").innerHTML = nombres.map((n, i) => `<option value="${i}">${n}</option>`).join("");
  $("inicial").value = String(inicial < nombres.length ? inicial : 0);
}
function cargarCaso() {
  const c = CASOS_PAGINA[caso];
  P = c.matriz(); nombres = [...c.estados];
  $("nota-caso").textContent = c.nota;
  $("estado-j").value = "0";
  llenarEstados(c.inicial);
  $("editor").replaceChildren();
  editor = editorMatriz($("editor"), {P, nombres, redimensionable: caso === "libre", alCambiar: (M, ok, et) => {
    const cambioTamano = et.length !== nombres.length;
    P = M; nombres = et;
    if (cambioTamano) llenarEstados(Number($("inicial").value));
    recalcular();
  }});
  recalcular();
}

$("caso").innerHTML = Object.entries(CASOS_PAGINA).map(([k2, c]) => `<option value="${k2}">${c.titulo}</option>`).join("");
$("caso").addEventListener("change", () => { caso = $("caso").value; cargarCaso(); });
$("restaurar").addEventListener("click", cargarCaso);
for (const id of ["estado-j", "pasos", "promedio"]) $(id).addEventListener("change", () => { if (valida) pintarDistribuciones(); });
for (const id of ["inicial", "largo", "semilla"]) $(id).addEventListener("change", () => { if (valida) pintarFraccion(); });
$("otra").addEventListener("click", () => { $("semilla").value = leerSemilla() + 1; pintarFraccion(); });
$("adelante").addEventListener("click", () => { detener(); if (k < traza.length - 1) k++; pintarPaso(); });
$("atras").addEventListener("click", () => { detener(); if (k > 0) k--; pintarPaso(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarPaso(); });
$("reproducir").addEventListener("click", reproducir);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20 || !valida) return;
  anchoPrevio = window.innerWidth;
  pintarGrafo(); pintarDistribuciones(); pintarFraccion();
  flujo = crearFlujograma($("flujo"), FLUJO, {codigo: CODIGO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
  pintarPaso();
});
if (window.parent === window) $("abrir").style.display = "none";

cargarCaso();
avisarAltura();
