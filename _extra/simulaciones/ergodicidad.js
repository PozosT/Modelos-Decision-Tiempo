// ergodicidad.js — página «Camino a la ergodicidad» (capítulo 1).
import {generador, num, numCorto, avisarAltura} from "./comun.js";
import {CASOS, esValida, validar, clasificar, accesiblesDesde, periodoCuaderno, simularCadena, multiplicar, identidad} from "./cadenas.js";
import {dibujarGrafo, editorMatriz, COLORES_CLASE} from "./grafo.js";
import {crearFlujograma} from "./flujograma.js";
import {graficoLineas} from "./graficos.js";

const $ = (id) => document.getElementById(id);
const ROJO = "#b42318", GRIS_CLARO = "#d9dbe3", AZUL = "#2a78d6";
const PASOS = [
  ["acc", "1. Accesibilidad"], ["com", "2. Comunicación y clases"], ["cer", "3. Clases cerradas"],
  ["rec", "4. Recurrentes y transitorios"], ["per", "5. Período"], ["erg", "6. ¿Ergódica?"],
];
const LIBRE = {titulo: "Mi propia cadena", estados: ["1", "2", "3", "4"], matriz: () => [[0.5, 0.5, 0, 0], [0, 0, 1, 0], [1, 0, 0, 0], [0, 0.5, 0, 0.5]], inicial: 3,
  nota: "Escriba las probabilidades; puede agregar o quitar estados. Un 0 quita el arco del diagrama."};
const CASOS_PAGINA = {...CASOS, libre: LIBRE};

const CODIGO_PERIODO = [
  "def periodo(P):",
  "    '''Período de una cadena irreducible: mcd de los n <= |S| con alguna entrada positiva en la diagonal de P^n.'''",
  "    potencia = np.eye(len(P))",
  "    mcd = 0",
  "    for n in range(1, len(P) + 1):",
  "        potencia = potencia @ P",
  "        if np.any(np.diagonal(potencia) > 0):",
  "            mcd = math.gcd(mcd, n)",
  "    return mcd",
];
const FLUJO_PERIODO = [
  {id: "inicio", tipo: "inicio", texto: "periodo(P)", lineas: [0], formula: "Entra la matriz P de una cadena irreducible"},
  {id: "identidad", tipo: "proceso", texto: "potencia ← I", lineas: [2], formula: "P⁰ = I"},
  {id: "cero", tipo: "proceso", texto: "mcd ← 0", lineas: [3], formula: "todavía no hay regresos; mcd(0, n) = n"},
  {id: "ciclo", tipo: "ciclo", texto: "¿n ≤ |S|?", lineas: [4], formula: "n = 1, 2, …, |S|",
    cuerpo: [
      {id: "potencia", tipo: "proceso", texto: "potencia ← potencia · P", lineas: [5], formula: "Pⁿ = Pⁿ⁻¹ P"},
      {id: "pregunta", tipo: "si", texto: "¿alguna p<sub>ii</sub>⁽ⁿ⁾ > 0?".replace(/<\/?sub>/g, ""), lineas: [6], formula: "¿se puede volver a algún estado en exactamente n pasos?",
        entonces: [{id: "mcd", tipo: "proceso", texto: "mcd ← mcd(mcd, n)", lineas: [7], formula: "d = mcd{n ≥ 1 : p<sub>ii</sub><sup>(n)</sup> > 0}"}], sino: []},
    ]},
  {id: "fin", tipo: "fin", texto: "devolver mcd", lineas: [8], formula: "el período d; si d = 1, la cadena es aperiódica"},
];

let caso = "navegante", P = CASOS.navegante.matriz(), nombres = [...CASOS.navegante.estados], valida = true, clasif = null;
let inicioRec = null, paso = "acc", sel = 3, nAcc = 0, kPer = 0, trazaPer = [], semilla = 1, largo = 300, jErg = 0, editor = null, flujo = null;

// ----------------------------------------------------------------------
// Cálculos
// ----------------------------------------------------------------------
function recalcular() {
  valida = esValida(P);
  clasif = valida ? clasificar(P) : null;
  sel = Math.min(sel, P.length - 1);
  jErg = Math.min(jErg, P.length - 1);
  nAcc = 0; kPer = 0;
  trazaPer = valida ? construirTrazaPeriodo() : [];
  pintar();
}
function construirTrazaPeriodo() {
  const {traza} = periodoCuaderno(P), t = [{id: "inicio", n: 0, mcd: null}, {id: "identidad", n: 0, mcd: null}, {id: "cero", n: 0, mcd: 0}];
  for (const x of traza) {
    t.push({id: "ciclo", n: x.n, mcd: x.mcdAntes, sigue: true});
    t.push({id: "potencia", n: x.n, mcd: x.mcdAntes, diag: x.diagonal});
    t.push({id: "pregunta", n: x.n, mcd: x.mcdAntes, diag: x.diagonal, hay: x.hay});
    if (x.hay) t.push({id: "mcd", n: x.n, mcd: x.mcd, diag: x.diagonal, hay: true});
  }
  const d = traza.length ? traza[traza.length - 1].mcd : 0;
  t.push({id: "ciclo", n: P.length + 1, mcd: d, sigue: false});
  t.push({id: "fin", n: P.length, mcd: d});
  return t;
}
const colorClase = (i) => COLORES_CLASE[clasif.claseDe[i] % COLORES_CLASE.length];
const conjunto = (lista) => `{${lista.map((i) => nombres[i]).join(", ")}}`;

// ----------------------------------------------------------------------
// Dibujo
// ----------------------------------------------------------------------
function pintar() {
  $("pestanas").innerHTML = PASOS.map(([k, t]) => `<button data-paso="${k}" aria-pressed="${k === paso}">${t}</button>`).join("");
  for (const b of $("pestanas").querySelectorAll("button")) b.addEventListener("click", () => { paso = b.dataset.paso; pintar(); });
  $("abajo").innerHTML = ""; $("controles-paso").innerHTML = ""; $("contenido-paso").innerHTML = ""; $("nota-grafo").textContent = "";
  if (!valida) {
    const malas = validar(P).filter((f) => !f.ok).map((f) => nombres[f.fila]);
    $("titulo-paso").textContent = "La matriz no es de transición";
    $("definicion").innerHTML = `Las filas de ${malas.join(", ")} no suman 1 o tienen números negativos. Corríjalas en la matriz o use «normalizar».`;
    dibujarGrafo($("grafo"), P.map((f) => f.map((v) => Math.max(v, 0))), {nombres});
    avisarAltura();
    return;
  }
  ({acc: pintarAccesibilidad, com: pintarComunicacion, cer: pintarCerradas, rec: pintarRecurrencia, per: pintarPeriodo, erg: pintarErgodica})[paso]();
}
const alPulsar = (i) => { sel = i; nAcc = 0; pintar(); };
const selectorEstado = (etiqueta, valor, id) => `<label class="nota" for="${id}" style="margin-right:4px">${etiqueta}</label><select id="${id}">${nombres.map((n, i) => `<option value="${i}" ${i === valor ? "selected" : ""}>${n}</option>`).join("")}</select>`;

function pintarAccesibilidad() {
  const acc = accesiblesDesde(P, sel), ultimo = acc.capas.length - 1;
  nAcc = Math.min(nAcc, ultimo);
  const alcanzado = (j) => acc.pasos[j] >= 0 && acc.pasos[j] <= nAcc;
  const colores = P.map((_, j) => (!alcanzado(j) ? "#eef3fb" : acc.pasos[j] === nAcc && nAcc > 0 ? "#fff4c2" : "#9fc0ea"));
  const arcos = [];
  P.forEach((_, j) => { if (alcanzado(j) && acc.llegada[j]) arcos.push([acc.llegada[j][0], j, AZUL]); });
  const marcas = {};
  P.forEach((_, j) => { if (alcanzado(j)) marcas[j] = `n = ${acc.pasos[j]}`; });
  dibujarGrafo($("grafo"), P, {nombres, colores, arcosResaltados: arcos, activo: sel, marcas, alPulsar});
  $("nota-grafo").textContent = "Haga clic en un estado para empezar desde él. Junto a cada estado, el número de pasos con que se alcanza por primera vez.";
  $("titulo-paso").textContent = "Accesibilidad";
  $("definicion").innerHTML = `El estado j es <b>accesible</b> desde i si p<sub>ij</sub><sup>(n)</sup> > 0 para algún n ≥ 0, es decir, si en el diagrama hay un camino de i a j. Con n = 0, todo estado es accesible desde sí mismo. Para encontrarlos, se sigue el diagrama: en cada paso se agregan los estados a los que llega una flecha desde los ya alcanzados.`;
  $("controles-paso").innerHTML = selectorEstado("Desde", sel, "desde") + ` <button id="r-acc">Reiniciar</button> <button id="m-acc" ${nAcc <= 0 ? "disabled" : ""}>Atrás</button> <button id="p-acc" class="principal" ${nAcc >= ultimo ? "disabled" : ""}>Un paso más</button>`;
  $("desde").addEventListener("change", () => { sel = Number($("desde").value); nAcc = 0; pintar(); });
  $("r-acc").addEventListener("click", () => { nAcc = 0; pintar(); });
  $("m-acc").addEventListener("click", () => { nAcc--; pintar(); });
  $("p-acc").addEventListener("click", () => { nAcc++; pintar(); });
  const filas = acc.capas.slice(0, nAcc + 1).map((c, n) => `<li>${n === 0 ? "Con 0 pasos" : `Con ${n} ${n === 1 ? "paso" : "pasos"}, por primera vez`}: ${conjunto(c)}${n > 0 ? ` (${c.map((j) => `${nombres[acc.llegada[j][0]]} → ${nombres[j]}`).join(", ")})` : ""}</li>`).join("");
  const no = P.map((_, j) => j).filter((j) => acc.pasos[j] < 0);
  $("contenido-paso").innerHTML = `<ul style="margin:4px 0 8px 18px;padding:0">${filas}</ul>` +
    (nAcc >= ultimo ? `<div class="narracion" style="min-height:0">Ya no aparecen estados nuevos. Desde ${nombres[sel]} se llega a ${conjunto(P.map((_, j) => j).filter((j) => acc.pasos[j] >= 0))}` +
      (no.length ? ` y nunca a ${conjunto(no)}.` : ", es decir, a todos.") + "</div>" : "");
}

function pintarComunicacion() {
  const A = clasif.accesibilidad, m = P.length;
  dibujarGrafo($("grafo"), P, {nombres, colores: P.map((_, i) => colorClase(i)), activo: sel, alPulsar});
  $("nota-grafo").textContent = "Cada clase de comunicación tiene un color.";
  $("titulo-paso").textContent = "Comunicación y clases";
  $("definicion").innerHTML = `Los estados i y j se <b>comunican</b> si cada uno es accesible desde el otro. La comunicación parte los estados en <b>clases de comunicación</b> que no se cruzan. La tabla dice, fila por fila, a qué estados se llega desde cada uno (es el resultado del paso 1 para todos los estados). Una casilla de color marca un par que se comunica: hay ✓ en (i, j) y también en (j, i).`;
  const cab = `<tr><th>desde \\ a</th>${nombres.map((n) => `<th>${n}</th>`).join("")}</tr>`;
  const cuerpo = A.map((f, i) => `<tr><th>${nombres[i]}</th>${f.map((v, j) => {
    const com = v && A[j][i];
    return `<td style="${com ? `background:${colorClase(i)}33;` : ""}${i === sel || j === sel ? "font-weight:700;" : ""}">${v ? "✓" : "·"}</td>`;
  }).join("")}</tr>`).join("");
  const comunica = P.map((_, j) => j).filter((j) => A[sel][j] && A[j][sel]);
  $("contenido-paso").innerHTML = `<table class="tabla-traza compacta">${cab}${cuerpo}</table>` +
    `<div class="narracion" style="min-height:0;margin-top:8px">${nombres[sel]} se comunica con ${conjunto(comunica)}. ` +
    `${clasif.clases.length === 1 ? "Hay una sola clase: la cadena es <b>irreducible</b>." : `Hay ${clasif.clases.length} clases: ${clasif.clases.map((c) => conjunto(c.miembros)).join(", ")}. La cadena no es irreducible.`}</div>`;
  void m;
}

function pintarCerradas() {
  const arcos = [];
  for (const c of clasif.clases) for (const [a, b] of c.salidas) arcos.push([a, b, ROJO, "5 3"]);
  dibujarGrafo($("grafo"), P, {nombres, colores: P.map((_, i) => colorClase(i)), arcosResaltados: arcos, alPulsar});
  $("nota-grafo").textContent = "En rojo y punteadas, las flechas que salen de una clase.";
  $("titulo-paso").textContent = "Clases cerradas";
  $("definicion").innerHTML = `Una clase es <b>cerrada</b> si ningún estado fuera de ella es accesible desde ella: ninguna flecha sale de la clase. Un estado con p<sub>ii</sub> = 1 forma él solo una clase cerrada y se llama <b>absorbente</b>.`;
  $("contenido-paso").innerHTML = `<ul style="margin:4px 0 0 18px;padding:0">${clasif.clases.map((c) => `<li><span class="muestra" style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${COLORES_CLASE[clasif.clases.indexOf(c) % 8]};margin-right:5px"></span>` +
    `${conjunto(c.miembros)}: ${c.cerrada ? `<b>cerrada</b>${c.absorbente ? ", y como tiene un solo estado con p = 1, es absorbente" : ""}` : `abierta; sale por ${c.salidas.map(([a, b]) => `${nombres[a]} → ${nombres[b]}`).join(", ")}`}.</li>`).join("")}</ul>`;
}

function pintarRecurrencia() {
  const transitorio = (i) => !clasif.clases[clasif.claseDe[i]].recurrente;
  dibujarGrafo($("grafo"), P, {nombres, colores: P.map((_, i) => (transitorio(i) ? GRIS_CLARO : colorClase(i))), alPulsar: (i) => { inicioRec = i; pintar(); }, activo: inicioRec === null ? null : inicioRec});
  $("nota-grafo").textContent = "En gris, los estados transitorios; en color, los recurrentes.";
  $("titulo-paso").textContent = "Recurrentes y transitorios";
  const rec = P.map((_, i) => i).filter((i) => !transitorio(i)), tra = P.map((_, i) => i).filter(transitorio);
  $("definicion").innerHTML = `Un estado es <b>recurrente</b> si, partiendo de él, la cadena regresa a él con probabilidad uno, y <b>transitorio</b> si no. En una cadena <b>finita</b> basta mirar las clases: los estados de una clase cerrada son recurrentes y los de una clase abierta son transitorios. Aquí: recurrentes ${rec.length ? conjunto(rec) : "ninguno"}; transitorios ${tra.length ? conjunto(tra) : "ninguno"}.`;
  if (inicioRec === null || inicioRec >= P.length) { const t0 = P.map((_, i) => i).find(transitorio); inicioRec = t0 === undefined ? 0 : t0; }
  $("controles-paso").innerHTML = selectorEstado("Simular desde", inicioRec, "desde-r") + ` <label class="nota" for="largo">pasos</label> <input type="number" id="largo" value="${largo}" min="20" max="5000" step="50" style="width:80px"> <label class="nota" for="sem-r">semilla</label> <input type="number" id="sem-r" value="${semilla}" min="1" step="1" style="width:60px"> <button id="otra-r">Otra semilla</button>`;
  $("desde-r").addEventListener("change", () => { inicioRec = Number($("desde-r").value); pintar(); });
  $("largo").addEventListener("change", () => { largo = Math.min(Math.max(Math.round(Number($("largo").value) || 300), 20), 5000); pintar(); });
  $("sem-r").addEventListener("change", () => { semilla = Math.max(Math.round(Number($("sem-r").value) || 1), 1); pintar(); });
  $("otra-r").addEventListener("click", () => { semilla++; pintar(); });
  const {trayectoria} = simularCadena(P, inicioRec, largo, generador(semilla)), m = P.length;
  const visitas = Array.from({length: m}, () => [[0, 0]]), cuenta = new Array(m).fill(0), cada = Math.max(1, Math.floor(largo / 300));
  trayectoria.forEach((x, n) => { cuenta[x]++; if (n % cada === 0 || n === largo) for (let j = 0; j < m; j++) visitas[j].push([n, cuenta[j]]); });
  const ultimaVisita = P.map((_, j) => trayectoria.lastIndexOf(j));
  $("contenido-paso").innerHTML = `<table class="tabla-traza compacta"><tr><th>Estado</th><th>Tipo</th><th>Visitas</th><th>Última visita</th></tr>${P.map((_, j) =>
    `<tr><td>${nombres[j]}</td><td>${transitorio(j) ? "transitorio" : "recurrente"}</td><td>${cuenta[j]}</td><td>${ultimaVisita[j] < 0 ? "nunca" : `n = ${ultimaVisita[j]}`}</td></tr>`).join("")}</table>`;
  $("abajo").innerHTML = `<div class="panel" style="margin-bottom:12px"><h2>Visitas acumuladas a cada estado en una trayectoria</h2><div id="g-visitas"></div>` +
    `<div class="nota">Las líneas de los estados transitorios se aplanan: después de un tiempo la cadena deja de pasar por ellos. Las de los recurrentes de la clase en que cae siguen subiendo sin parar.</div></div>` +
    `<div class="panel"><h2>¿Y si la cadena tiene infinitos estados?</h2><p style="margin:0">La regla de las clases vale solo para cadenas finitas. Con infinitos estados, una clase cerrada puede ser transitoria: la caminata aleatoria en los enteros, que sube con probabilidad p y baja con 1 − p, forma una sola clase y es transitoria si p ≠ 1/2, porque se aleja sin volver. Con p = 1/2 es recurrente, pero <b>recurrente nula</b>: vuelve con probabilidad uno, aunque el tiempo medio de regreso es infinito, y no tiene distribución estacionaria. En una cadena infinita, la ergodicidad exige estados <b>recurrentes positivos</b>, con tiempo medio de regreso finito (Norris, 1997, secciones 1.6 y 1.7). En este libro todas las cadenas son finitas.</p></div>`;
  graficoLineas($("g-visitas"), {series: P.map((_, j) => ({nombre: nombres[j], color: COLORES_CLASE[j % 8], puntos: visitas[j], guion: transitorio(j) ? "5 4" : null})), alto: 220,
    x: {etiqueta: "período n", dominio: [0, largo]}, y: {etiqueta: "Visitas hasta n", desdeCero: true}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0)});
}

function pintarPeriodo() {
  const t = trazaPer[kPer], m = P.length;
  const claseDeSel = clasif.clases[clasif.claseDe[sel]];
  dibujarGrafo($("grafo"), P, {nombres, colores: P.map((_, i) => colorClase(i)), activo: sel, alPulsar: (i) => { sel = i; pintar(); }});
  $("nota-grafo").textContent = `Período de cada clase, con los ciclos del diagrama: ${clasif.clases.map((c) => `${conjunto(c.miembros)} → ${c.periodo === null ? "sin ciclos" : `d = ${c.periodo}`}`).join("; ")}.`;
  $("titulo-paso").textContent = "Período";
  const regresos = [];
  let pot = identidad(m), d = 0;
  for (let n = 1; n <= 8; n++) { pot = multiplicar(pot, P); const p = pot[sel][sel]; if (p > 1e-12) d = gcd(d, n); regresos.push({n, p, d}); }
  $("definicion").innerHTML = `El <b>período</b> de un estado i es el máximo común divisor de los n ≥ 1 con p<sub>ii</sub><sup>(n)</sup> > 0, los números de pasos con que se puede volver a i. Si vale 1, el estado es <b>aperiódico</b>. Todos los estados de una clase tienen el mismo período, y basta un lazo (p<sub>ii</sub> > 0) para que la clase sea aperiódica.`;
  $("contenido-paso").innerHTML = `<div class="nota">Regresos a ${selectorEstado("", sel, "est-p")} en n = 1, …, 8 pasos (en color, p<sub>ii</sub><sup>(n)</sup> > 0):</div>` +
    `<table class="tabla-traza compacta" style="margin-top:4px"><tr><th>n</th>${regresos.map((r) => `<td>${r.n}</td>`).join("")}</tr>` +
    `<tr><th>p<sup>(n)</sup></th>${regresos.map((r) => `<td style="${r.p > 1e-12 ? `background:${colorClase(sel)}33;font-weight:650` : "color:#8a8984"}">${r.p > 1e-12 ? numCorto(r.p, 2) : "0"}</td>`).join("")}</tr>` +
    `<tr><th>mcd</th>${regresos.map((r) => `<td>${r.d || "—"}</td>`).join("")}</tr></table>` +
    `<div class="narracion" style="min-height:0;margin-top:8px">${claseDeSel.periodo === null ? `${nombres[sel]} no tiene regresos: es un estado de paso y no tiene período.` : `El período de ${nombres[sel]} es ${claseDeSel.periodo}${claseDeSel.periodo === 1 ? ": es aperiódico" : `: solo se vuelve en múltiplos de ${claseDeSel.periodo}`}.`}</div>`;
  $("est-p").addEventListener("change", () => { sel = Number($("est-p").value); pintar(); });
  // La función del cuaderno, como flujograma
  $("abajo").innerHTML = `<div class="panel" style="margin-bottom:12px"><h2>La función <code>periodo</code> del cuaderno</h2>` +
    `<div class="nota" style="margin-bottom:6px">${clasif.irreducible ? "La cadena es irreducible, así que el período de un estado es el de todos y la función puede mirar toda la diagonal de Pⁿ." : "<b>Cuidado:</b> la función supone una cadena irreducible. Con varias clases mezcla los regresos de todas y su resultado no es el período de ningún estado en particular."} ` +
    `Revisa n = 1, …, |S| porque todo ciclo simple del diagrama tiene a lo sumo |S| pasos.</div>` +
    `<div class="botones" style="margin-bottom:8px"><button id="r-per">Reiniciar</button><button id="a-per">Atrás</button><button id="s-per" class="principal">Adelante</button><button id="f-per">Hasta el final</button></div>` +
    `<div class="puente" id="puente"></div>` +
    `<div class="fila" style="grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);margin-bottom:0"><div><div id="flujo"></div></div><div><div id="codigo"></div><div id="diag" style="margin-top:10px"></div></div></div></div>`;
  flujo = crearFlujograma($("flujo"), FLUJO_PERIODO, {codigo: CODIGO_PERIODO, contenedorCodigo: $("codigo"), contenedorPuente: $("puente")});
  let extra = "";
  if (t.id === "ciclo") extra = t.sigue ? `n = ${t.n} ≤ ${m}: sí` : `n = ${t.n} > ${m}: no`;
  else if (t.id === "pregunta") extra = t.hay ? `en la diagonal de P<sup>${t.n}</sup> hay positivos: sí` : `la diagonal de P<sup>${t.n}</sup> es toda 0: no`;
  else if (t.id === "mcd") extra = `mcd = ${t.mcd}`;
  else if (t.id === "fin") extra = `el período es ${t.mcd}`;
  else if (t.id === "cero") extra = "mcd = 0";
  flujo.activar(t.id, extra);
  const filas = trazaPer.slice(0, kPer + 1).filter((x) => x.id === "potencia").map((x) => {
    const ult = trazaPer.slice(0, kPer + 1).filter((y) => y.n === x.n).pop();
    return `<tr><td>${x.n}</td>${x.diag.map((v) => `<td style="${v > 1e-12 ? "background:#fff4c2;font-weight:650" : "color:#8a8984"}">${v > 1e-12 ? numCorto(v, 2) : "0"}</td>`).join("")}<td>${ult.mcd ?? "—"}</td></tr>`;
  }).join("");
  $("diag").innerHTML = `<div class="nota">Diagonal de Pⁿ y mcd después de cada n:</div><table class="tabla-traza compacta"><tr><th>n</th>${nombres.map((x) => `<th>${x}</th>`).join("")}<th>mcd</th></tr>${filas}</table>`;
  const mover = (k) => { kPer = Math.min(Math.max(k, 0), trazaPer.length - 1); pintar(); };
  $("r-per").addEventListener("click", () => mover(0));
  $("a-per").addEventListener("click", () => mover(kPer - 1));
  $("s-per").addEventListener("click", () => mover(kPer + 1));
  $("f-per").addEventListener("click", () => mover(trazaPer.length - 1));
  $("a-per").disabled = kPer <= 0; $("s-per").disabled = kPer >= trazaPer.length - 1;
}
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };

function pintarErgodica() {
  const m = P.length, c = clasif, cerradas = c.clases.filter((x) => x.cerrada);
  dibujarGrafo($("grafo"), P, {nombres, colores: P.map((_, i) => colorClase(i)), activo: jErg, alPulsar: (i) => { jErg = i; pintar(); }});
  $("titulo-paso").textContent = "¿Es ergódica?";
  const marca = (ok) => (ok ? `<b style="color:#1b7a3c">sí</b>` : `<b style="color:${ROJO}">no</b>`);
  const per = c.irreducible ? c.clases[0].periodo : null;
  $("definicion").innerHTML = `Una cadena finita, irreducible y aperiódica se llama <b>ergódica</b>. En ella, π(n) se acerca al mismo límite sin importar el estado inicial, y la fracción del tiempo en cada estado converge a ese límite. Es el tema del capítulo 2.`;
  $("contenido-paso").innerHTML = `<table class="tabla-traza compacta"><tr><td>¿Finita?</td><td>${marca(true)}, ${m} estados</td></tr>` +
    `<tr><td>¿Irreducible?</td><td>${marca(c.irreducible)}${c.irreducible ? ", una sola clase" : `, ${c.clases.length} clases`}</td></tr>` +
    `<tr><td>¿Aperiódica?</td><td>${c.irreducible ? `${marca(per === 1)}, período ${per}` : "no aplica a toda la cadena"}</td></tr>` +
    `<tr><td><b>¿Ergódica?</b></td><td>${marca(c.ergodica)}</td></tr></table>` +
    `<div class="narracion" style="min-height:0;margin-top:8px">${c.ergodica ? "Las curvas de abajo, una por estado inicial, se juntan en un solo valor." :
      !c.irreducible ? `Con ${cerradas.length > 1 ? "varias clases cerradas, el límite depende de en cuál cae la cadena, así que las curvas terminan en valores distintos" : "estados transitorios, la cadena termina en la clase cerrada y la probabilidad de los transitorios se va a 0; el límite existe pero la cadena no es irreducible"}.` :
        `Con período ${per}, la probabilidad salta de un valor a otro y no converge, aunque la fracción del tiempo en cada estado sí lo hace.`}</div>`;
  const pasos = 30, series = [];
  for (let i = 0; i < m; i++) {
    let pi = Array.from({length: m}, (_, k) => (k === i ? 1 : 0));
    const puntos = [[0, pi[jErg]]];
    for (let n = 1; n <= pasos; n++) { pi = pi.map((_, k) => pi.reduce((s, v, a) => s + v * P[a][k], 0)); puntos.push([n, pi[jErg]]); }
    series.push({nombre: `desde ${nombres[i]}`, color: COLORES_CLASE[i % 8], puntos});
  }
  $("abajo").innerHTML = `<div class="panel"><h2>P(Xₙ = ${nombres[jErg]}) desde cada estado inicial</h2><div id="g-erg"></div><div class="nota">Es la columna ${nombres[jErg]} de Pⁿ. Haga clic en otro estado del diagrama para ver su columna.</div></div>`;
  graficoLineas($("g-erg"), {series, alto: 220, x: {etiqueta: "período n", dominio: [0, pasos]}, y: {etiqueta: `P(Xₙ = ${nombres[jErg]} | X₀ = i)`, dominio: [0, 1]},
    formatoX: (v) => num(v, 0), formatoY: (v, info) => (info ? num(v, 4) : numCorto(v, 2))});
}

// ----------------------------------------------------------------------
// Caso y matriz
// ----------------------------------------------------------------------
function cargarCaso() {
  const c = CASOS_PAGINA[caso];
  P = c.matriz(); nombres = [...c.estados]; sel = 0; jErg = 0; inicioRec = null;
  $("nota-caso").textContent = c.nota;
  $("editor").replaceChildren();
  editor = editorMatriz($("editor"), {P, nombres, redimensionable: caso === "libre", alCambiar: (M, ok, et) => { P = M; nombres = et; recalcular(); }});
  recalcular();
}
$("caso").innerHTML = Object.entries(CASOS_PAGINA).map(([k, c]) => `<option value="${k}" ${k === caso ? "selected" : ""}>${c.titulo}</option>`).join("");
$("caso").addEventListener("change", () => { caso = $("caso").value; cargarCaso(); });
$("restaurar").addEventListener("click", cargarCaso);
let anchoPrevio = window.innerWidth;
window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 20) { anchoPrevio = window.innerWidth; pintar(); } });
if (window.parent === window) $("abrir").style.display = "none";

cargarCaso();
avisarAltura();
void editor;
