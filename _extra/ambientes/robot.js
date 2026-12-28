// robot.js — laboratorio «Un robot que aprende del retorno» (capítulo 11).
import {montar, h, parrafo, tablaDatos, deslizador, compuerta, cifras, num, numCorto, azarNuevo, plural, semillaNueva} from "./marco.js";
import {graficoLineas} from "../simulaciones/graficos.js";
import {generador, sortear} from "../simulaciones/comun.js";
import {FLECHAS, NOMBRES_DIR} from "./modelos.js";

const rango = (n) => Array.from({length: n}, (_, i) => i);
/** La bodega. `flechas`: política; `alPulsar(s)`; `aqui`: posición del robot; `calor`: visitas por celda. */
function bodega(cont, m, {flechas = null, alPulsar = null, aqui = null, calor = null, visto = null} = {}) {
  const mx = calor ? Math.max(...calor, 1e-9) : 1;
  cont.replaceChildren(h("div", {class: "rejilla-robot", style: `grid-template-columns:repeat(${m.cols}, minmax(0, 1fr))`}, m.celdas.map((c, s) => {
    if (c.tipo === "#") return h("div", {class: "estante", "aria-label": "estante"});
    if (c.tipo === "~") return h("div", {class: "mojado"}, "mojado");
    const rotulo = s === m.salida ? "salida" : s === m.control ? "control" : null, hijos = [rotulo ? h("span", {class: "rotulo"}, rotulo) : null];
    if (s === m.entrega) return h("div", {class: "entrega" + (aqui === s ? " aqui" : "")}, "entrega");
    hijos.push(aqui === s ? "■" : flechas ? FLECHAS[flechas[s]] : "");
    const fondo = calor && calor[s] > 1e-6 ? `background:rgba(42,120,214,${0.08 + 0.6 * Math.min(1, calor[s] / mx)})` : visto && visto.has(s) ? "background:#eef3fb" : null;
    return alPulsar ? h("button", {type: "button", onclick: () => alPulsar(s), "aria-label": `Fila ${c.i + 1}, columna ${c.j + 1}: ${NOMBRES_DIR[flechas[s]]}`, style: fondo}, hijos) : h("div", {class: aqui === s ? "aqui" : null, style: fondo}, hijos);
  })));
}
function editor(cont, ctx, politica, alCambiar) {
  const pintar = () => bodega(cont, ctx.m, {flechas: politica, alPulsar: alCambiar ? (s) => { politica[s] = (politica[s] + 1) % 4; pintar(); alCambiar(politica); } : null}); pintar();
}
/** Una entrega con la política, para ver el recorrido. */
function recorrido(m, politica, azar, maximo = 60) {
  let s = m.salida; const camino = [s]; let minutos = 0;
  while (s !== m.entrega && camino.length < maximo) { const os = m.resultados(s, politica[s]), o = os[sortear(os.map((x) => x.p), azar())]; s = o.destino; minutos += o.minutos; camino.push(s); }
  return {camino, minutos, llega: s === m.entrega};
}

montar({
  id: "robot", minPartidas: 2,
  introJuego: "Un robot lleva pedidos de la salida a la entrega por una bodega con estantes y una franja de piso mojado. Cada movimiento toma un minuto. A veces resbala y se va hacia un lado de donde quería ir. Si cae en el piso mojado, alguien tiene que recogerlo y devolverlo a la salida. Manéjelo usted primero, con los botones o con las flechas del teclado.",
  caso: (m) => tablaDatos([["Cada movimiento", "1 minuto"], ["Probabilidad de resbalar", `${numCorto(m.desliz)}, la mitad hacia cada lado`], ["Caer en el piso mojado", `${m.minutosCaida} minutos más y de vuelta a la salida`], ["Contra un estante o una pared", "se queda donde está"]]),
  partida: {uno: "entrega", varios: "entregas", columna: "Minutos", resultado: (p) => num(p.resultado, 0), resumen: (l) => `Promedio de sus ${plural(l.length, "entrega", "entregas")}: ${num(l.reduce((s, p) => s + p.resultado, 0) / l.length, 1)} minutos.`},
  juego(cont, ctx) {
    const {m} = ctx, caja = h("div", {class: "tablero-juego", tabindex: "0", "aria-label": "Bodega; use las flechas del teclado"}); cont.append(caja);
    let azar, s, minutos, caidas, texto, visto;
    const empezar = () => { azar = azarNuevo(); s = m.salida; minutos = 0; caidas = 0; visto = new Set([s]); texto = "Lleve el robot hasta la entrega."; pintar(); };
    const mover = (d) => {
      if (s === m.entrega) return;
      const os = m.resultados(s, d), k = sortear(os.map((x) => x.p), azar()), o = os[k];
      minutos += o.minutos; s = o.destino; visto.add(s);
      texto = o.cae ? `<span class="pierde">${k ? "Resbaló y cayó" : "Entró"} en el piso mojado.</span> Perdió ${m.minutosCaida} minutos y volvió a la salida.` : k ? `<span class="pierde">Resbaló</span> hacia ${NOMBRES_DIR[(d + (k === 1 ? 1 : 3)) % 4]}.` : `Fue hacia ${NOMBRES_DIR[d]}.`;
      if (o.cae) caidas++;
      if (s === m.entrega) { texto = `<span class="gana">Entregó</span> en ${num(minutos, 0)} minutos.`; ctx.registrarPartida({resultado: minutos, detalle: `${plural(caidas, "caída", "caídas")} en el piso mojado.`}); }
      pintar();
    };
    const pintar = () => {
      const g = h("div"), fin = s === m.entrega, teniaFoco = caja.contains(document.activeElement); bodega(g, m, {aqui: s, visto});
      caja.replaceChildren(h("div", {class: "dos ancha-izq"}, g, h("div", {}, cifras([{nombre: "Minutos", cifra: num(minutos, 0)}, {nombre: "Caídas", cifra: String(caidas)}]), h("div", {class: "mensaje", role: "status", html: texto}),
        fin ? h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: empezar}, "Otra entrega")) : h("div", {class: "botones"}, [3, 0, 2, 1].map((d) => h("button", {type: "button", "aria-label": NOMBRES_DIR[d], onclick: () => mover(d)}, FLECHAS[d]))))));
      if (teniaFoco) caja.focus({preventScroll: true});
    };
    caja.addEventListener("keydown", (ev) => { const d = {ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3}[ev.key]; if (d !== undefined) { ev.preventDefault(); mover(d); } });
    empezar();
  },
  instruccion: "Dibuje la ruta: haga clic en cada celda para girar la flecha. Recuerde que el robot puede resbalar y quedar en una celda que usted no tenía prevista, así que todas necesitan una flecha.",
  prediccion: "los minutos hasta la entrega",
  inicial: (m) => m.celdas.map(() => 1),
  editor,
  describir: (m, p) => rango(m.filas).map((i) => rango(m.cols).map((j) => { const s = i * m.cols + j; return m.decidibles.includes(s) ? FLECHAS[p[s]] : m.celdas[s].tipo; }).join("")).join(" / "),
  resultado(cont, ctx, e) {
    const {m, A} = ctx, r = A.analisis(m, e.politica), g = h("div"), der = h("div"), dib = h("div"); let n = 0;
    cont.append(h("div", {class: "dos ancha-izq"}, h("div", {}, h("div", {class: "titulo-eje-y"}, "Su ruta: más oscuro, más visitas"), g), der));
    bodega(g, m, {flechas: e.politica, calor: r.visitas});
    const ver = () => { const x = recorrido(m, e.politica, generador(50 + n++)); dib.textContent = `Una entrega: ${x.camino.length - 1} movimientos y ${num(x.minutos, 0)} minutos${x.llega ? "" : ", sin llegar en 60 movimientos"}.`; };
    der.append(cifras([{nombre: "Caídas por entrega", cifra: num(r.caidas, 2)}]), r.llega < 0.999 ? parrafo(`<span class="pierde">Con esta ruta el robot no siempre llega.</span> En ${A.tope} minutos entrega con probabilidad ${num(100 * r.llega, 0)} %; los minutos se cuentan hasta ese límite.`) : "", dib, h("div", {class: "botones", style: "margin-top:8px"}, h("button", {type: "button", onclick: ver}, "Simular otra entrega"))); ver();
  },
  introMetodo: "Ahora el robot aprende solo, con <i>Q-learning</i>. Usted no le dice por dónde ir: le dice cuánto vale cada cosa que pasa. El robot buscará el mayor retorno posible, que no siempre es lo que usted quería. La respuesta se sigue midiendo en minutos hasta la entrega.",
  metodo(cont, ctx) {
    const {m, A} = ctx; ctx.borrador = ctx.copiar(ctx.ultimo().politica);
    const cfg = {paso: 0, caida: 0, entrega: 10, bono: 0, kappa: 0, episodios: 300};
    const g = h("div"), curva = h("div"), lectura = h("p", {class: "texto"}), eleccion = h("p", {class: "nota", role: "status"}), usar = h("button", {type: "button", disabled: true}, "Usar esta ruta"); let ultimo = null;
    const escoger = (texto) => { eleccion.textContent = texto; };
    const entrenar = () => {
      ultimo = A.entrenar(m, {...cfg, semilla: semillaNueva()}); usar.disabled = false;
      const c = ultimo.curva, bloque = Math.max(1, Math.round(c.length / 60)), puntos = []; for (let i = 0; i + bloque <= c.length; i += bloque) puntos.push([i + bloque, c.slice(i, i + bloque).reduce((s, x) => s + x.minutos, 0) / bloque]);
      const fin = c.slice(-Math.min(50, c.length)), llegan = fin.filter((x) => x.llego).length / fin.length, bonos = fin.reduce((s, x) => s + x.bonos, 0) / fin.length, rec = recorrido(m, ultimo.politica, generador(7)), calor = new Array(m.celdas.length).fill(0); rec.camino.forEach((s) => { calor[s]++; });
      bodega(g, m, {flechas: ultimo.politica, calor});
      graficoLineas(curva, {series: [{nombre: "Minutos", color: "#1C2B4A", puntos}], x: {etiqueta: "episodio"}, y: {etiqueta: "Minutos por episodio mientras aprende", desdeCero: true}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0), alto: 180});
      lectura.innerHTML = `En los últimos ${fin.length} episodios llegó a la entrega en el ${num(100 * llegan, 0)} % de los casos${cfg.bono ? ` y pasó por el control ${num(bonos, 1)} veces por episodio` : ""}. El retorno promedio que diseñó usted fue ${num(fin.reduce((s, x) => s + x.G, 0) / fin.length, 1)}.${llegan < 0.5 ? (A.convieneEntregar(m, cfg) ? " <b>El robot casi no llega a la entrega, así que todavía no sabe cuánto vale.</b> Con este retorno sí le conviene entregar: entrene más episodios o dele una señal en cada paso." : " <b>El robot no está haciendo lo que usted quería.</b> Con este retorno, entregar no es lo que más le conviene. Busque qué está recibiendo en su lugar.") : ""}`;
    };
    usar.addEventListener("click", () => { ctx.borrador = [...ultimo.politica]; escoger(`Va a enviar la ruta que aprendió el robot con: ${numCorto(cfg.paso)} por movimiento, ${numCorto(cfg.caida)} por caída, ${numCorto(cfg.entrega)} por entrega, ${numCorto(cfg.bono)} por pasar por el control, κ = ${numCorto(cfg.kappa)} y ${num(cfg.episodios, 0)} episodios.`); ctx.mostrarFormulario(); });
    const abrir = () => {
      const d = (etiqueta, llave, min, max, paso) => deslizador({etiqueta, min, max, paso, valor: cfg[llave], formato: (v) => numCorto(v, 2), alCambiar: (v) => { cfg[llave] = v; }});
      const eps = h("select", {id: "eps", onchange: () => { cfg.episodios = Number(eps.value); }}, [50, 300, 1000, 5000].map((v) => h("option", {value: v, selected: v === 300}, num(v, 0))));
      const z = h("div");
      cont.append(h("h3", {}, "El retorno del robot"), h("div", {class: "controles"}, d("Por cada movimiento", "paso", -5, 1, 0.5), d("Por caer en lo mojado", "caida", -50, 0, 1), d("Por entregar", "entrega", 0, 50, 1), d("Por pasar por el control", "bono", 0, 10, 0.5), d("Moldeado con la distancia, κ", "kappa", 0, 3, 0.5), h("div", {class: "control"}, h("label", {for: "eps"}, "Episodios"), eps), h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: entrenar}, "Entrenar"), usar)),
        parrafo("El control es la esquina de arriba a la derecha. El moldeado suma γΦ(s′) − Φ(s), con Φ(s) igual a κ · (10 − distancia hasta la entrega) y Φ = 0 en la entrega. Con un potencial así, quedarse quieto o dar vueltas nunca paga.", "nota"), h("div", {class: "dos"}, g, h("div", {}, curva, lectura)), eleccion,
        h("details", {}, h("summary", {class: "nota"}, "Corregir la ruta a mano"), z));
      bodega(g, m, {flechas: ctx.borrador}); editor(z, ctx, ctx.borrador, (p) => { ctx.borrador = p; escoger("Va a enviar la ruta corregida a mano."); ctx.mostrarFormulario(); });
    };
    const v = 0.98 * 2 - 1;
    compuerta(cont, ctx, {clave: "moldeado", enunciado: "Con κ = 1, el potencial es Φ(s) = 10 − (distancia hasta la entrega). El robot pasa de una celda a 9 pasos de la entrega a otra a 8 pasos. Con γ = 0,98, ¿cuánto suma el moldeado F = γΦ(s′) − Φ(s)?", respuesta: v, tolerancia: 0.011,
      solucion: `F = 0,98 · 2 − 1 = ${numCorto(v)}. Alejarse de 8 a 9 pasos daría 0,98 · 1 − 2 = −1,02, y quedarse a 8 pasos, 0,98 · 2 − 2 = −0,04. El robot recibe una señal en cada paso, sin esperar a la primera entrega.`, alAbrir: abrir});
  },
  metodos: ["Q-learning con el retorno que diseñé", "Q-learning y después corregí la ruta a mano", "Corregí la ruta a mano con lo que vi en el resultado"],
  preguntas: ["Describa un retorno con el que el robot hizo algo que usted no quería. ¿Por qué, con ese retorno, era lo mejor que podía hacer?", "¿Qué penalización por caída llevó a la ruta que usted envió? ¿Qué pasa con la ruta si la pone en 0 y si la pone en −50? ¿Qué retorno haría que sumar retornos fuera casi lo mismo que contar minutos?", "Compare el bono del control con el moldeado. Los dos le dan una señal al robot antes de la entrega: ¿por qué solo uno puede cambiar cuál es la mejor ruta?"],
  optima(cont, ctx, o) { const g = h("div"); cont.append(g); bodega(g, ctx.m, {flechas: o.politica, calor: ctx.A.analisis(ctx.m, o.politica).visitas}); },
});
