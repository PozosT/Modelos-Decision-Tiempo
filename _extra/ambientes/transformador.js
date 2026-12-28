// transformador.js — laboratorio «Mantenimiento con un tope a las fallas» (capítulo 7).
import {montar, h, parrafo, tablaDatos, deslizador, compuerta, cifras, num, numCorto, azarNuevo, plural} from "./marco.js";
import {el, marcasLineales, graficoBarras} from "../simulaciones/graficos.js";
import {sortear} from "../simulaciones/comun.js";

const NOMBRES = ["Nuevo", "Desgaste leve", "Desgaste alto", "En falla"], MESES = 24;
const rango = (n) => Array.from({length: n}, (_, i) => i), pct = (v) => num(100 * v, 0) + " %";
const DETERMINISTAS = rango(8).map((k) => [k & 4 ? 1 : 0, k & 2 ? 1 : 0, k & 1 ? 1 : 0]);
const nombreDet = (q) => q.map((v) => (v ? "M" : "O")).join("");

function editor(cont, ctx, q, alCambiar) {
  cont.replaceChildren(h("div", {class: "controles"}, rango(3).map((s) => deslizador({etiqueta: `${NOMBRES[s]}, mantenimiento con probabilidad`, min: 0, max: 100, paso: 1, valor: Math.round(100 * q[s]), formato: (v) => `${v} %`, alCambiar: (v) => { q[s] = v / 100; alCambiar?.(q); }}))));
  if (!alCambiar) cont.querySelectorAll("input").forEach((i) => { i.disabled = true; });
}
/** El plano de meses de falla (x) y retorno (y) con el tope y los puntos que se den: [{x, y, color, texto, r}]. */
function plano(cont, ctx, puntos) {
  cont.replaceChildren(); cont.classList.add("grafico");
  const {m, A} = ctx, ancho = Math.max(300, cont.clientWidth || 520), alto = 300, g = {izq: 46, der: 14, arr: 14, aba: 36};
  const det = DETERMINISTAS.map((q) => ({q, ...A.analisis(m, q)})), xs = det.map((d) => d.fallas), y1 = Math.max(...det.map((d) => d.retorno)) + 2;
  // Las políticas con mantenimiento en el estado nuevo valen muy poco: el eje arranca cerca de las que importan
  const y0 = Math.min(...det.filter((d) => d.q[0] === 0).map((d) => d.retorno), ...puntos.map((p) => p.y).filter((y) => y > y1 - 40)) - 2, x1 = Math.max(...xs) * 1.06;
  const X = (v) => g.izq + v / x1 * (ancho - g.izq - g.der), Y = (v) => g.arr + (y1 - Math.max(v, y0)) / (y1 - y0) * (alto - g.arr - g.aba);
  const svg = el("svg", {viewBox: `0 0 ${ancho} ${alto}`, width: ancho, height: alto, role: "img", "aria-label": "Plano de fallas y retorno"}, cont);
  el("rect", {x: X(m.tope), y: g.arr, width: X(x1) - X(m.tope), height: alto - g.arr - g.aba, fill: "#b42318", "fill-opacity": 0.06}, svg);
  for (const v of marcasLineales(y0, y1, 4)) { el("line", {x1: g.izq, x2: ancho - g.der, y1: Y(v), y2: Y(v), class: "rejilla"}, svg); el("text", {x: g.izq - 6, y: Y(v) + 4, "text-anchor": "end", class: "marca"}, svg).textContent = num(v, 0); }
  for (const v of marcasLineales(0, x1, 5)) el("text", {x: X(v), y: alto - g.aba + 16, "text-anchor": "middle", class: "marca"}, svg).textContent = numCorto(v, 2);
  el("line", {x1: g.izq, x2: ancho - g.der, y1: alto - g.aba, y2: alto - g.aba, class: "eje"}, svg);
  el("line", {x1: X(m.tope), x2: X(m.tope), y1: g.arr, y2: alto - g.aba, stroke: "#b42318", "stroke-width": 1.5, "stroke-dasharray": "5 3"}, svg);
  el("text", {x: X(m.tope) + 5, y: g.arr + 10, class: "texto-referencia", style: "fill:#b42318"}, svg).textContent = `tope ${numCorto(m.tope)}`;
  el("text", {x: ancho - g.der, y: alto - 3, "text-anchor": "end", class: "etiqueta-eje"}, svg).textContent = "meses de falla descontados";
  cont.insertBefore(h("div", {class: "titulo-eje-y"}, "Retorno descontado"), svg);
  const vistos = new Set();
  for (const d of det) if (d.q[0] === 0) { const k = d.fallas.toFixed(5) + d.retorno.toFixed(3); el("circle", {cx: X(d.fallas), cy: Y(d.retorno), r: 4.5, fill: "#fff", stroke: "#52514e", "stroke-width": 1.5}, svg); if (!vistos.has(k)) el("text", {x: X(d.fallas) + 8, y: Y(d.retorno) + 14, class: "marca"}, svg).textContent = det.filter((o) => Math.abs(o.fallas - d.fallas) < 1e-6 && Math.abs(o.retorno - d.retorno) < 1e-6).map((o) => nombreDet(o.q)).join(", "); vistos.add(k); }
  for (const p of puntos) { el("circle", {cx: X(p.x), cy: Y(p.y), r: p.r || 6, fill: p.color, stroke: "#fff", "stroke-width": 1.5}, svg); if (p.texto) el("text", {x: X(p.x) + (X(p.x) > ancho * 0.8 ? -9 : 9), y: Y(p.y) - 7, "text-anchor": X(p.x) > ancho * 0.8 ? "end" : "start", class: "nombre-nodo"}, svg).textContent = p.texto; }
}

montar({
  id: "transformador", minPartidas: 2,
  introJuego: `Usted opera un transformador que se desgasta. Cada mes ve en qué estado está y decide si lo opera o lo detiene para hacerle mantenimiento, que lo deja como nuevo. Si falla, hay que repararlo. Opérelo durante ${MESES} meses. El regulador vigila los meses en falla.`,
  caso: (m) => h("div", {class: "dos"}, tablaDatos([["Utilidad de un mes de operación", `${m.utilidades[0]} nuevo, ${m.utilidades[1]} con desgaste leve, ${m.utilidades[2]} con desgaste alto`], ["Costo del mantenimiento", m.mantenimiento], ["Costo de la reparación", m.reparacion], ["Tope del regulador", `${numCorto(m.tope)} meses de falla descontados`], ["Descuento", `un mes pesa ${numCorto(m.gamma)} del anterior`]]),
    h("table", {class: "historial", style: "max-width:380px"}, h("thead", {}, h("tr", {}, h("th", {}, "Si opera desde"), ["nuevo", "leve", "alto", "falla"].map((x) => h("th", {}, x)))), h("tbody", {}, m.deterioro.map((f, s) => h("tr", {}, h("td", {}, NOMBRES[s]), f.map((p) => h("td", {}, numCorto(p)))))))),
  partida: {uno: "período", varios: "períodos", columna: "Retorno y fallas", resultado: (p) => `${num(p.resultado, 1)}, con ${num(p.fallas, 2)} de falla`,
    resumen: (l) => `Promedio de sus períodos: retorno descontado ${num(l.reduce((s, p) => s + p.resultado, 0) / l.length, 1)} y ${num(l.reduce((s, p) => s + p.fallas, 0) / l.length, 2)} meses de falla descontados.`},
  juego(cont, ctx) {
    const {m} = ctx, caja = h("div", {class: "tablero-juego"}); cont.append(caja);
    let azar, s, t, G, F, meses, texto;
    const empezar = () => { azar = azarNuevo(); s = 0; t = 0; G = 0; F = 0; meses = []; texto = "El transformador está nuevo."; pintar(); };
    const decidir = (a) => {
      const r = m.retornos[s][a]; G += m.gamma ** t * r; if (s === 3) F += m.gamma ** t; meses.push({s, a});
      const s2 = sortear(m.matrices[a][s], azar());
      texto = a === 1 ? (s === 3 ? `Reparó por ${m.reparacion}.` : `Hizo mantenimiento por ${m.mantenimiento}. El equipo queda como nuevo.`) : `Operó y ganó ${r}. ${s2 === 3 ? '<span class="pierde">El transformador falló.</span>' : s2 > s ? `Ahora tiene ${NOMBRES[s2].toLowerCase()}.` : "No se desgastó."}`;
      s = s2; t++;
      if (t === MESES) { texto += ` Terminó con retorno descontado ${num(G, 1)} y ${num(F, 2)} meses de falla descontados.`; ctx.registrarPartida({resultado: G, fallas: F, detalle: meses.map((x) => `${"NLAF"[x.s]}${x.s === 3 ? "" : x.a ? "·M" : ""}`).join(" ") + " (N nuevo, L leve, A alto, F falla; M mantenimiento)"}); }
      pintar();
    };
    const pintar = () => {
      const fin = t === MESES;
      caja.replaceChildren(cifras([{nombre: "Mes", cifra: `${Math.min(t + 1, MESES)} de ${MESES}`}, {nombre: "Estado", cifra: NOMBRES[s]}, {nombre: "Retorno descontado", cifra: num(G, 1)}, {nombre: "Meses de falla descontados", cifra: num(F, 2), detalle: `el tope es ${numCorto(m.tope)} en promedio`}]),
        h("div", {class: "mensaje", role: "status", html: texto}),
        fin ? h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: empezar}, "Otro período")) : s === 3 ? h("div", {class: "botones"}, h("button", {type: "button", onclick: () => decidir(1)}, "Reparar")) : h("div", {class: "botones"}, h("button", {type: "button", onclick: () => decidir(0)}, "Operar"), h("button", {type: "button", onclick: () => decidir(1)}, "Mantenimiento")),
        h("div", {class: "cadena"}, meses.map((x) => h("span", {class: "estado-caja", title: NOMBRES[x.s], style: `min-width:1.5em;padding:1px 4px;font-size:0.8rem;border-color:${x.a ? "#8B1538" : "#8b8f99"};${x.s === 3 ? "background:#fbeae6" : ""}`}, "NLAF"[x.s]))), parrafo("Cada caja es un mes: N nuevo, L leve, A alto, F falla. El borde rojo marca los meses de mantenimiento o reparación.", "nota"));
    };
    empezar();
  },
  instruccion: "Diga con qué probabilidad haría mantenimiento en cada estado: 0 % es operar siempre y 100 %, detenerlo siempre. También puede decidir al azar, con una probabilidad intermedia. La política debe cumplir el tope: una que no lo cumpla no es admisible, por buena que sea.",
  prediccion: "el retorno descontado",
  inicial: () => [0, 0.5, 0.5],
  editor,
  describir: (m, q) => q.map((v, s) => `${NOMBRES[s].toLowerCase()}: ${num(100 * v, 1)} %`).join(", "),
  noAdmisible: (ctx, e) => { const r = ctx.A.analisis(ctx.m, e.politica); return `tiene ${num(r.fallas, 3)} meses de falla descontados y el tope es ${numCorto(ctx.m.tope)}`; },
  resultado(cont, ctx, e) {
    const {m, A} = ctx, r = A.analisis(m, e.politica), g = h("div"), g2 = h("div");
    cont.append(cifras([{nombre: "Meses de falla descontados", cifra: num(r.fallas, 3), detalle: r.cumple ? `<span class="gana">cumple</span> el tope de ${numCorto(m.tope)}` : `<span class="pierde">no cumple</span> el tope de ${numCorto(m.tope)}`}, {nombre: "Retorno descontado", cifra: num(r.retorno, 2)}]), h("div", {class: "dos"}, g, g2));
    plano(g, ctx, ctx.estado.envios.map((x) => { const z = A.analisis(m, x.politica); return {x: z.fallas, y: z.retorno, color: x === e ? "#8B1538" : "#C9A84C", texto: String(x.n)}; }));
    graficoBarras(g2, {categorias: ["nuevo", "leve", "alto", "falla"], series: [{nombre: "Opera", color: "#2a78d6", valores: r.X.map((f) => f[0])}, {nombre: "Mantenimiento o reparación", color: "#eb6834", valores: r.X.map((f) => f[1])}], y: {etiqueta: "Visitas descontadas x(s, a) con su política"}, formatoY: (v) => num(v, 1), alto: 230});
    cont.append(parrafo("En el plano, los círculos vacíos son políticas que no usan el azar; las letras dicen qué hacen nuevo, con desgaste leve y con desgaste alto (O operar, M mantenimiento). Un punto sobre el borde inferior tiene un retorno menor que el que alcanza la escala. La zona sombreada no cumple el tope.", "nota"));
  },
  introMetodo: "El programa lineal del capítulo decide cuánto usar cada par de estado y decisión, y el tope es una restricción más. Su precio dual dice cuánto vale aflojarla. Aquí se llega a la misma solución por ese camino: póngale un precio a cada mes de falla, mire qué política escoge ese precio y mezcle las dos que quedan a los lados del tope.",
  metodo(cont, ctx) {
    const {m, A} = ctx; ctx.borrador = ctx.copiar(ctx.ultimo().politica);
    const g = h("div"), lectura = h("p", {class: "texto"}), z = h("div"), vivo = h("div");
    let precio = 0;
    const pintar = () => {
      const p = A.conPrecio(m, precio), r = A.analisis(m, ctx.borrador);
      plano(g, ctx, [{x: p.fallas, y: p.retorno, color: "#1C2B4A", texto: `precio ${numCorto(precio, 1)}`}, {x: r.fallas, y: r.retorno, color: "#8B1538", texto: "su política"}]);
      lectura.innerHTML = `Si cada mes de falla costara además <b>${numCorto(precio, 1)}</b>, la mejor política sería <b>${nombreDet(p.politica)}</b>, con ${num(p.fallas, 3)} meses de falla y retorno ${num(p.retorno, 2)}. ${p.fallas <= m.tope + 1e-9 ? "Cumple el tope." : "No cumple el tope: el precio es muy bajo."}`;
    };
    const vivoPintar = () => { const r = A.analisis(m, ctx.borrador); vivo.replaceChildren(cifras([{nombre: "Meses de falla", cifra: num(r.fallas, 3), detalle: r.cumple ? "cumple el tope" : "<span class='pierde'>no cumple el tope</span>"}])); };
    cont.append(h("h3", {}, "Un precio para las fallas"), h("div", {class: "dos ancha-izq"}, g, h("div", {}, deslizador({etiqueta: "Precio de un mes de falla", min: 0, max: 100, paso: 0.5, valor: 0, formato: (v) => numCorto(v, 1), alCambiar: (v) => { precio = v; pintar(); }}), lectura, parrafo("Suba el precio hasta que la política cambie. Las dos políticas que se turnan en ese precio son las que conviene mezclar. El control avanza de 0,5 en 0,5, así que muestra el precio del cambio con ese margen.", "nota"))));
    // Las dos deterministas a los lados del tope que escogen los precios
    let baja = null, alta = null;
    for (let p = 0; p <= 400; p += 0.25) { const x = A.conPrecio(m, p); if (x.fallas > m.tope + 1e-9) alta = x; else { baja = x; break; } }
    const abrir = () => {
      cont.append(h("h3", {}, "Su política, con las fallas a la vista"), parrafo("Las dos políticas que mezcló difieren en un solo estado. Busque la probabilidad de mantenimiento en ese estado que use todo el margen del tope. El retorno exacto se conoce al enviar."), z, vivo);
      editor(z, ctx, ctx.borrador, () => { vivoPintar(); pintar(); }); vivoPintar(); ctx.mostrarFormulario();
    };
    const alfa = (m.tope - baja.fallas) / (alta.fallas - baja.fallas);
    compuerta(cont, ctx, {clave: "mezcla", enunciado: `La política ${nombreDet(alta.politica)} tiene ${num(alta.fallas, 4)} meses de falla y ${nombreDet(baja.politica)} tiene ${num(baja.fallas, 4)}. Si las medidas de ocupación se mezclan con pesos α y 1 − α, las fallas se mezclan igual. ¿Qué α, el peso de ${nombreDet(alta.politica)}, llega exactamente al tope de ${numCorto(m.tope)}?`, respuesta: alfa, tolerancia: 0.006,
      solucion: `α · ${num(alta.fallas, 4)} + (1 − α) · ${num(baja.fallas, 4)} = ${numCorto(m.tope)}, de donde α = ${num(alfa, 3)}. Ese es el peso de las medidas de ocupación, que no coincide con la probabilidad de decidir una u otra cosa en el estado.`, alAbrir: abrir});
    pintar();
  },
  metodos: ["Precio de las fallas y mezcla de dos políticas", "Medidas de ocupación: miré cuánto se visita cada estado"],
  preguntas: ["¿Por qué la mejor política admisible decide al azar en un estado? ¿Cómo se lo explicaría al regulador?", "¿En qué precio cambia la política sin azar? ¿Qué significa ese número para la empresa si el regulador ofrece aflojar el tope un poco?", "Un transformador concreto puede fallar más de lo que dice el tope. ¿Qué garantiza la restricción y qué no?"],
  optima(cont, ctx, o) { const {m, A} = ctx, g = h("div"); cont.append(tablaDatos([...rango(3).map((s) => [`Mantenimiento, ${NOMBRES[s].toLowerCase()}`, num(100 * o.politica[s], 1) + " %"]), ["Precio dual del tope", num(o.precio, 2)]]), g); const r = A.analisis(m, o.politica), junto = (x) => { const z = A.analisis(m, x.politica); return Math.abs(z.fallas - r.fallas) < 0.03 && Math.abs(z.retorno - r.retorno) < 1; }; plano(g, ctx, [{x: r.fallas, y: r.retorno, color: "#1b7a3c", texto: ["óptima", ...ctx.estado.envios.filter(junto).map((x) => x.n)].join(", ")}, ...ctx.estado.envios.map((x) => { const z = A.analisis(m, x.politica); return {x: z.fallas, y: z.retorno, color: "#C9A84C", texto: junto(x) ? "" : String(x.n)}; })]); },
});
