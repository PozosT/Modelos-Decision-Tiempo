// prueba_primera_pasada.mjs — comprueba las funciones del capítulo 3 en cadenas.js (primeraPasada, probNoLlegar,
// tiempoHasta, llegadaA, tiemposEhrenfest) contra las del cuaderno (referencias_primera_pasada.json) y las cifras del libro.
// Uso: node prueba_primera_pasada.mjs <carpeta de las simulaciones> <referencias_primera_pasada.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_primera_pasada.json", "utf-8"));
const c = await import(pathToFileURL(resolve(carpeta, "cadenas.js")).href);

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-8) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const desdeLista = (us) => { let k = 0; const f = () => us[k++]; f.usados = () => k; return f; };

// 1. Matrices y destinos al azar
let numpySinError = 0;
for (const [k, x] of ref.matrices.entries()) {
  const r = c.primeraPasada(x.P, x.A), m = x.P.length, fuera = [...Array(m).keys()].filter((q) => !x.A.includes(q));
  const singularEstructura = fuera.some((q) => !x.seguro.includes(q));
  // Quién llega a A: lo mismo que el recorrido independiente del script
  comprobar(fuera.every((q) => r.llegada.seguro[q] === x.seguro.includes(q)), `matriz ${k}: estados seguros`);
  comprobar(JSON.stringify(r.llegada.trampa) === JSON.stringify(x.trampa), `matriz ${k}: estados sin llegada ${r.llegada.trampa} vs ${x.trampa}`);
  comprobar(r.singular === singularEstructura, `matriz ${k}: singular ${r.singular}`);
  if (!x.singular_numpy && singularEstructura) numpySinError++;
  if (!singularEstructura) {
    comprobar(!x.singular_numpy, `matriz ${k}: numpy no debería fallar`);
    r.m.forEach((v, i) => comprobar(cerca(v, x.m[i]), `matriz ${k}: m_${i} = ${v} vs ${x.m[i]}`));
  } else {
    // Los estados seguros, con su propio sistema; los demás fuera de A, infinitos
    x.seguro.forEach((q, p) => comprobar(cerca(r.m[q], x.m_seguros[p]), `matriz ${k}: m_${q} (seguro) ${r.m[q]} vs ${x.m_seguros[p]}`));
    fuera.filter((q) => !x.seguro.includes(q)).forEach((q) => comprobar(r.m[q] === Infinity, `matriz ${k}: m_${q} debería ser infinito`));
  }
  // El tiempo de regreso desde A es finito exactamente cuando el primer paso no puede caer en un estado inseguro
  for (const a of x.A) {
    const finito = fuera.every((q) => x.P[a][q] <= 1e-12 || x.seguro.includes(q));
    comprobar(Number.isFinite(r.m[a]) === finito, `matriz ${k}: regreso desde ${a} finito = ${finito}`);
  }
  // P(T_A > n): como prob_no_llegar (inicio fuera de A) y como la cadena con A absorbente (todos los inicios)
  for (let i = 0; i < m; i++) {
    const cola = c.probNoLlegar(x.P, x.A, i, 25);
    x.colas[i].forEach((v, n) => comprobar(cerca(cola[n], v, 1e-10), `matriz ${k}: P(T > ${n} | X0 = ${i})`));
    if (x.prob_no_llegar[i]) x.prob_no_llegar[i].forEach((v, n) => comprobar(cerca(cola[n], v, 1e-12), `matriz ${k}: prob_no_llegar(${i}) en n = ${n}`));
    // Monótona y entre 0 y 1
    comprobar(cola.every((v, n) => v >= -1e-12 && v <= 1 + 1e-12 && (n === 0 || v <= cola[n - 1] + 1e-12)), `matriz ${k}: cola desde ${i} decreciente`);
  }
  // Viajes con los mismos uniformes que tiempo_hasta del cuaderno
  for (const v of x.viajes) {
    if (v.n === null) continue;
    const az = desdeLista(v.us), r2 = c.tiempoHasta(x.P, v.inicio, x.A, az);
    comprobar(r2.n === v.n, `matriz ${k}: viaje desde ${v.inicio}: ${r2.n} vs ${v.n}`);
    comprobar(az.usados() === v.us.length && r2.us.length === v.n, `matriz ${k}: un uniforme por paso`);
    comprobar(r2.camino.length === v.n + 1 && x.A.includes(r2.camino[v.n]) && r2.camino.slice(1, -1).every((q) => !x.A.includes(q)), `matriz ${k}: el camino llega a A por primera vez en n`);
  }
}

// 2. La diagonal de H es 1/π* en cadenas irreducibles, y primeraPasada reproduce H completa
for (const [k, x] of ref.irreducibles.entries()) {
  x.P.forEach((_, j) => {
    const col = c.primeraPasada(x.P, [j]).m;
    col.forEach((v, i) => comprobar(cerca(v, x.H[i][j]), `irreducible ${k}: H(${i}, ${j})`));
    comprobar(cerca(col[j], 1 / x.pi[j], 1e-8), `irreducible ${k}: m_jj = 1/π*_j en j = ${j}`);
  });
  // E[T] = Σ_n P(T > n): la suma de la cola da la media
  const cola = c.probNoLlegar(x.P, [0], x.P.length - 1, 20000);
  comprobar(cerca(cola.reduce((a, b) => a + b, 0), x.H[x.P.length - 1][0], 1e-6), `irreducible ${k}: la suma de la cola es la media`);
}

// 3. Cifras del libro
{
  const L = ref.libro, F = c.matrizFerreteria(0);
  const H = F.map((_, j) => c.primeraPasada(F, [j]).m);
  L.ferreteria_H.forEach((f, i) => f.forEach((v, j) => comprobar(cerca(H[j][i], v), `ferretería: H(${i}, ${j})`)));
  comprobar([1230 / 343, 10 / 7, 120 / 49, 1230 / 343].every((v, i) => cerca(H[0][i], v, 1e-12)), "ferretería: m_00 = 1230/343, m_10 = 10/7, m_20 = 120/49, m_30 = 1230/343");
  const cola = c.probNoLlegar(F, [0], 3, 15);
  L.ferreteria_cola.forEach((v, n) => comprobar(cerca(cola[n], v, 1e-12), `ferretería: P(T0 > ${n})`));
  comprobar([1, 1, 0.76, 0.441].every((v, n) => cerca(cola[n], v, 1e-12)), "ferretería: P(T0 > n) = 1; 1; 0,76; 0,441");
  comprobar(cerca(cola[1] - cola[2], 0.24, 1e-12) && cerca(cola[2] - cola[3], 0.319, 1e-12) && cerca(cola[5], 0.09828, 1e-10), "ferretería: P(T0 = 2) = 0,24, P(T0 = 3) = 0,319, P(T0 > 5) = 0,098");
  const e4 = c.primeraPasada(c.matrizEhrenfest(4), [0]).m;
  comprobar([16, 15, 56 / 3, 61 / 3, 64 / 3].every((v, i) => cerca(e4[i], v, 1e-12)) && L.ehrenfest4.every((v, i) => cerca(e4[i], v)), "Ehrenfest N = 4: m_i0 = 16, 15, 56/3, 61/3, 64/3");
  comprobar(cerca(c.primeraPasada(c.matrizEhrenfest(4), [2]).m[2], 8 / 3, 1e-12) && cerca(L.ehrenfest4_22, 8 / 3), "Ehrenfest N = 4: m_22 = 8/3");
  for (const t of [1, 2]) {
    const x = L.taller[t], P = c.matrizTaller(t), mC = c.primeraPasada(P, [3, 4, 5]).m, mS = c.primeraPasada(P, [0, 1, 2]).m;
    x.P.forEach((f, i) => f.forEach((v, j) => comprobar(cerca(P[i][j], v, 1e-14), `taller ${t}: p(${i}, ${j})`)));
    mC.forEach((v, i) => comprobar(cerca(v, x.m_crisis[i]), `taller ${t}: hasta la crisis desde ${i}`));
    mS.forEach((v, i) => comprobar(cerca(v, x.m_salida[i]), `taller ${t}: hasta salir de la crisis desde ${i}`));
    const colaT = c.probNoLlegar(P, [3, 4, 5], 0, 2000), mediana = colaT.findIndex((v) => v <= 0.5);
    comprobar(mediana === x.mediana, `taller ${t}: mediana ${mediana} vs ${x.mediana}`);
    comprobar(cerca(1 - colaT[168], x.semana, 1e-10), `taller ${t}: crisis en la semana`);
  }
  const t1 = c.primeraPasada(c.matrizTaller(1), [3, 4, 5]).m, t2 = c.primeraPasada(c.matrizTaller(2), [3, 4, 5]).m;
  comprobar(Math.abs(t1[0] - 136.04) < 0.005 && Math.abs(t1[1] - 126.04) < 0.005 && Math.abs(t1[2] - 94.79) < 0.005, "taller: 136,04, 126,04 y 94,79 horas");
  comprobar(L.taller[1].mediana === 97 && Math.abs(L.taller[1].semana - 0.71) < 0.005 && Math.abs(t2[0] - 214) < 0.5 && Math.abs(L.taller[2].semana - 0.54) < 0.005, "taller: mediana 97, P(crisis en la semana) 0,71 y 0,54, 214 horas con dos técnicos");
  // Un ciclo determinista: el regreso tarda exactamente 3
  const ciclo = [[0, 1, 0], [0, 0, 1], [1, 0, 0]], colaC = c.probNoLlegar(ciclo, [0], 0, 6);
  comprobar(c.primeraPasada(ciclo, [0]).m[0] === 3 && colaC.join() === "1,1,1,0,0,0,0", "ciclo: regreso en exactamente 3 pasos");
  // Con un estado sin salida a A, la cola no llega a cero y el viaje se detiene al entrar ahí
  const dos = c.CASOS.dosClases.matriz(), colaD = c.probNoLlegar(dos, [0], 2, 400);
  comprobar(Math.abs(colaD[400] - 5 / 7) < 1e-9, `dos clases: P(T = ∞ | X0 = 3) = 5/7 (${colaD[400]})`);
  let atrapados = 0;
  for (let s = 1; s <= 2000; s++) {
    let u = s / 2001;
    const r = c.tiempoHasta(dos, 2, [0], () => { const v = u; u = (u * 7919 + 0.12345) % 1; return v; }, {sinSalida: [3, 4], maxPasos: 10000});
    if (r.n === null) { atrapados++; comprobar([3, 4].includes(r.camino[r.camino.length - 1]), "dos clases: el viaje se detiene al entrar a {4, 5}"); }
  }
  comprobar(atrapados > 0, "dos clases: algunos viajes no llegan");
}

// 4. Urna de los Ehrenfest para N grande
for (const x of ref.ehrenfest) {
  const t = c.tiemposEhrenfest(x.N);
  comprobar(t.vacia === x.vacia && cerca(t.mitad, x.mitad, 1e-13), `Ehrenfest N = ${x.N}: 2^N y 2^N / C(N, N/2)`);
  comprobar(cerca(t.mitadHastaVacia, x.mitad_hasta_vacia, 1e-13) && cerca(t.mitadHastaUna, x.mitad_hasta_una, 1e-13), `Ehrenfest N = ${x.N}: desde la mitad hasta vaciar ${t.mitadHastaVacia} vs ${x.mitad_hasta_vacia}`);
  x.hasta_vacia.forEach((v, i) => comprobar(cerca(t.desdeHastaVacia(i), v, 1e-13), `Ehrenfest N = ${x.N}: m(${i}, 0)`));
  comprobar(cerca(1 + t.desdeHastaVacia(1), x.vacia, 1e-13), `Ehrenfest N = ${x.N}: m_00 = 1 + m_10 = 2^N`);
  if (x.N <= 20 && x.numpy_vacia !== undefined) {
    comprobar(cerca(x.numpy_vacia, x.vacia, 1e-9) && cerca(x.numpy_mitad_hasta_vacia, x.mitad_hasta_vacia, 1e-9) && cerca(x.numpy_mitad_hasta_una, x.mitad_hasta_una, 1e-9), `Ehrenfest N = ${x.N}: primera_pasada del cuaderno`);
    const r = c.primeraPasada(c.matrizEhrenfest(x.N), [0]).m;
    comprobar(cerca(r[x.N / 2], x.mitad_hasta_vacia, 1e-9), `Ehrenfest N = ${x.N}: primeraPasada con el sistema completo`);
  }
}
// Lo que dice el laboratorio sobre np.linalg.solve: con N = 50 se equivoca en más de un 1 % y con N = 60 da un número negativo
const e50 = ref.ehrenfest.find((x) => x.N === 50), e60 = ref.ehrenfest.find((x) => x.N === 60);
comprobar(Math.abs(e50.numpy_vacia - e50.vacia) / e50.vacia > 0.01 && e60.numpy_vacia < 0, `np.linalg.solve con N = 50: ${e50.numpy_vacia}; con N = 60: ${e60.numpy_vacia}`);

console.log(`${pruebas} comprobaciones, ${fallas} fallas (numpy no lanzó el error en ${numpySinError} sistemas singulares)`);
process.exit(fallas ? 1 : 0);
