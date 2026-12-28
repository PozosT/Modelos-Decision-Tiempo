// apuestas.js — laboratorio «Apuestas para llegar a una meta» (capítulo 4).
import {montar, h, parrafo, tablaDatos, editorTabla, compuerta, cifras, num, numCorto, azarNuevo, plural} from "./marco.js";
import {graficoBarras, graficoLineas} from "../simulaciones/graficos.js";
import {generador} from "../simulaciones/comun.js";

const rango = (n) => Array.from({length: n}, (_, i) => i);
const pct = (v, d = 1) => num(100 * v, d) + " %";
/** El editor: una fila por capital y una casilla por apuesta posible. politica[s] = apuesta; las columnas van de 1 en adelante. */
function editor(cont, ctx, politica, alCambiar, nota = null) {
  const {m, A} = ctx, n = Math.floor(m.meta / 2);
  const indices = politica.map((a) => a - 1);
  return editorTabla(cont, {filas: rango(m.meta).map((s) => (s === 0 ? null : `Tiene ${s}`)), columnas: rango(n).map((a) => `${a + 1}`), esquina: "Apuesta",
    factible: (s, a) => s > 0 && a + 1 <= A.maximo(m, s), politica: indices, nota,
    alCambiar: alCambiar && ((p) => { p.forEach((a, s) => { if (s > 0) politica[s] = a + 1; }); alCambiar(politica); })});
}

montar({
  id: "apuestas", minPartidas: 5,
  introJuego: "Usted tiene unas pocas fichas y necesita llegar a la meta. En cada ronda escoge cuántas apostar: si gana la ronda recibe otro tanto y si la pierde se queda sin lo apostado. El juego termina al llegar a la meta o al quedarse sin fichas. Juegue sin calcular y fíjese en qué hace cuando va perdiendo.",
  caso: (m) => tablaDatos([["Fichas al empezar", m.inicial], ["Meta", m.meta], ["Probabilidad de ganar una ronda", numCorto(m.p)]]),
  partida: {uno: "partida", varios: "partidas", columna: "Final", resultado: (p) => (p.resultado ? "Llegó a la meta" : "Perdió todo"),
    resumen: (l) => { const g = l.filter((p) => p.resultado).length; return `Llegó a la meta en ${g} de ${plural(l.length, "partida", "partidas")} (${pct(g / l.length, 0)}).`; }},
  juego(cont, ctx) {
    const {m, A} = ctx, caja = h("div", {class: "tablero-juego"});
    cont.append(caja);
    let azar = azarNuevo(), s = m.inicial, camino = [s], apuestas = [], fin = false, texto = "Escoja su primera apuesta.";
    const apostar = (a) => {
      const gana = azar() < m.p;
      s += gana ? a : -a; camino.push(s); apuestas.push(a);
      texto = gana ? `<span class="gana">Ganó</span> la ronda y ahora tiene ${s}.` : `<span class="pierde">Perdió</span> la ronda y ahora tiene ${s}.`;
      if (s === 0 || s === m.meta) {
        fin = true; texto += s ? " Llegó a la meta." : " Se quedó sin fichas.";
        ctx.registrarPartida({resultado: s ? 1 : 0, detalle: `Fichas: ${camino.join(", ")}. Apuestas: ${apuestas.join(", ")}.`});
      }
      pintar();
    };
    const pintar = () => {
      const g = h("div");
      caja.replaceChildren(cifras([{nombre: "Fichas", cifra: String(s), detalle: `faltan ${m.meta - s} para la meta`}, {nombre: "Ronda", cifra: String(apuestas.length + (fin ? 0 : 1))}]), g, h("div", {class: "mensaje", role: "status", html: texto}),
        fin ? h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: () => { azar = azarNuevo(); s = m.inicial; camino = [s]; apuestas = []; fin = false; texto = "Escoja su primera apuesta."; pintar(); }}, "Otra partida"))
          : h("div", {class: "botones"}, h("span", {class: "nota"}, "Apostar"), rango(A.maximo(m, s)).map((k) => h("button", {type: "button", onclick: () => apostar(k + 1)}, String(k + 1)))));
      graficoLineas(g, {series: [{nombre: "Fichas", color: "#1C2B4A", puntos: camino.map((v, k) => [k, v]), ancho: 2.5}], x: {etiqueta: "ronda", dominio: [0, Math.max(6, camino.length)]}, y: {dominio: [0, m.meta]}, referencias: [{y: m.meta, texto: "meta", abajo: true}], alto: 150, formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v) => num(v, 0), leyenda: false});
    };
    pintar();
  },
  instruccion: "Diga cuánto apostaría con cada cantidad de fichas. Nunca se apuesta más de lo que falta para la meta. Esta tabla es su <b>política</b>: con ella, otra persona podría jugar por usted.",
  prediccion: "la probabilidad de llegar a la meta",
  inicial: (m) => rango(m.meta + 1).map((s) => (s === 0 || s === m.meta ? 0 : s === 1 || s === m.meta - 1 ? 1 : null)),
  editor,
  describir: (m, p) => p.slice(1, m.meta).map((a, k) => `${k + 1}→${a}`).join(", "),
  resultado(cont, ctx, e) {
    const {m, A} = ctx, {h: prob, t} = A.analisis(m, e.politica), g = h("div"), mias = ctx.estado.partidas;
    cont.append(parrafo(`Con esta política el juego es una cadena de Markov con dos estados absorbentes, 0 y ${m.meta}. La probabilidad sale de la matriz fundamental, y la partida dura en promedio ${plural(Number(t[m.inicial].toFixed(1)), "ronda", "rondas").replace(/^\d+/, () => num(t[m.inicial], 1))}. Jugando a mano llegó a la meta en el ${pct(mias.filter((p) => p.resultado).length / mias.length, 0)} de sus ${mias.length} partidas, una muestra pequeña que puede quedar lejos del valor exacto.`), g);
    graficoBarras(g, {categorias: rango(m.meta - 1).map((k) => k + 1), series: [{nombre: "Probabilidad de llegar", color: "#1C2B4A", valores: prob.slice(1, m.meta)}], x: {etiqueta: "fichas que tiene"}, y: {etiqueta: "Probabilidad de llegar a la meta desde cada capital, con su política", dominio: [0, 1]}, formatoY: (v, d) => pct(v, d ? 1 : 0), alto: 190});
    // Mil partidas simuladas, para que la probabilidad exacta se vea como frecuencia
    const azar = generador(2026); let gana = 0;
    for (let k = 0; k < 1000; k++) { let s = m.inicial; while (s > 0 && s < m.meta) s += azar() < m.p ? e.politica[s] : -e.politica[s]; if (s) gana++; }
    cont.append(parrafo(`En 1000 partidas simuladas con su tabla, llegó a la meta en ${gana}.`, "nota"));
  },
  introMetodo: "Cambie una sola apuesta y siga después con su política: ¿sube la probabilidad de llegar? Esa pregunta se responde con las probabilidades h(s) de su última respuesta. Si apuesta <i>a</i> con capital <i>s</i>, la probabilidad pasa a ser p · h(s + a) + (1 − p) · h(s − a).",
  metodo(cont, ctx) {
    const {m, A} = ctx, base = ctx.ultimo().politica, {h: prob} = A.analisis(m, base), Q = A.tablaQ(m, prob);
    ctx.borrador = ctx.copiar(base);
    // El cálculo a mano: el capital inicial con una apuesta distinta a la suya
    const s = m.inicial, a = base[s] === A.maximo(m, s) ? Math.max(1, base[s] - 1) : A.maximo(m, s), v = Q[s][a];
    cont.append(h("h3", {}, "Las probabilidades de su última política"), h("div", {class: "desliza"}, h("table", {class: "historial"}, h("tbody", {}, h("tr", {}, h("th", {}, "s"), prob.map((_, k) => h("td", {}, String(k)))), h("tr", {}, h("th", {}, "h(s)"), prob.map((x) => h("td", {}, num(x, 3))))))));
    const abrir = () => {
      const z = h("div"), lectura = h("p", {class: "nota"});
      cont.append(h("h3", {}, "Qué gana cada apuesta"), parrafo("Cada casilla muestra, en puntos porcentuales, cuánto cambia la probabilidad de llegar si se cambia solo esa apuesta y después se sigue con la política anterior. Escoja las que quiera cambiar."), z, lectura);
      const leer = () => { const c = ctx.borrador.filter((x, k) => x !== base[k]).length; lectura.textContent = c ? `Ha cambiado ${plural(c, "apuesta", "apuestas")}. La tabla se calculó con la política anterior; el efecto de todos los cambios juntos se conoce al enviar.` : "Todavía no ha cambiado nada."; };
      editor(z, ctx, ctx.borrador, () => leer(), (i, j) => { const d = 100 * (Q[i][j + 1] - prob[i]); return {texto: Math.abs(d) < 0.005 ? "0" : (d > 0 ? "+" : "") + num(d, 2), clase: d > 0.005 ? "sube" : d < -0.005 ? "baja" : ""}; });
      leer(); ctx.mostrarFormulario();
    };
    compuerta(cont, ctx, {clave: `respuesta ${ctx.estado.envios.length}`, enunciado: `Si con ${s} fichas apostara ${a} en lugar de ${base[s]}, y después siguiera con su política, ¿cuál sería la probabilidad de llegar? Use la tabla de arriba con p = ${numCorto(m.p)} y escriba el resultado entre 0 y 1, con tres decimales.`, respuesta: v, tolerancia: 0.0021,
      solucion: `${numCorto(m.p)} · h(${s + a}) + ${numCorto(1 - m.p)} · h(${s - a}) = ${numCorto(m.p)} · ${num(prob[s + a], 3)} + ${numCorto(1 - m.p)} · ${num(prob[s - a], 3)} = ${num(v, 3)}, frente a h(${s}) = ${num(prob[s], 3)}.`, alAbrir: abrir});
  },
  metodos: ["Análisis del primer paso: cambié las apuestas que suben la probabilidad", "Comparé la duración esperada del juego"],
  preguntas: ["¿En qué capitales cambió la apuesta entre su primera respuesta y la última? ¿Qué estaba suponiendo al principio?", "Cuando la probabilidad de ganar una ronda es menor que 0,5, ¿por qué conviene que el juego dure pocas rondas? ¿Y si es mayor que 0,5?", "Compare con alguien que haya resuelto un caso con la probabilidad de ganar al otro lado de 0,5. ¿En qué capitales deciden distinto y por qué?"],
  optima(cont, ctx, o) { const z = h("div"); cont.append(z); editor(z, ctx, ctx.copiar(o.politica), null); cont.append(parrafo("Puede haber otras políticas igual de buenas: en algunos capitales, varias apuestas dan la misma probabilidad.", "nota")); },
});
