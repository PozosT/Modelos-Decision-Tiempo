// formulas.mjs — lee por la entrada una lista JSON [{tex, bloque}] y escribe la lista de SVG, uno por fórmula.
import { createRequire } from "node:module";
const requiere = createRequire(import.meta.url);
const MathJax = await requiere("mathjax").init({
  loader: { load: ["input/tex-full", "output/svg"] },
  svg: { fontCache: "local" },
  tex: { packages: { "[-]": ["noundefined", "noerrors"] } },
});
let entrada = "";
for await (const trozo of process.stdin) entrada += trozo;
const adaptador = MathJax.startup.adaptor;
const salida = JSON.parse(entrada).map(({ tex, bloque }) => {
  const nodo = MathJax.tex2svg(tex, { display: bloque });
  const svg = adaptador.innerHTML(nodo);
  if (svg.includes("data-mjx-error")) throw new Error("Fórmula con error: " + tex);
  return svg;
});
process.stdout.write(JSON.stringify(salida));
