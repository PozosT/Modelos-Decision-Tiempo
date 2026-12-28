// tablero.js — el tablero del docente: lee las bitácoras, vuelve a evaluar cada política y compara la clase.
import {AMBIENTES} from "./modelos.js";
import {errorDeArchivo, descargar} from "./bitacora.js";
import {h, num, parrafo, cifras, plural} from "./marco.js";
import {el, marcasLineales} from "../simulaciones/graficos.js";
import {avisarAltura} from "../simulaciones/comun.js";

const $ = (id) => document.getElementById(id), modelos = new Map(), optimos = new Map();
const modelo = (lab, v) => { const k = lab + v; if (!modelos.has(k)) { const m = AMBIENTES[lab].crear(v); modelos.set(k, m); optimos.set(k, AMBIENTES[lab].optimo(m)); } return [modelos.get(k), optimos.get(k)]; };
let entregas = [], actual = null;
const mediana = (l) => { const o = [...l].sort((a, b) => a - b), n = o.length; return n ? (n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2) : NaN; };

/** Convierte un archivo en una entrega revisada; lanza un error con el motivo si no se puede leer. */
export function revisar(x, archivo) {
  const error = errorDeArchivo(x, AMBIENTES); if (error) throw new Error(error);
  const A = AMBIENTES[x.laboratorio], [m, {valor: optimo, politica: politicaOptima}] = modelo(x.laboratorio, x.caso), avisos = [];
  const envios = x.envios.map((e, i) => {
    if (!A.valida(m, e?.politica)) { avisos.push(`la respuesta ${i + 1} tiene una política que no es válida`); return null; }
    const valor = A.valor(m, e.politica), declarado = typeof e.valor === "number" ? e.valor : NaN;
    if (Number.isNaN(valor) !== Number.isNaN(declarado) || Math.abs(valor - declarado) > 1e-6 * Math.max(1, Math.abs(valor))) avisos.push(`el valor de la respuesta ${i + 1} no coincide con su política`);
    return {...e, valor, prediccion: typeof e.prediccion === "number" ? e.prediccion : NaN, metodo: String(e.metodo || ""), razon: String(e.razon || "")};
  }).filter(Boolean);
  if (!envios.length) throw new Error("no trae ninguna respuesta válida");
  const signo = A.mayorEsMejor ? 1 : -1, propias = envios.filter((e) => !e.trasOptima && !Number.isNaN(e.valor));
  const mejor = [...propias].sort((a, b) => signo * (b.valor - a.valor))[0] || null, primera = envios[0];
  const brecha = (v) => Math.max(0, signo * (optimo - v));
  const recorrido = mejor && !Number.isNaN(primera.valor) && brecha(primera.valor) > 1e-9 ? 1 - brecha(mejor.valor) / brecha(primera.valor) : NaN;
  return {archivo, lab: x.laboratorio, caso: x.caso, nombre: String(x.estudiante?.nombre || "(sin nombre)"), grupo: String(x.estudiante?.grupo || ""), partidas: x.partidas.length, envios, primera, mejor, recorrido, optimo, politicaOptima, calculos: Array.isArray(x.calculos) ? x.calculos.filter((c) => c && typeof c === "object") : [], respuestas: x.respuestas || {}, avisos, m, A};
}
async function leer(lista) {
  const errores = [];
  for (const f of lista) {
    try { const e = revisar(JSON.parse(await f.text()), f.name), k = entregas.findIndex((o) => o.lab === e.lab && o.caso === e.caso && o.nombre === e.nombre && o.grupo === e.grupo); if (k >= 0) { entregas[k] = e; errores.push(`${f.name}: reemplazó otra bitácora de ${e.nombre} en el mismo laboratorio y caso`); } else entregas.push(e); }
    catch (err) { errores.push(`${f.name}: ${err instanceof SyntaxError ? "no es un archivo JSON" : err.message}`); }
  }
  $("avisos").textContent = errores.join(". ");
  if (entregas.length && !entregas.some((e) => e.lab === actual)) actual = entregas[0].lab;
  pintar();
}

/** Una línea por estudiante, de la primera respuesta a la mejor, medida como distancia relativa al óptimo de su caso. */
function graficoRecorridos(cont, l) {
  const filas = l.filter((e) => !Number.isNaN(e.primera.valor) || e.mejor).map((e) => { const d = (v) => (Number.isNaN(v) ? NaN : 100 * Math.abs(v - e.optimo) / Math.abs(e.optimo)); return {n: `${e.nombre} (${e.caso})`, a: d(e.primera.valor), b: e.mejor ? d(e.mejor.valor) : NaN}; }).sort((x, y) => (Number.isNaN(y.a) ? 1e9 : y.a) - (Number.isNaN(x.a) ? 1e9 : x.a));
  const ancho = Math.max(320, cont.clientWidth || 700), izq = Math.min(210, ancho * 0.34), alto = 34 + 22 * filas.length, max = Math.max(1, ...filas.flatMap((f) => [f.a, f.b]).filter(Number.isFinite)) * 1.04, X = (v) => izq + v / max * (ancho - izq - 16);
  cont.replaceChildren(h("div", {class: "leyenda"}, h("span", {html: '<svg width="12" height="12"><circle cx="6" cy="6" r="4" fill="#fff" stroke="#8B1538" stroke-width="2"/></svg>primera respuesta'}), h("span", {html: '<svg width="12" height="12"><circle cx="6" cy="6" r="5" fill="#1C2B4A"/></svg>mejor respuesta antes de ver la óptima'}))); cont.classList.add("grafico");
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Distancia al óptimo de cada estudiante"}, cont);
  for (const v of marcasLineales(0, max, 5)) { el("line", {x1: X(v), x2: X(v), y1: 4, y2: alto - 26, class: "rejilla"}, svg); el("text", {x: X(v), y: alto - 12, "text-anchor": "middle", class: "marca"}, svg).textContent = num(v, max < 5 ? 1 : 0) + " %"; }
  filas.forEach((f, k) => { const y = 14 + 22 * k; el("text", {x: izq - 8, y: y + 4, "text-anchor": "end", class: "nombre-grupo"}, svg).textContent = f.n.length > 30 ? f.n.slice(0, 29) + "…" : f.n;
    if (Number.isFinite(f.a) && Number.isFinite(f.b)) el("line", {x1: X(f.a), x2: X(f.b), y1: y, y2: y, stroke: "#8a8984", "stroke-width": 1.5}, svg);
    if (Number.isFinite(f.a)) el("circle", {cx: X(f.a), cy: y, r: 4, fill: "#fff", stroke: "#8B1538", "stroke-width": 2}, svg); if (Number.isFinite(f.b)) el("circle", {cx: X(f.b), cy: y, r: 5, fill: "#1C2B4A"}, svg); });
}
/** Qué decidió la clase en cada estado: las decisiones con su frecuencia, en la primera y en la mejor respuesta. */
function tablaDecisiones(l) {
  const claves = [], cuentas = new Map();
  for (const e of l) for (const [cual, r] of [["primera", e.primera], ["mejor", e.mejor]]) if (r) for (const {clave, decision} of e.A.celdas(e.m, r.politica)) { if (!cuentas.has(clave)) { cuentas.set(clave, {primera: new Map(), mejor: new Map()}); claves.push(clave); } const c = cuentas.get(clave)[cual]; c.set(decision, (c.get(decision) || 0) + 1); }
  // Cuántos estudiantes cambiaron cada estado entre la primera respuesta y la mejor; los más cambiados van primero
  const cambiaron = new Map(claves.map((k) => [k, 0])), con = l[0], optima = con.politicaOptima && con.A.valida(con.m, con.politicaOptima) ? new Map(con.A.celdas(con.m, con.politicaOptima).map((c) => [c.clave, c.decision])) : null;
  for (const e of l) if (e.mejor) { const antes = new Map(e.A.celdas(e.m, e.primera.politica).map((c) => [c.clave, c.decision])); for (const c of e.A.celdas(e.m, e.mejor.politica)) if (antes.get(c.clave) !== c.decision) cambiaron.set(c.clave, cambiaron.get(c.clave) + 1); }
  claves.sort((a, b) => cambiaron.get(b) - cambiaron.get(a));
  const texto = (c) => [...c].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([d, n]) => `${d} (${n})`).join(", ") + (c.size > 5 ? ", …" : "") || "—";
  return h("div", {class: "registro", style: "max-height:360px"}, h("table", {class: "historial"}, h("thead", {}, h("tr", {}, h("th", {}, "Estado"), h("th", {class: "izq"}, "Primera respuesta"), h("th", {class: "izq"}, "Mejor respuesta"), h("th", {}, "Cambiaron"), optima ? h("th", {}, "Óptima") : null)), h("tbody", {}, claves.map((k) => h("tr", {}, h("td", {}, k), h("td", {class: "izq"}, texto(cuentas.get(k).primera)), h("td", {class: "izq"}, texto(cuentas.get(k).mejor)), h("td", {}, String(cambiaron.get(k))), optima ? h("td", {}, optima.get(k) ?? "—") : null)))));
}
function pintar() {
  const T = $("tablero"); T.replaceChildren(); $("csv").disabled = !entregas.length;
  if (!entregas.length) return;
  const labs = [...new Set(entregas.map((e) => e.lab))]; if (!labs.includes(actual)) actual = labs[0];
  const deLab = entregas.filter((e) => e.lab === actual), A = AMBIENTES[actual], casos = [...new Set(deLab.map((e) => e.caso))].sort();
  T.append(h("div", {class: "pestanas"}, labs.map((x) => h("button", {type: "button", "aria-pressed": String(x === actual), onclick: () => { actual = x; pintar(); }}, `${AMBIENTES[x].titulo} (${entregas.filter((e) => e.lab === x).length})`))));
  const rec = deLab.map((e) => e.recorrido).filter(Number.isFinite), err = (r) => (r && !Number.isNaN(r.valor) && !Number.isNaN(r.prediccion) ? 100 * Math.abs(r.prediccion - r.valor) / Math.max(Math.abs(r.valor), 1e-9) : NaN);
  const cuentas = deLab.flatMap((e) => e.calculos);
  const e1 = deLab.map((e) => err(e.primera)).filter(Number.isFinite), e2 = deLab.map((e) => err(e.envios[e.envios.length - 1])).filter(Number.isFinite);
  T.append(cifras([{nombre: "Entregas", cifra: String(deLab.length), detalle: `casos ${casos.join(", ")}`}, {nombre: "Distancia al óptimo recorrida", cifra: rec.length ? num(100 * mediana(rec), 0) + " %" : "—", detalle: "mediana, de la primera respuesta a la mejor"}, {nombre: "Error de la predicción", cifra: e1.length ? `${num(mediana(e1), 0)} % → ${num(mediana(e2), 0)} %` : "—", detalle: "mediana, primera y última respuesta"}, {nombre: "Cuenta a mano", cifra: cuentas.length ? `${cuentas.filter((c) => c.acerto).length} de ${cuentas.length}` : "—", detalle: cuentas.length ? `resueltas; ${cuentas.filter((c) => c.acerto && c.intentos === 1).length} al primer intento` : "nadie la ha hecho"}]));
  const g = h("div"); T.append(h("h3", {}, "Distancia al óptimo de cada estudiante"), g); graficoRecorridos(g, deLab);
  T.append(h("h3", {}, "Lo que decidió la clase en cada estado"), parrafo("Entre paréntesis, cuántos estudiantes. Los estados en los que más estudiantes cambiaron de decisión van primero. Cuando hay empates, la óptima que se muestra es una de varias.", "nota"));
  for (const c of casos) T.append(h("div", {class: "nota", style: "margin:8px 0 2px;font-weight:650"}, `Caso ${c}`), tablaDecisiones(deLab.filter((e) => e.caso === c)));
  T.append(h("h3", {}, "Entregas"), ...deLab.map((e) => h("details", {style: "border-bottom:1px solid var(--rejilla);padding:6px 0"}, h("summary", {}, h("b", {}, e.nombre), `${e.grupo ? ", grupo " + e.grupo : ""}. Caso ${e.caso}, ${plural(e.partidas, "partida", "partidas")}, ${plural(e.envios.length, "respuesta", "respuestas")}. ${Number.isNaN(e.primera.valor) ? "Empezó con una no admisible" : `Empezó en ${A.formato(e.primera.valor)}`} y llegó a ${e.mejor ? A.formato(e.mejor.valor) : "ninguna admisible"} (óptimo ${A.formato(e.optimo)}).`, e.avisos.length ? h("span", {class: "pierde"}, " Revise: " + e.avisos.join("; ") + ".") : null),
    h("ol", {}, e.envios.map((r) => h("li", {}, `${Number.isNaN(r.valor) ? "No admisible" : A.formato(r.valor)}, predijo ${A.formato(r.prediccion)}. ${r.metodo}${r.trasOptima ? " (después de ver la óptima)" : ""}. «${r.razon}»`))), Object.keys(e.respuestas).length ? h("div", {}, h("b", {}, "Preguntas de cierre"), h("ol", {}, [0, 1, 2].map((i) => h("li", {}, String(e.respuestas[i] || "(sin responder)"))))) : null)));
}
function tablaCsv() {
  // Un texto que empiece por =, +, - o @ se antecede con un apóstrofo para que la hoja de cálculo no lo lea como fórmula
  const q = (v) => { let t = typeof v === "number" ? (Number.isFinite(v) ? String(v).replace(".", ",") : "") : String(v); if (typeof v !== "number" && /^[=+\-@\t\r]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
  return "\ufeff" + [["Laboratorio", "Caso", "Nombre", "Grupo", "Partidas", "Respuestas", "Primera", "Predicción de la primera", "Mejor", "Óptimo", "Parte de la distancia recorrida", "Avisos"], ...entregas.map((e) => [e.A.titulo, e.caso, e.nombre, e.grupo, e.partidas, e.envios.length, e.primera.valor, e.primera.prediccion, e.mejor ? e.mejor.valor : NaN, e.optimo, e.recorrido, e.avisos.join("; ")])].map((f) => f.map(q).join(";")).join("\r\n");
}
$("escoger").addEventListener("click", () => $("archivos").click());
$("archivos").addEventListener("change", async () => { await leer([...$("archivos").files]); $("archivos").value = ""; });
$("limpiar").addEventListener("click", () => { entregas = []; $("avisos").textContent = ""; pintar(); });
$("csv").addEventListener("click", () => descargar("laboratorios.csv", tablaCsv(), "text/csv;charset=utf-8"));
const zona = $("zona");
zona.addEventListener("dragover", (ev) => { ev.preventDefault(); zona.style.background = "#eef3fb"; });
zona.addEventListener("dragleave", () => { zona.style.background = ""; });
zona.addEventListener("drop", (ev) => { ev.preventDefault(); zona.style.background = ""; leer([...ev.dataTransfer.files]); });
avisarAltura();
