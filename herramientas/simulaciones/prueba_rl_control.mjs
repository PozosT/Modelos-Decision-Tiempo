// prueba_rl_control.mjs — comprueba rl_control.js contra las funciones del capítulo 10
// (referencias_rl_control.json, con la regla de sorteo de un solo uniforme), contra los cálculos a
// mano del libro y por invariantes.
// Uso: node prueba_rl_control.mjs <carpeta de las simulaciones> <referencias_rl_control.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_rl_control.json", "utf-8"));
const cargar = (f) => import(pathToFileURL(resolve(carpeta, f)).href);
const m = await cargar("rl_control.js");
const {generador, fuenteUniformes} = await cargar("comun.js");

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
const desdeLista = (lista) => { let k = 0; return () => { if (k >= lista.length) throw new Error("se acabaron los uniformes"); return lista[k++]; }; };

// 1. Herramienta: mismas tablas que aprender_herramienta con los mismos uniformes
for (const c of ref.herramienta) {
  const r = m.aprenderHerramienta({metodo: c.metodo, episodios: 300, epsilon: c.epsilon, w: c.w, alfaFijo: c.alfa_fijo, uniforme: desdeLista(c.us)});
  const etiqueta = `herramienta ${c.metodo} ε = ${c.epsilon} w = ${c.w} α = ${c.alfa_fijo}`;
  for (let s = 0; s < 3; s++) for (let a = 0; a < 2; a++) {
    comprobar(cerca(r.Q[s][a], c.Q[s][a]), `${etiqueta}: Q(${s}, ${a}) ${r.Q[s][a]} vs ${c.Q[s][a]}`);
    comprobar(r.N[s][a] === c.N[s][a], `${etiqueta}: N(${s}, ${a})`);
  }
  // El cuaderno guarda Q(N, usar) al final de cada herramienta; aquí se compara una de cada diez
  c.historia.forEach((v, k) => comprobar(cerca(r.historia[10 * k][0][0], v), `${etiqueta}: Q(N, usar) después de la herramienta ${10 * k + 1}`));
}

// 2. Línea: mismas tablas, utilidad y atascos que sarsa_linea y q_learning_linea
for (const c of ref.linea) {
  const r = m.correrLinea({metodo: c.metodo, horas: 3000, epsilon: c.epsilon, alfa: c.alfa, us: c.us, guardar: false});
  const etiqueta = `línea ${c.metodo} ε = ${c.epsilon} α = ${c.alfa}`;
  for (let s = 0; s < 3; s++) for (const a of m.factiblesLinea(s)) comprobar(cerca(r.Q[s][a], c.Q[s][a]), `${etiqueta}: Q(${s}, ${a}) ${r.Q[s][a]} vs ${c.Q[s][a]}`);
  comprobar(cerca(r.suma, c.suma) && r.atascos === c.atascos, `${etiqueta}: utilidad ${r.suma} vs ${c.suma}, atascos ${r.atascos} vs ${c.atascos}`);
}

// 3. Punto fijo de SARSA y utilidad por hora
for (const c of ref.fijos) {
  const f = m.puntoFijoSarsa(c.epsilon);
  comprobar(JSON.stringify(f.politica) === JSON.stringify(c.politica), `punto fijo ε = ${c.epsilon}: ${f.politica} vs ${c.politica}`);
  comprobar(cerca(f.porHora, c.por_hora), `utilidad por hora ε = ${c.epsilon}`);
  f.V.forEach((v, s) => comprobar(cerca(v, c.V[s]), `V del punto fijo ε = ${c.epsilon}, estado ${s}`));
}

// 4. Cálculos a mano del libro
{
  const r = m.aprenderHerramienta({metodo: "q", episodios: 2, epsilon: 0.2, alfaFijo: 0.5, uniforme: desdeLista(m.U_LIBRO_H), trazar: 2});
  const esperado = [[11.675, 0], [7.9, 0], [-8.5, 0]];
  esperado.forEach((fila, s) => fila.forEach((v, a) => comprobar(cerca(r.Q[s][a], v), `ejemplo 1 a mano: Q(${s}, ${a})`)));
  comprobar(r.traza.map((ep) => ep.map((d) => m.ESTADOS_H[d.estado] + m.DECISIONES_H[d.decision][0]).join(" ")).join(" | ") === "Nu Uu Gu | Nu Nu Uu Uu Gr", "episodios del ejemplo 1");
  comprobar(cerca(r.traza[1][3].objetivo, 8), "en t = 3 el máximo en G es retirar (objetivo 8)");
  const us = [0, ...m.U_LIBRO_L, 0.5];
  const s = m.correrLinea({metodo: "sarsa", horas: 2, epsilon: 0.3, alfa: 0.1, us, Q0: m.Q_LIBRO_L, s0: 2, a0: 1});
  const q = m.correrLinea({metodo: "q", horas: 2, epsilon: 0.3, alfa: 0.1, us, Q0: m.Q_LIBRO_L, s0: 2, a0: 1});
  comprobar(cerca(s.Q[2][1], 43.35) && cerca(s.Q[2][2], 15.55), "ejemplo 2 a mano, SARSA");
  comprobar(cerca(q.Q[2][1], 46.14) && cerca(q.Q[2][2], 15.55), "ejemplo 2 a mano, Q-learning");
  comprobar(s.horas[0].decisionSig === 2 && s.horas[1].decisionSig === 2, "ejemplo 2: SARSA escoge subir con U = 0,93 y con U = 0,40");
  comprobar(m.voraz(s.Q[2], [0, 1, 2]) === 0 && m.voraz(q.Q[2], [0, 1, 2]) === 1, "ejemplo 2: después de dos horas SARSA prefiere bajar y Q-learning mantener");
}

// 5. Invariantes
// 5a. Los tramos ε-voraces suman 1, la voraz va primero y tiene 1 − ε + ε/m
for (const eps of [0, 0.1, 0.3, 1]) for (const fila of [[1, 2, 3], [5, 5, 1], [0, 0, 0]]) for (const f of [[0, 1, 2], [1, 2]]) {
  const tr = m.tramosEpsilon(fila, f, eps);
  comprobar(cerca(tr[tr.length - 1].hasta, 1) && tr[0].voraz && cerca(tr[0].hasta, 1 - eps + eps / f.length), `tramos ε = ${eps}`);
}
// 5b. Frecuencia de exploración cerca de ε (m − 1)/m
{
  const az = generador(3);
  let explora = 0;
  for (let k = 0; k < 100000; k++) explora += m.elegirEpsilon([1, 2, 3], [0, 1, 2], 0.3, az()).explora;
  comprobar(Math.abs(explora / 100000 - 0.2) < 0.005, `frecuencia de exploración ${explora / 100000}`);
}
// 5c. Q-learning con muchas horas llega a Q* en la línea; SARSA, al punto fijo
{
  const az = generador(7), us = Array.from({length: 300002}, () => az());
  const q = m.correrLinea({metodo: "q", horas: 300000, epsilon: 0.3, alfa: 0.05, us, guardar: false});
  for (let s = 0; s < 3; s++) for (const a of m.factiblesLinea(s)) comprobar(Math.abs(q.Q[s][a] - m.Q_ESTRELLA_L[s][a]) < 0.05, `Q-learning llega a Q*(${s}, ${a})`);
  const s = m.correrLinea({metodo: "sarsa", horas: 300000, epsilon: 0.3, alfa: 0.01, us, guardar: false}), f = m.puntoFijoSarsa(0.3);
  comprobar(m.nombrePolitica(s.Q) === "opera en 2", "SARSA con ε = 0,3 opera en 2");
  for (let st = 0; st < 3; st++) for (const a of m.factiblesLinea(st)) comprobar(Math.abs(s.Q[st][a] - f.Q[st][a]) < 1.5, `SARSA cerca del punto fijo (${st}, ${a}): ${s.Q[st][a]} vs ${f.Q[st][a]}`);
}
// 5d. Q-learning aprende Q* aunque decida al azar; SARSA aprende el valor de decidir al azar
{
  const q = m.aprenderHerramienta({metodo: "q", episodios: 20000, epsilon: 1, w: 0.8, uniforme: generador(5)});
  for (let s = 0; s < 3; s++) comprobar(Math.abs(q.Q[s][0] - m.Q_ESTRELLA_H[s][0]) < 0.6, `Q-learning al azar, Q(${s}, usar) = ${q.Q[s][0]}`);
}
// 5e. Con la misma fuente, la corrida se repite
{
  const a = m.aprenderHerramienta({metodo: "sarsa", episodios: 200, epsilon: 0.2, uniforme: generador(9)});
  const b = m.aprenderHerramienta({metodo: "sarsa", episodios: 200, epsilon: 0.2, uniforme: generador(9)});
  comprobar(JSON.stringify(a.Q) === JSON.stringify(b.Q), "misma semilla, misma tabla");
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
