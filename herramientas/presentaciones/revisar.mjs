// revisar.mjs — node revisar.mjs clase09 carpeta : avisa de desbordes y guarda una imagen por lámina.
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
let pw;
try { pw = createRequire(import.meta.url)("playwright"); } catch { pw = createRequire("/opt/node22/lib/node_modules/")("playwright"); }
const [clase, carpeta] = process.argv.slice(2);
const ruta = fileURLToPath(new URL(`../../_extra/presentaciones/${clase}.html`, import.meta.url));
mkdirSync(carpeta, { recursive: true });
const nav = await pw.chromium.launch();
const p = await nav.newPage({ viewport: { width: 1280, height: 720 } });
const errores = [];
p.on("pageerror", (e) => errores.push(e.message));
await p.goto("file://" + ruta);
await p.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
const n = await p.$$eval(".lamina", (x) => x.length);
let avisos = n === 30 ? 0 : 1;
if (n !== 30) console.log(`${clase}: tiene ${n} láminas y deben ser 30`);
for (let i = 1; i <= n; i++) {
  const r = await p.evaluate(() => {
    const l = document.querySelector(".lamina.activa"), c = l.querySelector(".cuerpo"), o = [];
    const cb = c.getBoundingClientRect();
    let arriba = 1e9, abajo = 0;
    for (const e of c.children) { const q = e.getBoundingClientRect(); arriba = Math.min(arriba, q.top); abajo = Math.max(abajo, q.bottom); }
    if (arriba < cb.top - 1 || abajo > cb.bottom + 1) o.push(`alto ${Math.round(abajo - arriba)} de ${Math.round(cb.height)}`);
    for (const e of l.querySelectorAll(".codigo, .salida, .col, h2, .fb, .cinta, details"))
      if (e.scrollWidth > e.clientWidth + 1) o.push(`${e.className || e.tagName} ancho ${e.scrollWidth} de ${e.clientWidth}`);
    for (const e of l.querySelectorAll("table, .fl svg, .fb svg, .codigo, .dia, .fig")) {
      const q = e.getBoundingClientRect(), k = (e.closest(".col") || c).getBoundingClientRect();
      if (q.right > k.right + 2) o.push(`${e.className.baseVal ?? e.className ?? ""} ${e.tagName} se sale ${Math.round(q.right - k.right)} px`);
    }
    if (/\$|\{[0-9a-h]\}|%%|@@|:::|\|\|\|/.test([...l.querySelectorAll("p, li, td, th, h2, h3")].map((x) => x.textContent).join(" "))) o.push("quedó una marca o un $ sin convertir");
    return o.join("; ");
  });
  if (r) { avisos++; console.log(`${clase} lámina ${i}: ${r}`); }
  await p.screenshot({ path: `${carpeta}/l${String(i).padStart(2, "0")}.png` });
  await p.keyboard.press("ArrowRight");
}
console.log(`${clase}: ${n} láminas, ${avisos} avisos, errores de la página: ${errores.length ? errores.join(" / ") : "ninguno"}`);
await nav.close();
process.exit(avisos || errores.length ? 1 : 0);
