// ehrenfest_laboratorio.js — «Laboratorio: ¿cuándo se vacía la urna?» (capítulo 3, ejemplo 1).
import {generador, num, numCorto, avisarAltura} from "./comun.js";
import {tiemposEhrenfest} from "./cadenas.js";
import {el, graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const VELOCIDADES = [2, 5, 20, 100, 1000, 10000];        // pasos por segundo
const MAX_HISTORIA = 2_000_000;                         // pasos que se guardan para la gráfica
const SEGUNDOS_POR_ANO = 365.25 * 24 * 3600;
const EDAD_UNIVERSO = 13.8e9;                           // años
const AZUL = "#2a78d6", NARANJA = "#eb6834", VERDE = "#1baf7a";

let N = 10, h = 5, enA = [], x = 0, n = 0, azar = null, historia = null, ultimaBola = null;
let vaciados = 0, ultimoVacio = null, sumaVacio = 0, sumaVacio2 = 0, entreVacios = 0, primeraVacia = null;
let mitades = 0, ultimaMitad = null, sumaMitad = 0, entreMitades = 0;
let reloj = null, ultimoTiempo = 0, acumulado = 0, ultimoDibujo = 0;
let tiempos = null;

// ----------------------------------------------------------------------
// Formato de cifras grandes
// ----------------------------------------------------------------------
const SUPER = "⁰¹²³⁴⁵⁶⁷⁸⁹";
function cientifica(v, d = 2) {
  if (v < 1e6) return num(v, v < 100 ? 2 : 0);
  const e = Math.floor(Math.log10(v)), m = v / 10 ** e;
  return `${numCorto(m, d)} · 10${String(e).split("").map((c) => SUPER[c]).join("")}`;
}
/** Cuánto dura una cantidad de pasos a un millón de pasos por segundo. */
function duracion(pasos) {
  const s = pasos / 1e6;
  if (s < 1) return "menos de un segundo";
  if (s < 120) return `${numCorto(s, 1)} segundos`;
  if (s < 7200) return `${numCorto(s / 60, 1)} minutos`;
  if (s < 2 * 86400) return `${numCorto(s / 3600, 1)} horas`;
  const anos = s / SEGUNDOS_POR_ANO;
  if (anos < 2) return `${numCorto(s / 86400, 0)} días`;
  if (anos < 1e6) return `${num(anos, 0)} años`;
  return `${cientifica(anos, 1)} años`;
}

// ----------------------------------------------------------------------
// La urna
// ----------------------------------------------------------------------
function reiniciar() {
  detener();
  N = Number($("n").value); h = N / 2;
  tiempos = tiemposEhrenfest(N);
  azar = generador(Math.max(Math.round(Number($("semilla").value) || 1), 1));
  const mitad = $("inicial").value === "mitad";
  enA = Array.from({length: N}, (_, b) => mitad && b < h);
  x = mitad ? h : 0; n = 0; ultimaBola = null;
  historia = new Uint8Array(MAX_HISTORIA + 1); historia[0] = x;
  vaciados = 0; ultimoVacio = x === 0 ? 0 : null; sumaVacio = 0; sumaVacio2 = 0; entreVacios = 0; primeraVacia = null;
  mitades = 0; ultimaMitad = x === h ? 0 : null; sumaMitad = 0; entreMitades = 0;
  $("n-valor").textContent = N;
  pintarTodo();
}
/** Un paso: se sortea una bola con U y cambia de urna (P(X baja) = X/N, como en matriz_ehrenfest). */
function paso() {
  const b = Math.floor(azar() * N);
  enA[b] = !enA[b];
  x += enA[b] ? 1 : -1;
  n++;
  ultimaBola = b;
  if (n <= MAX_HISTORIA) historia[n] = x;
  if (x === 0) {
    vaciados++;
    if (primeraVacia === null) primeraVacia = n;
    if (ultimoVacio !== null) { sumaVacio += n - ultimoVacio; sumaVacio2 += (n - ultimoVacio) ** 2; entreVacios++; }
    ultimoVacio = n;
  }
  if (x === h) {
    mitades++;
    if (ultimaMitad !== null) { sumaMitad += n - ultimaMitad; entreMitades++; }
    ultimaMitad = n;
  }
}
function dar(k) { for (let q = 0; q < k; q++) paso(); }

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
function pintarUrnas() {
  const c = $("urnas");
  c.replaceChildren(); c.classList.add("grafico");
  const ancho = Math.max(280, c.clientWidth || 420), anchoUrna = (ancho - 30) / 2;
  const columnas = Math.max(5, Math.ceil(Math.sqrt(N * 1.6))), filasMax = Math.ceil(N / columnas);
  const paso = Math.min(30, (anchoUrna - 16) / columnas), r = Math.max(3.5, paso * 0.38);
  const altoUrna = Math.max(70, filasMax * paso + 22), alto = altoUrna + 30;
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": `Urna A con ${x} bolas y urna B con ${N - x}`}, c);
  [["A", 10], ["B", 20 + anchoUrna]].forEach(([nombre, x0]) => {
    el("path", {d: `M${x0},22 L${x0},${22 + altoUrna} L${x0 + anchoUrna},${22 + altoUrna} L${x0 + anchoUrna},22`, fill: "none", stroke: "#5f6470", "stroke-width": 1.6}, svg);
    const cuantas = nombre === "A" ? x : N - x;
    el("text", {x: x0 + anchoUrna / 2, y: 14, "text-anchor": "middle", class: "nombre-grupo"}, svg).textContent = `Urna ${nombre}: ${cuantas} ${cuantas === 1 ? "bola" : "bolas"}`;
  });
  // Cada urna apila sus bolas desde el fondo, en orden de número
  const conteo = {A: 0, B: 0};
  for (let b = 0; b < N; b++) {
    const u = enA[b] ? "A" : "B", q = conteo[u]++, x0 = u === "A" ? 10 : 20 + anchoUrna;
    const cx = x0 + 8 + paso * (q % columnas) + paso / 2, cy = 22 + altoUrna - 6 - paso * Math.floor(q / columnas) - paso / 2;
    const ultima = b === ultimaBola;
    el("circle", {cx, cy, r, fill: ultima ? "#fff4c2" : u === "A" ? "#cfe0f6" : "#e7e8eb", stroke: ultima ? "#1a1a2e" : "#5f6470", "stroke-width": ultima ? 2 : 1}, svg);
    if (N <= 30) el("text", {x: cx, y: cy + 3.5, "text-anchor": "middle", style: "font-size:9.5px;fill:#1a1a2e"}, svg).textContent = b + 1;
  }
  $("nota-urnas").textContent = ultimaBola === null ? "Todavía no se ha sorteado ninguna bola." : `En el paso ${num(n, 0)} salió la bola ${ultimaBola + 1}, que pasó a la urna ${enA[ultimaBola] ? "A" : "B"} (marcada en amarillo).`;
}
function pintarIndicadores() {
  $("i-n").textContent = num(n, 0);
  $("i-n-det").textContent = n ? `a un millón de pasos por segundo: ${duracion(n)}` : "";
  $("i-x").textContent = x;
  const banda = Math.sqrt(N);
  $("i-x-det").textContent = `casi siempre entre ${Math.max(0, Math.ceil(h - banda))} y ${Math.min(N, Math.floor(h + banda))}`;
  $("i-v").textContent = num(vaciados, 0);
  const mediaV = sumaVacio / Math.max(entreVacios, 1), eeV = entreVacios > 1 ? Math.sqrt(Math.max(sumaVacio2 / entreVacios - mediaV ** 2, 0) / (entreVacios - 1)) : null;
  $("i-v-det").textContent = entreVacios ? `cada ${numCorto(mediaV, 1)}${eeV !== null ? ` ± ${numCorto(eeV, 1)}` : ""} pasos en promedio (teórico ${cientifica(tiempos.vacia)})` : primeraVacia !== null ? `la primera vez en el paso ${num(primeraVacia, 0)}` : `teórico: cada ${cientifica(tiempos.vacia)} pasos`;
  $("i-m").textContent = num(mitades, 0);
  $("i-m-det").textContent = entreMitades ? `cada ${numCorto(sumaMitad / entreMitades, 2)} pasos en promedio (teórico ${numCorto(tiempos.mitad, 2)})` : `teórico: cada ${numCorto(tiempos.mitad, 2)} pasos`;
  let t;
  if (N <= 12) t = `Con ${N} bolas, la urna A vuelve a quedar vacía en promedio cada 2<sup>${N}</sup> = ${num(tiempos.vacia, 0)} pasos. Dé 100 000 pasos y compare el promedio observado con ese número. Los tiempos entre vaciados varían mucho y el promedio tarda en estabilizarse; el ± es su error estándar.`;
  else if (N <= 24) t = `Con ${N} bolas, la urna A vuelve a quedar vacía en promedio cada 2<sup>${N}</sup> = ${num(tiempos.vacia, 0)} pasos. Con varios clics en «Dar 100 000 pasos» quizás la vea vaciarse un par de veces, mientras que la mitad se visita cada ${numCorto(tiempos.mitad, 1)} pasos.`;
  else t = `Con ${N} bolas, el tiempo medio para volver a la urna A vacía es 2<sup>${N}</sup> ≈ ${cientifica(tiempos.vacia)} pasos; a un millón de pasos por segundo, ${duracion(tiempos.vacia)}` +
    (tiempos.vacia / 1e6 / SEGUNDOS_POR_ANO > EDAD_UNIVERSO ? `, más que la edad del universo (unos 13 800 millones de años)` : "") +
    `. La cadena vuelve con probabilidad uno, ${tiempos.vacia / 1e6 / SEGUNDOS_POR_ANO >= 100 ? "pero nadie lo verá" : "pero aquí no alcanzará a verlo"}; la mitad, en cambio, se repite cada ${numCorto(tiempos.mitad, 1)} pasos.`;
  $("narracion").innerHTML = enc(`N = ${N}`) + t;
}
function pintarTrayectoria() {
  const L = Math.min(n, MAX_HISTORIA);
  let series;
  if (L <= 1500) series = [{nombre: "bolas en A", color: AZUL, puntos: Array.from({length: L + 1}, (_, q) => [q, historia[q]]), ancho: 1.4}];
  else {
    // Por tramos: el mínimo y el máximo de cada tramo forman la banda; la línea es el último valor
    const cajas = 700, tam = L / cajas, banda = [], puntos = [];
    for (let c = 0; c < cajas; c++) {
      const a = Math.floor(c * tam), b = Math.max(a + 1, Math.floor((c + 1) * tam));
      let mn = 255, mx = 0;
      for (let q = a; q < b; q++) { const v = historia[q]; if (v < mn) mn = v; if (v > mx) mx = v; }
      banda.push([b, mn, mx]); puntos.push([b, historia[b - 1]]);
    }
    series = [{nombre: "bolas en A (mínimo y máximo por tramo)", color: AZUL, puntos, banda, ancho: 1}];
  }
  graficoLineas($("g-tray"), {series, alto: 210, leyenda: false, referencias: [{y: h, texto: `N/2 = ${h}`}],
    x: {etiqueta: "paso n", dominio: [0, Math.max(L, 10)]}, y: {etiqueta: "bolas en la urna A", dominio: [0, N]},
    formatoX: (v) => (v >= 1e5 ? cientifica(v, 1).replace(/,0 ·/, " ·") : num(v, 0)), formatoY: (v) => num(v, 0)});
  let t = "";
  if (n > MAX_HISTORIA) t = `La gráfica muestra los primeros ${num(MAX_HISTORIA, 0)} pasos. `;
  if (L > 1500) t += "Con tantos pasos, cada punto resume un tramo: la banda va del mínimo al máximo de bolas en A dentro del tramo. ";
  if ($("inicial").value === "vacia" && n >= 20) t += vaciados ? `La urna A volvió a quedar vacía ${vaciados === 1 ? "una vez" : `${num(vaciados, 0)} veces`}.` : "La cadena sale de la urna vacía hacia la mitad y, al menos por ahora, no ha vuelto.";
  $("nota-tray").innerHTML = t;
}
function pintarTiempos() {
  const grilla = [];
  for (let k = 2; k <= 100; k += 2) grilla.push(tiemposEhrenfest(k));
  const g = graficoLineas($("g-tiempos"), {series: [
    {nombre: "volver a A vacía, 2ᴺ", color: NARANJA, puntos: grilla.map((t) => [t.N, t.vacia])},
    {nombre: "de la mitad a A vacía", color: VERDE, puntos: grilla.map((t) => [t.N, t.mitadHastaVacia]), guion: "6 4"},
    {nombre: "volver a la mitad", color: AZUL, puntos: grilla.map((t) => [t.N, t.mitad])}],
  alto: 240, x: {etiqueta: "número de bolas N", dominio: [2, 100]}, y: {etiqueta: "pasos (escala logarítmica)", log: true},
  formatoX: (v) => num(v, 0), formatoY: (v, info) => cientifica(v, 3)});
  g.marcarX(N);
  const filas = [
    ["Volver a la urna A vacía, partiendo vacía", "m<sub>00</sub> = 1/π*<sub>0</sub> = 2<sup>N</sup>", tiempos.vacia],
    ["Vaciar la urna A, partiendo de la mitad", "m<sub>N/2, 0</sub>", tiempos.mitadHastaVacia],
    ["Vaciar cualquiera de las dos, partiendo de la mitad", "A = {0, N}", tiempos.mitadHastaUna],
    ["Volver a la mitad, partiendo de la mitad", "m<sub>N/2, N/2</sub> = 1/π*<sub>N/2</sub>", tiempos.mitad],
  ].map(([q, f, v]) => `<tr><td style="text-align:left">${q}<br><span class="gris">${f}</span></td><td>${cientifica(v)}</td><td>${duracion(v)}</td></tr>`).join("");
  $("tabla-tiempos").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th style="text-align:left">Con N = ${N} bolas</th><th>Pasos en promedio</th><th>A un millón de pasos por segundo</th></tr></thead><tbody>${filas}</tbody></table>`;
  $("nota-tiempos").innerHTML = "Las dos primeras curvas casi se tocan: desde la urna vacía, la cadena a veces vuelve a los dos pasos y a veces se va hacia la mitad, de donde tarda casi lo mismo que si hubiera empezado ahí. " +
    "Los tiempos hasta vaciar salen de las ecuaciones del primer paso. Como la cadena sube o baja de a una bola, se resuelven una por una desde el estado N, donde solo se puede bajar. " +
    "Para N grande no conviene resolverlas con <code>np.linalg.solve</code>: los tiempos van de unos pocos pasos a 2<sup>N</sup> y el redondeo los arruina. Con N = 60, en el computador donde se preparó el libro, <code>primera_pasada</code> devuelve un número negativo.";
}
function pintarTodo() { pintarUrnas(); pintarIndicadores(); pintarTrayectoria(); pintarTiempos(); }
function pintarMovil() { pintarUrnas(); pintarIndicadores(); const ahora = performance.now(); if (ahora - ultimoDibujo > 250) { pintarTrayectoria(); ultimoDibujo = ahora; } }

// ----------------------------------------------------------------------
// Animación
// ----------------------------------------------------------------------
function detener() {
  const corria = !!reloj;
  if (reloj) { cancelAnimationFrame(reloj); reloj = null; }
  $("reproducir").textContent = "Reproducir";
  if (corria) pintarTrayectoria();
}
function cuadro(t) {
  const dt = Math.min(0.25, (t - ultimoTiempo) / 1000);
  ultimoTiempo = t;
  acumulado += dt * VELOCIDADES[$("velocidad").value];
  const k = Math.floor(acumulado);
  if (k > 0) { acumulado -= k; dar(k); pintarMovil(); }
  reloj = requestAnimationFrame(cuadro);
}
function reproducir() {
  if (reloj) { detener(); return; }
  $("reproducir").textContent = "Pausa";
  ultimoTiempo = performance.now(); acumulado = 0;
  reloj = requestAnimationFrame(cuadro);
}
const mostrarVelocidad = () => { $("velocidad-valor").textContent = `${num(VELOCIDADES[$("velocidad").value], 0)} pasos por segundo`; };

$("n").addEventListener("input", () => { $("n-valor").textContent = $("n").value; });
$("n").addEventListener("change", reiniciar);
for (const id of ["inicial", "semilla"]) $(id).addEventListener("change", reiniciar);
$("reiniciar").addEventListener("click", reiniciar);
$("reproducir").addEventListener("click", reproducir);
$("mil").addEventListener("click", () => { dar(1000); pintarTodo(); });
$("cienmil").addEventListener("click", () => { dar(100000); pintarTodo(); });
$("velocidad").addEventListener("input", mostrarVelocidad);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintarTodo(); } });
if (window.parent === window) $("abrir").style.display = "none";

mostrarVelocidad();
reiniciar();
avisarAltura();
