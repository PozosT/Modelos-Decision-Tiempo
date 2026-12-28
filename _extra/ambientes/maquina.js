// maquina.js — laboratorio «Una máquina sin manual» (capítulos 9 y 10).
import {montar, h, parrafo, tablaDatos, editorTabla, deslizador, compuerta, cifras, num, numCorto, azarNuevo, plural, semillaNueva} from "./marco.js";
import {graficoLineas, graficoBarras} from "../simulaciones/graficos.js";

const rango = (n) => Array.from({length: n}, (_, i) => i), ACC = ["lenta", "rápida", "ajustar"];
function editor(cont, ctx, politica, alCambiar, nota = null) {
  return editorTabla(cont, {filas: rango(4).map((s) => `Estado ${s + 1}`), columnas: ["Producir lento", "Producir rápido", "Ajustar"], politica, alCambiar, nota});
}
/** Resumen del registro: veces, utilidad promedio y a qué estados llevó cada par (s, a). */
function resumenRegistro(registro) {
  const c = rango(4).map(() => rango(3).map(() => ({n: 0, r: 0, a: [0, 0, 0, 0]})));
  for (const [s, a, r, s2] of registro) { const x = c[s][a]; x.n++; x.r += r; x.a[s2]++; }
  return c;
}
function tablaRegistro(registro) {
  const c = resumenRegistro(registro);
  return h("div", {class: "desliza"}, h("table", {class: "historial"}, h("thead", {}, h("tr", {}, h("th", {}, "Estado y decisión"), h("th", {}, "Turnos"), h("th", {}, "Utilidad promedio"), h("th", {}, "Pasó a 1"), h("th", {}, "a 2"), h("th", {}, "a 3"), h("th", {}, "a 4"))),
    h("tbody", {}, rango(4).flatMap((s) => rango(3).map((a) => { const x = c[s][a]; return h("tr", {}, h("td", {}, `${s + 1}, ${ACC[a]}`), h("td", {}, String(x.n)), h("td", {}, x.n ? num(x.r / x.n, 1) : "—"), x.a.map((k) => h("td", {}, x.n ? String(k) : "—"))); })))));
}
const registroDe = (ctx) => ctx.estado.partidas.flatMap((p) => p.registro);

montar({
  id: "maquina", minPartidas: 1,
  introJuego: "Le entregan una máquina usada, sin manual y sin historia. Tiene cuatro estados y tres decisiones: producir lento, producir rápido y ajustar. Nadie sabe cuánto deja cada una ni cómo cambia el estado. Tiene 60 turnos de prueba para averiguarlo; cada turno muestra la utilidad y el estado siguiente, y nada más.",
  caso: () => tablaDatos([["Estados", "1, 2, 3 y 4"], ["Decisiones", "producir lento, producir rápido, ajustar"], ["Probabilidades y utilidades", "desconocidas"]]),
  partida: {uno: "prueba", varios: "pruebas", columna: "Utilidad por turno", resultado: (p) => num(p.resultado, 2)},
  juego(cont, ctx) {
    const {m, A} = ctx, caja = h("div", {class: "tablero-juego"}); cont.append(caja);
    let azar, s, registro, texto, suma;
    const empezar = () => { azar = azarNuevo(); s = m.inicial; registro = []; suma = 0; texto = "La máquina está en el estado 1."; pintar(); };
    const decidir = (a) => {
      const {r, s2} = A.paso(m, s, a, azar(), azar());
      registro.push([s, a, r, s2]); suma += r;
      texto = `En el estado ${s + 1} escogió <b>${a === 2 ? "ajustar" : "producir " + (a ? "rápido" : "lento")}</b>: utilidad ${r < 0 ? `<span class="pierde">${num(r, 0)}</span>` : num(r, 0)} y pasó al estado ${s2 + 1}.`;
      s = s2;
      if (registro.length === A.presupuesto) { texto += " Se acabaron los turnos de prueba."; const vistos = new Set(registro.map(([x, y]) => `${x}${y}`)).size; ctx.registrarPartida({resultado: suma / A.presupuesto, registro, detalle: `Probó ${vistos} de los 12 pares de estado y decisión.`}); }
      pintar();
    };
    const pintar = () => {
      const n = registro.length, fin = n === A.presupuesto, g = h("div");
      caja.replaceChildren(cifras([{nombre: "Turno", cifra: `${Math.min(n + 1, A.presupuesto)} de ${A.presupuesto}`}, {nombre: "Estado", cifra: String(s + 1)}, {nombre: "Utilidad por turno", cifra: n ? num(suma / n, 2) : "—", detalle: "hasta ahora"}]), h("div", {class: "mensaje", role: "status", html: texto}),
        fin ? h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: empezar}, "Otra prueba de 60 turnos")) : h("div", {class: "botones"}, ["Producir lento", "Producir rápido", "Ajustar"].map((x, a) => h("button", {type: "button", onclick: () => decidir(a)}, x))), g, n ? h("details", {open: fin || null}, h("summary", {class: "nota"}, "Lo que ha visto hasta ahora"), tablaRegistro(registro)) : null);
      if (n > 1) graficoLineas(g, {series: [{nombre: "Estado", color: "#1C2B4A", puntos: registro.map((x, k) => [k + 1, x[0] + 1])}], x: {etiqueta: "turno", dominio: [1, A.presupuesto]}, y: {etiqueta: "Estado en cada turno", dominio: [0.8, 4.2]}, formatoX: (v) => num(v, 0), formatoY: (v) => (Number.isInteger(v) ? String(v) : ""), alto: 120});
    };
    empezar();
  },
  instruccion: "Con lo que vio en las pruebas, diga qué haría en cada estado de ahora en adelante. La máquina va a operar con esta tabla durante mucho tiempo.",
  prediccion: "la utilidad promedio por turno",
  inicial: () => [null, null, null, null],
  editor(cont, ctx, politica, alCambiar, nota) {
    const z = h("div"); cont.append(z); editor(z, ctx, politica, alCambiar, nota);
    if (alCambiar) cont.append(h("details", {open: true}, h("summary", {class: "nota"}, `Su registro: ${plural(registroDe(ctx).length, "turno", "turnos")}`), tablaRegistro(registroDe(ctx))));
  },
  describir: (m, p) => p.map((a, s) => `estado ${s + 1}: ${ACC[a]}`).join(", "),
  resultado(cont, ctx, e) {
    const {m, A} = ctx, {pi} = A.analisis(m, e.politica), g = h("div"), mios = ctx.estado.partidas;
    cont.append(parrafo(`El simulador sí conoce la máquina y puede decir cuánto vale su tabla a la larga; en una planta real usted no tendría este número. Mientras probaba ganó ${num(mios.reduce((t, p) => t + p.resultado, 0) / mios.length, 2)} por turno: la diferencia es lo que costó explorar, o lo que le faltó.`), g);
    graficoBarras(g, {categorias: ["1", "2", "3", "4"], series: [{nombre: "Fracción de los turnos", color: "#1C2B4A", valores: pi}], x: {etiqueta: "estado"}, y: {etiqueta: "Fracción de los turnos en cada estado, con su tabla"}, formatoY: (v, d) => num(100 * v, d ? 1 : 0) + " %", alto: 180});
  },
  introMetodo: "<i>Q-learning</i> no necesita el manual: corrige una tabla Q(s, a) con cada turno observado. Primero apréndala con los turnos que usted mismo jugó. Después deje que el algoritmo siga probando por su cuenta y escoja cuánto explora y con qué paso aprende.",
  metodo(cont, ctx) {
    const {m, A} = ctx, registro = registroDe(ctx); ctx.borrador = ctx.copiar(ctx.ultimo().politica);
    const notaQ = (Q) => (i, j) => { const mejor = Math.max(...Q[i]); return {texto: num(Q[i][j], 1), clase: Q[i][j] === mejor ? "sube" : ""}; };
    const final = h("div"), avisoFinal = h("p", {class: "nota", role: "status"});
    const mostrarFinal = () => { const z = h("div"); final.replaceChildren(h("h3", {}, "La tabla que va a enviar"), parrafo("Puede usar la que propone el algoritmo o cambiar lo que no le convenza."), avisoFinal, z); editor(z, ctx, ctx.borrador, () => {}); ctx.mostrarFormulario(); };
    const usar = (p, texto) => { ctx.borrador = [...p]; avisoFinal.textContent = texto; mostrarFinal(); };
    const abrir = () => {
      // a) Con el registro propio
      const za = h("div"), la = h("p", {class: "nota"}); let QA = null;
      const conRegistro = (pasadas) => { QA = A.qDelRegistro(m, registro, {pasadas}); editor(za, ctx, A.voraz(QA), null, notaQ(QA)); const faltan = resumenRegistro(registro).flat().filter((x) => !x.n).length; la.textContent = faltan ? `Hay ${plural(faltan, "par que usted nunca probó: su Q sigue", "pares que usted nunca probó: sus Q siguen")} en 0, y eso no quiere decir que valgan 0.` : "Probó todos los pares al menos una vez, algunos muy pocas."; };
      cont.append(h("h3", {}, "Con sus propios turnos"), parrafo(`El algoritmo repasa sus ${registro.length} turnos en el orden en que ocurrieron, con α = 0,1 y γ = 0,95. La casilla marcada es la de mayor Q.`),
        h("div", {class: "controles"}, deslizador({etiqueta: "Pasadas por el registro", min: 1, max: 300, valor: 100, formato: String, alCambiar: conRegistro}), h("div", {class: "botones"}, h("button", {type: "button", onclick: () => usar(A.voraz(QA), "Viene de Q-learning con sus propios turnos.")}, "Usar esta tabla"))), za, la);
      conRegistro(100);
      // b) Exploración nueva
      const cfg = {epsilon: 0.05, alfa: 0.3, turnos: 500, reduce: false}, zb = h("div"), gb = h("div"), lb = h("p", {class: "nota"}); let ultimo = null;
      const entrenar = () => {
        const semilla = semillaNueva(); ultimo = {...A.aprender(m, {...cfg, semilla}), semilla};
        editor(zb, ctx, ultimo.politica, null, notaQ(ultimo.Q));
        graficoLineas(gb, {series: [{nombre: "Utilidad promedio mientras aprende", color: "#1C2B4A", puntos: ultimo.historia.map((x) => [x.t, x.ganado]), ancho: 2}], x: {etiqueta: "turno"}, y: {etiqueta: "Utilidad promedio mientras aprende"}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 1), alto: 170});
        const pocas = ultimo.N.flat().filter((n) => n < 10).length;
        lb.textContent = `${pocas ? `${plural(pocas, "par tiene", "pares tienen")} menos de 10 turnos. ` : "Todos los pares tienen al menos 10 turnos. "}Entrene otra vez con los mismos valores: si la tabla cambia, todavía no es de fiar. Que no cambie tampoco basta, porque un par que casi no se ha probado puede quedar mal las dos veces.`;
        botonUsar.disabled = false;
      };
      const botonUsar = h("button", {type: "button", disabled: true, onclick: () => usar(ultimo.politica, `Viene de Q-learning con ε = ${numCorto(cfg.epsilon)}, α = ${numCorto(cfg.alfa)}${cfg.reduce ? " decreciente" : ""} y ${num(cfg.turnos, 0)} turnos.`)}, "Usar esta tabla");
      const reduce = h("input", {type: "checkbox", id: "reduce", onchange: () => { cfg.reduce = reduce.checked; }});
      const turnos = h("select", {id: "turnos", onchange: () => { cfg.turnos = Number(turnos.value); }}, [200, 500, 2000, 10000, 50000].map((v) => h("option", {value: v, selected: v === 500}, num(v, 0))));
      cont.append(h("h3", {}, "Dejar que el algoritmo explore"), h("div", {class: "controles"}, deslizador({etiqueta: "Exploración ε", min: 0, max: 1, paso: 0.05, valor: cfg.epsilon, alCambiar: (v) => { cfg.epsilon = v; }}), deslizador({etiqueta: "Paso α", min: 0.05, max: 1, paso: 0.05, valor: cfg.alfa, alCambiar: (v) => { cfg.alfa = v; }}),
        h("div", {class: "control"}, h("label", {for: "turnos"}, "Turnos"), turnos), h("div", {class: "control"}, h("label", {for: "reduce"}, "Reducir α con las visitas"), reduce), h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: entrenar}, "Entrenar"), botonUsar)), h("div", {class: "dos"}, h("div", {}, zb, lb), gb), final);
      mostrarFinal();
    };
    const [s, a, r, s2] = registro.find(([x, y]) => y === 1 && x < 2) || registro[0], Q = [[30, 32, 25], [26, 28, 24], [20, 18, 22], [5, 2, 16]], obj = r + m.gamma * Math.max(...Q[s2]), v = Q[s][a] + 0.1 * (obj - Q[s][a]);
    compuerta(cont, ctx, {clave: "una actualización", enunciado: `Tome uno de sus turnos: en el estado ${s + 1} escogió ${ACC[a]}, la utilidad fue ${num(r, 0)} y pasó al estado ${s2 + 1}. Suponga que hasta ese momento Q(${s + 1}, ${ACC[a]}) = ${Q[s][a]} y que en el estado ${s2 + 1} los tres valores son ${Q[s2].join(", ")}. Con α = 0,1 y γ = 0,95, ¿cuánto queda valiendo Q(${s + 1}, ${ACC[a]})?`, respuesta: v, tolerancia: 0.011,
      solucion: `El objetivo es ${num(r, 0)} + 0,95 · ${Math.max(...Q[s2])} = ${numCorto(obj)}. El valor nuevo es ${Q[s][a]} + 0,1 · (${numCorto(obj)} − ${Q[s][a]}) = ${numCorto(v)}.`, alAbrir: abrir});
  },
  metodos: ["Q-learning con mis propios turnos", "Q-learning con exploración nueva", "Volví a mirar los promedios de mi registro"],
  preguntas: ["¿Qué pares de estado y decisión probó poco? ¿Qué lo llevó a dejar de probarlos?", "¿Con qué ε y α obtuvo la tabla que envió? ¿Qué vio al entrenar dos veces con los mismos valores?", "¿En algún estado la decisión de mayor utilidad inmediata no es la mejor? ¿Cómo lo refleja la tabla Q?"],
  optima(cont, ctx, o) { const z = h("div"), {m} = ctx; cont.append(z); editor(z, ctx, [...o.politica], null, (i, j) => ({texto: num(m.retornos[i][j], 0), clase: ""})); cont.append(parrafo("El número de cada casilla es la utilidad media de un turno, el dato que usted no tenía. La mejor decisión no siempre es la de mayor utilidad inmediata.", "nota"), parrafo(`Probabilidad de empeorar un estado: ${m.avance.map((f, s) => `en ${s + 1}, ${numCorto(f[0])} lento y ${numCorto(f[1])} rápido`).join("; ")}. Ajustar funciona con probabilidad ${numCorto(m.arreglo)}.`, "nota")); },
});
