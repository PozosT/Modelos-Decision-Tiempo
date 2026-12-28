// embalse.js — laboratorio «Operación de un embalse» (capítulo 5).
import {montar, h, parrafo, tablaDatos, editorTabla, compuerta, cifras, num, numCorto, azarNuevo, plural} from "./marco.js";
import {el, graficoLineas} from "../simulaciones/graficos.js";
import {histograma} from "../simulaciones/dibujos.js";
import {generador, sortear} from "../simulaciones/comun.js";
import {simularEmbalse} from "../simulaciones/mdp.js";

const rango = (n) => Array.from({length: n}, (_, i) => i);
/** Tabla semana × nivel: cada casilla es un selector con lo que se turbina, y un atajo por semana fija una reserva. */
function editor(cont, ctx, politica, alCambiar) {
  const {m} = ctx;
  const pintar = () => {
    cont.replaceChildren(h("div", {class: "desliza"}, h("table", {class: "decisiones"},
      h("thead", {}, h("tr", {}, h("th", {}, "Semana"), rango(m.semanas).map((t) => h("th", {}, String(t + 1)))), h("tr", {}, h("th", {}, "Precio"), m.precios.map((p) => h("th", {}, numCorto(p))))),
      h("tbody", {}, rango(m.capacidad).map((k) => m.capacidad - k).map((s) => h("tr", {}, h("th", {scope: "row"}, `Con ${s}, turbinar`), rango(m.semanas).map((t) => h("td", {},
        h("button", {type: "button", disabled: !alCambiar, "aria-label": `Semana ${t + 1}, nivel ${s}: turbinar ${politica[t][s]}`, style: `background:rgba(28,43,74,${0.05 + 0.16 * politica[t][s]});${politica[t][s] >= 4 ? "color:#fff" : ""}`,
          onclick: () => { politica[t][s] = (politica[t][s] + 1) % (s + 1); pintar(); alCambiar(politica); }}, String(politica[t][s])))))),
      alCambiar ? h("tr", {}, h("th", {scope: "row"}, "Atajo: guardar hasta"), rango(m.semanas).map((t) => { const sel = h("select", {"aria-label": `Reserva de la semana ${t + 1}`, style: "width:100%"}, h("option", {value: ""}, "–"), rango(m.capacidad + 1).map((r) => h("option", {value: r}, String(r)))); sel.addEventListener("change", () => { if (sel.value === "") return; for (let s = 0; s <= m.capacidad; s++) politica[t][s] = Math.max(0, s - Number(sel.value)); pintar(); alCambiar(politica); }); return h("td", {}, sel); })) : null))));
  };
  pintar();
}
function tanque(cont, nivel, capacidad) {
  cont.replaceChildren();
  const svg = el("svg", {viewBox: "0 0 150 150", width: 150, height: 150, role: "img", "aria-label": `Embalse con ${nivel} de ${capacidad} unidades`}, cont), alto = 116 * (nivel / capacidad);
  el("rect", {x: 14, y: 130 - alto, width: 110, height: alto, fill: "#2a78d6", "fill-opacity": 0.55, class: "tanque-agua"}, svg);
  el("path", {d: "M14,10 V130 H124 V10", fill: "none", stroke: "#1C2B4A", "stroke-width": 3}, svg);
  for (let k = 1; k < capacidad; k++) el("line", {x1: 14, x2: 24, y1: 130 - 116 * k / capacidad, y2: 130 - 116 * k / capacidad, stroke: "#1C2B4A"}, svg);
  el("text", {x: 69, y: 146, "text-anchor": "middle", class: "nombre-nodo"}, svg).textContent = `${nivel} de ${capacidad}`;
}
const textoAporte = (p) => p.map((q, i) => (q ? `${i} con ${numCorto(q)}` : null)).filter(Boolean).join("; ");

montar({
  id: "embalse", minPartidas: 3,
  introJuego: "Usted opera un embalse durante seis semanas. Cada semana conoce el precio de la energía y el nivel del agua, y decide cuántas unidades turbinar. Después llueve: el agua que llega se guarda y la que no cabe se pierde. Los precios de las semanas siguientes están publicados; la lluvia, no.",
  caso: (m) => tablaDatos([["Capacidad", `${m.capacidad} unidades`], ["Nivel al empezar", m.inicial], ["Precio de cada semana", m.precios.join(", ")], [`Aporte, semanas 1 a ${m.semanasLluvia}`, textoAporte(m.lluvia)], [`Aporte, semanas ${m.semanasLluvia + 1} a ${m.semanas}`, textoAporte(m.seca)], ["Valor de cada unidad que quede al final", m.valorFinal]]),
  partida: {uno: "temporada", varios: "temporadas", columna: "Ingreso", resultado: (p) => num(p.resultado, 0),
    resumen: (l) => `Ingreso promedio de sus ${plural(l.length, "temporada", "temporadas")}: ${num(l.reduce((s, p) => s + p.resultado, 0) / l.length, 0)}.`},
  juego(cont, ctx) {
    const {m} = ctx, caja = h("div", {class: "tablero-juego"}); cont.append(caja);
    let azar, s, semanas, texto;
    const empezar = () => { azar = azarNuevo(); s = m.inicial; semanas = []; texto = "¿Cuántas unidades turbina la primera semana?"; pintar(); };
    const turbinar = (a) => {
      const t = semanas.length, i = sortear(m.aportes[t], azar()), vierte = Math.max(s - a + i - m.capacidad, 0);
      semanas.push({s, a, i, vierte, ingreso: m.precios[t] * a}); s = Math.min(s - a + i, m.capacidad);
      texto = `Turbinó ${a} y cobró ${num(m.precios[t] * a, 0)}. ${i ? `Llegaron ${plural(i, "unidad", "unidades")}` : "No llovió"}${vierte ? ` y <span class="pierde">se vertieron ${vierte}</span>` : ""}.`;
      if (semanas.length === m.semanas) {
        const total = semanas.reduce((x, w) => x + w.ingreso, 0) + m.valorFinal * s;
        texto += ` Terminó con ${plural(s, "unidad", "unidades")} que ${s === 1 ? "vale" : "valen"} ${m.valorFinal * s}. Ingreso total: <b>${num(total, 0)}</b>.`;
        ctx.registrarPartida({resultado: total, detalle: `Nivel y turbinado: ${semanas.map((w) => `${w.s}→${w.a}`).join(", ")}. Vertido: ${semanas.reduce((x, w) => x + w.vierte, 0)}.`});
      }
      pintar();
    };
    const pintar = () => {
      const t = semanas.length, fin = t === m.semanas, dib = h("div"), g = h("div");
      tanque(dib, s, m.capacidad);
      caja.replaceChildren(h("div", {class: "dos", style: "grid-template-columns:160px minmax(0,1fr)"}, dib, h("div", {}, cifras([{nombre: "Semana", cifra: fin ? "Fin" : `${t + 1} de ${m.semanas}`}, {nombre: "Precio de hoy", cifra: fin ? "—" : num(m.precios[t], 0)}, {nombre: "Ingreso", cifra: num(semanas.reduce((x, w) => x + w.ingreso, 0), 0)}]),
        h("div", {class: "mensaje", role: "status", html: texto}),
        fin ? h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: empezar}, "Otra temporada")) : h("div", {class: "botones"}, h("span", {class: "nota"}, "Turbinar"), rango(s + 1).map((a) => h("button", {type: "button", onclick: () => turbinar(a)}, String(a)))))), g);
      const v = graficoLineas(g, {series: [{nombre: "Precio", color: "#8B1538", puntos: m.precios.map((p, k) => [k + 1, p]), ancho: 2.5}], x: {etiqueta: "semana"}, y: {etiqueta: "Precio de la energía", desdeCero: true}, formatoX: (x) => (Number.isInteger(x) ? String(x) : ""), formatoY: (x) => num(x, 0), alto: 140});
      v.marcarX(fin ? null : t + 1);
    };
    empezar();
  },
  instruccion: "Diga cuánto turbinaría en cada semana y con cada nivel. Haga clic en una casilla para cambiarla, o use el atajo de abajo para llenar una semana con una regla de reserva («turbine lo que pase de este nivel»).",
  prediccion: "el ingreso esperado de la temporada",
  inicial: (m) => rango(m.semanas).map(() => new Array(m.capacidad + 1).fill(0)),
  editor,
  describir: (m, p) => p.map((f, t) => `semana ${t + 1}: ${f.slice(1).join("-")}`).join("; ") + " (niveles 1 a " + m.capacidad + ")",
  resultado(cont, ctx, e) {
    const {m, A} = ctx, azar = generador(2026), valores = []; let vertido = 0;
    for (let k = 0; k < 4000; k++) { const r = simularEmbalse(e.politica, m.inicial, azar, m); valores.push(r.ingresos); vertido += r.vertido; }
    valores.sort((a, b) => a - b);
    const g = h("div"); cont.append(parrafo(`El valor exacto sale de recorrer las semanas hacia atrás con su tabla, sin escoger nada. En 4000 temporadas simuladas con ella se vertieron en promedio ${num(vertido / 4000, 2)} unidades, y una de cada diez temporadas dio menos de ${num(valores[400], 0)}.`), g);
    histograma(g, {valores, cajas: 26, referencias: [{x: A.valor(m, e.politica), texto: `esperado ${num(e.valor, 0)}`}], etiquetaX: "ingreso de una temporada"});
    const g2 = h("div"); cont.append(h("h3", {}, "Su tabla"), g2); editor(g2, ctx, ctx.copiar(e.politica), null);
  },
  introMetodo: "La inducción hacia atrás empieza por la última semana, donde no hay futuro que cuidar, y retrocede. En cada semana, el valor de una decisión es lo que se cobra hoy más lo que vale en promedio el embalse que queda. Usted escoge en cada nivel; la semana anterior usará lo que haya escogido.",
  metodo(cont, ctx) {
    const {m, A} = ctx; ctx.borrador = ctx.copiar(ctx.ultimo().politica);
    const T = m.semanas, revisadas = new Set();
    const calcularQ = (t) => { const V = A.valores(m, ctx.borrador); return m.retornos[t].map((f, s) => f.map((r, a) => (Number.isNaN(r) ? NaN : r + m.matrices[t][a][s].reduce((x, p, j) => x + p * V[t + 1][j], 0)))); };
    const s = 3, a = 2, Q0 = calcularQ(T - 1), ap = m.aportes[T - 1], fin = ap.reduce((x, p, i) => x + p * Math.min(s - a + i, m.capacidad), 0);
    const abrir = () => {
      const z = h("div"), pie = h("div", {class: "botones", style: "margin:10px 0"}), titulo = h("h3"), lectura = h("p", {class: "texto"});
      cont.append(titulo, lectura, z, pie);
      let t = T - 1;
      const pintar = () => {
        revisadas.add(t);
        const Q = calcularQ(t), fila = [...ctx.borrador[t]];
        titulo.textContent = `Semana ${t + 1}, precio ${numCorto(m.precios[t])}`;
        lectura.innerHTML = t === T - 1 ? `Cada unidad que quede al final vale ${m.valorFinal}. La casilla muestra el valor de turbinar esa cantidad con cada nivel; escoja la mejor de cada fila.` : `Lo que valga el embalse desde la semana ${t + 2} depende de lo que usted ya escogió para esas semanas. Escoja la mejor decisión de cada fila.`;
        editorTabla(z, {filas: rango(m.capacidad + 1).map((x) => (x === 0 ? null : `Con ${x}`)), columnas: rango(m.capacidad + 1).map((x) => `Turbinar ${x}`), factible: (i, j) => j <= i, politica: fila, nota: (i, j) => ({texto: num(Q[i][j], 1), clase: ""}), alCambiar: (p) => { ctx.borrador[t] = [...p]; }});
        pie.replaceChildren(h("button", {type: "button", disabled: t === T - 1, onclick: () => { t++; pintar(); }}, `Volver a la semana ${t + 2}`), h("button", {type: "button", class: "principal", disabled: t === 0, onclick: () => { t--; pintar(); }}, `Retroceder a la semana ${t || 1}`), h("span", {class: "nota"}, `Semanas revisadas: ${[...revisadas].sort((x, y) => x - y).map((x) => x + 1).join(", ")}.`));
        if (t === T - 1) pie.firstChild.hidden = true; if (t === 0) pie.children[1].hidden = true;
      };
      pintar(); ctx.mostrarFormulario();
    };
    compuerta(cont, ctx, {clave: "última semana", enunciado: `Es la semana ${T}, el nivel es ${s} y el precio es ${m.precios[T - 1]}. Si turbina ${a}, ¿cuánto vale en promedio esa decisión? Sume lo que cobra y el valor de lo que espera que quede al final, con el aporte de la temporada seca (${textoAporte(ap)}) y ${m.valorFinal} por unidad.`, respuesta: Q0[s][a], tolerancia: 0.6,
      solucion: `Cobra ${a} · ${m.precios[T - 1]} = ${a * m.precios[T - 1]}. Queda ${s - a} más el aporte, ${numCorto(fin)} en promedio, que vale ${m.valorFinal} · ${numCorto(fin)} = ${numCorto(m.valorFinal * fin)}. En total, ${numCorto(Q0[s][a])}.`, alAbrir: abrir});
  },
  metodos: ["Inducción hacia atrás en todas las semanas", "Inducción hacia atrás solo en las últimas semanas", "Comparé el precio de hoy con el valor de guardar"],
  preguntas: ["Compare su primera tabla con la última. ¿En qué semanas turbinaba demasiado y en cuáles guardaba de más?", "Escoja una casilla de la semana 1 que haya cambiado y explique, con números de las semanas siguientes, por qué cambió.", "¿Por qué la política óptima acepta verter agua en algunas temporadas? ¿Qué pasaría si se obligara a no verter nunca?"],
  optima(cont, ctx, o) { const z = h("div"); cont.append(z); editor(z, ctx, ctx.copiar(o.politica), null); },
});
