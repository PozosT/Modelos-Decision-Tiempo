// presentacion.js — flechas, espacio o clic en los botones para avanzar; O muestra todas las láminas; N, las notas; R, la respuesta.
"use strict";
(() => {
  const escena = document.getElementById("escena");
  const laminas = [...document.querySelectorAll(".lamina")];
  let actual = 0;

  const ajusta = () => {
    if (document.body.classList.contains("todas")) return;
    const k = Math.min(innerWidth / 1280, innerHeight / 720);
    escena.style.transform = `translate(${(innerWidth - 1280 * k) / 2}px, ${(innerHeight - 720 * k) / 2}px) scale(${k})`;
  };
  const va = (i) => {
    actual = Math.max(0, Math.min(laminas.length - 1, i));
    laminas.forEach((l, j) => l.classList.toggle("activa", j === actual));
    history.replaceState(null, "", "#" + (actual + 1));
  };
  const todas = (si) => {
    document.body.classList.toggle("todas", si);
    ajusta();
    if (si) laminas[actual].scrollIntoView({ block: "center" });
  };
  const acciones = {
    sig: () => va(actual + 1), ant: () => va(actual - 1),
    ver: () => todas(!document.body.classList.contains("todas")),
    nota: () => document.body.classList.toggle("notas"),
  };
  acciones.resp = () => laminas[actual].querySelectorAll("details").forEach((d) => { d.open = !d.open; });
  const teclas = { ArrowRight: "sig", PageDown: "sig", " ": "sig", ArrowLeft: "ant", PageUp: "ant", o: "ver", O: "ver", Escape: "ver", n: "nota", N: "nota", r: "resp", R: "resp" };

  addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Home") return va(0);
    if (e.key === "End") return va(laminas.length - 1);
    if (e.key === " " && e.target.closest("button, summary")) return;
    if (teclas[e.key]) { e.preventDefault(); acciones[teclas[e.key]](); }
  });
  document.getElementById("mandos").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) { acciones[b.dataset.a](); b.blur(); }
  });
  escena.addEventListener("click", (e) => {
    if (!document.body.classList.contains("todas")) return;
    const l = e.target.closest(".lamina");
    if (l) { va(laminas.indexOf(l)); todas(false); }
  });
  let x0 = null;
  addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
  addEventListener("touchend", (e) => {
    if (x0 === null || document.body.classList.contains("todas")) return;
    const d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 50) va(actual + (d < 0 ? 1 : -1));
    x0 = null;
  });
  // Al señalar una marca se resaltan las demás marcas y líneas con el mismo número en la lámina.
  escena.addEventListener("mouseover", (e) => {
    document.querySelectorAll(".brilla").forEach((x) => x.classList.remove("brilla"));
    const m = e.target.closest("[data-m]");
    if (m) m.closest(".lamina").querySelectorAll(`[data-m="${m.dataset.m}"]`).forEach((x) => x.classList.add("brilla"));
  });
  addEventListener("beforeprint", () => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  addEventListener("resize", ajusta);
  addEventListener("hashchange", () => va((parseInt(location.hash.slice(1), 10) || 1) - 1));
  va((parseInt(location.hash.slice(1), 10) || 1) - 1);
  ajusta();
})();
