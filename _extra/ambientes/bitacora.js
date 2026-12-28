// bitacora.js — la bitácora del estudiante: se guarda en este navegador (localStorage), se descarga como archivo
// JSON para entregarla y se puede volver a cargar en otro computador. Nada se envía a un servidor.
export const FORMATO = "mdt-bitacora", VERSION_FORMATO = 1;
const CLAVE_ID = "mdt-lab:identidad", clave = (lab, version) => `mdt-lab:${lab}:${version}`;

const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

export const leerIdentidad = () => ({nombre: "", grupo: "", ...(leer(CLAVE_ID) || {})});
export const guardarIdentidad = (x) => guardar(CLAVE_ID, x);
export const leerVersion = (lab) => leer(`mdt-lab:${lab}:version`) || "A";
export const guardarVersion = (lab, v) => guardar(`mdt-lab:${lab}:version`, v);

export const estadoNuevo = () => ({partidas: [], envios: [], respuestas: {}, calculos: [], vioOptima: null});
export const leerEstado = (lab, version) => ({...estadoNuevo(), ...(leer(clave(lab, version)) || {})});
export const guardarEstado = (lab, version, e) => guardar(clave(lab, version), e);
export const borrarEstado = (lab, version) => { try { localStorage.removeItem(clave(lab, version)); } catch { /* sin almacenamiento */ } };

export function armarArchivo(lab, version, identidad, estado) {
  return {formato: FORMATO, versionFormato: VERSION_FORMATO, laboratorio: lab, caso: version, estudiante: identidad, guardado: new Date().toISOString(), ...estado};
}
/** Comprueba la forma de un archivo; devuelve un mensaje de error o null. No comprueba las políticas: eso lo hace el ambiente. */
export function errorDeArchivo(x, ambientes) {
  if (!x || typeof x !== "object" || x.formato !== FORMATO) return "no es una bitácora de estos laboratorios";
  if (!Object.hasOwn(ambientes, x.laboratorio)) return "el laboratorio no existe";
  if (!Object.hasOwn(ambientes[x.laboratorio].versiones, x.caso)) return "la versión del caso no existe";
  if (!Array.isArray(x.envios) || !Array.isArray(x.partidas)) return "le faltan los envíos o las partidas";
  return null;
}
export function descargar(nombre, texto, tipo = "application/json") {
  const a = document.createElement("a"), url = URL.createObjectURL(new Blob([texto], {type: tipo}));
  a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const nombreArchivo = (lab, version, nombre) => `${lab}-${version}-${(nombre || "sin-nombre").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "sin-nombre"}.json`;
