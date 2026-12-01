// prueba_estacionaria.mjs — comprueba las funciones del capítulo 2 en cadenas.js (estacionaria, matrizPagerank,
// matrizEnlaces, matrizTaller) contra las del cuaderno (referencias_estacionaria.json) y contra las cifras del libro.
// Uso: node prueba_estacionaria.mjs <carpeta de las simulaciones> <referencias_estacionaria.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_estacionaria.json", "utf-8"));
const c = await import(pathToFileURL(resolve(carpeta, "cadenas.js")).href);

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-8) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const esEstacionaria = (pi, P) => c.distancia(c.pasoDistribucion(pi, P).pi, pi) < 1e-9 && cerca(pi.reduce((a, b) => a + b, 0), 1, 1e-9);
const unidad = (m, i) => Array.from({length: m}, (_, j) => (j === i ? 1 : 0));

// 1. Matrices al azar: la misma π* que estacionaria; singular exactamente cuando hay más de una clase cerrada
let numpySinError = 0;
for (const [k, x] of ref.matrices.entries()) {
  const r = c.estacionaria(x.P), cerradas = c.clasificar(x.P).clases.filter((q) => q.cerrada).length;
  comprobar(cerradas === x.cerradas, `matriz ${k}: ${cerradas} clases cerradas vs ${x.cerradas}`);
  comprobar(r.singular === (x.cerradas > 1), `matriz ${k}: singular = ${r.singular} con ${x.cerradas} clases cerradas`);
  if (x.cerradas === 1) {
    comprobar(!x.singular, `matriz ${k}: numpy no debería fallar con una sola clase cerrada`);
    if (r.pi && x.pi) r.pi.forEach((v, j) => comprobar(cerca(v, x.pi[j]), `matriz ${k}: π*_${j} ${v} vs ${x.pi[j]}`));
    if (r.pi) comprobar(esEstacionaria(r.pi, x.P), `matriz ${k}: π* P = π*`);
  } else if (!x.singular) {
    // Por redondeo, np.linalg.solve a veces no lanza el error y devuelve una de las infinitas soluciones
    numpySinError++;
    comprobar(esEstacionaria(x.pi, x.P), `matriz ${k}: lo que devolvió numpy sin error también es estacionaria`);
  }
  const filas = c.distribuciones(x.P, unidad(x.P.length, 0), 12);
  x.filas.forEach((f, n) => f.forEach((v, j) => comprobar(cerca(filas[n][j], v, 1e-10), `matriz ${k}: π_${j}(${n})`)));
}

// 2. Redes al azar: G = αP + (1 − α)/N, su π* y la cota ‖π(n) − π*‖ ≤ αⁿ ‖π(0) − π*‖
for (const [k, x] of [...ref.redes, ...ref.redes_libro].entries()) {
  const G = x.enlaces ? c.matrizPagerank(c.matrizEnlaces(x.enlaces.map((f) => f.map(Boolean))), x.alfa) : x.G;
  if (x.enlaces) x.G.forEach((f, i) => f.forEach((v, j) => comprobar(cerca(G[i][j], v, 1e-12), `red ${k}, α = ${x.alfa}: G(${i}, ${j})`)));
  const r = c.estacionaria(G);
  comprobar(r.singular === x.singular, `red ${k}, α = ${x.alfa}: singular ${r.singular} vs ${x.singular}`);
  if (r.pi && x.pi) r.pi.forEach((v, j) => comprobar(cerca(v, x.pi[j]), `red ${k}, α = ${x.alfa}: π*_${j}`));
  if (r.pi) {
    const filas = c.distribuciones(G, unidad(G.length, 0), 30), e0 = c.distancia(filas[0], r.pi);
    filas.forEach((f, n) => comprobar(c.distancia(f, r.pi) <= e0 * x.alfa ** n + 1e-12, `red ${k}, α = ${x.alfa}: cota en n = ${n}`));
  }
  if (x.filas) { const mias = c.distribuciones(G, unidad(G.length, 0), 40); x.filas.forEach((f, n) => f.forEach((v, j) => comprobar(cerca(mias[n][j], v, 1e-10), `${x.red}, α = ${x.alfa}: π_${j}(${n})`))); }
}
// Las redes del laboratorio, armadas con matrizEnlaces como en la página
const LIBRO = {ejemplo: [[1, 2], [2], [0], [0, 1, 2]], ciclo: [[1], [2], [0]], dosGrupos: [[1], [0], [3], [2]], seis: [[1], [2], [0], [2, 4], [5], [3]]};
for (const x of ref.redes_libro) {
  const lista = LIBRO[x.red], N = lista.length;
  const G = c.matrizPagerank(c.matrizEnlaces(lista.map((l) => Array.from({length: N}, (_, j) => l.includes(j)))), x.alfa);
  x.G.forEach((f, i) => f.forEach((v, j) => comprobar(cerca(G[i][j], v, 1e-12), `${x.red}, α = ${x.alfa}: G(${i}, ${j}) desde los enlaces`)));
}

// 3. Taller: la matriz, π* resolviendo el sistema y con la fórmula de producto
for (const x of ref.taller) {
  const P = c.matrizTaller(x.tecnicos), r = c.estacionaria(P);
  x.P.forEach((f, i) => f.forEach((v, j) => comprobar(cerca(P[i][j], v, 1e-12), `taller con ${x.tecnicos} técnicos: p(${i}, ${j})`)));
  r.pi.forEach((v, j) => comprobar(cerca(v, x.pi[j]) && cerca(v, x.producto[j]), `taller con ${x.tecnicos} técnicos: π*_${j}`));
}

// 4. Cifras del libro
{
  const f0 = c.estacionaria(c.matrizFerreteria(0)).pi;
  comprobar([343, 390, 350, 147].every((v, j) => cerca(f0[j], v / 1230, 1e-12)), `ferretería s = 0: π* = (343, 390, 350, 147)/1230: ${f0}`);
  comprobar(cerca(f0.reduce((s, v, j) => s + v * [5.1, 1.1, 1.1, 2.1][j], 0), 2872 / 1230, 1e-12), "ferretería s = 0: costo promedio 2872/1230");
  const f1 = c.estacionaria(c.matrizFerreteria(1)).pi;
  comprobar([1, 3.9, 5, 2.1].every((v, j) => cerca(f1[j], v / 12, 1e-12)), `ferretería s = 1: π* = (1; 3,9; 5; 2,1)/12: ${f1}`);
  const t = c.estacionaria(c.matrizTaller(1)).pi;
  comprobar([0.4530, 0.3020, 0.1611, 0.0644, 0.0172, 0.0023].every((v, j) => Math.abs(t[j] - v) < 5e-5), `taller: π* del libro ${t}`);
  const nav = c.estacionaria(c.matrizNavegante(1)).pi, pr = c.estacionaria(c.matrizNavegante(0.85)).pi;
  comprobar([0.4, 0.2, 0.4, 0].every((v, j) => cerca(nav[j], v, 1e-12)), "navegante sin salto: (0,4; 0,2; 0,4; 0)");
  comprobar([0.3732, 0.2068, 0.3825, 0.0375].every((v, j) => Math.abs(pr[j] - v) < 5e-5), "PageRank con α = 0,85");
  const eh = c.estacionaria(c.matrizEhrenfest(4)).pi;
  comprobar([1, 4, 6, 4, 1].every((v, j) => cerca(eh[j], v / 16, 1e-12)), "Ehrenfest N = 4: binomial(4, i)/16");
  comprobar(c.estacionaria(c.CASOS.dosClases.matriz()).singular && c.estacionaria(c.matrizRuina(4, 0.5)).singular, "dos clases cerradas y ruina: sistema singular");
  // Red periódica: π(n) no converge, pero el promedio de π(0), …, π(n) sí
  const filas = c.distribuciones(c.CASOS.ciclo.matriz(), [1, 0, 0], 300);
  let acum = 0;
  const prom = filas.map((f, n) => { acum += f[0]; return acum / (n + 1); });
  comprobar(Math.abs(filas[300][0] - 1) < 1e-12 && Math.abs(filas[299][0]) < 1e-12, "ciclo: π_A(n) sigue saltando entre 0 y 1");
  comprobar(prom.every((v, n) => Math.abs(v - 1 / 3) <= 1 / (n + 1) + 1e-12), "ciclo: el promedio está a menos de 1/(n + 1) de 1/3");
  // El sistema que arma estacionaria: fila j = columna j de P menos e_j, última fila de unos, b = (0, …, 0, 1)
  const P = c.matrizFerreteria(0), s = c.sistemaEstacionaria(P);
  comprobar(s.A.slice(0, 3).every((f, j) => f.every((v, i) => v === P[i][j] - (i === j ? 1 : 0))) && s.A[3].every((v) => v === 1) && s.b.join() === "0,0,0,1", "sistema de estacionaria");
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas (numpy no lanzó el error en ${numpySinError} matrices con varias clases cerradas)`);
process.exit(fallas ? 1 : 0);
