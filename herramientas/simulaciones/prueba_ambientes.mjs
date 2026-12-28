// prueba_ambientes.mjs — comprueba los siete ambientes de los laboratorios de decisión (_extra/ambientes/modelos.js)
// contra referencias_ambientes.json (calculado aparte en Python) y revisa que cada caso sirva para el laboratorio.
// Uso: node prueba_ambientes.mjs [--exportar casos.json] | node prueba_ambientes.mjs referencias_ambientes.json
import {readFileSync, writeFileSync} from "node:fs";
const {AMBIENTES} = await import(new URL("../../_extra/ambientes/modelos.js", import.meta.url));
const {generador} = await import(new URL("../../_extra/simulaciones/comun.js", import.meta.url));
const rango = (n) => Array.from({length: n}, (_, i) => i);

/** Una política al azar con la forma de cada ambiente. */
const alAzar = {
  apuestas: (m, A, z) => rango(m.meta + 1).map((s) => (s === 0 || s === m.meta ? 0 : 1 + z.entero(A.maximo(m, s)))),
  ferreteria: (m, A, z) => rango(m.n).map((s) => z.entero(m.capacidad - s + 1)),
  embalse: (m, A, z) => rango(m.semanas).map(() => rango(m.capacidad + 1).map((s) => z.entero(s + 1))),
  transformador: (m, A, z) => rango(3).map(() => z()),
  bateria: (m, A, z) => ({tipo: "umbrales", compra: rango(3).map(() => 20 + z.entero(50)), venta: rango(3).map(() => 40 + z.entero(60))}),
  maquina: (m, A, z) => rango(4).map(() => z.entero(3)),
  // El robot necesita rutas que lleguen: la óptima con dos flechas cambiadas
  robot: (m, A, z) => { const p = [...A.optimo(m).politica]; for (let k = 0; k < 2; k++) p[m.decidibles[z.entero(m.decidibles.length)]] = z.entero(4); return p; },
};
if (process.argv[2] === "--exportar") {
  const casos = [];
  for (const [id, A] of Object.entries(AMBIENTES)) for (const v of Object.keys(A.versiones)) {
    const m = A.crear(v), z = generador(17 + v.charCodeAt(0));
    let politicas = rango(12).map(() => alAzar[id](m, A, z));
    if (id === "robot") politicas = politicas.filter((p) => { const r = A.analisis(m, p); return r.llega > 1 - 1e-9; });
    casos.push({id, version: v, datos: {...A.versiones[v], perfil: m.perfil}, politicas});
  }
  writeFileSync(process.argv[3], JSON.stringify(casos)); process.exit(0);
}

let fallas = 0, pruebas = 0;
const comprobar = (c, texto) => { pruebas++; if (!c) { fallas++; if (fallas < 40) console.log("FALLA:", texto); } };
const cerca = (a, b, tol, texto) => comprobar(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${texto}: ${a} vs ${b}`);
const refs = JSON.parse(readFileSync(process.argv[2] || new URL("referencias_ambientes.json", import.meta.url), "utf-8"));
for (const c of refs) {
  const A = AMBIENTES[c.id], m = A.crear(c.version), o = A.optimo(m), n = `${c.id} ${c.version}`, signo = A.mayorEsMejor ? 1 : -1, tol = c.id === "robot" ? 1e-5 : 1e-8;
  comprobar(JSON.stringify(JSON.parse(JSON.stringify({...A.versiones[c.version], perfil: m.perfil}))) === JSON.stringify(c.datos), `${n}: los datos cambiaron; vuelva a generar las referencias`);
  cerca(o.valor, c.optimo, tol, `${n}: óptimo`);
  if (c.id !== "bateria") { comprobar(A.valida(m, o.politica), `${n}: la óptima es válida`); cerca(A.valor(m, o.politica), o.valor, 1e-7, `${n}: valor de la política óptima`); }
  c.politicas.forEach((p, k) => {
    comprobar(A.valida(m, p), `${n} política ${k}: válida`);
    if (c.id === "transformador") { const r = A.analisis(m, p); cerca(r.retorno, c.valores[k][0], tol, `${n} ${k}: retorno`); cerca(r.fallas, c.valores[k][1], tol, `${n} ${k}: fallas`); return; }
    const v = A.valor(m, p); cerca(v, c.valores[k], tol, `${n} política ${k}`);
    comprobar(signo * (o.valor - v) >= -1e-7, `${n} política ${k}: ninguna supera a la óptima`);
  });
  // Formas que el tablero debe rechazar
  for (const mala of [null, [], "x", {}, [NaN], new Array(200).fill(1), {tipo: "rodante", H: 99, kappa: 0}]) comprobar(!A.valida(m, mala), `${n}: rechaza ${JSON.stringify(mala)}`);
  // La primera regla sencilla queda lejos del óptimo, así que hay algo que mejorar (en apuestas depende de p)
  if (!["apuestas"].includes(c.id)) for (const s of A.simples(m)) { const v = A.valor(m, s.politica); comprobar(Number.isNaN(v) || Math.abs(o.valor - v) > 0.002 * Math.abs(o.valor), `${n}: «${s.nombre}» no es la óptima`); }
}
// Seguir las ventajas paso a paso lleva al óptimo del promedio sin empeorar en ningún paso (ferretería)
for (const v of "ABCD") {
  const A = AMBIENTES.ferreteria, m = A.crear(v), z = generador(5), o = A.optimo(m).valor; let peor = 0, max = 0;
  for (let k = 0; k < 150; k++) {
    let p = alAzar.ferreteria(m, A, z), c = A.valor(m, p), n = 0;
    for (; n < 20; n++) { const {D} = A.ventajas(m, p), q = p.map((a, s) => { let b = a; D[s].forEach((d, j) => { if (d > D[s][b] + 1e-9) b = j; }); return b; }); if (q.join() === p.join()) break; p = q; const c2 = A.valor(m, p); if (c2 > c + 1e-6) peor++; c = c2; }
    max = Math.max(max, n); cerca(c, o, 1e-9, `ferretería ${v}: la mejora de política llega al óptimo desde ${k}`);
  }
  comprobar(peor <= 3, `ferretería ${v}: ${peor} pasos que empeoran el promedio`); console.log(`ferretería ${v}: a lo sumo ${max} mejoras, ${peor} pasos con peor promedio`);
}
// Transformador: el tope está activo y la óptima mezcla en un solo estado; las dos políticas del precio la encierran
for (const v of "ABCD") {
  const A = AMBIENTES.transformador, m = A.crear(v), o = A.optimo(m), r = A.analisis(m, o.politica);
  cerca(r.fallas, m.tope, 1e-7, `transformador ${v}: usa todo el tope`); comprobar(o.politica.filter((q) => q > 1e-6 && q < 1 - 1e-6).length === 1, `transformador ${v}: un estado con azar`);
  const a = A.conPrecio(m, o.precio - 0.01), b = A.conPrecio(m, o.precio + 0.01); comprobar(a.fallas > m.tope && b.fallas < m.tope && a.politica.filter((q, s) => q !== b.politica[s]).length === 1, `transformador ${v}: vecinas del precio dual`);
}
// Batería: más ventana y un valor para la energía guardada ayudan; el rollout con muchas trayectorias mejora la base
for (const v of "ABCD") {
  const A = AMBIENTES.bateria, m = A.crear(v), o = A.optimo(m).valor, base = A.simples(m)[0].politica, f = (H, kappa) => A.valor(m, {tipo: "rodante", H, kappa});
  comprobar(f(1, 0) < f(3, 0) && f(3, 0) < f(6, 0), `batería ${v}: la ventana`); comprobar(f(3, 50) > f(3, 0), `batería ${v}: κ ayuda con ventana corta`);
  comprobar(A.valor(m, {tipo: "rollout", base, M: 100, semilla: 3}) > A.valor(m, base), `batería ${v}: el rollout mejora la base`); comprobar(f(6, 50) <= o + 1e-9, `batería ${v}: cota`);
}
// Robot: el bono lo desvía; penalizar el tiempo y la caída lo lleva a una buena ruta
for (const v of "ABCD") {
  const A = AMBIENTES.robot, m = A.crear(v), o = A.optimo(m).valor, con = (x, s) => A.valor(m, A.entrenar(m, {paso: -1, caida: -15, entrega: 10, bono: 0, kappa: 0, episodios: 300, semilla: s, ...x}).politica);
  comprobar(rango(5).every((s) => con({bono: 5}, 50 + s) > 60), `robot ${v}: con el bono no entrega`); comprobar(rango(5).filter((s) => con({}, 50 + s) < 1.1 * o).length >= 4, `robot ${v}: el retorno bien diseñado sirve`);
}
// Con el retorno inicial el robot también aprende a llegar; con κ = 1 aprende antes, y el diagnóstico de la página acierta
for (const v of "ABCD") {
  const A = AMBIENTES.robot, m = A.crear(v), base = {paso: 0, caida: 0, entrega: 10, bono: 0, kappa: 0, episodios: 300}, curva = (x, s) => A.entrenar(m, {...base, semilla: s, ...x}).curva;
  const llega = (c) => c.slice(-50).filter((x) => x.llego).length / 50, inicio = (c) => c.slice(0, 30).reduce((t, x) => t + x.minutos, 0) / 30;
  comprobar(rango(8).every((s) => llega(curva({}, 1 + s)) > 0.9), `robot ${v}: llega con el retorno inicial`);
  comprobar(rango(8).every((s) => llega(curva({kappa: 1}, 1 + s)) > 0.9 && inicio(curva({kappa: 1}, 1 + s)) < inicio(curva({}, 1 + s))), `robot ${v}: con moldeado aprende antes`);
  comprobar(A.convieneEntregar(m, base) && !A.convieneEntregar(m, {...base, bono: 5}) && !A.convieneEntregar(m, {...base, paso: 1}), `robot ${v}: diagnóstico del retorno`);
}
console.log(`${pruebas} comprobaciones, ${fallas} fallas`); process.exit(fallas ? 1 : 0);
