// reprocesos_laboratorio.js — laboratorio «Un límite de reprocesos» (capítulo 4, ejemplo 3).
import {num, numCorto, avisarAltura} from "./comun.js";
import {matrizCanonica, lineaConLimite, lineaSinLimite, resumenLinea, LINEA} from "./cadenas.js";
import {dibujarGrafo} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const enc = (t) => `<span class="fase">${t}</span>`;
const AZUL = "#2a78d6", NARANJA = "#eb6834";
const RELLENO_ABS = "#f8c9b1", RELLENO = "#eef3fb";
const TINTE = {Q: "#eef3fb", R: "#fdeee6"};
const DATOS = {maximo: 2, reproceso: 0.15, dano: 0.1, costo: 12};
const MAX_GRAFICA = 8;

let maximo = 2, reproceso = 0.15, dano = 0.1, costo = 12;
let flujo = null, traza = [], k = 0, reloj = null;

/** Número en Python: los datos del cuaderno se escriben como allí (0.90, 0.10, 12). */
const py = (v, original) => (original !== undefined && Math.abs(v - Number(original)) < 1e-12 ? original : String(Number(v.toFixed(4))));
const sub = (n) => n.replace(/^([IR])(\d+)$/, "$1<sub>$2</sub>");
const subTexto = (n) => n.replace(/^([IR])(\d+)$/, (_, a, d) => a + [...d].map((c) => "₀₁₂₃₄₅₆₇₈₉"[c]).join(""));

// ----------------------------------------------------------------------
// El código del cuaderno, con los números que se pueden cambiar
// ----------------------------------------------------------------------
function codigo() {
  return [
    "def linea_con_limite(prob_reproceso=0.15, max_reprocesos=2):",
    "    '''Q, R y costos de la línea en la que, después de max_reprocesos, lo que no se aprueba se desecha.'''",
    "    nombres = [\"M\"]",
    "    for r in range(max_reprocesos + 1):",
    "        nombres.append(f\"I{r}\")",
    "        if r < max_reprocesos:",
    "            nombres.append(f\"R{r + 1}\")",
    "    k = len(nombres)",
    "    Q = np.zeros((k, k))",
    "    R = np.zeros((k, 2))",
    "    costos = np.zeros(k)",
    "    posicion = {nombre: i for i, nombre in enumerate(nombres)}",
    "    Q[0, posicion[\"I0\"]] = 0.95",
    "    R[0, 1] = 0.05",
    "    costos[0] = 20",
    "    for r in range(max_reprocesos + 1):",
    "        i = posicion[f\"I{r}\"]",
    "        costos[i] = 5",
    "        R[i, 0] = 0.80",
    "        if r < max_reprocesos:",
    "            Q[i, posicion[f\"R{r + 1}\"]] = prob_reproceso",
    "            R[i, 1] = 1 - 0.80 - prob_reproceso",
    "            j = posicion[f\"R{r + 1}\"]",
    `            costos[j] = ${py(costo, "12")}`,
    `            Q[j, posicion[f"I{r + 1}"]] = ${py(1 - dano, "0.90")}`,
    `            R[j, 1] = ${py(dano, "0.10")}`,
    "        else:",
    "            R[i, 1] = 1 - 0.80               # lo que no se aprueba se desecha",
    "    return nombres, Q, R, costos",
  ];
}
const FLUJO = [
  {id: "inicio", tipo: "inicio", texto: "linea_con_limite( prob_reproceso, max_reprocesos)", lineas: [0], formula: "Entran la probabilidad de reproceso y el máximo de reprocesos; salen los estados ampliados, Q, R y los costos"},
  {id: "nombres", tipo: "proceso", texto: "nombres ← [M]", lineas: [2], formula: "el mecanizado no necesita contar reprocesos"},
  {id: "ciclo1", tipo: "ciclo", texto: "¿falta algún r de 0 a max?", lineas: [3], formula: "r = número de reprocesos que lleva la pieza",
    cuerpo: [
      {id: "addI", tipo: "proceso", texto: "agregar Iᵣ", lineas: [4], formula: "I<sub>r</sub>: inspección de una pieza con r reprocesos encima"},
      {id: "si1", tipo: "si", texto: "¿r < max?", lineas: [5], formula: "¿todavía se permite otro reproceso?",
        entonces: [{id: "addR", tipo: "proceso", texto: "agregar Rᵣ₊₁", lineas: [6], formula: "R<sub>r+1</sub>: el reproceso número r + 1"}], sino: []},
    ]},
  {id: "ceros", tipo: "proceso", texto: "k ← número de estados; Q, R y costos en ceros", lineas: [7, 8, 9, 10, 11], formula: "k = 2·max + 2 transitorios y dos absorbentes, aprobada y desecho"},
  {id: "filaM", tipo: "proceso", texto: "fila de M: 0,95 a I₀, 0,05 al desecho; costo 20", lineas: [12, 13, 14], formula: "la misma fila de M de la línea sin límite"},
  {id: "ciclo2", tipo: "ciclo", texto: "¿falta algún r de 0 a max?", lineas: [15], formula: "una fila de I<sub>r</sub> y, si cabe, una de R<sub>r+1</sub>",
    cuerpo: [
      {id: "filaI", tipo: "proceso", texto: "fila de Iᵣ: 0,80 a aprobada; costo 5", lineas: [16, 17, 18], formula: "la inspección aprueba igual, lleve los reprocesos que lleve"},
      {id: "si2", tipo: "si", texto: "¿r < max?", lineas: [19], formula: "¿se permite otro reproceso?",
        entonces: [
          {id: "repro", tipo: "proceso", texto: "Iᵣ: reproceso a Rᵣ₊₁ y el resto al desecho", lineas: [20, 21], formula: "como en la línea sin límite, pero el reproceso lleva a R<sub>r+1</sub>"},
          {id: "filaR", tipo: "proceso", texto: "fila de Rᵣ₊₁: a Iᵣ₊₁ o al desecho; su costo", lineas: [22, 23, 24, 25], formula: "después del reproceso, la pieza vuelve a inspección con un reproceso más"},
        ],
        sino: [{id: "ultimo", tipo: "proceso", texto: "Iᵣ: todo lo no aprobado al desecho", lineas: [26, 27], formula: "la regla de la planta: 0,20 al desecho"}]},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver nombres, Q, R, costos", lineas: [28], formula: "la cadena ampliada, en forma canónica"},
];

// ----------------------------------------------------------------------
// 1. Por qué ampliar el estado
// ----------------------------------------------------------------------
function pintarPorQue() {
  const s = lineaSinLimite(reproceso, {dano, costoReproceso: costo});
  dibujarGrafo($("grafo-original"), matrizCanonica(s.Q, s.R), {nombres: ["M", "I", "R", "Apr", "Des"], colores: [RELLENO, RELLENO, RELLENO, RELLENO_ABS, RELLENO_ABS],
    posiciones: [[0, 0.5], [0.45, 0.5], [1, 0.5], [0.45, 0], [0.45, 1]]});
  const n = 2 * maximo + 2;
  $("por-que").innerHTML = enc("La historia no cabe en el estado I") +
    `En la cadena (M, I, R), el estado I dice dónde está la pieza pero no cuántas veces ha pasado por reproceso. La regla «con ${maximo} ${maximo === 1 ? "reproceso" : "reprocesos"} encima, lo que no se aprueba se desecha» necesita ese número: dos piezas en I irían a R con probabilidades distintas según su pasado, y la propiedad de Markov dejaría de cumplirse. ` +
    `La salida es la del capítulo 1, guardar en el estado lo que la regla necesita. Con un máximo de ${maximo}, la inspección se parte en ${maximo + 1} ${maximo === 0 ? "estado" : "estados"} (I<sub>0</sub>${maximo > 0 ? ", …, I<sub>" + maximo + "</sub>" : ""})` +
    (maximo > 0 ? ` y el reproceso en ${maximo} (R<sub>1</sub>${maximo > 1 ? ", …, R<sub>" + maximo + "</sub>" : ""})` : ", y el reproceso desaparece") + `: la cadena ampliada tiene ${n} transitorios en lugar de 3.`;
}

// ----------------------------------------------------------------------
// 2. linea_con_limite, paso a paso
// ----------------------------------------------------------------------
function construirTraza() {
  const t = [], nombres = [];
  const foto = (o) => ({...o, nombres: [...nombres]});
  t.push(foto({id: "inicio"}));
  nombres.push("M"); t.push(foto({id: "nombres", nuevo: "M"}));
  for (let r = 0; r <= maximo; r++) {
    t.push(foto({id: "ciclo1", r, sigue: true}));
    nombres.push(`I${r}`); t.push(foto({id: "addI", r, nuevo: `I${r}`}));
    t.push(foto({id: "si1", r, sigue: r < maximo}));
    if (r < maximo) { nombres.push(`R${r + 1}`); t.push(foto({id: "addR", r, nuevo: `R${r + 1}`})); }
  }
  t.push(foto({id: "ciclo1", r: maximo + 1, sigue: false}));
  const kk = nombres.length, Q = Array.from({length: kk}, () => new Array(kk).fill(0)), R = Array.from({length: kk}, () => [0, 0]), c = new Array(kk).fill(0);
  const pos = Object.fromEntries(nombres.map((n, i) => [n, i]));
  const foto2 = (o, cambios = []) => ({...foto(o), Q: Q.map((f) => [...f]), R: R.map((f) => [...f]), c: [...c], cambios, fase2: true});
  t.push(foto2({id: "ceros"}));
  Q[0][pos.I0] = 0.95; R[0][1] = 0.05; c[0] = 20;
  t.push(foto2({id: "filaM", fila: 0}, [[0, "Q", pos.I0], [0, "R", 1], [0, "c"]]));
  for (let r = 0; r <= maximo; r++) {
    const i = pos[`I${r}`];
    t.push(foto2({id: "ciclo2", r, sigue: true}));
    c[i] = 5; R[i][0] = 0.8;
    t.push(foto2({id: "filaI", r, fila: i}, [[i, "c"], [i, "R", 0]]));
    t.push(foto2({id: "si2", r, fila: i, sigue: r < maximo}));
    if (r < maximo) {
      const j = pos[`R${r + 1}`];
      Q[i][j] = reproceso; R[i][1] = 1 - 0.8 - reproceso;
      t.push(foto2({id: "repro", r, fila: i}, [[i, "Q", j], [i, "R", 1]]));
      c[j] = costo; Q[j][pos[`I${r + 1}`]] = 1 - dano; R[j][1] = dano;
      t.push(foto2({id: "filaR", r, fila: j}, [[j, "c"], [j, "Q", pos[`I${r + 1}`]], [j, "R", 1]]));
    } else {
      R[i][1] = 1 - 0.8;
      t.push(foto2({id: "ultimo", r, fila: i}, [[i, "R", 1]]));
    }
  }
  t.push(foto2({id: "ciclo2", r: maximo + 1, sigue: false}));
  t.push(foto2({id: "fin"}));
  return t;
}
function posicionesAmpliada(n) {
  // Los transitorios en fila; aprobada arriba, sobre las inspecciones del medio; desecho abajo, al centro
  const pos = Array.from({length: n}, (_, q) => [n === 1 ? 0.5 : q / (n - 1), 0.5]);
  const xI = pos.filter((_, q) => q % 2 === 1).map((p) => p[0]);
  return [...pos, [xI[Math.floor((xI.length - 1) / 2)] + (xI.length % 2 ? 0 : 0.5 / (n - 1)), 0], [0.5, 1]];
}
function pintarPaso() {
  const paso = traza[k];
  $("atras").disabled = k <= 0; $("adelante").disabled = $("final").disabled = k >= traza.length - 1;
  // Los estados como cajas
  $("estados").innerHTML = paso.nombres.length
    ? `<span class="nota" style="margin-right:6px">nombres =</span>` + paso.nombres.map((n) => `<span class="estado-caja ${n === paso.nuevo ? "ultimo" : ""}">${sub(n)}</span>`).join("")
    : `<span class="nota">nombres todavía no existe</span>`;
  // El diagrama y la tabla [Q R], desde que existen
  if (paso.fase2) {
    const n = paso.nombres.length, P = matrizCanonica(paso.Q, paso.R);
    const nuevos = paso.cambios.filter((c) => c[1] !== "c").map((c) => [c[0], c[1] === "Q" ? c[2] : n + c[2], NARANJA]);
    dibujarGrafo($("grafo-ampliado"), P, {nombres: [...paso.nombres.map(subTexto), "Apr", "Des"], colores: [...paso.nombres.map(() => RELLENO), RELLENO_ABS, RELLENO_ABS],
      posiciones: posicionesAmpliada(n), proporcion: 0.34, maximo: 16, etiquetas: n <= 8, arcosResaltados: nuevos, activo: paso.fila ?? null});
    const cambio = (i, tipo, j) => paso.cambios.some((c) => c[0] === i && c[1] === tipo && (tipo === "c" || c[2] === j));
    const celda = (v, clase, fondo) => `<td class="${clase}" style="background:${fondo}">${Math.abs(v) < 1e-12 ? "0" : numCorto(v, 3)}</td>`;
    const cab = `<tr><th>de \\ a</th>${paso.nombres.map((x) => `<th>${sub(x)}</th>`).join("")}<th style="border-left:2px solid #5f6470">Apr</th><th>Des</th><th>costo</th></tr>`;
    const filas = paso.nombres.map((x, i) => `<tr class="${i === paso.fila ? "actual" : ""}"><td><b>${sub(x)}</b></td>` +
      paso.Q[i].map((v, j) => celda(v, cambio(i, "Q", j) ? "celda-cambio" : Math.abs(v) < 1e-12 ? "gris" : "", TINTE.Q)).join("") +
      paso.R[i].map((v, a) => celda(v, cambio(i, "R", a) ? "celda-cambio" : Math.abs(v) < 1e-12 ? "gris" : "", TINTE.R).replace("<td", a === 0 ? "<td style=\"border-left:2px solid #5f6470\"" : "<td")).join("") +
      celda(paso.c[i], cambio(i, "c") ? "celda-cambio" : Math.abs(paso.c[i]) < 1e-12 ? "gris" : "", "") + "</tr>").join("");
    $("tabla-qr").innerHTML = `<div class="nota" style="margin-bottom:2px">[Q R] y los costos: las celdas verdes son las que escribe este paso.</div><table class="tabla-traza compacta">${cab}${filas}</table>`;
  } else {
    $("grafo-ampliado").innerHTML = `<div class="nota">El diagrama aparece cuando ya están todos los estados y la matriz existe.</div>`;
    $("tabla-qr").innerHTML = "";
  }
  // Puente y narración
  let extra = "", texto = "";
  const r = paso.r;
  switch (paso.id) {
    case "inicio": extra = `prob_reproceso = ${py(reproceso)}, max_reprocesos = ${maximo}`; texto = enc("Inicio") + `La función no simula nada: escribe la cadena ampliada para un máximo de ${maximo} ${maximo === 1 ? "reproceso" : "reprocesos"}. Primero arma la lista de estados y después llena las filas de Q y R.`; break;
    case "nombres": extra = "nombres = [\"M\"]"; texto = enc("Primer estado") + "El mecanizado ocurre una sola vez, antes de cualquier reproceso, así que no hace falta contar nada en M."; break;
    case "ciclo1": extra = paso.sigue ? `r = ${r}` : `r ya pasó por 0, …, ${maximo}`; texto = paso.sigue ? enc(`r = ${r}`) + `Toca agregar los estados de una pieza con ${r} ${r === 1 ? "reproceso" : "reprocesos"} encima.` : enc("Lista completa") + `Están todos los estados: ${paso.nombres.length} transitorios. El orden de la lista sigue el recorrido de la pieza.`; break;
    case "addI": extra = `nombres.append("I${r}")`; texto = enc(`r = ${r}`) + `I<sub>${r}</sub> es la inspección de una pieza que lleva ${r} ${r === 1 ? "reproceso" : "reprocesos"}. Es el mismo puesto de trabajo que I, pero otro estado de la cadena.`; break;
    case "si1": extra = paso.sigue ? `${r} < ${maximo}: sí` : `${r} < ${maximo}: no`; texto = enc(`r = ${r}`) + (paso.sigue ? `Con ${r} reprocesos todavía se permite otro, así que la pieza puede ir a R<sub>${r + 1}</sub>.` : `Con ${r} reprocesos ya no se permite otro: no hay R<sub>${r + 1}</sub>.`); break;
    case "addR": extra = `nombres.append("R${r + 1}")`; texto = enc(`r = ${r}`) + `R<sub>${r + 1}</sub> es el reproceso número ${r + 1}. De ahí la pieza vuelve a inspección como I<sub>${r + 1}</sub>.`; break;
    case "ceros": extra = `k = ${paso.nombres.length}`; texto = enc("La matriz en ceros") + `Q es de ${paso.nombres.length} × ${paso.nombres.length} y R de ${paso.nombres.length} × 2. El diccionario <code>posicion</code> traduce cada nombre a su fila, para escribir Q[i, posicion["I0"]] en lugar de acordarse del número.`; break;
    case "filaM": extra = "Q[M, I0] = 0.95, R[M, desecho] = 0.05, costo 20"; texto = enc("Fila de M") + "El mecanizado manda la pieza a la primera inspección, I<sub>0</sub>, o la daña."; break;
    case "ciclo2": extra = paso.sigue ? `r = ${r}` : "ya están todas las filas"; texto = paso.sigue ? enc(`r = ${r}`) + `Toca la fila de I<sub>${r}</sub>${r < maximo ? ` y la de R<sub>${r + 1}</sub>` : ""}.` : enc("Matriz completa") + "Cada fila de [Q R] suma 1."; break;
    case "filaI": extra = `R[I${r}, aprobada] = 0.80, costo 5`; texto = enc(`Fila de I<sub>${r}</sub>`) + "La aprobación no depende de cuántos reprocesos lleve la pieza."; break;
    case "si2": extra = paso.sigue ? `${r} < ${maximo}: sí` : `${r} < ${maximo}: no`; texto = enc(`Fila de I<sub>${r}</sub>`) + (paso.sigue ? "Se permite otro reproceso: la rama del sí reparte lo que no se aprueba entre reproceso y desecho." : "No se permite otro reproceso: la rama del no manda al desecho todo lo que no se aprueba. Esta es la regla de la planta."); break;
    case "repro": extra = `Q[I${r}, R${r + 1}] = ${py(reproceso)}, R[I${r}, desecho] = ${py(1 - 0.8 - reproceso)}`; texto = enc(`Fila de I<sub>${r}</sub>`) + `Con probabilidad ${numCorto(reproceso, 3)} la pieza va a R<sub>${r + 1}</sub>, no a un reproceso genérico: así la cadena recuerda que lleva uno más.`; break;
    case "filaR": extra = `Q[R${r + 1}, I${r + 1}] = ${py(1 - dano)}, R[R${r + 1}, desecho] = ${py(dano)}, costo ${py(costo)}`; texto = enc(`Fila de R<sub>${r + 1}</sub>`) + `El reproceso devuelve la pieza a inspección, ahora como I<sub>${r + 1}</sub>, con probabilidad ${numCorto(1 - dano, 3)}, o la daña con probabilidad ${numCorto(dano, 3)}.`; break;
    case "ultimo": extra = `R[I${r}, desecho] = 0.20`; texto = enc(`Fila de I<sub>${r}</sub>`) + `Desde I<sub>${maximo}</sub> la pieza se aprueba con 0,80 o se desecha con 0,20. Es la única fila que cambia respecto a la línea sin límite.`; break;
    default: extra = `${paso.nombres.length} transitorios: ${paso.nombres.join(", ")}`; texto = enc("Fin") + "La función devuelve la cadena ampliada. Con ella, <code>analisis_absorbente</code> calcula la probabilidad de aprobación y el costo por pieza, como en la sección 3.";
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
// 3. ¿Conviene?
// ----------------------------------------------------------------------
function resumen(m, c = costo) {
  const l = m === null ? lineaSinLimite(reproceso, {dano, costoReproceso: c}) : lineaConLimite(reproceso, m, {dano, costoReproceso: c});
  const r = resumenLinea(l.Q, l.R, l.costos);
  const reprocesos = LINEA.piezasDia * l.nombres.reduce((s, n, j) => s + (n.startsWith("R") ? r.N[0][j] : 0), 0);
  return {...r, reprocesos, k: l.nombres.length};
}
function pintarComparacion() {
  const sin = resumen(null), maximos = Array.from({length: MAX_GRAFICA + 1}, (_, m) => m), res = maximos.map((m) => resumen(m));
  const gm = graficoLineas($("g-margen"), {series: [{nombre: "con límite", color: AZUL, puntos: res.map((r, m) => [m, r.margen])}], alto: 210, cursor: true,
    referencias: [{y: sin.margen, texto: `sin límite: ${num(sin.margen, 0)}`, abajo: true}],
    x: {etiqueta: "máximo de reprocesos", dominio: [0, MAX_GRAFICA]}, y: {etiqueta: "margen diario"}, formatoX: (v) => num(v, 0), formatoY: (v, info) => num(v, info ? 1 : 0)});
  gm.marcarX(maximo);
  const ga = graficoLineas($("g-aprobada"), {series: [{nombre: "con límite", color: AZUL, puntos: res.map((r, m) => [m, r.p])}], alto: 210,
    referencias: [{y: sin.p, texto: `sin límite: ${numCorto(sin.p, 4)}`, abajo: true}],
    x: {etiqueta: "máximo de reprocesos", dominio: [0, MAX_GRAFICA]}, y: {etiqueta: "probabilidad de que una pieza se apruebe"}, formatoX: (v) => num(v, 0), formatoY: (v, info) => numCorto(v, info ? 4 : 3)});
  ga.marcarX(maximo);
  const fila = (nombre, r, actual) => `<tr class="${actual ? "actual" : ""}"><td>${nombre}</td><td>${r.k}</td><td>${numCorto(r.p, 4)}</td><td>${num(r.costo, 2)}</td><td>${num(r.costoAprobada, 2)}</td><td>${num(r.reprocesos, 1)}</td><td>${num(r.margen, 1)}</td></tr>`;
  $("tabla").innerHTML = `<table class="tabla-traza compacta"><thead><tr><th>Regla</th><th>Transitorios</th><th>P(aprobada)</th><th>Costo por pieza</th><th>Costo por aprobada</th><th>Reprocesos diarios</th><th>Margen diario</th></tr></thead><tbody>` +
    res.slice(0, 6).map((r, m) => fila(`Máximo ${m} ${m === 1 ? "reproceso" : "reprocesos"}`, r, m === maximo)).join("") + fila("Sin límite", sin, false) + "</tbody></table>";
  // Costo del reproceso desde el que el límite conviene: la diferencia de márgenes es lineal en ese costo
  const actual = res[maximo], dif = actual.margen - sin.margen;
  const d0 = resumen(maximo, 0).margen - resumen(null, 0).margen, d1 = resumen(maximo, 100).margen - resumen(null, 100).margen;
  const pendiente = (d1 - d0) / 100, critico = pendiente > 1e-12 ? -d0 / pendiente : null;
  let t = enc(dif >= -1e-9 ? (dif > 1e-9 ? "El límite conviene" : "Da lo mismo") : "El límite no conviene") +
    `Con un máximo de ${maximo} ${maximo === 1 ? "reproceso" : "reprocesos"}, el margen diario es ${num(actual.margen, 1)}, contra ${num(sin.margen, 1)} sin límite: ${dif >= 0 ? "gana" : "pierde"} ${num(Math.abs(dif), Math.abs(dif) < 10 ? 2 : 1)} por día. `;
  if (reproceso < 1e-12) t = enc("Sin reprocesos") + "Con probabilidad de reproceso 0, ninguna pieza se reprocesa y el límite no cambia nada.";
  else {
    t += dif < 0
      ? `Una pieza que llega a I<sub>${maximo}</sub> sin aprobarse todavía vale: otro reproceso cuesta ${num(costo, 0)} y la deja de nuevo en inspección con probabilidad ${numCorto(1 - dano, 2)}, donde se aprueba con alta probabilidad y se vende en 120. Desecharla ahorra poco y pierde mucho. `
      : `El reproceso es caro o daña muchas piezas, así que una pieza que ya fue reprocesada ${maximo} ${maximo === 1 ? "vez" : "veces"} y sigue sin aprobarse vale menos de lo que cuesta intentarlo de nuevo. `;
    if (critico !== null) t += critico <= 0 ? "Con estos datos, el límite conviene para cualquier costo del reproceso." : `Con los demás datos fijos, este límite conviene si el reproceso cuesta más de ${num(critico, 1)}.`;
  }
  $("veredicto").innerHTML = t;
  $("codigo-tabla").innerHTML = `<ol class="seudocodigo codigo-py">` + [
    `nombres, Q_lim, R_lim, c_lim = linea_con_limite(${py(reproceso)}, ${maximo})`,
    `p, costo, costo_ap = resumen_linea(Q_lim, R_lim, c_lim)`,
    `margen = PIEZAS_DIA * (p * PRECIO - costo)`,
  ].map((l) => `<li>${l}</li>`).join("") + `</ol><div class="nota" style="margin:2px 0 8px">Como en el ejemplo 3 del cuaderno. La línea sin límite usa Q_linea, R_linea y costo_operacion con los mismos datos.</div>`;
}

// ----------------------------------------------------------------------
// Todo junto
// ----------------------------------------------------------------------
function mostrarValores() {
  $("maximo-valor").textContent = maximo; $("reproceso-valor").textContent = numCorto(reproceso, 2);
  $("dano-valor").textContent = numCorto(dano, 2); $("costo-valor").textContent = num(costo, 0);
}
function leer() { maximo = Number($("maximo").value); reproceso = Number($("reproceso").value); dano = Number($("dano").value); costo = Number($("costo").value); mostrarValores(); }
function dibujarFlujo() {
  flujo = crearFlujograma($("flujo"), FLUJO, {codigo: codigo(), contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
  const cambiados = [];
  if (Math.abs(costo - 12) > 1e-12) cambiados.push("el costo del reproceso (12 en el cuaderno)");
  if (Math.abs(dano - 0.1) > 1e-12) cambiados.push("la probabilidad de daño en el reproceso (0.10 y 0.90 en el cuaderno)");
  $("nota-codigo").innerHTML = cambiados.length ? `El código muestra los números que cambió: ${cambiados.join(" y ")}. En el cuaderno, esos números también están en Q_linea, R_linea y costo_operacion.` : "";
}
function todo(reiniciar = true) {
  detener(); leer();
  pintarPorQue(); dibujarFlujo();
  const kPrevio = k;
  traza = construirTraza();
  k = reiniciar ? 0 : Math.min(kPrevio, traza.length - 1);
  pintarPaso(); pintarComparacion();
}
for (const id of ["maximo", "reproceso", "dano", "costo"]) {
  $(id).addEventListener("input", () => { leer(); });
  $(id).addEventListener("change", () => todo(id === "maximo"));
}
$("restaurar").addEventListener("click", () => {
  $("maximo").value = DATOS.maximo; $("reproceso").value = DATOS.reproceso; $("dano").value = DATOS.dano; $("costo").value = DATOS.costo; todo(true);
});
$("adelante").addEventListener("click", () => { detener(); if (k < traza.length - 1) k++; pintarPaso(); });
$("atras").addEventListener("click", () => { detener(); if (k > 0) k--; pintarPaso(); });
$("reiniciar").addEventListener("click", () => { detener(); k = 0; pintarPaso(); });
$("final").addEventListener("click", () => { detener(); k = traza.length - 1; pintarPaso(); });
$("reproducir").addEventListener("click", reproducir);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoPrevio) < 20) return;
  anchoPrevio = window.innerWidth;
  pintarPorQue(); dibujarFlujo(); pintarPaso(); pintarComparacion();
});
if (window.parent === window) $("abrir").style.display = "none";

todo(true);
avisarAltura();
