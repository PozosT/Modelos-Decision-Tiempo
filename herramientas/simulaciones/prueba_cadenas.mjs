// prueba_cadenas.mjs — comprueba cadenas.js (módulo 1) contra las funciones del capítulo 1
// (referencias_cadenas.json), contra los cálculos a mano del libro y contra una clasificación por fuerza bruta.
// Uso: node prueba_cadenas.mjs <carpeta de las simulaciones> <referencias_cadenas.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_cadenas.json", "utf-8"));
const c = await import(pathToFileURL(resolve(carpeta, "cadenas.js")).href);

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const desdeLista = (lista) => { let k = 0; const f = () => { if (k >= lista.length) throw new Error("se acabaron los uniformes"); return lista[k++]; }; f.usados = () => k; return f; };

// 1. Ferretería: la misma matriz que matriz_ferreteria con otras demandas y políticas
for (const x of ref.ferreteria) {
  const P = c.matrizFerreteria(x.s, x.demanda);
  x.P.forEach((f, i) => f.forEach((v, j) => comprobar(cerca(P[i][j], v), `ferretería s = ${x.s}, demanda ${x.demanda}: p(${i}, ${j})`)));
}

// 2. Distribuciones: las mismas filas que distribuciones del cuaderno
for (const x of ref.distribuciones) {
  const filas = c.distribuciones(x.P, x.pi0, 25);
  x.filas.forEach((f, n) => f.forEach((v, j) => comprobar(cerca(filas[n][j], v), `${x.caso}, π(0) = ${x.pi0}: π_${j}(${n})`)));
}

// 3. Trayectorias, conteo de pares y período del cuaderno
for (const x of ref.trayectorias) {
  const az = desdeLista(x.us), r = c.simularCadena(x.P, 0, 400, az);
  comprobar(r.trayectoria.join() === x.trayectoria.join(), `${x.caso}: trayectoria`);
  comprobar(az.usados() === x.us.length, `${x.caso}: un uniforme por paso`);
  const conteo = c.contarPares(x.trayectoria, x.P.length);
  x.conteo.forEach((f, i) => f.forEach((v, j) => comprobar(conteo[i][j] === v, `${x.caso}: conteo (${i}, ${j})`)));
  comprobar(c.periodoCuaderno(x.P).periodo === x.periodo, `${x.caso}: periodo del cuaderno ${c.periodoCuaderno(x.P).periodo} vs ${x.periodo}`);
}

// 4. Clasificación contra la fuerza bruta en matrices al azar
for (const [k, x] of ref.aleatorias.entries()) {
  const r = c.clasificar(x.P);
  comprobar(r.clases.length === x.clases.length, `matriz ${k}: ${r.clases.length} clases vs ${x.clases.length}`);
  x.clases.forEach((cl, q) => {
    const mia = r.clases[q];
    if (!mia) return;
    comprobar(mia.miembros.join() === cl.miembros.join(), `matriz ${k}: miembros de la clase ${q}`);
    comprobar(mia.cerrada === cl.cerrada, `matriz ${k}: clase ${q} cerrada`);
    comprobar(mia.periodo === cl.periodo, `matriz ${k}: período de la clase ${q}: ${mia.periodo} vs ${cl.periodo}`);
  });
  x.alcanza.forEach((f, i) => f.forEach((v, j) => comprobar(r.accesibilidad[i][j] === (v === 1), `matriz ${k}: ¿${j} accesible desde ${i}?`)));
  if (x.periodo_cuaderno !== undefined) {
    comprobar(c.periodoCuaderno(x.P).periodo === x.periodo_cuaderno, `matriz ${k}: periodo del cuaderno`);
    comprobar(x.periodo_cuaderno === x.clases[0].periodo, `matriz ${k}: en una cadena irreducible, la función del cuaderno da el período`);
  }
  // Las capas de accesibilidad: cada estado aparece una vez, en el menor número de pasos
  const acc = c.accesiblesDesde(x.P, 0), vistos = acc.capas.flat();
  comprobar(new Set(vistos).size === vistos.length, `matriz ${k}: capas sin repetidos`);
  for (const [b, lleg] of acc.llegada.entries()) if (lleg) comprobar(x.P[lleg[0]][b] > 0 && acc.pasos[lleg[0]] === lleg[1] - 1, `matriz ${k}: llegada a ${b}`);
}

// 5. Cifras del libro
{
  const P = c.matrizMarkov();
  comprobar(cerca(P[0][0], 0.12780736281546654) && cerca(P[1][0], 7534 / 11362), `Markov: p_VV y p_CV ${P[0][0]} ${P[1][0]}`);
  const d = c.distribuciones(P, [1, 0], 10);
  comprobar([0.1278, 0.5947, 0.3448, 0.4785].every((v, n) => Math.abs(d[n + 1][0] - v) < 5e-5), "Markov: P(V) en n = 1 a 4");
  const f = c.distribuciones(c.matrizFerreteria(0), [0, 0, 0, 1], 3);
  comprobar([[0, 0.2, 0.5, 0.3], [0.24, 0.37, 0.3, 0.09], [0.319, 0.327, 0.255, 0.099]].every((fila, n) => fila.every((v, j) => cerca(f[n + 1][j], v))), "ferretería: π(1), π(2), π(3)");
  const cm = c.clasificar(P);
  comprobar(cm.ergodica && cm.clases[0].periodo === 1, "Markov: ergódica, período 1 (jmarkov dice 2)");
  const nav = c.clasificar(c.matrizNavegante(1));
  comprobar(nav.clases.length === 2 && !nav.clases.find((x) => x.miembros.includes(3)).cerrada && nav.clases.find((x) => x.miembros.includes(0)).periodo === 1, "navegante: D transitorio, {A, B, C} aperiódica");
  comprobar(c.clasificar(c.matrizEhrenfest(4)).clases[0].periodo === 2, "Ehrenfest: período 2");
  comprobar(c.clasificar(c.CASOS.ciclo.matriz()).clases[0].periodo === 3, "ciclo de tres páginas: período 3");
  const ru = c.clasificar(c.matrizRuina(4, 0.5));
  comprobar(ru.clases.filter((x) => x.absorbente).length === 2 && ru.clases.filter((x) => !x.cerrada).length === 1, "ruina: dos absorbentes y una clase transitoria");
  comprobar(c.clasificar(c.matrizFerreteria(1)).ergodica, "ferretería s = 1: ergódica");
}

// 6. Invariantes del sorteo y de la validación
{
  // Bordes del sorteo: U igual a una probabilidad acumulada pasa al tramo siguiente, como searchsorted(side="right")
  const us = [0, 0.7, 0.2, 0.2 - 1e-9, 0.99999];
  let q = 0;
  const r = c.simularCadena(c.matrizFerreteria(0), 0, 5, () => us[q++]);
  comprobar(r.trayectoria.join() === "0,1,1,0,1,1", `sorteo en los bordes: ${r.trayectoria}`);
  comprobar(!c.esValida([[0.5, 0.4], [0, 1]]) && c.esValida([[0.5, 0.5], [0, 1]]) && !c.esValida([[1.2, -0.2], [0, 1]]), "validación de filas");
  for (let s = 1; s <= 20; s++) {
    const g = (() => { let a = s * 7919; return () => { a = (a * 48271) % 2147483647; return a / 2147483647; }; })();
    const tr = c.simularCadena(c.matrizNavegante(1), 3, 200, g).trayectoria;
    comprobar(tr.slice(1).every((x) => x !== 3), `navegante: nunca vuelve a D (semilla ${s})`);
  }
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
