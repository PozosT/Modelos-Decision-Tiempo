// ferreteria.js — laboratorio «Pedidos de una ferretería con flete» (capítulos 1, 2 y 6).
import {montar, h, parrafo, tablaDatos, editorTabla, compuerta, cifras, num, numCorto, azarNuevo, plural} from "./marco.js";
import {graficoBarras, graficoLineas} from "../simulaciones/graficos.js";
import {generador, sortear} from "../simulaciones/comun.js";
import {dibujarGrafo} from "../simulaciones/grafo.js";

const rango = (n) => Array.from({length: n}, (_, i) => i), DIAS = 20;
function editor(cont, ctx, politica, alCambiar, nota = null) {
  const {m} = ctx;
  return editorTabla(cont, {filas: rango(m.n).map((s) => `Abre con ${s}`), columnas: rango(m.n).map(String), esquina: "Pedir", factible: (s, a) => s + a <= m.capacidad, politica, alCambiar, nota});
}

montar({
  id: "ferreteria", minPartidas: 2,
  introJuego: `Usted administra una ferretería que vende un solo producto. Cada mañana cuenta el inventario y decide cuántas unidades pedir, que llegan de inmediato. Después llega la demanda del día. Atienda la tienda durante ${DIAS} días y trate de gastar poco.`,
  caso: (m) => tablaDatos([["Cabe en la bodega", `${m.capacidad} unidades`], ["Cada unidad pedida", numCorto(m.compra)], ["Flete, si pide algo", numCorto(m.flete)], ["Cada unidad que sobra al cerrar", numCorto(m.bodega)], ["Cada venta perdida", numCorto(m.faltante)], ["Demanda del día", m.demanda.map((p, d) => `${d} con ${numCorto(p)}`).join("; ")]]),
  partida: {uno: "temporada", varios: "temporadas", columna: "Costo por día", resultado: (p) => num(p.resultado, 2),
    resumen: (l) => `Costo promedio de sus ${plural(l.length, "temporada", "temporadas")}: ${num(l.reduce((s, p) => s + p.resultado, 0) / l.length, 2)} por día.`},
  juego(cont, ctx) {
    const {m, A} = ctx, caja = h("div", {class: "tablero-juego"}); cont.append(caja);
    let azar, s, dias, texto;
    const empezar = () => { azar = azarNuevo(); s = m.inicial; dias = []; texto = `Abre el primer día con ${plural(s, "unidad", "unidades")}. ¿Cuántas pide?`; pintar(); };
    const pedir = (a) => {
      const d = sortear(m.demanda, azar()), y = s + a, costo = A.costoDia(m, a, y, d), perdidas = Math.max(d - y, 0);
      dias.push({s, a, d, costo, perdidas}); s = Math.max(y - d, 0);
      texto = `Pidió ${a}, llegaron ${plural(d, "cliente", "clientes")} y ${perdidas ? `<span class="pierde">perdió ${plural(perdidas, "venta", "ventas")}</span>` : "atendió a todos"}. El día costó <b>${num(costo, 1)}</b>.`;
      if (dias.length === DIAS) { const total = dias.reduce((t, x) => t + x.costo, 0); texto += ` Terminó la temporada con ${num(total / DIAS, 2)} por día.`; ctx.registrarPartida({resultado: total / DIAS, detalle: `Pedidos: ${dias.map((x) => `${x.s}+${x.a}`).join(", ")}. Ventas perdidas: ${dias.reduce((t, x) => t + x.perdidas, 0)}.`}); }
      pintar();
    };
    const pintar = () => {
      const g = h("div"), total = dias.reduce((t, x) => t + x.costo, 0), fin = dias.length === DIAS;
      caja.replaceChildren(cifras([{nombre: "Día", cifra: `${Math.min(dias.length + 1, DIAS)} de ${DIAS}`}, {nombre: "Inventario al abrir", cifra: "■".repeat(s) + `<span style="color:#d9dbe3">${"■".repeat(m.capacidad - s)}</span>`, detalle: `${s} de ${m.capacidad}`}, {nombre: "Costo promedio", cifra: dias.length ? num(total / dias.length, 2) : "—", detalle: "por día, hasta ahora"}]),
        h("div", {class: "mensaje", role: "status", html: texto}),
        fin ? h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: empezar}, "Otra temporada")) : h("div", {class: "botones"}, h("span", {class: "nota"}, "Pedir"), rango(m.capacidad - s + 1).map((a) => h("button", {type: "button", onclick: () => pedir(a)}, String(a)))), g);
      if (dias.length) graficoBarras(g, {categorias: rango(DIAS).map((k) => k + 1), series: [{nombre: "Costo del día", color: "#1C2B4A", valores: rango(DIAS).map((k) => dias[k]?.costo ?? NaN)}], x: {etiqueta: "día"}, y: {etiqueta: "Costo del día"}, formatoY: (v) => num(v, 1), alto: 150});
    };
    empezar();
  },
  instruccion: "Diga cuánto pediría según lo que encuentre al abrir. Con esta tabla, un empleado podría hacer los pedidos sin preguntarle.",
  prediccion: "el costo promedio por día",
  inicial: (m) => rango(m.n).map((s) => (s === m.capacidad ? 0 : null)),
  editor,
  describir: (m, p) => p.map((a, s) => `con ${s} pide ${a}`).join(", "),
  resultado(cont, ctx, e) {
    const {m, A} = ctx, r = A.analisis(m, e.politica), izq = h("div"), der = h("div"), s2 = h("div");
    cont.append(parrafo("Su política convierte la tienda en una cadena de Markov: a cada inventario le corresponde un solo pedido y la demanda hace el resto. El costo exacto por día es el promedio de los costos de cada estado, ponderado por la fracción de los días que la tienda pasa en él."), h("div", {class: "dos"}, izq, der), s2);
    izq.append(h("div", {class: "titulo-eje-y"}, "Transiciones con su política"));
    const g1 = h("div"); izq.append(g1);
    dibujarGrafo(g1, r.P, {tamanos: r.pi, colores: r.pi.map((p) => (p > 1e-6 ? "#dbe5f4" : "#f6f7f9")), etiquetas: false});
    graficoBarras(der, {categorias: rango(m.n), series: [{nombre: "Fracción de los días", color: "#1C2B4A", valores: r.pi}], x: {etiqueta: "inventario al abrir"}, y: {etiqueta: "Fracción de los días en cada estado"}, formatoY: (v, d) => num(100 * v, d ? 1 : 0) + " %", alto: 230});
    s2.append(cifras([{nombre: "Días en que hace pedido", cifra: num(100 * r.pedidos, 0) + " %"}, {nombre: "Ventas perdidas por día", cifra: num(r.perdidas, 3)}]));
    // Tres temporadas largas simuladas: el promedio se acerca al valor exacto
    const g = h("div"), series = [];
    for (let j = 0; j < 3; j++) { const az = generador(100 + j); let s = m.inicial, t = 0; const p = []; for (let d = 1; d <= 400; d++) { const a = e.politica[s], x = sortear(m.demanda, az()); t += A.costoDia(m, a, s + a, x); s = Math.max(s + a - x, 0); if (d >= 5 && d % 5 === 0) p.push([d, t / d]); } series.push({nombre: `Simulación ${j + 1}`, color: ["#2a78d6", "#eb6834", "#1baf7a"][j], puntos: p, ancho: 1.6}); }
    cont.append(g); graficoLineas(g, {series, x: {etiqueta: "día"}, y: {etiqueta: "Costo promedio acumulado en tres simulaciones de su política"}, referencias: [{y: r.costo, texto: `exacto ${num(r.costo, 2)}`}], formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 2), alto: 190});
  },
  introMetodo: "La iteración de política responde una pregunta sencilla en cada estado: si hoy pido otra cantidad y desde mañana sigo con mi política, ¿gasto menos? Para responderla se necesita V(s), el valor de seguir su política desde cada inventario. Aquí se usa un descuento de 0,99, de modo que el futuro pesa casi igual que el presente.",
  metodo(cont, ctx) {
    const {m, A} = ctx, base = ctx.ultimo().politica, {V, D} = A.ventajas(m, base);
    ctx.borrador = ctx.copiar(base);
    cont.append(h("h3", {}, "El valor de su última política"), h("div", {class: "desliza"}, h("table", {class: "historial", style: "max-width:640px"}, h("tbody", {}, h("tr", {}, h("th", {}, "s"), V.map((_, k) => h("td", {}, String(k)))), h("tr", {}, h("th", {}, "V(s)"), V.map((x) => h("td", {}, num(x, 2))))))));
    // El cálculo a mano: abrir con 0 y pedir otra cantidad
    const s = 0, a = base[0] === 3 ? 4 : 3, r = m.retornos[s][a], P = m.matrices[a][s], q = r + m.gamma * P.reduce((t, p, j) => t + p * V[j], 0);
    const abrir = () => {
      const z = h("div"), lectura = h("p", {class: "nota"});
      cont.append(h("h3", {}, "Cuánto se ahorra al cambiar cada pedido"), parrafo("Cada casilla compara esa decisión con la suya: positivo es ahorro y negativo es sobrecosto, si hoy se cambia solo ese pedido y después se sigue con la política anterior. Escoja los pedidos que quiera cambiar."), z, lectura);
      const leer = () => { const c = ctx.borrador.filter((x, k) => x !== base[k]).length; lectura.textContent = c ? `Ha cambiado ${plural(c, "pedido", "pedidos")}. Al enviar se evalúa la política nueva completa, y con ella cambia toda la tabla.` : "Todavía no ha cambiado nada."; };
      editor(z, ctx, ctx.borrador, leer, (i, j) => { const d = D[i][j]; return {texto: Math.abs(d) < 0.005 ? "0" : (d > 0 ? "+" : "") + num(d, 2), clase: d > 0.005 ? "sube" : d < -0.005 ? "baja" : ""}; });
      leer(); ctx.mostrarFormulario();
    };
    compuerta(cont, ctx, {clave: `respuesta ${ctx.estado.envios.length}`, enunciado: `Suponga que abre con 0 y pide ${a}. El costo esperado de hoy es ${numCorto(-r)} y mañana abrirá con ${P.map((p, j) => (p ? `${j} (probabilidad ${numCorto(p)})` : null)).filter(Boolean).join(", ")}. ¿Cuánto vale −${numCorto(-r)} + 0,99 · Σ P(s′) V(s′)?`, respuesta: q, tolerancia: 0.06,
      solucion: `−${numCorto(-r)} + 0,99 · (${P.map((p, j) => (p ? `${numCorto(p)} · (${num(V[j], 2)})` : null)).filter(Boolean).join(" + ")}) = ${num(q, 2)}, frente a V(0) = ${num(V[0], 2)}: ${q > V[0] + 0.005 ? "ese pedido es mejor que el suyo" : q < V[0] - 0.005 ? "ese pedido es peor que el suyo" : "da lo mismo"}.`, alAbrir: abrir});
  },
  metodos: ["Iteración de política: cambié los pedidos que ahorran", "Distribución estacionaria: cambié los estados donde pasa más tiempo"],
  preguntas: ["¿Qué costo pesó más de lo que usted creía en su primera respuesta? Use la fracción de días en que pide y las ventas perdidas.", "¿Tiene su última política la forma «si queda <i>s</i> o menos, complete hasta <i>S</i>»? ¿Qué papel cumple el flete en esa forma?", "Al mejorar, ¿cuántas veces tuvo que recalcular la tabla antes de que ninguna casilla mostrara ahorro? ¿Por qué no bastó con una?"],
  optima(cont, ctx, o) { const z = h("div"); cont.append(z); editor(z, ctx, ctx.copiar(o.politica), null); cont.append(parrafo("Los inventarios que la política óptima no visita no afectan el promedio; ahí se muestra lo que hace la iteración de política.", "nota")); },
});
