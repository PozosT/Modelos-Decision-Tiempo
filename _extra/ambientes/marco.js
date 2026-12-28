// marco.js — la estructura común de los laboratorios de decisión: jugar, dar una primera respuesta, ver qué tan buena
// es, mejorarla con el método del capítulo y cerrar. Cada laboratorio pone su juego, su editor y su método.
import {num, numCorto, generador, avisarAltura} from "../simulaciones/comun.js";
import {graficoLineas} from "../simulaciones/graficos.js";
import * as B from "./bitacora.js";
import {AMBIENTES} from "./modelos.js";

// ----------------------------------------------------------------------
// Piezas pequeñas
// ----------------------------------------------------------------------
/** Crea un elemento HTML: h("div", {class: "x", onclick: f}, hijo, "texto", …). */
export function h(nombre, atributos = {}, ...hijos) {
  const e = document.createElement(nombre);
  for (const [k, v] of Object.entries(atributos || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "html") e.innerHTML = v;
    else if (k in e && ["value", "disabled", "checked"].includes(k)) e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const x of hijos.flat()) if (x !== null && x !== undefined) e.append(x);
  return e;
}
export const parrafo = (html, clase = "texto") => h("p", {class: clase, html});
export const semillaNueva = () => 1 + Math.floor(Math.random() * 1e6);
export const azarNuevo = () => generador(semillaNueva());
/** «1 partida», «3 partidas». */
export const plural = (n, uno, varios) => `${num(n, 0)} ${n === 1 ? uno : varios}`;
/** Lee un número escrito con coma o con punto. NaN si no lo es. */
export const leerNumero = (texto) => { const t = String(texto).trim().replace(/\s/g, "").replace("−", "-").replace(",", "."); return t === "" ? NaN : Number(t); };
const escapar = (t) => String(t).replace(/[&<>"]/g, (c) => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));

export function tablaDatos(filas) {
  return h("table", {class: "datos-caso"}, h("tbody", {}, filas.map(([k, v]) => h("tr", {}, h("th", {html: k}), h("td", {html: String(v)})))));
}
export function cifras(lista) {
  return h("div", {class: "cifras"}, lista.map(({nombre, cifra, detalle = ""}) => h("div", {}, h("div", {class: "nombre", html: nombre}), h("div", {class: "cifra", html: cifra}), h("div", {class: "detalle", html: detalle}))));
}
/** Un control deslizante con su valor escrito. */
export function deslizador({etiqueta, min, max, paso = 1, valor, formato = (v) => numCorto(v, 2), alCambiar}) {
  const texto = h("span", {class: "valor"}, formato(valor)), id = "d" + Math.random().toString(36).slice(2);
  const entrada = h("input", {type: "range", id, min, max, step: paso});
  entrada.value = valor;
  entrada.addEventListener("input", () => { texto.textContent = formato(Number(entrada.value)); alCambiar(Number(entrada.value)); });
  return h("div", {class: "control"}, h("label", {for: id}, etiqueta + ": ", texto), entrada);
}

/**
 * Tabla de decisiones: una fila por estado y una casilla por decisión posible; se escoge con un clic.
 * `nota(i, j)` puede devolver {texto, clase} para escribir algo dentro de la casilla (por ejemplo la ventaja).
 */
export function editorTabla(cont, {filas, columnas, esquina = "", factible = () => true, politica, alCambiar = null, nota = null, actual = null}) {
  const pintar = () => {
    const tabla = h("table", {class: "decisiones"}, h("thead", {}, h("tr", {}, h("th", {html: esquina}), columnas.map((c) => h("th", {html: c})))),
      h("tbody", {}, filas.map((f, i) => (f === null ? null : h("tr", {class: actual === i ? "actual" : null}, h("th", {scope: "row", html: f}), columnas.map((c, j) => {
        if (!factible(i, j)) return h("td");
        const n = nota ? nota(i, j) : null;
        return h("td", {}, h("button", {type: "button", class: n && n.clase, "aria-pressed": String(politica[i] === j), "aria-label": `${String(f).replace(/<[^>]+>/g, "")}: ${String(c).replace(/<[^>]+>/g, "")}`, disabled: !alCambiar,
          onclick: () => { politica[i] = j; pintar(); alCambiar(politica); cont.querySelectorAll("tbody tr")[i]?.querySelectorAll("button")[0]?.blur(); }, html: (politica[i] === j ? "●" : "○") + (n ? `<small>${n.texto}</small>` : "")}));
      }))))));
    cont.replaceChildren(h("div", {class: "desliza"}, tabla));
  };
  pintar();
  return {pintar};
}

/** Un cálculo a mano que hay que acertar para abrir la herramienta; al tercer intento muestra la solución. */
export function compuerta(cont, ctx, {clave, enunciado, respuesta, tolerancia = 0.05, solucion, alAbrir}) {
  const previo = ctx.estado.calculos.find((c) => c.clave === clave);
  if (previo) { alAbrir(); return; }
  let intentos = 0;
  const entrada = h("input", {type: "text", inputmode: "decimal", "aria-label": "Su resultado"}), aviso = h("div", {class: "aviso", role: "status"});
  const caja = h("div", {class: "compuerta"});
  const abrir = (acerto) => {
    ctx.estado.calculos.push({clave, intentos, acerto}); ctx.guardar();
    caja.replaceChildren(h("p", {class: "texto", html: (acerto ? "<b class='gana'>Correcto.</b> " : "<b>Esta es la cuenta.</b> ") + solucion}));
    alAbrir();
  };
  const revisar = (ev) => {
    ev.preventDefault();
    const v = leerNumero(entrada.value);
    if (Number.isNaN(v)) { aviso.textContent = "Escriba un número."; return; }
    intentos++;
    if (Math.abs(v - respuesta) <= tolerancia) return abrir(true);
    if (intentos >= 3) return abrir(false);
    aviso.textContent = `${numCorto(v, 4)} no coincide. Revise la cuenta; le ${intentos === 2 ? "queda un intento" : "quedan dos intentos"} antes de ver la solución.`;
  };
  caja.append(h("p", {class: "texto", html: "<b>Un cálculo a mano primero.</b> " + enunciado}), h("form", {class: "botones", onsubmit: revisar}, entrada, h("button", {type: "submit"}, "Comprobar")), aviso);
  cont.append(caja);
}

// ----------------------------------------------------------------------
// El laboratorio
// ----------------------------------------------------------------------
/** Quien acierta desde el comienzo también puede cerrar: revisa su política con el método y la confirma. */
const MANTIENE = "La revisé con el método y la mantengo";
const PASOS = ["Jugar", "Primera respuesta", "Resultado", "Mejorar", "Cierre"];

/**
 * `lab`: {id, caso(m), minPartidas, juego(cont, ctx), partida: {uno, varios, resultado(p)}, inicial(m), copiar,
 *   editor(cont, ctx, politica, alCambiar), describir(m, politica), instruccion, prediccion, resultado(cont, ctx, envio),
 *   metodo(cont, ctx), metodos: [..], preguntas: [..], optima(cont, ctx, optimo)}
 */
export function montar(lab) {
  const A = AMBIENTES[lab.id], raiz = document.getElementById("lab");
  let version = A.versiones[B.leerVersion(lab.id)] ? B.leerVersion(lab.id) : "A", paso = 0, identidad = B.leerIdentidad();
  const ctx = {A, m: null, estado: null, borrador: null, ultimaPrediccion: null};
  ctx.guardar = () => { ctx.guardado = B.guardarEstado(lab.id, version, ctx.estado); };
  ctx.formato = (v, d) => A.formato(v, d);
  ctx.copiar = (p) => structuredClone(p);
  ctx.ultimo = () => ctx.estado.envios[ctx.estado.envios.length - 1];
  const signo = A.mayorEsMejor ? 1 : -1;
  const mejoraDe = (v, w) => signo * (v - w);                     // positivo si v es mejor que w
  ctx.mejora = mejoraDe;

  const barra = h("div", {class: "identidad"}), nav = h("ol", {class: "pasos"}), cuerpo = h("div", {class: "paso"});
  raiz.replaceChildren(barra, nav, cuerpo);

  function cargar() {
    ctx.m = A.crear(version);
    ctx.estado = B.leerEstado(lab.id, version);
    // Un estado guardado con otra forma (de una edición anterior de la página) no debe dañar el laboratorio
    ctx.estado.envios = ctx.estado.envios.filter((e) => A.valida(ctx.m, e.politica));
    ctx.borrador = ctx.copiar(ctx.ultimo()?.politica || lab.inicial(ctx.m));
    ctx.optimo = null;
    paso = ctx.estado.envios.length > 1 ? 3 : ctx.estado.envios.length ? 2 : 0;
    pintar();
  }
  const optimo = () => (ctx.optimo ||= A.optimo(ctx.m));
  const abierto = (k) => [true, ctx.estado.partidas.length >= lab.minPartidas, ctx.estado.envios.length >= 1, ctx.estado.envios.length >= 1, ctx.estado.envios.length >= 2][k];
  const hecho = (k) => [ctx.estado.partidas.length >= lab.minPartidas, ctx.estado.envios.length >= 1, ctx.estado.envios.length >= 2, ctx.estado.envios.length >= 2, !!ctx.estado.vioOptima][k];

  // ---------- Identificación ----------
  function pintarBarra() {
    const campo = (etiqueta, llave) => { const i = h("input", {type: "text", id: "id-" + llave, value: identidad[llave], maxlength: 80, autocomplete: "off"}); i.addEventListener("change", () => { identidad[llave] = i.value.trim(); B.guardarIdentidad(identidad); }); return h("div", {class: "control"}, h("label", {for: "id-" + llave}, etiqueta), i); };
    const sel = h("select", {id: "id-version"}, Object.keys(A.versiones).map((v) => h("option", {value: v}, `Caso ${v}`)));
    sel.value = version;
    sel.addEventListener("change", () => { version = sel.value; B.guardarVersion(lab.id, version); cargar(); });
    const archivo = h("input", {type: "file", accept: ".json,application/json", hidden: true, onchange: () => leerArchivo(archivo)});
    barra.replaceChildren(campo("Nombre o código", "nombre"), campo("Grupo o sección", "grupo"), h("div", {class: "control"}, h("label", {for: "id-version"}, "Datos del caso"), sel),
      h("div", {class: "botones"}, h("button", {type: "button", onclick: () => archivo.click()}, "Cargar bitácora"), h("button", {type: "button", onclick: () => pedirBorrar()}, "Empezar de nuevo"), archivo),
      h("div", {class: "nota", id: "nota-barra", role: "status"}, "Todo queda guardado en este navegador; nada se envía por internet."));
  }
  const notaBarra = (t) => { document.getElementById("nota-barra").replaceChildren(...[t].flat()); };
  function pedirBorrar() {
    notaBarra([`¿Borrar ${plural(ctx.estado.partidas.length, "partida", "partidas")} y ${plural(ctx.estado.envios.length, "respuesta", "respuestas")} del caso ${version}? `,
      h("button", {type: "button", onclick: () => { B.borrarEstado(lab.id, version); cargar(); }}, "Borrar"), " ", h("button", {type: "button", onclick: () => pintarBarra()}, "Cancelar")]);
  }
  async function leerArchivo(entrada) {
    const f = entrada.files[0]; if (!f) return;
    let x = null; try { x = JSON.parse(await f.text()); } catch { /* se informa abajo */ }
    const error = B.errorDeArchivo(x, AMBIENTES);
    if (error) return notaBarra(`No se pudo cargar: ${error}.`);
    if (x.laboratorio !== lab.id) return notaBarra(`Esa bitácora es de «${AMBIENTES[x.laboratorio].titulo}»; ábrala en ese laboratorio.`);
    version = x.caso; B.guardarVersion(lab.id, version);
    identidad = {nombre: String(x.estudiante?.nombre || ""), grupo: String(x.estudiante?.grupo || "")}; B.guardarIdentidad(identidad);
    const e = B.estadoNuevo();
    for (const k of Object.keys(e)) if (x[k] !== undefined) e[k] = x[k];
    B.guardarEstado(lab.id, version, e); cargar();
  }

  // ---------- Navegación ----------
  function pintar() { pintarBarra(); pintarNav(); pintarPaso(); }
  function pintarNav() {
    nav.replaceChildren(...PASOS.map((n, k) => h("li", {}, h("button", {type: "button", disabled: !abierto(k), "aria-current": k === paso ? "step" : null, class: hecho(k) ? "hecho" : null, onclick: () => ir(k)}, `${k + 1}. ${n}`))));
  }
  function ir(k) { paso = k; pintarNav(); pintarPaso(); nav.scrollIntoView({block: "nearest"}); }
  ctx.ir = ir;
  const siguiente = (k, texto, condicion = true) => h("div", {class: "botones", style: "margin-top:16px"}, h("button", {type: "button", class: "principal", disabled: !condicion, onclick: () => ir(k)}, texto));
  function pintarPaso() { cuerpo.replaceChildren(); [pasoJugar, pasoPrimera, pasoResultado, pasoMejorar, pasoCierre][paso](); }

  // ---------- 1. Jugar ----------
  function pasoJugar() {
    const {estado, m} = ctx;
    cuerpo.append(h("h2", {}, "Partidas de prueba"), parrafo(lab.introJuego), lab.caso(m));
    const juego = h("div"), lista = h("div"), pie = h("div");
    ctx.registrarPartida = (p) => { estado.partidas.push({fecha: new Date().toISOString(), ...p}); ctx.guardar(); pintarNav(); pintarLista(); };
    const pintarLista = () => {
      const n = estado.partidas.length, falta = lab.minPartidas - n;
      lista.replaceChildren();
      if (n) {
        lista.append(h("h3", {}, `Sus ${lab.partida.varios}`), h("div", {class: "registro"}, h("table", {class: "historial"}, h("thead", {}, h("tr", {}, h("th", {}, "N.º"), h("th", {class: "izq"}, lab.partida.columna), h("th", {class: "izq"}, "Qué pasó"))),
          h("tbody", {}, estado.partidas.map((p, k) => h("tr", {}, h("td", {}, String(k + 1)), h("td", {class: "izq"}, lab.partida.resultado(p, ctx)), h("td", {class: "izq", html: escapar(p.detalle || "")}))).reverse()))));
        if (lab.partida.resumen) lista.append(parrafo(lab.partida.resumen(estado.partidas, ctx), "nota"));
      }
      pie.replaceChildren(falta > 0 ? parrafo(`Le ${falta === 1 ? "falta" : "faltan"} ${plural(falta, lab.partida.uno, lab.partida.varios)} para escribir la primera respuesta.`, "nota") : siguiente(1, estado.envios.length ? "Ver la primera respuesta" : "Escribir mi primera respuesta"));
    };
    cuerpo.append(juego, lista, pie);
    lab.juego(juego, ctx); pintarLista();
  }

  // ---------- Formulario de envío, común a los pasos 2 y 4 ----------
  function formulario({primera}) {
    const pred = h("input", {type: "text", inputmode: "decimal", id: "pred"}), razon = h("textarea", {id: "razon", maxlength: 1500}), aviso = h("div", {class: "aviso", role: "alert"});
    const metodo = primera ? null : h("select", {id: "metodo"}, h("option", {value: ""}, "Escoja…"), [...lab.metodos, "Ajusté a ojo, probando", MANTIENE].map((x) => h("option", {value: x}, x)));
    const enviar = (ev) => {
      ev.preventDefault();
      const v = leerNumero(pred.value), texto = razon.value.trim();
      aviso.className = "aviso";
      if (!A.valida(ctx.m, ctx.borrador)) { aviso.textContent = "La política está incompleta: falta decidir en algún estado."; return; }
      if (primera && JSON.stringify(ctx.borrador) === JSON.stringify(lab.inicial(ctx.m))) { aviso.textContent = "Todavía no ha cambiado nada: esta es la política con la que abre la página. Escriba la suya."; return; }
      if (Number.isNaN(v)) { aviso.textContent = "Escriba su predicción como un número."; return; }
      if (metodo && !metodo.value) { aviso.textContent = "Escoja cómo llegó a esta respuesta."; return; }
      if (texto.length < 25) { aviso.textContent = "Explique su razón en una o dos frases completas."; return; }
      const misma = !primera && JSON.stringify(ctx.borrador) === JSON.stringify(ctx.ultimo().politica);
      if (misma && metodo.value !== MANTIENE) { aviso.textContent = `Es la misma política de su respuesta anterior. Cambie alguna decisión o, si el método no encontró nada mejor, escoja «${MANTIENE}» y diga cómo lo comprobó.`; return; }
      if (!primera && !misma && metodo.value === MANTIENE) { aviso.textContent = "La política cambió frente a la respuesta anterior. Escoja cómo llegó a ella."; return; }
      const valor = A.valor(ctx.m, ctx.borrador);
      ctx.estado.envios.push({n: ctx.estado.envios.length + 1, fecha: new Date().toISOString(), politica: ctx.copiar(ctx.borrador), prediccion: v / A.escala, valor: Number.isNaN(valor) ? null : valor,
        metodo: primera ? "Intuición, después de jugar" : metodo.value, razon: texto, trasOptima: !!ctx.estado.vioOptima});
      ctx.guardar(); ctx.verEnvio = ctx.estado.envios.length - 1; ir(2);
    };
    const u = A.unidad ? ` (${A.unidad})` : "";
    return h("form", {class: "formulario", onsubmit: enviar},
      h("div", {}, h("label", {for: "pred"}, `Su predicción de ${lab.prediccion}${u}`.replace("de el ", "del ")), pred),
      metodo ? h("div", {}, h("label", {for: "metodo"}, "¿Cómo llegó a esta respuesta?"), metodo) : null,
      h("div", {}, h("label", {for: "razon"}, primera ? "¿Por qué esta política?" : "¿Qué cambió y por qué debería mejorar? Si la mantiene, ¿cómo comprobó que no mejora?"), razon),
      aviso, h("div", {class: "botones"}, h("button", {type: "submit", class: "principal"}, primera ? "Enviar mi primera respuesta" : `Enviar la respuesta ${ctx.estado.envios.length + 1}`)));
  }

  // ---------- 2. Primera respuesta ----------
  function pasoPrimera() {
    const primera = ctx.estado.envios[0];
    if (primera) {
      cuerpo.append(h("h2", {}, "Su primera respuesta"), parrafo("Esta respuesta ya quedó registrada y no se puede cambiar. Las siguientes se comparan con ella."), h("div", {id: "ed"}));
      lab.editor(document.getElementById("ed"), ctx, ctx.copiar(primera.politica), null);
      cuerpo.append(tablaDatos([["Predicción", ctx.formato(primera.prediccion)], ["Razón", escapar(primera.razon)]]), siguiente(2, "Ver el resultado"));
      return;
    }
    const ed = h("div");
    cuerpo.append(h("h2", {}, "Escriba su política"), parrafo(lab.instruccion), ed);
    lab.editor(ed, ctx, ctx.borrador, (p) => { ctx.borrador = p; });
    cuerpo.append(formulario({primera: true}), parrafo("Al enviarla queda fija en la bitácora. Todavía no use fórmulas: interesa su intuición de hoy.", "nota"));
  }

  // ---------- 3. Resultado ----------
  function pasoResultado() {
    const {estado, m} = ctx, k = Math.min(ctx.verEnvio ?? estado.envios.length - 1, estado.envios.length - 1), e = estado.envios[k], v = e.valor ?? NaN;
    const previo = k > 0 ? estado.envios[k - 1] : null;
    cuerpo.append(h("h2", {}, `Resultado de la respuesta ${k + 1}`));
    if (estado.envios.length > 1) cuerpo.append(h("div", {class: "pestanas"}, estado.envios.map((_, i) => h("button", {type: "button", "aria-pressed": String(i === k), onclick: () => { ctx.verEnvio = i; pintarPaso(); }}, `Respuesta ${i + 1}`))));
    const lista = [{nombre: A.medida, cifra: Number.isNaN(v) ? "No es admisible" : ctx.formato(v), detalle: Number.isNaN(v) ? lab.noAdmisible(ctx, e) : "valor exacto, sin simular"}, {nombre: "Su predicción", cifra: ctx.formato(e.prediccion), detalle: Number.isNaN(v) ? "" : lecturaPrediccion(v, e.prediccion)}];
    if (previo) lista.push({nombre: `Frente a la respuesta ${k}`, cifra: Number.isNaN(v) || previo.valor === null ? "—" : cambio(v, previo.valor), detalle: Number.isNaN(v) || previo.valor === null ? "" : Math.abs(v - previo.valor) < 1e-9 ? "igual" : mejoraDe(v, previo.valor) > 0 ? "<span class='gana'>mejor</span>" : "<span class='pierde'>peor</span>"});
    cuerpo.append(cifras(lista));
    const extra = h("div"); cuerpo.append(extra);
    lab.resultado(extra, ctx, e);
    // Comparación con reglas sencillas; las que están a menos del 1 % del óptimo esperan a que se vea la óptima, para no dar la respuesta
    const vo = optimo().valor;
    const reglas = A.simples(m).map((r) => ({...r, valor: A.valor(m, r.politica)})).filter((r) => estado.vioOptima || Number.isNaN(r.valor) || Math.abs(r.valor - vo) > 0.01 * Math.abs(vo));
    cuerpo.append(h("h3", {}, "Frente a reglas sencillas"), h("div", {class: "desliza"}, h("table", {class: "historial", style: "max-width:640px"}, h("thead", {}, h("tr", {}, h("th", {}, "Política"), h("th", {}, A.medida))),
      h("tbody", {}, [...reglas.map((r) => [r.nombre, r.valor, false]), [`Su respuesta ${k + 1}`, v, true]].sort((a, b) => (Number.isNaN(a[1]) ? 1 : Number.isNaN(b[1]) ? -1 : signo * (b[1] - a[1])))
        .map(([n, x, propia]) => h("tr", {}, h("td", {html: propia ? `<b>${n}</b>` : n}), h("td", {html: Number.isNaN(x) ? "no admisible" : propia ? `<b>${ctx.formato(x)}</b>` : ctx.formato(x)})))))));
    if (!estado.vioOptima) cuerpo.append(parrafo("La lista puede estar incompleta: las reglas sencillas que quedan muy cerca de la óptima aparecen después de verla.", "nota"));
    cuerpo.append(siguiente(3, estado.envios.length > 1 ? "Seguir mejorando" : "Mejorar con el método"));
    if (estado.envios.length > 1) cuerpo.lastChild.append(h("button", {type: "button", onclick: () => ir(4)}, "Pasar al cierre"));
  }
  const lecturaPrediccion = (v, p) => { const d = Math.abs(p - v); if (d < 0.03 * Math.max(Math.abs(v), 1e-9)) return "muy cerca"; return `${mejoraDe(p, v) > 0 ? "optimista" : "pesimista"} por ${ctx.formato(d)}`; };
  const cambio = (v, w) => (v >= w ? "+" : "") + ctx.formato(v - w);

  // ---------- 4. Mejorar ----------
  function pasoMejorar() {
    cuerpo.append(h("h2", {}, "Mejore su respuesta con el método"), parrafo(lab.introMetodo));
    if (ctx.estado.vioOptima) cuerpo.append(parrafo("Ya vio la política óptima: las respuestas que envíe desde ahora quedan marcadas en la bitácora.", "nota"));
    const herramienta = h("div"), pie = h("div");
    cuerpo.append(herramienta, pie);
    ctx.mostrarFormulario = () => { if (!pie.childElementCount) pie.append(h("h3", {}, "Enviar una respuesta mejorada"), formulario({primera: false})); };
    lab.metodo(herramienta, ctx);
    if (ctx.estado.envios.length > 1) { const g = h("div"); cuerpo.append(h("h3", {}, "Sus respuestas hasta ahora"), g); historial(g); }
  }
  function historial(cont) {
    const e = ctx.estado.envios, vo = ctx.estado.vioOptima ? optimo().valor : null;
    cont.append(h("div", {class: "desliza"}, h("table", {class: "historial"}, h("thead", {}, h("tr", {}, h("th", {}, "Respuesta"), h("th", {}, A.medida), h("th", {}, "Predicción"), h("th", {class: "izq"}, "Cómo se hizo"), h("th", {class: "izq"}, "Razón"))),
      h("tbody", {}, e.map((x) => h("tr", {}, h("td", {}, String(x.n)), h("td", {}, x.valor === null ? "no admisible" : ctx.formato(x.valor)), h("td", {}, ctx.formato(x.prediccion)), h("td", {class: "izq"}, x.metodo + (x.trasOptima ? " (después de ver la óptima)" : "")), h("td", {class: "izq"}, x.razon)))))));
    const puntos = e.filter((x) => x.valor !== null).map((x) => [x.n, x.valor * A.escala]);
    if (puntos.length > 1) {
      const g = h("div"); cont.append(g);
      graficoLineas(g, {series: [{nombre: "Valor", color: "#1C2B4A", puntos, ancho: 2.5}, {nombre: "Predicción", color: "#C9A84C", guion: "5 4", puntos: e.map((x) => [x.n, x.prediccion * A.escala])}],
        x: {etiqueta: "respuesta", dominio: [1, Math.max(2, e.length)]}, y: {etiqueta: A.medida + (A.unidad ? ` (${A.unidad})` : "")}, formatoX: (v) => (Number.isInteger(v) ? String(v) : ""), formatoY: (v, d) => num(v, d ? A.decimales : Math.min(A.decimales, 1)),
        referencias: vo === null ? [] : [{y: vo * A.escala, texto: `óptimo ${num(vo * A.escala, A.decimales)}`}], alto: 210});
    }
  }

  // ---------- 5. Cierre ----------
  function pasoCierre() {
    const {estado, m} = ctx;
    cuerpo.append(h("h2", {}, "Cierre"));
    const zona = h("div", {class: "cierre"}); cuerpo.append(zona);
    const preguntas = h("ol", {}, lab.preguntas.map((q, i) => {
      const t = h("textarea", {id: "q" + i, "aria-label": `Respuesta a la pregunta ${i + 1}`, maxlength: 3000}); t.value = estado.respuestas[i] || "";
      t.addEventListener("input", () => { estado.respuestas[i] = t.value; ctx.guardar(); });
      return h("li", {}, h("div", {html: q}), t);
    }));
    const revelado = h("div");
    const revelar = () => {
      const o = optimo(), inicial = estado.envios[0], final = [...estado.envios].filter((e) => !e.trasOptima && e.valor !== null).sort((a, b) => mejoraDe(b.valor, a.valor))[0];
      revelado.replaceChildren(h("h3", {}, "La política óptima"));
      const c = [{nombre: A.medida, cifra: ctx.formato(o.valor), detalle: "de la política óptima"}];
      if (final) c.push({nombre: "Su mejor respuesta", cifra: ctx.formato(final.valor), detalle: `respuesta ${final.n}`});
      if (final && inicial.valor !== null && Math.abs(o.valor - inicial.valor) > 1e-9) c.push({nombre: "Recorrido de la primera al óptimo", cifra: num(100 * Math.max(0, (final.valor - inicial.valor) / (o.valor - inicial.valor)), 0) + " %", detalle: "de la distancia inicial"});
      revelado.append(cifras(c)); const z = h("div"); revelado.append(z); lab.optima(z, ctx, o);
      const g = h("div"); revelado.append(h("h3", {}, "El recorrido de sus respuestas"), g); historial(g);
    };
    if (estado.vioOptima) revelar();
    else revelado.append(parrafo("Cuando crea que ya no puede mejorar más, vea la política óptima. Las respuestas que envíe después quedarán marcadas."),
      h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: () => { estado.vioOptima = new Date().toISOString(); ctx.guardar(); pintarNav(); revelar(); }}, "Ver la política óptima"), h("button", {type: "button", onclick: () => ir(3)}, "Volver a mejorar")));
    const aviso = h("span", {class: "nota", role: "status"});
    zona.append(revelado, h("h3", {}, "Preguntas para la sustentación"), preguntas, h("h3", {}, "Entregar la bitácora"),
      parrafo("El archivo contiene sus partidas, todas las respuestas en orden, las predicciones, las razones y lo que escribió arriba. Entréguelo donde se lo indiquen en el curso."),
      h("div", {class: "botones"}, h("button", {type: "button", class: "principal", onclick: () => {
        if (!identidad.nombre) { aviso.textContent = "Escriba antes su nombre o código, arriba en la página."; document.getElementById("id-nombre").focus(); return; }
        B.descargar(B.nombreArchivo(lab.id, version, identidad.nombre), JSON.stringify(B.armarArchivo(lab.id, version, identidad, estado), null, 1)); aviso.textContent = "Bitácora descargada.";
      }}, "Descargar bitácora"), h("button", {type: "button", onclick: async () => { try { await navigator.clipboard.writeText(resumenTexto()); aviso.textContent = "Resumen copiado."; } catch { aviso.textContent = "El navegador no permitió copiar; use la descarga."; } }}, "Copiar resumen en texto"), aviso));
  }
  function resumenTexto() {
    const {estado, m} = ctx;
    return [`${A.titulo}, caso ${version}`, `${identidad.nombre || "(sin nombre)"}${identidad.grupo ? ", grupo " + identidad.grupo : ""}`, `Partidas jugadas: ${estado.partidas.length}`, "",
      ...estado.envios.flatMap((e) => [`Respuesta ${e.n}. ${A.medida}: ${e.valor === null ? "no admisible" : ctx.formato(e.valor)} (predicción: ${ctx.formato(e.prediccion)})`, `  Política: ${lab.describir(m, e.politica)}`, `  Cómo: ${e.metodo}${e.trasOptima ? " (después de ver la óptima)" : ""}`, `  Razón: ${e.razon}`, ""]),
      ...lab.preguntas.flatMap((q, i) => [`${i + 1}. ${q.replace(/<[^>]+>/g, "")}`, `   ${estado.respuestas[i] || "(sin responder)"}`])].join("\n");
  }

  let anchoPrevio = window.innerWidth;
  window.addEventListener("resize", () => { if (Math.abs(window.innerWidth - anchoPrevio) > 40 && (paso === 2 || paso === 4)) { anchoPrevio = window.innerWidth; pintarPaso(); } });
  if (window.parent === window) document.querySelectorAll(".abrir").forEach((e) => { e.hidden = true; });
  cargar(); avisarAltura();
  window.__lab = {ctx, ir, cargar};                               // para las pruebas en el navegador
}
export {num, numCorto, escapar};
