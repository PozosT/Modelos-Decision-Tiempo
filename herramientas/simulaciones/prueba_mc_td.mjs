// prueba_mc_td.mjs — comprueba mc_td.js contra las funciones del capítulo 9 (referencias_mc_td.json),
// contra las cifras del cálculo a mano del libro y por invariantes.
// Uso: node prueba_mc_td.mjs <carpeta de las simulaciones> <referencias_mc_td.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_mc_td.json", "utf-8"));
const cargar = (f) => import(pathToFileURL(resolve(carpeta, f)).href);
const m = await cargar("mc_td.js");
const {generador, fuenteUniformes, sortear} = await cargar("comun.js");

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const vectorCerca = (a, b, msg, tol) => { comprobar(a.length === b.length, `${msg}: largo ${a.length} vs ${b.length}`); a.forEach((x, i) => comprobar(cerca(x, b[i], tol), `${msg}[${i}]: ${x} vs ${b[i]}`)); };

// 1. Monte Carlo de la herramienta: mismos episodios, mismas estimaciones que evaluar_mc
for (const caso of ref.mc) {
  const episodios = caso.episodios.map(([estados, retornos]) => estados.map((s, t) => ({estado: s, retorno: retornos[t]})));
  for (const [clave, primera] of [["pv", true], ["cv", false]]) {
    const res = m.evaluarMC(episodios, primera);
    vectorCerca(res.V, caso[clave].V, `MC ${clave} política ${caso.politica}`);
    vectorCerca(res.N, caso[clave].N, `N ${clave} política ${caso.politica}`);
    res.historia.forEach((V, k) => vectorCerca(V, caso[clave].historia[k], `historia ${clave} episodio ${k}`));
  }
  vectorCerca(m.valorExactoHerramienta(caso.politica), caso.exacto, `valor exacto política ${caso.politica}`, 1e-9);
}

// 2. Regla de sorteo por intervalos, igual a np.searchsorted(np.cumsum(fila), u, side="right")
for (const s of [0, 1, 2]) ref.uniformes.forEach((u, k) => comprobar(sortear(m.P_USO[s], u) === ref.siguientes[s][k], `sorteo fila ${s}, u = ${u}`));

// 3. TD(0) y Monte Carlo truncado de la ferretería sobre las mismas demandas que el cuaderno
for (const caso of ref.td) {
  const td = m.td0(caso.demandas, caso.alfa, {cada: caso.cada});
  vectorCerca(td.V, caso.V, `td0 α = ${caso.alfa}`);
  comprobar(td.historia.length === caso.historia.length, `td0 α = ${caso.alfa}: largo de la historia`);
  td.historia.forEach((V, k) => vectorCerca(V, caso.historia[k], `td0 α = ${caso.alfa}, registro ${k}`));
  if (caso.mc) {
    const mc = m.mcTruncado(caso.demandas, {H: 40, cada: caso.cada});
    vectorCerca(mc.V, caso.mc.V, "mc_truncado");
    comprobar(mc.historia.length === caso.mc.historia.length, "mc_truncado: largo de la historia");
    mc.historia.forEach((V, k) => vectorCerca(V, caso.mc.historia[k], `mc_truncado, registro ${k}`));
    const traza = m.trazaMCTruncado(caso.demandas, 40);
    vectorCerca(traza[traza.length - 1].V, caso.mc.V, "trazaMCTruncado: valor final");
  }
}
vectorCerca(m.valorExactoFerreteria(), ref.exacto_ferreteria, "valor exacto de la ferretería");

// 4. Cifras del cálculo a mano del capítulo 9
const deLista = (lista) => { let k = 0; return () => lista[k++]; };
const epLibro = m.U_LIBRO_H.map((us) => m.generarEpisodio([0, 0, 0], deLista(us)));
comprobar(epLibro.map((e) => e.map((p) => m.ESTADOS_H[p.estado]).join("")).join(" ") === "NNUUG NUGG NNNUUU", "episodios del libro");
vectorCerca(m.evaluarMC(epLibro, true).V, [19.49674, 1.28, -14.65], "primera visita del libro", 1e-6);
vectorCerca(m.evaluarMC(epLibro, false).V, [18.02467, -3.0433333333, -15.4333333333], "cada visita del libro", 1e-6);
const dLibro = m.U_LIBRO_F.map(m.demandaDe);
vectorCerca(dLibro, [1, 2, 0, 1, 1, 2], "demandas del libro");
vectorCerca(m.td0(dLibro, 0.2, {cada: 1}).V, [-21.28, -20.6304, -19.5664, -19.94744], "TD(0) del libro", 1e-9);

// 5. Invariantes
// 5a. La fuente «del libro» entrega primero sus números y luego los del generador
const f = fuenteUniformes([0.1, 0.2], 7), g7 = generador(7);
comprobar(f() === 0.1 && f() === 0.2 && f() === g7() && f() === g7(), "fuente de uniformes");
// 5b. Misma semilla, mismos caminos
const ep1 = Array.from({length: 50}, ((az) => () => m.generarEpisodio([0, 0, 0], az))(generador(3)));
const ep2 = Array.from({length: 50}, ((az) => () => m.generarEpisodio([0, 0, 0], az))(generador(3)));
comprobar(JSON.stringify(ep1) === JSON.stringify(ep2), "misma semilla, mismos episodios");
// 5c. Retirar no sortea y termina el episodio con retorno 0; todo episodio termina en R
for (const pol of m.POLITICAS_H) {
  const az = generador(11);
  for (let k = 0; k < 500; k++) {
    const pasos = m.generarEpisodio(pol.decisiones, az);
    const ult = pasos[pasos.length - 1];
    comprobar(ult.siguiente === m.TERMINAL, `episodio termina en R (${pol.nombre})`);
    for (const p of pasos) {
      if (p.decision === 1) comprobar(p.u === null && p.retorno === 0 && p.siguiente === m.TERMINAL, "retirar");
      else comprobar(p.retorno === m.UTILIDAD[p.estado] - (p.siguiente === m.TERMINAL ? 20 : 0), "retorno de usar");
    }
  }
}
// 5d. Con muchos episodios, Monte Carlo se acerca al valor exacto (error típico ≈ 14/√20000 ≈ 0,1)
{
  const az = generador(2026), eps = Array.from({length: 20000}, () => m.generarEpisodio([0, 0, 0], az));
  const V = m.evaluarMC(eps, true).V, ex = m.valorExactoHerramienta([0, 0, 0]);
  comprobar(Math.abs(V[0] - ex[0]) < 0.4, `MC con 20 000 episodios: ${V[0]} vs ${ex[0]}`);
}
// 5e. El laboratorio coincide con td0 y mcTruncado corridos a mano con la misma semilla
{
  const lab = m.laboratorioTDMC({alfas: [0.1], conMC: true, H: 40, dias: 2000, repeticiones: 3, semilla: 5, V0: -20, cada: 100});
  for (let r = 0; r < 3; r++) {
    const az = generador(5 + r), dem = Array.from({length: 2000}, () => m.demandaDe(az()));
    vectorCerca(lab.metodos[0].finales[r], m.td0(dem, 0.1, {cada: 100}).V, `laboratorio TD, repetición ${r}`);
    vectorCerca(lab.metodos[1].finales[r], m.mcTruncado(dem, {H: 40, cada: 100}).V, `laboratorio MC, repetición ${r}`);
  }
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
