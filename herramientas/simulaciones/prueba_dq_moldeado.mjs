// prueba_dq_moldeado.mjs — comprueba dq_moldeado.js (capítulo 11) y hiper_lab.js (laboratorio del módulo 3)
// contra las funciones de los cuadernos (referencias_dq_moldeado.json), contra los cálculos a mano del
// libro y por invariantes.
// Uso: node prueba_dq_moldeado.mjs <carpeta de las simulaciones> <referencias_dq_moldeado.json>
import {readFileSync} from "node:fs";
import {resolve} from "node:path";
import {pathToFileURL} from "node:url";

const carpeta = resolve(process.argv[2] || ".");
const ref = JSON.parse(readFileSync(process.argv[3] || "referencias_dq_moldeado.json", "utf-8"));
const cargar = (f) => import(pathToFileURL(resolve(carpeta, f)).href);
const m = await cargar("dq_moldeado.js");
const lab = await cargar("hiper_lab.js");
const {generador} = await cargar("comun.js");

let fallas = 0, pruebas = 0;
const comprobar = (cond, mensaje) => { pruebas++; if (!cond) { fallas++; console.log("FALLA:", mensaje); } };
const cerca = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
/** Fuente que entrega la lista y avisa si sobran o faltan uniformes. */
const desdeLista = (lista) => {
  let k = 0;
  const f = () => { if (k >= lista.length) throw new Error("se acabaron los uniformes"); return lista[k++]; };
  f.usados = () => k;
  return f;
};

// 1. Ruta: mismas tablas que q_learning_ruta y doble_q_ruta con los mismos uniformes
for (const c of ref.ruta) {
  const az = desdeLista(c.us), et = `ruta ${c.metodo}, ${c.calles} calles, α = ${c.alfa}`;
  if (c.metodo === "q") {
    const r = m.qLearningRuta(c.entregas, c.alfa, az, {calles: c.calles});
    c.Q.forEach((f, s) => f.forEach((v, a) => comprobar(cerca(r.Q[s][a], v), `${et}: Q(${s}, ${a}) ${r.Q[s][a]} vs ${v}`)));
  } else {
    const r = m.dobleQRuta(c.entregas, c.alfa, az, {calles: c.calles});
    c.QA.forEach((f, s) => f.forEach((v, a) => comprobar(cerca(r.QA[s][a], v), `${et}: QA(${s}, ${a})`)));
    c.QB.forEach((f, s) => f.forEach((v, a) => comprobar(cerca(r.QB[s][a], v), `${et}: QB(${s}, ${a})`)));
  }
  comprobar(az.usados() === c.us.length, `${et}: usa ${az.usados()} uniformes y el cuaderno ${c.us.length}`);
}

// 2. Calibración: misma tabla e intentos que q_learning_calibracion
for (const c of ref.calibracion) {
  const az = desdeLista(c.us), et = `calibración clave ${c.clave} φ ${c.phi} bono ${c.bono} α ${c.alfa} ε ${c.epsilon}`;
  const r = m.qLearningCalibracion({clave: c.clave, k: c.k, phi: c.phi, bono: c.bono, pasos: c.pasos, azar: az, Q0: c.Q0, alfa: c.alfa, epsilon: c.epsilon, parar: c.parar});
  c.Q.forEach((f, s) => f.forEach((v, a) => comprobar(cerca(r.Q[s][a], v), `${et}: Q(${s}, ${a}) ${r.Q[s][a]} vs ${v}`)));
  comprobar(r.aprendido === c.aprendido, `${et}: aprende en ${r.aprendido} vs ${c.aprendido}`);
  comprobar(az.usados() === c.us.length, `${et}: uniformes usados`);
}

// 3. Dos productos: mismo modelo, mismo óptimo y mismas tablas que aprender del capítulo 10
const o = ref.optimo_dos;
for (let s = 0; s < 16; s++) {
  comprobar(cerca(lab.OPTIMO_DOS.V[s], o.V[s], 1e-7), `V*(${s}) ${lab.OPTIMO_DOS.V[s]} vs ${o.V[s]}`);
  comprobar(lab.OPTIMO_DOS.politica[s] === o.politica[s], `política óptima en ${s}`);
  for (let a = 0; a < 16; a++) {
    const factible = lab.FACTIBLES[s].includes(a);
    comprobar(factible === (o.R[s][a] !== null), `factible (${s}, ${a})`);
    if (factible) comprobar(cerca(lab.R_DOS[s][a], o.R[s][a]), `r(${s}, ${a})`);
  }
}
for (const c of ref.dos) {
  const az = desdeLista(c.us), et = `dos productos ${c.metodo}, ${c.dias} días, decaimiento ${c.decaimiento}, ε final ${c.epsilon_final}, w ${c.w}`;
  const r = lab.aprenderDos({metodo: c.metodo, dias: c.dias, azar: az, eps0: 1, epsFinal: c.epsilon_final, decaimiento: c.decaimiento, alfa: "w" + c.w, Q0: 0, cada: c.cada});
  for (let s = 0; s < 16; s++) for (const a of lab.FACTIBLES[s]) {
    comprobar(cerca(r.Q[s][a], c.Q[s][a]), `${et}: Q(${s}, ${a}) ${r.Q[s][a]} vs ${c.Q[s][a]}`);
    comprobar(r.N[s][a] === c.N[s][a], `${et}: N(${s}, ${a})`);
  }
  // El cuaderno guarda el valor medio de la parte voraz; el motor, la pérdida frente al óptimo
  c.historia.forEach((v, k) => comprobar(cerca(r.historia[k], lab.OPTIMO_DOS.media - v, 1e-7), `${et}: pérdida después de ${(k + 1) * c.cada} días`));
  comprobar(az.usados() === c.us.length, `${et}: usa ${az.usados()} uniformes y el cuaderno ${c.us.length}`);
}

// 4. Cálculos a mano del libro
{ // Ejemplo 1: los 8 casos
  const casos = m.SIGNOS_LIBRO.map((signos) => m.piloto(m.MEDIAS_LIBRO, {sigma: 4, signos, azar: () => 0.5}));
  const prom = (f) => casos.reduce((a, c) => a + f(c), 0) / 8;
  comprobar(cerca(prom((c) => c.pronosticoSimple), 12.5), "ejemplo 1: pronóstico simple promedio 12,5");
  comprobar(cerca(prom((c) => c.real), 9.5), "ejemplo 1: ganancia real promedio 9,5");
}
{ // Ejemplo 2: la entrega a mano desde las tablas del libro
  const rq = m.qLearningRuta(1, 0.1, () => { throw new Error("no debería sortear"); }, {Q0: m.TABLAS_LIBRO.Q, primeras: [m.ENTREGA_LIBRO], traza: true});
  const dq = rq.registro[0].pasos.map((p) => Math.round(p.despues * 100) / 100);
  comprobar(dq.join() === [-28.04, -20.64, -7.77].join(), `ejemplo 2, Q-learning: ${dq}`);
  const rd = m.dobleQRuta(1, 0.1, () => { throw new Error("no debería sortear"); }, {QA0: m.TABLAS_LIBRO.A, QB0: m.TABLAS_LIBRO.B, primeras: [m.ENTREGA_LIBRO], monedas: m.MONEDAS_LIBRO, traza: true});
  const p = rd.registro[0].pasos;
  comprobar(p.map((x) => x.tabla).join("") === "BAB", "ejemplo 2, Double Q: tablas actualizadas B, A, B");
  comprobar(p.map((x) => Math.round(x.despues * 100) / 100).join() === [-29.08, -18.12, -7.77].join(), `ejemplo 2, Double Q: ${p.map((x) => x.despues)}`);
  comprobar(p[0].escogida === 3 && p[1].escogida === 0, "ejemplo 2, Double Q: Q_B escoge la calle 4 y Q_A la calle 1");
}
{ // Ejemplo 3: los cinco intentos a mano
  const nunca = () => { throw new Error("no debería sortear"); };
  const con = m.qLearningCalibracion({phi: [0, 1, 2, 3], pasos: 5, azar: nunca, parar: false, forzados: m.REGISTRO_LIBRO});
  comprobar(cerca(con.Q[0][1], 0.7125) && cerca(con.Q[1][0], -0.274375) && cerca(con.Q[1][2], 0.45), `ejemplo 3, con moldeado: ${con.Q[0]} | ${con.Q[1]}`);
  const sin = m.qLearningCalibracion({phi: [0, 0, 0, 0], pasos: 5, azar: nunca, parar: false, forzados: m.REGISTRO_LIBRO});
  comprobar(sin.Q.flat().every((v) => v === 0), "ejemplo 3, sin moldeado: la tabla sigue en cero");
}

// 5. Invariantes
{ // Moldear con Φ es lo mismo que empezar con Q0 = Φ (Wiewiora), con los mismos números
  for (let sem = 1; sem <= 20; sem++) {
    const phi = [0, 1, 2, 3], Q0 = phi.map((v) => [v, v, v]);
    const a = m.qLearningCalibracion({phi, pasos: 5000, azar: generador(sem), parar: true});
    const b = m.qLearningCalibracion({phi: [0, 0, 0, 0], Q0, pasos: 5000, azar: generador(sem), parar: true});
    comprobar(a.aprendido === b.aprendido && a.aprendido > 0, `semilla ${sem}: moldear y Q0 = Φ aprenden en ${a.aprendido} y ${b.aprendido}`);
  }
}
{ // Sesgo del máximo: con medias iguales, el pronóstico simple sube y el doble no
  const az = generador(3);
  let simple = 0, doble = 0;
  const n = 20000;
  for (let i = 0; i < n; i++) { const r = m.piloto([10, 10, 10, 10, 10], {sigma: 4, semanas: 2, ruido: "normal", azar: az}); simple += r.pronosticoSimple; doble += r.pronosticoDoble; }
  comprobar(simple / n > 11.5, `sesgo del máximo: pronóstico simple ${simple / n}`);
  comprobar(Math.abs(doble / n - 10) < 0.1, `estimador doble sin sesgo: ${doble / n}`);
}
{ // Laboratorio: la pérdida no es negativa, es 0 en la óptima, y las variantes sin cuaderno corren
  comprobar(cerca(lab.perdida(lab.OPTIMO_DOS.politica), 0, 1e-9), "pérdida de la política óptima");
  const pol0 = lab.FACTIBLES.map((l) => l[0]);
  comprobar(lab.perdida(pol0) > 0, "pérdida de no pedir nunca");
  for (const metodo of ["doble", "q"]) for (const alfa of ["w0.7", 0.05]) {
    const r = lab.aprenderDos({metodo, dias: 60000, azar: generador(5), decaimiento: 30000, alfa, Q0: -40, cada: 20000});
    comprobar(r.historia.length === 3 && r.historia.every((v) => v >= -1e-9) && r.perdida < 5, `${metodo} α ${alfa}: pérdidas ${r.historia}`);
    comprobar(r.costoMedio > 5 && r.costoMedio < 8, `${metodo} α ${alfa}: costo medio ${r.costoMedio}`);
  }
  // ε fijo (decaimiento 0) con ε = 0 y Q0 = 0: el costo en línea es el de la política que se fija primero
  const r0 = lab.aprenderDos({metodo: "q", dias: 1000, azar: generador(1), eps0: 0, epsFinal: 0, decaimiento: 0, Q0: 0});
  comprobar(Number.isFinite(r0.costoMedio), "ε = 0 corre");
  // Calibración del laboratorio: κ = 0 es el Q-learning sin moldeado de la página; la clave es reproducible
  const c1 = lab.aprenderCalibracion({kappa: 1, semilla: 4}), c2 = lab.aprenderCalibracion({kappa: 1, semilla: 4});
  comprobar(c1.aprendido === c2.aprendido && c1.clave.join() === c2.clave.join(), "calibración reproducible");
  const c0 = lab.aprenderCalibracion({kappa: 0, Q0: 0, semilla: 4});
  const ref0 = m.qLearningCalibracion({clave: c0.clave, k: 3, phi: [0, 0, 0, 0], pasos: 20000, azar: generador(4), parar: true});
  comprobar(c0.aprendido === ref0.aprendido, "calibración del laboratorio con κ = 0");
}

console.log(`${pruebas} comprobaciones, ${fallas} fallas`);
process.exit(fallas ? 1 : 0);
