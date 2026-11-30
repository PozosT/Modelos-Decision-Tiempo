// hiper_laboratorio.js — página «Laboratorio: cómo se combinan los hiperparámetros» (cierre del módulo 3).
import {generador, num, numCorto, avisarAltura, percentil} from "./comun.js";
import {aprenderDos, aprenderCalibracion, OPTIMO_DOS, DECISIONES_DOS} from "./hiper_lab.js";
import {graficoLineas} from "./graficos.js";
import {mapaCalor} from "./dibujos.js";

const $ = (id) => document.getElementById(id);
const COLORES = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"];
const media = (v) => v.reduce((a, b) => a + b, 0) / v.length;
const mediana = (v) => percentil([...v].sort((a, b) => a - b), 0.5);
const esperar = () => new Promise((res) => setTimeout(res, 0));

// ----------------------------------------------------------------------
// Las perillas de cada problema. `barrido` son los valores que toma en el mapa de calor.
// ----------------------------------------------------------------------
const ALFAS = [["w0.5", "1/N^0,5"], ["w0.7", "1/N^0,7"], ["w1", "1/N"], ["0.01", "0,01"], ["0.05", "0,05"], ["0.2", "0,2"]];
const PROBLEMAS = {
  dos: {
    nota: "La ferretería del capítulo 10, ejemplo 3: 16 estados, hasta 16 pedidos por estado y γ = 0,9. ε baja en línea recta desde ε inicial hasta llegar a ε final en la fracción de los días indicada (0 deja ε fijo en ε final). Con α = 1/N^w, N cuenta las veces que se actualizó cada par. Todas las configuraciones ven los mismos números en cada semilla. La pérdida es V*(s) − V^π(s), promediada en los 16 estados, de la parte voraz de la tabla, calculada con el modelo completo.",
    perillas: [
      {id: "metodo", nombre: "Algoritmo", opciones: [["q", "Q-learning"], ["sarsa", "SARSA"], ["esperado", "SARSA esperado"], ["doble", "Double Q"]]},
      {id: "eps0", nombre: "ε inicial", min: 0, max: 1, paso: 0.1, barrido: [1, 0.5, 0.2, 0.05]},
      {id: "epsFinal", nombre: "ε final", min: 0, max: 1, paso: 0.01, barrido: [0, 0.02, 0.05, 0.1, 0.2, 0.3]},
      {id: "fraccion", nombre: "Baja en (fracción)", min: 0, max: 1, paso: 0.05, barrido: [0, 0.1, 0.25, 0.5, 0.75, 1], etiqueta: (v) => (v === 0 ? "fijo" : numCorto(v))},
      {id: "alfa", nombre: "Paso α", opciones: ALFAS},
      {id: "Q0", nombre: "Q inicial", min: -200, max: 50, paso: 10, barrido: [0, -20, -40, -60, -80]},
    ],
    largo: {id: "dias", nombre: "Días de entrenamiento", valor: 100000, min: 2000, max: 400000, paso: 10000, barrido: [10000, 25000, 50000, 100000, 200000]},
    extra: null,
    configs: [
      {metodo: "q", eps0: 1, epsFinal: 0.05, fraccion: 0.5, alfa: "w0.7", Q0: 0},
      {metodo: "sarsa", eps0: 1, epsFinal: 0.05, fraccion: 0.5, alfa: "w0.7", Q0: 0},
      {metodo: "esperado", eps0: 1, epsFinal: 0.05, fraccion: 0.5, alfa: "w0.7", Q0: 0},
      {metodo: "doble", eps0: 1, epsFinal: 0.05, fraccion: 0.5, alfa: "w0.7", Q0: 0},
    ],
    metricas: [["perdida", "Pérdida final frente al óptimo"], ["optima", "Semillas que aprenden la política óptima (%)"], ["costo", "Costo medio por día mientras aprende"]],
    barridoInicial: ["metodo", "Q0"],
  },
  cal: {
    nota: "La calibración del capítulo 11, ejemplo 3, con Q-learning y γ = 0,95. El moldeado usa Φ(s) = κ·s (κ = 0 es no moldear, κ = 1 es el del libro); el bono es el del supervisor por cada prueba aprobada. La combinación correcta se sortea con cada semilla y es la misma para todas las configuraciones. Un técnico aprende cuando la parte voraz escoge, sin empates, la posición correcta en todos los parámetros.",
    perillas: [
      {id: "kappa", nombre: "κ (Φ = κ·s)", min: 0, max: 10, paso: 0.25, barrido: [0, 0.25, 0.5, 1, 2, 4]},
      {id: "Q0", nombre: "Q inicial", min: -10, max: 50, paso: 1, barrido: [0, 1, 2, 5, 10]},
      {id: "bono", nombre: "Bono", min: 0, max: 10, paso: 0.5, barrido: [0, 0.5, 1, 2]},
      {id: "epsilon", nombre: "ε", min: 0, max: 1, paso: 0.05, barrido: [0, 0.05, 0.1, 0.2, 0.4]},
      {id: "alfa", nombre: "α", min: 0.01, max: 1, paso: 0.05, barrido: [0.1, 0.25, 0.5, 0.75, 1]},
    ],
    largo: {id: "intentos", nombre: "Intentos máximos", valor: 20000, min: 100, max: 200000, paso: 1000, barrido: null},
    extra: [{id: "N", nombre: "Parámetros", valor: 4, min: 2, max: 8, barrido: [3, 4, 5, 6]}, {id: "k", nombre: "Posiciones", valor: 3, min: 2, max: 6, barrido: [2, 3, 4, 5]}],
    configs: [
      {kappa: 0, Q0: 0, bono: 0, epsilon: 0.1, alfa: 0.5},
      {kappa: 1, Q0: 0, bono: 0, epsilon: 0.1, alfa: 0.5},
      {kappa: 0, Q0: 5, bono: 0, epsilon: 0.1, alfa: 0.5},
      {kappa: 0, Q0: 0, bono: 2, epsilon: 0.1, alfa: 0.5},
    ],
    metricas: [["mediana", "Mediana de intentos hasta aprender"], ["aprende", "Semillas que aprenden (%)"]],
    barridoInicial: ["kappa", "epsilon"],
  },
};

let problema = "dos", resultado = null, barrido = null, ocupado = false;
const configs = {dos: PROBLEMAS.dos.configs.map((c) => ({...c, activa: true})), cal: PROBLEMAS.cal.configs.map((c) => ({...c, activa: true}))};
const P = () => PROBLEMAS[problema];
const alfaDe = (v) => (String(v).startsWith("w") ? String(v) : Number(v));

// ----------------------------------------------------------------------
// Controles
// ----------------------------------------------------------------------
function entrada(p, valor, datos) {
  if (p.opciones) return `<select ${datos}>${p.opciones.map(([v, t]) => `<option value="${v}" ${String(valor) === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
  return `<input type="number" ${datos} value="${valor}" min="${p.min}" max="${p.max}" step="${p.paso}">`;
}
function pintarControles() {
  const pr = P();
  $("nota-problema").textContent = pr.nota;
  $("t-config").innerHTML = `<thead><tr><th></th>${pr.perillas.map((p) => `<th>${p.nombre}</th>`).join("")}</tr></thead><tbody>` +
    configs[problema].map((c, i) => `<tr><td><label><input type="checkbox" data-activa="${i}" ${c.activa ? "checked" : ""}> <span class="muestra" style="background:${COLORES[i]}"></span>${i + 1}</label></td>` +
      pr.perillas.map((p) => `<td>${entrada(p, c[p.id], `data-config="${i}" data-perilla="${p.id}"`)}</td>`).join("") + "</tr>").join("") + "</tbody>";
  const l = pr.largo;
  $("c-largo").innerHTML = `<label for="largo">${l.nombre}</label><input type="number" id="largo" value="${l.valor}" min="${l.min}" max="${l.max}" step="${l.paso}">`;
  $("c-extra").innerHTML = (pr.extra || []).map((e) => `<label for="x-${e.id}">${e.nombre}</label><input type="number" id="x-${e.id}" value="${e.valor}" min="${e.min}" max="${e.max}" step="1">`).join("");
  $("c-extra").style.display = pr.extra ? "" : "none";
  $("semillas").value = problema === "dos" ? 8 : 30;
  $("semillas-b").value = problema === "dos" ? 5 : 20;
  const opcionesBarrido = barribles().map((p) => `<option value="${p.id}">${p.nombre}</option>`).join("");
  $("filas").innerHTML = opcionesBarrido; $("columnas").innerHTML = opcionesBarrido;
  [$("filas").value, $("columnas").value] = pr.barridoInicial;
  $("metrica").innerHTML = pr.metricas.map(([v, t]) => `<option value="${v}">${t}</option>`).join("");
  for (const el of document.querySelectorAll("[data-config]")) el.addEventListener("change", () => {
    const i = Number(el.dataset.config), p = pr.perillas.find((x) => x.id === el.dataset.perilla);
    configs[problema][i][p.id] = p.opciones ? el.value : Math.min(Math.max(Number(el.value), p.min), p.max);
  });
  for (const el of document.querySelectorAll("[data-activa]")) el.addEventListener("change", () => { configs[problema][Number(el.dataset.activa)].activa = el.checked; });
}
/** Perillas que se pueden barrer: las de la tabla, el largo y las extra. */
function barribles() {
  const pr = P();
  const lista = pr.perillas.map((p) => ({...p, valores: p.opciones ? p.opciones.map((o) => o[0]) : p.barrido, etiquetas: p.opciones ? p.opciones.map((o) => o[1]) : p.barrido.map(p.etiqueta || ((v) => numCorto(v)))}));
  if (pr.largo.barrido) lista.push({...pr.largo, valores: pr.largo.barrido, etiquetas: pr.largo.barrido.map((v) => num(v, 0))});
  for (const e of pr.extra || []) lista.push({...e, valores: e.barrido, etiquetas: e.barrido.map(String)});
  return lista;
}
const leerEntero = (id, min, max, def) => Math.min(Math.max(Math.round(Number($(id).value) || def), min), max);
function comunes() {
  const pr = P(), c = {[pr.largo.id]: leerEntero("largo", pr.largo.min, pr.largo.max, pr.largo.valor)};
  for (const e of pr.extra || []) c[e.id] = leerEntero("x-" + e.id, e.min, e.max, e.valor);
  return c;
}

// ----------------------------------------------------------------------
// Una corrida
// ----------------------------------------------------------------------
function correrUna(cfg, semilla, cada = 0) {
  if (problema === "dos") {
    const r = aprenderDos({metodo: cfg.metodo, dias: cfg.dias, azar: generador(semilla), eps0: cfg.eps0, epsFinal: cfg.epsFinal, decaimiento: cfg.fraccion * cfg.dias, alfa: alfaDe(cfg.alfa), Q0: cfg.Q0, cada});
    return {perdida: r.perdida, optima: r.optima, costo: r.costoMedio, historia: r.historia, politica: r.politica};
  }
  const r = aprenderCalibracion({N: cfg.N, k: cfg.k, kappa: cfg.kappa, Q0: cfg.Q0, bono: cfg.bono, epsilon: cfg.epsilon, alfa: cfg.alfa, intentos: cfg.intentos, semilla});
  return {aprendido: r.aprendido};
}
function resumir(rs, metrica, tope) {
  if (metrica === "perdida") return media(rs.map((r) => r.perdida));
  if (metrica === "optima") return 100 * rs.filter((r) => r.optima).length / rs.length;
  if (metrica === "costo") return media(rs.map((r) => r.costo));
  if (metrica === "aprende") return 100 * rs.filter((r) => r.aprendido > 0).length / rs.length;
  const m = mediana(rs.map((r) => (r.aprendido > 0 ? r.aprendido : Infinity)));
  return Number.isFinite(m) && m <= tope ? m : null;
}

async function correr() {
  if (ocupado) return;
  ocupado = true; $("correr").disabled = true; $("barrer").disabled = true;
  const com = comunes(), n = leerEntero("semillas", 1, 50, 8), s0 = leerEntero("semilla", 1, 1e9, 1), t0 = performance.now();
  const activas = configs[problema].map((c, i) => ({...c, ...com, i})).filter((c) => c.activa);
  const cada = problema === "dos" ? Math.max(500, Math.round(com.dias / 40)) : 0;
  const filas = [];
  let hechas = 0;
  for (const c of activas) {
    const rs = [];
    for (let s = 0; s < n; s++) {
      rs.push(correrUna(c, s0 + s, cada));
      hechas++;
      if (hechas % 2 === 0) { $("nota-correr").textContent = `Entrenando… ${hechas} de ${activas.length * n} corridas.`; await esperar(); }
    }
    filas.push({c, rs});
  }
  resultado = {problema, filas, com, n, s0, cada};
  $("nota-correr").textContent = activas.length
    ? `${activas.length} ${activas.length === 1 ? "configuración" : "configuraciones"} × ${n} semillas (${s0} a ${s0 + n - 1}), ${num((performance.now() - t0) / 1000, 1)} s.`
    : "Marque al menos una configuración.";
  ocupado = false; $("correr").disabled = false; $("barrer").disabled = false;
  pintarResultado();
}

function pintarResultado() {
  if (!resultado || resultado.problema !== problema) { $("titulo-curvas").textContent = "Resultados"; $("g-curvas").innerHTML = `<p class="nota">${ocupado ? "Entrenando…" : "Pulse «Entrenar»."}</p>`; $("t-resultados").innerHTML = ""; $("nota-curvas").textContent = ""; $("nota-resultados").textContent = ""; return; }
  const {filas, com, n, cada} = resultado;
  if (problema === "dos") {
    $("titulo-curvas").textContent = "Pérdida de la parte voraz mientras aprende";
    const series = filas.map(({c, rs}) => {
      const puntos = [], banda = [];
      rs[0].historia.forEach((_, k) => {
        const v = rs.map((r) => r.historia[k]).sort((a, b) => a - b), x = (k + 1) * cada;
        puntos.push([x, Math.max(media(v), 0.01)]); banda.push([x, Math.max(percentil(v, 0.25), 0.01), Math.max(percentil(v, 0.75), 0.01)]);
      });
      return {nombre: `${c.i + 1}. ${describirCorto(c)}`, color: COLORES[c.i], puntos, banda};
    });
    graficoLineas($("g-curvas"), {series, alto: 240, x: {etiqueta: "días", dominio: [cada, com.dias]}, y: {etiqueta: "Pérdida media frente al óptimo (escala logarítmica)", log: true, dominio: [0.01, Math.max(1, ...series.flatMap((s) => s.banda.map((b) => b[2])))]},
      formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 3)});
    $("nota-curvas").textContent = `Promedio de ${n} semillas, con la banda que contiene la mitad central. Una pérdida de 0 (la política óptima) se dibuja en el borde inferior, 0,01. El valor medio de la política óptima es ${num(OPTIMO_DOS.media, 2)}.`;
    $("t-resultados").innerHTML = `<thead><tr><th>Configuración</th><th>Pérdida final</th><th>Mitad central</th><th>Con la política óptima</th><th>Costo por día mientras aprende</th></tr></thead><tbody>` +
      filas.map(({c, rs}) => {
        const v = rs.map((r) => r.perdida).sort((a, b) => a - b);
        return `<tr><td><span class="muestra" style="background:${COLORES[c.i]}"></span>${c.i + 1}. ${describir(c)}</td><td>${num(media(v), 3)}</td><td>${num(percentil(v, 0.25), 2)} a ${num(percentil(v, 0.75), 2)}</td>` +
          `<td>${rs.filter((r) => r.optima).length}/${n}</td><td>${num(media(rs.map((r) => r.costo)), 3)}</td></tr>`;
      }).join("") + "</tbody>";
    const pol = OPTIMO_DOS.politica.map((a, s) => (a ? `(${Math.floor(s / 4)}, ${s % 4}) → pedir (${DECISIONES_DOS[a].join(", ")})` : null)).filter(Boolean);
    $("nota-resultados").textContent = `La política óptima pide solo en ${pol.length} estados: ${pol.join("; ")}. En los demás no pide. El costo por día cuenta las exploraciones, así que explorar mucho lo sube aunque se aprenda mejor.`;
  } else {
    $("titulo-curvas").textContent = "Fracción de semillas que ya aprendieron la combinación";
    const tope = com.intentos, xs = [];
    for (let e = 0; e <= 60; e++) xs.push(Math.round(10 ** (Math.log10(tope) * e / 60)));
    const series = filas.map(({c, rs}) => ({nombre: `${c.i + 1}. ${describirCorto(c)}`, color: COLORES[c.i], puntos: [...new Set(xs)].map((x) => [x, rs.filter((r) => r.aprendido > 0 && r.aprendido <= x).length / rs.length])}));
    graficoLineas($("g-curvas"), {series, alto: 240, x: {etiqueta: "intentos (escala logarítmica)", log: true, dominio: [1, tope]}, y: {etiqueta: "Fracción de semillas que aprendieron", dominio: [0, 1]},
      formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 2)});
    $("nota-curvas").textContent = `${n} semillas. La curva sube en el intento en que la parte voraz de cada semilla queda con la combinación correcta.`;
    $("t-resultados").innerHTML = `<thead><tr><th>Configuración</th><th>Mediana de intentos</th><th>Mitad central</th><th>Aprenden</th></tr></thead><tbody>` +
      filas.map(({c, rs}) => {
        const v = rs.map((r) => (r.aprendido > 0 ? r.aprendido : Infinity)).sort((a, b) => a - b), f = (x) => (Number.isFinite(x) ? num(x, 0) : `más de ${num(tope, 0)}`);
        return `<tr><td><span class="muestra" style="background:${COLORES[c.i]}"></span>${c.i + 1}. ${describir(c)}</td><td>${f(percentil(v, 0.5))}</td><td>${f(percentil(v, 0.25))} a ${f(percentil(v, 0.75))}</td><td>${rs.filter((r) => r.aprendido > 0).length}/${n}</td></tr>`;
      }).join("") + "</tbody>";
    $("nota-resultados").textContent = "Moldear con Φ y empezar con la tabla en Q = Φ dan exactamente los mismos intentos con los mismos números. Un Q inicial alto y parejo, en cambio, empuja a probar lo que no se ha probado. El bono cambia el problema: la mejor política del problema con bono no termina calibraciones.";
  }
}
/** Lo que distingue a la configuración de la 1 (o el algoritmo, en los dos productos). */
function describirCorto(c) {
  if (problema === "dos") return P().perillas[0].opciones.find((o) => o[0] === c.metodo)[1];
  const base = configs[problema][0], difiere = P().perillas.filter((p) => c[p.id] !== base[p.id]);
  return difiere.length ? difiere.map((p) => `${p.nombre} ${numCorto(c[p.id])}`).join(", ") : P().perillas.slice(0, 3).map((p) => `${p.nombre} ${numCorto(c[p.id])}`).join(", ");
}
function describir(c) {
  return P().perillas.map((p) => {
    const v = c[p.id];
    if (p.opciones) return p.opciones.find((o) => o[0] === String(v))[1];
    return `${p.nombre} ${p.etiqueta ? p.etiqueta(v) : numCorto(v)}`;
  }).join(", ");
}

// ----------------------------------------------------------------------
// Barrido
// ----------------------------------------------------------------------
async function barrer() {
  if (ocupado) return;
  const lista = barribles(), pf = lista.find((p) => p.id === $("filas").value), pc = lista.find((p) => p.id === $("columnas").value);
  if (pf.id === pc.id) { $("nota-barrido").textContent = "Escoja dos perillas distintas para las filas y las columnas."; return; }
  ocupado = true; $("correr").disabled = true; $("barrer").disabled = true;
  const base = {...configs[problema][0], ...comunes()}, n = leerEntero("semillas-b", 1, 30, 5), s0 = leerEntero("semilla", 1, 1e9, 1), t0 = performance.now();
  const celdas = [];
  let hechas = 0;
  const total = pf.valores.length * pc.valores.length;
  for (const vf of pf.valores) {
    const fila = [];
    for (const vc of pc.valores) {
      const cfg = {...base, [pf.id]: vf, [pc.id]: vc}, rs = [];
      for (let s = 0; s < n; s++) rs.push(correrUna(cfg, s0 + s));
      fila.push(rs);
      hechas++;
      $("nota-barrido").textContent = `Calculando… ${hechas} de ${total} celdas.`;
      await esperar();
    }
    celdas.push(fila);
  }
  barrido = {problema, pf, pc, celdas, base, n, s0, segundos: (performance.now() - t0) / 1000};
  ocupado = false; $("correr").disabled = false; $("barrer").disabled = false;
  pintarBarrido();
}
function pintarBarrido() {
  const metricas = P().metricas;
  if (!barrido || barrido.problema !== problema) { $("g-calor").innerHTML = `<p class="nota">Pulse «Calcular el barrido».</p>`; $("nota-calor").textContent = ""; $("nota-barrido").textContent = "Las perillas que no se barren quedan como en la configuración 1."; return; }
  const {pf, pc, celdas, base, n, segundos} = barrido, metrica = $("metrica").value, tope = base.intentos;
  let valores = celdas.map((f) => f.map((rs) => resumir(rs, metrica, tope))), formato, dominio = null, mayorEsMejor;
  if (metrica === "mediana") { valores = valores.map((f) => f.map((v) => (v === null ? null : Math.log10(v)))); formato = (v) => num(10 ** v, 0); mayorEsMejor = false; }
  else if (metrica === "perdida") { valores = valores.map((f) => f.map((v) => Math.log10(Math.max(v, 0.001)))); formato = (v) => num(10 ** v, v < -1 ? 3 : 2); mayorEsMejor = false; }
  else if (metrica === "costo") { formato = (v) => num(v, 2); mayorEsMejor = false; }
  else { formato = (v) => num(v, 0); dominio = [0, 100]; mayorEsMejor = true; }
  mapaCalor($("g-calor"), {filas: pf.etiquetas, columnas: pc.etiquetas, valores, formato, dominio, mayorEsMejor, etiquetaFilas: pf.nombre, etiquetaColumnas: pc.nombre});
  const resto = P().perillas.filter((p) => p.id !== pf.id && p.id !== pc.id).map((p) => `${p.nombre} ${p.opciones ? p.opciones.find((o) => o[0] === String(base[p.id]))[1] : (p.etiqueta || numCorto)(base[p.id])}`);
  const largo = P().largo;
  if (largo.id !== pf.id && largo.id !== pc.id) resto.push(`${largo.nombre.toLowerCase()} ${num(base[largo.id], 0)}`);
  for (const e of P().extra || []) if (e.id !== pf.id && e.id !== pc.id) resto.push(`${e.nombre.toLowerCase()} ${base[e.id]}`);
  $("nota-barrido").textContent = `${n} semillas por celda, ${num(segundos, 1)} s. Las demás perillas, como en la configuración 1: ${resto.join(", ")}.`;
  $("nota-calor").textContent = {
    perdida: "Más oscuro es mejor: menos pérdida frente al óptimo, en escala logarítmica.",
    optima: "Más oscuro es mejor: más semillas terminan con la política óptima en los 16 estados.",
    costo: "Más oscuro es mejor: menos costo por día mientras se aprende, contando las exploraciones.",
    mediana: `Más oscuro es mejor: menos intentos, en escala logarítmica. En gris, la mitad de las semillas o más no aprende en ${num(tope, 0)} intentos.`,
    aprende: `Más oscuro es mejor: más semillas aprenden la combinación en ${num(tope, 0)} intentos.`,
  }[metrica];
}

// ----------------------------------------------------------------------
// Eventos
// ----------------------------------------------------------------------
function cambiarProblema(p) {
  if (ocupado) return;
  problema = p;
  $("p-dos").setAttribute("aria-pressed", p === "dos"); $("p-cal").setAttribute("aria-pressed", p === "cal");
  pintarControles(); pintarResultado(); pintarBarrido();
}
$("p-dos").addEventListener("click", () => cambiarProblema("dos"));
$("p-cal").addEventListener("click", () => cambiarProblema("cal"));
$("correr").addEventListener("click", correr);
$("barrer").addEventListener("click", barrer);
$("metrica").addEventListener("change", pintarBarrido);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintarResultado(); pintarBarrido(); } });
if (window.parent === window) $("abrir").style.display = "none";

pintarControles();
pintarResultado();
pintarBarrido();
avisarAltura();
correr();
