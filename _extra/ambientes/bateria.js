// bateria.js — laboratorio «Compra y venta de energía con una batería» (capítulo 8).
import {montar, h, parrafo, tablaDatos, deslizador, compuerta, cifras, num, numCorto, azarNuevo, plural, leerNumero, semillaNueva} from "./marco.js";
import {graficoLineas, graficoBarras} from "../simulaciones/graficos.js";
import {histograma} from "../simulaciones/dibujos.js";
import {generador, sortear} from "../simulaciones/comun.js";
import {FRANJAS} from "./modelos.js";

const rango = (n) => Array.from({length: n}, (_, i) => i), DESVIO = ["bajo", "normal", "alto"];
const escalon = (v) => rango(24).map((t) => [t, v[Math.floor(t / 8)]]);
const graficoPerfil = (cont, m, extra = [], alto = 210) => graficoLineas(cont, {series: [{nombre: "Precio esperado", color: "#1C2B4A", ancho: 2.5, puntos: m.perfil.map((p, t) => [t, p]), banda: m.perfil.map((p, t) => [t, p - m.amplitud, p + m.amplitud])}, ...extra], x: {etiqueta: "hora", dominio: [0, 23]}, y: {etiqueta: "Precio de la energía (la banda va del desvío bajo al alto)"}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0), alto});

/** Editor de umbrales por franja. Las políticas de los métodos (rodante y rollout) se muestran como texto. */
function editor(cont, ctx, pol, alCambiar) {
  const {m} = ctx, g = h("div"), aviso = h("div", {class: "nota"});
  if (pol.tipo !== "umbrales") { cont.append(parrafo(describir(m, pol))); return; }
  const pintar = () => { graficoPerfil(g, m, [{nombre: "Compra si el precio es menor o igual", color: "#1baf7a", guion: "6 4", puntos: escalon(pol.compra)}, {nombre: "Vende si es mayor o igual", color: "#eb6834", guion: "6 4", puntos: escalon(pol.venta)}]); aviso.textContent = pol.compra.some((c, i) => c >= pol.venta[i]) ? "En alguna franja el umbral de compra no es menor que el de venta: con un precio entre los dos, la batería vende si tiene carga." : ""; };
  const campo = (tipo, i) => { const e = h("input", {type: "number", step: 1, value: pol[tipo][i], disabled: !alCambiar, "aria-label": `Umbral de ${tipo}, ${FRANJAS[i]}`, style: "width:84px"}); e.addEventListener("change", () => { const v = leerNumero(e.value); if (!Number.isNaN(v)) { pol[tipo][i] = v; pintar(); alCambiar(pol); } }); return h("td", {style: "padding:2px 6px"}, h("div", {class: "control", style: "min-width:0"}, e)); };
  cont.append(h("div", {class: "desliza"}, h("table", {class: "decisiones"}, h("thead", {}, h("tr", {}, h("th", {}, ""), FRANJAS.map((f) => h("th", {}, f)))), h("tbody", {}, h("tr", {}, h("th", {}, "Comprar si el precio es como máximo"), rango(3).map((i) => campo("compra", i))), h("tr", {}, h("th", {}, "Vender si es como mínimo"), rango(3).map((i) => campo("venta", i)))))), aviso, g);
  pintar();
}
function describir(m, p) {
  if (p.tipo === "rodante") return `horizonte rodante con ventana de ${plural(p.H, "hora", "horas")} y ${numCorto(p.kappa, 1)} por unidad guardada al final de la ventana`;
  if (p.tipo === "rollout") return `rollout con ${plural(p.M, "trayectoria", "trayectorias")} por decisión sobre la regla de umbrales: ${describir(m, {tipo: "umbrales", ...p.base})}`;
  return FRANJAS.map((f, i) => `${f}: compra hasta ${numCorto(p.compra[i])} y vende desde ${numCorto(p.venta[i])}`).join("; ");
}
/** Un día completo con una tabla de decisiones. */
function simularDia(m, A, tabla, azar) {
  let c = m.inicial, k = m.k0, total = 0; const horas = [];
  for (let t = 0; t < 24; t++) { const mov = tabla[t][c][k], r = A.retorno(m, t, k, mov); total += r; horas.push({t, precio: m.precio(t, k), c, mov}); c += mov; k = sortear(m.P[k], azar()); }
  return {total, horas, final: c};
}
/** El precio y la carga de un día, uno encima del otro. */
function pintarDia(cont, m, dia) {
  const a = h("div"), b = h("div"); cont.replaceChildren(a, b);
  graficoLineas(a, {series: [{nombre: "Precio del día", color: "#8B1538", ancho: 2.5, puntos: dia.horas.map((x) => [x.t, x.precio])}], x: {dominio: [0, 23]}, y: {etiqueta: "Precio de un día simulado"}, formatoX: (v) => num(v, 0), formatoY: (v) => num(v, 0), alto: 140});
  graficoBarras(b, {categorias: rango(24), series: [{nombre: "Compra", color: "#1baf7a", valores: dia.horas.map((x) => (x.mov === 1 ? x.c + 1 : NaN))}, {nombre: "Vende", color: "#eb6834", valores: dia.horas.map((x) => (x.mov === -1 ? x.c : NaN))}, {nombre: "Espera", color: "#c3c8d4", valores: dia.horas.map((x) => (x.mov === 0 ? x.c : NaN))}], x: {etiqueta: "hora"}, y: {etiqueta: "Carga de la batería", dominio: [0, m.capacidad]}, formatoY: (v) => (Number.isFinite(v) ? num(v, 0) : "—"), alto: 140, encima: true});
}

montar({
  id: "bateria", minPartidas: 2,
  introJuego: "Usted opera una batería durante un día. Cada hora ve el precio y decide si compra una unidad, vende una o espera. Conoce el precio esperado de cada hora, pero el precio real se desvía de él, y el desvío suele durar varias horas. La energía que quede a medianoche no vale nada.",
  caso: (m) => h("div", {class: "dos"}, tablaDatos([["Capacidad", `${m.capacidad} unidades`], ["Carga inicial", m.inicial], ["Por cada unidad vendida cobra", `${numCorto(100 * m.eficiencia)} % del precio, por las pérdidas`], ["Desvío del precio", `bajo (−${m.amplitud}), normal (0) o alto (+${m.amplitud})`], ["El desvío se mantiene de una hora a otra", `con probabilidad ${numCorto(m.persistencia)}`]]), (() => { const g = h("div"); requestAnimationFrame(() => graficoPerfil(g, m, [], 190)); return g; })()),
  partida: {uno: "día", varios: "días", columna: "Utilidad", resultado: (p) => num(p.resultado, 1), resumen: (l) => `Utilidad promedio de sus ${plural(l.length, "día", "días")}: ${num(l.reduce((s, p) => s + p.resultado, 0) / l.length, 1)}.`},
  juego(cont, ctx) {
    const {m, A} = ctx, caja = h("div", {class: "tablero-juego"}); cont.append(caja);
    let azar, c, k, total, horas, texto;
    const empezar = () => { azar = azarNuevo(); c = m.inicial; k = m.k0; total = 0; horas = []; texto = "Es medianoche. ¿Compra, vende o espera?"; pintar(); };
    const mover = (mov) => {
      const t = horas.length, r = A.retorno(m, t, k, mov); total += r; horas.push({t, precio: m.precio(t, k), c, mov}); c += mov;
      texto = mov === 1 ? `Compró una unidad por ${num(-r, 0)}.` : mov === -1 ? `Vendió una unidad y recibió ${num(r, 1)}.` : "Esperó.";
      if (horas.length === 24) { texto += ` Terminó el día con ${num(total, 1)}${c ? ` y ${plural(c, "unidad", "unidades")} sin vender` : ""}.`; ctx.registrarPartida({resultado: total, detalle: horas.filter((x) => x.mov).map((x) => `${x.t} h ${x.mov === 1 ? "compra" : "vende"} a ${x.precio}`).join(", ") || "No hizo nada."}); }
      else k = sortear(m.P[k], azar());
      pintar();
    };
    const pintar = () => {
      const t = horas.length, fin = t === 24, g = h("div");
      caja.replaceChildren(cifras([{nombre: "Hora", cifra: fin ? "Fin" : `${t} h`}, {nombre: "Precio de ahora", cifra: fin ? "—" : num(m.precio(t, k), 0), detalle: fin ? "" : `desvío ${DESVIO[k]}`}, {nombre: "Batería", cifra: "■".repeat(c) + `<span style="color:#d9dbe3">${"■".repeat(m.capacidad - c)}</span>`, detalle: `${c} de ${m.capacidad}`}, {nombre: "Utilidad", cifra: num(total, 1)}]), h("div", {class: "mensaje", role: "status", html: texto}),
        fin ? h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: empezar}, "Otro día")) : h("div", {class: "botones"}, h("button", {type: "button", disabled: c === m.capacidad, onclick: () => mover(1)}, "Comprar"), h("button", {type: "button", disabled: c === 0, onclick: () => mover(-1)}, "Vender"), h("button", {type: "button", onclick: () => mover(0)}, "Esperar")), g);
      const v = graficoPerfil(g, m, [{nombre: "Precio real", color: "#8B1538", puntos: [...horas.map((x) => [x.t, x.precio]), ...(fin ? [] : [[t, m.precio(t, k)]])]}], 200); v.marcarX(fin ? null : t);
    };
    empezar();
  },
  instruccion: "Escriba una regla con dos umbrales para cada franja del día: hasta qué precio compra y desde qué precio vende. Entre los dos, la batería espera.",
  prediccion: "la utilidad esperada del día",
  inicial: () => ({tipo: "umbrales", compra: [40, 40, 40], venta: [50, 50, 50]}),
  editor, describir,
  resultado(cont, ctx, e) {
    const {m, A} = ctx, tabla = A.tabla(m, e.politica), azar = generador(2026), dias = rango(3000).map(() => simularDia(m, A, tabla, azar)), g = h("div"), g2 = h("div"); let n = 0;
    cont.append(parrafo(`Con esta política la batería terminó el día con energía sin vender en ${num(100 * dias.filter((d) => d.final > 0).length / dias.length, 0)} de cada 100 días simulados.`), h("div", {class: "dos"}, h("div", {}, h("div", {class: "titulo-eje-y"}, "Utilidad en 3000 días simulados"), g), h("div", {}, g2, h("div", {class: "botones"}, h("button", {type: "button", onclick: () => { n++; pintarDia(g2, m, dias[n]); }}, "Ver otro día")))));
    histograma(g, {valores: dias.map((d) => d.total), referencias: [{x: e.valor, texto: `esperado ${num(e.valor, 1)}`}], etiquetaX: "utilidad del día", alto: 230}); pintarDia(g2, m, dias[0]);
  },
  introMetodo: "Hay dos maneras de mirar hacia adelante sin resolver el día completo. El <b>horizonte rodante</b> hace un plan con el pronóstico de las próximas horas, ejecuta la primera decisión y vuelve a planear a la hora siguiente. El <b><i>rollout</i></b> prueba cada decisión de ahora y simula el resto del día con una regla base, que aquí es la suya.",
  metodo(cont, ctx) {
    const {m, A} = ctx, propia = [...ctx.estado.envios].reverse().find((e) => e.politica.tipo === "umbrales").politica;
    ctx.borrador = ctx.copiar(ctx.ultimo().politica);
    const cuerpo = h("div"), eleccion = h("p", {class: "texto", role: "status"});
    const escoger = (p) => { ctx.borrador = p; eleccion.innerHTML = `<b>Va a enviar:</b> ${describir(m, p)}.`; ctx.mostrarFormulario(); };
    const rodante = () => {
      const cfg = {H: 2, kappa: 0, t: 5, c: Math.min(1, m.capacidad), k: 1}, g = h("div"), lectura = h("p", {class: "texto"});
      const pintar = () => {
        const plan = A.plan(m, cfg.t, cfg.c, cfg.k, cfg.H, cfg.kappa), que = {1: "comprar", 0: "esperar", "-1": "vender"};
        graficoPerfil(g, m, [{nombre: "Pronóstico de la ventana", color: "#8B1538", ancho: 3, puntos: plan.map((x) => [x.hora, x.precio])}], 200);
        lectura.innerHTML = `A las ${cfg.t} h, con ${plural(cfg.c, "unidad", "unidades")} y desvío ${DESVIO[cfg.k]}, el plan es ${plan.map((x) => `${que[x.mov]} a las ${x.hora} h`).join(", ")}. Solo se ejecuta la primera: <b>${que[plan[0].mov]}</b>.`;
        escoger({tipo: "rodante", H: cfg.H, kappa: cfg.kappa});
      };
      const d = (etiqueta, llave, min, max, paso, formato) => deslizador({etiqueta, min, max, paso, valor: cfg[llave], formato, alCambiar: (v) => { cfg[llave] = v; pintar(); }});
      cuerpo.replaceChildren(h("h3", {}, "Horizonte rodante"), parrafo(`El pronóstico se publica para las próximas ${A.ventanaMaxima} horas. Como la ventana termina antes que el día, hay que decir cuánto vale una unidad que quede guardada al final de la ventana.`),
        h("div", {class: "controles"}, d("Horas de la ventana", "H", 1, A.ventanaMaxima, 1, String), d("Valor de una unidad al final de la ventana", "kappa", 0, 100, 1, String)), h("div", {class: "controles"}, d("Vea el plan a las", "t", 0, 23, 1, (v) => `${v} h`), d("con carga", "c", 0, m.capacidad, 1, String), d("y desvío", "k", 0, 2, 1, (v) => DESVIO[v])), g, lectura);
      pintar();
    };
    const rollout = () => {
      const cfg = {M: 5, t: 12, c: 2, k: 1}, base = {compra: propia.compra, venta: propia.venta}, g = h("div"), lectura = h("p", {class: "texto"}), semilla = {v: semillaNueva()};
      const pintar = () => {
        // La misma cuenta que hace la política en cada hora, mostrada para un estado
        const tb = A.tablaUmbrales(m, base), movs = A.movimientos(m, cfg.c), azar = generador(semilla.v), filas = [];
        for (let j = 0; j < cfg.M; j++) { const us = rango(23 - cfg.t).map(() => azar()); filas.push(movs.map((mov) => { let x = cfg.c + mov, kk = cfg.k, v = A.retorno(m, cfg.t, cfg.k, mov); for (let q = cfg.t + 1; q < 24; q++) { kk = sortear(m.P[kk], us[q - cfg.t - 1]); const a = tb[q][x][kk]; v += A.retorno(m, q, kk, a); x += a; } return v; })); }
        const medias = movs.map((_, i) => filas.reduce((s, f) => s + f[i], 0) / cfg.M), mejor = medias.indexOf(Math.max(...medias)), nombre = {1: "Comprar", 0: "Esperar", "-1": "Vender"};
        graficoBarras(g, {categorias: movs.map((x) => nombre[x]), series: [{nombre: "Utilidad media", color: "#1C2B4A", valores: medias.map((v) => Math.max(v, 0))}], y: {etiqueta: "Utilidad media del resto del día, según lo que haga ahora"}, formatoY: (v) => num(v, 0), alto: 180});
        lectura.innerHTML = `A las ${cfg.t} h, con ${plural(cfg.c, "unidad", "unidades")} y desvío ${DESVIO[cfg.k]}: ${movs.map((x, i) => `${nombre[x].toLowerCase()} da ${num(medias[i], 1)}`).join(", ")}. El <i>rollout</i> escoge <b>${nombre[movs[mejor]].toLowerCase()}</b>; su regla habría escogido ${nombre[tb[cfg.t][cfg.c][cfg.k]].toLowerCase()}.`;
        escoger({tipo: "rollout", base: ctx.copiar(base), M: cfg.M, semilla: semilla.v});
      };
      const d = (etiqueta, llave, min, max, formato = String) => deslizador({etiqueta, min, max, valor: cfg[llave], formato, alCambiar: (v) => { cfg[llave] = v; pintar(); }});
      const M = h("select", {id: "m-tray", onchange: () => { cfg.M = Number(M.value); pintar(); }}, [1, 5, 20, 100].map((v) => h("option", {value: v, selected: v === 5}, String(v))));
      cuerpo.replaceChildren(h("h3", {}, "Rollout de su propia regla"), parrafo(`Regla base: ${describir(m, propia)}.`), h("div", {class: "controles"}, h("div", {class: "control"}, h("label", {for: "m-tray"}, "Trayectorias por decisión"), M), h("div", {class: "botones"}, h("button", {type: "button", onclick: () => { semilla.v = semillaNueva(); pintar(); }}, "Repetir con otros precios"))), h("div", {class: "controles"}, d("Vea la decisión a las", "t", 0, 22, (v) => `${v} h`), d("con carga", "c", 0, m.capacidad), d("y desvío", "k", 0, 2, (v) => DESVIO[v])), g, lectura, parrafo("Repita con otros precios. Si la decisión cambia de una vez a otra, las trayectorias son pocas.", "nota"));
      pintar();
    };
    const umbrales = () => { const p = ctx.copiar(propia), z = h("div"); cuerpo.replaceChildren(h("h3", {}, "Sus umbrales"), z); editor(z, ctx, p, () => escoger(p)); escoger(p); };
    const abrir = () => {
      const opciones = [["Horizonte rodante", rodante], ["Rollout", rollout], ["Volver a mis umbrales", umbrales]], botones = opciones.map(([n, f], i) => h("button", {type: "button", "aria-pressed": String(i === 0), onclick: () => { botones.forEach((b, j) => b.setAttribute("aria-pressed", String(i === j))); f(); }}, n));
      cont.append(h("div", {class: "pestanas", style: "margin-top:14px"}, botones), cuerpo, eleccion); rodante();
    };
    const t = 5, p = A.pronostico(m, t, 1, 2), v = m.eficiencia * p[1] - p[0];
    compuerta(cont, ctx, {clave: "ventana de dos horas", enunciado: `Son las ${t} h, la batería está vacía, el precio es ${num(p[0], 0)} y se espera ${num(p[1], 0)} para las ${t + 1} h. ¿Cuánto gana, según ese pronóstico, si compra una unidad ahora y la vende una hora después? Recuerde que al vender cobra el ${numCorto(100 * m.eficiencia)} % del precio.`, respuesta: v, tolerancia: 0.06,
      solucion: `${numCorto(m.eficiencia)} · ${num(p[1], 0)} − ${num(p[0], 0)} = ${numCorto(v)}. ${v > 0 ? "Con una ventana de dos horas ya conviene comprar." : "Con una ventana de dos horas no conviene comprar, aunque unas horas después el precio sea mucho mayor."}`, alAbrir: abrir});
  },
  metodos: ["Horizonte rodante", "Rollout de mi propia regla", "Cambié los umbrales después de ver los planes"],
  preguntas: ["¿Qué le pasó a la política con una ventana corta y sin valor para la energía guardada? ¿Cómo lo corrigió?", "El <i>rollout</i> partió de su regla. ¿La mejoró? ¿Cuántas trayectorias necesitó para que la decisión dejara de cambiar?", "Si mañana el pronóstico fuera malo, ¿cuál de los dos métodos sufriría más? Explique en qué parte de cada uno entra el pronóstico."],
  optima(cont, ctx, o) { const {m, A} = ctx, g = h("div"), azar = generador(11); let k = 0; const dias = rango(20).map(() => simularDia(m, A, o.tabla, azar)); cont.append(parrafo("La política óptima se calcula con inducción hacia atrás sobre la hora, la carga y el desvío: 24 × 5 × 3 = 360 estados. Así opera un día."), g, h("div", {class: "botones"}, h("button", {type: "button", onclick: () => { k = (k + 1) % 20; pintarDia(g, m, dias[k]); }}, "Ver otro día"))); pintarDia(g, m, dias[0]); },
});
