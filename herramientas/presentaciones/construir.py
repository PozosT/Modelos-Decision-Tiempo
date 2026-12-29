"""construir.py: convierte clases/claseNN.md en una presentación HTML de _extra/presentaciones/.

Uso: python construir.py [--notas] [claseNN ...]        (sin clases, todas)

Las presentaciones del sitio salen sin las notas de la profesora. Con --notas se leen las notas de notas/claseNN.md y se
escribe en con_notas/ una copia que sí las trae. Git no guarda ninguna de las dos carpetas.

El código de cada clase se ejecuta en orden, en un mismo espacio de nombres, y su salida se incrusta en la
lámina. Cada HTML queda completo en un solo archivo y se puede abrir sin conexión. El formato de los .md está descrito en README.md.
"""
import base64
import contextlib
import html
import io
import json
import re
import subprocess
import sys
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from markdown_it import MarkdownIt
from pygments import highlight
from pygments.formatters import HtmlFormatter
from pygments.lexers import PythonLexer

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[1]
SALIDA = RAIZ / "_extra" / "presentaciones"
NOTAS, CON_NOTAS = AQUI / "notas", AQUI / "con_notas"
MD = MarkdownIt("commonmark", {"html": True}).enable("table")
AZUL, VINO, DORADO, VERDE, GRIS = "#1C2B4A", "#8B1538", "#A9852B", "#1b7a3c", "#6b7280"
plt.rcParams.update({"figure.figsize": (6.4, 3.6), "font.family": "sans-serif", "font.size": 11, "axes.spines.top": False,
                     "axes.spines.right": False, "axes.grid": True, "axes.grid.axis": "y", "grid.alpha": 0.3, "lines.linewidth": 2,
                     "svg.fonttype": "path", "svg.hashsalt": "mdt", "axes.prop_cycle": plt.cycler(color=[AZUL, VINO, DORADO, VERDE])})


class Clase:
    def __init__(self, ruta, notas=False):
        self.notas = notas
        self.ruta, self.formulas, self.trozos = ruta, [], []
        self.espacio = {"AZUL": AZUL, "VINO": VINO, "DORADO": DORADO, "VERDE": VERDE, "GRIS": GRIS}
        self.datos, self.laminas = self.leer()

    def leer(self):
        cabeza, *partes = re.split(r"^=== ", self.ruta.read_text(encoding="utf-8"), flags=re.M)
        datos = dict(re.findall(r"^(\w+): *(.+)$", cabeza, flags=re.M))
        datos["pasos"] = [p.strip() for p in datos.get("pasos", "").split("|") if p.strip()]
        apuntes = self.lee_notas()
        laminas = []
        for p in partes:
            titulo, _, cuerpo = p.partition("\n")
            titulo, *ops = [x.strip() for x in titulo.split(" || ")]
            ops = dict(o.split("=", 1) for o in ops)
            if re.search(r"^\?\?\?", cuerpo, flags=re.M):
                sys.exit(f"{self.ruta.name}, «{titulo}»: las notas van en notas/{self.ruta.name}, que Git no guarda.")
            laminas.append((titulo, ops, cuerpo.strip(), apuntes.pop(titulo, "")))
        if apuntes:
            sys.exit(f"notas/{self.ruta.name}: no hay láminas con estos títulos: {', '.join(apuntes)}")
        return datos, laminas

    def lee_notas(self):
        """notas/claseNN.md: «=== título de la lámina» y debajo su nota."""
        if not self.notas:
            return {}
        ruta = NOTAS / self.ruta.name
        if not ruta.exists():
            sys.exit(f"Falta notas/{ruta.name}")
        partes = re.split(r"^=== ", ruta.read_text(encoding="utf-8"), flags=re.M)[1:]
        return {t.strip(): n.strip() for t, _, n in (p.partition("\n") for p in partes)}

    # Los trozos ya convertidos se guardan aparte para que Markdown no los toque.
    def guarda(self, h, bloque=False):
        self.trozos.append(h)
        k = f"%%{len(self.trozos) - 1}%%"
        return f"\n\n<div>{k}</div>\n\n" if bloque else k

    def formula(self, tex, bloque):
        self.formulas.append({"tex": tex.strip(), "bloque": bloque})
        k = len(self.formulas) - 1
        return self.guarda(f'<span class="{"fb" if bloque else "fl"}" role="img" aria-label="{html.escape(tex.strip())}">@@{k}@@</span>', bloque)

    def ejecuta(self, codigo):
        salida = io.StringIO()
        plt.close("all")
        with contextlib.redirect_stdout(salida):
            exec(compile(codigo, str(self.ruta), "exec"), self.espacio)
        figura = None
        if plt.get_fignums():
            b = io.BytesIO()
            plt.savefig(b, format="svg", bbox_inches="tight", metadata={"Date": None})
            figura = "data:image/svg+xml;base64," + base64.b64encode(b.getvalue()).decode()
            plt.close("all")
        return salida.getvalue().rstrip(), figura

    def codigo(self, m):
        ops, fuente = m[1].split(), m[2].rstrip("\n")
        lineas, marcas = [], []
        for l in fuente.split("\n"):
            q = re.search(r"\s*#@(\w+)\s*$", l)
            marcas.append(q[1] if q else "")
            lineas.append(l[:q.start()] if q else l)
        limpio = "\n".join(lineas)
        # "ver" muestra código que ya se ejecutó en otra lámina; "oculto" ejecuta sin mostrar.
        texto, figura = ("", None) if "ver" in ops else self.ejecuta(limpio)
        if "oculto" in ops:
            return self.guarda(f'<img class="fig" src="{figura}" alt="{html.escape(self.alt(ops, m[1]))}">', True) if figura else ""
        filas = highlight(limpio, PythonLexer(stripnl=False), HtmlFormatter(nowrap=True)).rstrip("\n").split("\n")
        assert len(filas) == len(lineas), (len(filas), len(lineas))
        con = any(marcas)
        cuerpo = "".join(f'<div class="ln{" m" if k else ""}"{f" data-m={k}" if k else ""}>' + (f'<i class="mk">{k}</i>' if con else "") + f'<code>{f or " "}</code></div>' for f, k in zip(filas, marcas))
        chica = " chico" if "chico" in ops else ""
        h = f'<div class="codigo{chica}{" con" if con else ""}">{cuerpo}</div>'
        if texto and "nosalida" not in ops:
            h += f'<div class="salida{chica}"><span>Salida</span><pre>{html.escape(texto)}</pre></div>'
        if figura:
            h += f'<img class="fig" src="{figura}" alt="{html.escape(self.alt(ops, m[1]))}">'
        return self.guarda(h, True)

    @staticmethod
    def alt(ops, linea):
        q = re.search(r'alt="([^"]*)"', linea)
        return q[1] if q else "Gráfica que produce el código"

    def imagen(self, m):
        ruta = (self.ruta.parent / m[2]).resolve()
        dato = base64.b64encode(ruta.read_bytes()).decode()
        return self.guarda(f'<img class="dia" src="data:image/svg+xml;base64,{dato}" alt="{html.escape(m[1])}">', True)

    def convierte(self, t):
        t = re.sub(r"```python([^\n]*)\n(.*?)\n```", self.codigo, t, flags=re.S)
        t = re.sub(r"!\[([^\]]*)\]\((\S+?\.svg)\)", self.imagen, t)
        t = re.sub(r"\$\$(.+?)\$\$", lambda m: self.formula(m[1], True), t, flags=re.S)
        t = re.sub(r"(?<!\\)\$([^$\n]+?)\$", lambda m: self.formula(m[1], False), t)
        t = re.sub(r"\{([0-9]|[a-h])\}", r'<i class="mk" data-m="\1">\1</i>', t)
        return t

    def cuerpo(self, t):
        """Columnas: :::cols 45 55 / texto / ||| / texto / :::"""
        t = self.convierte(t)
        sale, pos = "", 0
        for m in re.finditer(r"^:::cols ([\d ]+)\n(.*?)^:::$", t, flags=re.S | re.M):
            sale += MD.render(t[pos:m.start()])
            anchos = " ".join(a + "fr" for a in m[1].split())
            cols = "".join(f'<div class="col">{MD.render(c)}</div>' for c in re.split(r"^\|\|\|$", m[2], flags=re.M))
            sale += f'<div class="cols" style="grid-template-columns:{anchos}">{cols}</div>'
            pos = m.end()
        return sale + MD.render(t[pos:])

    def construye(self):
        d, total, secciones = self.datos, len(self.laminas), []
        for k, (titulo, ops, cuerpo, nota) in enumerate(self.laminas, 1):
            tipo = ops.get("tipo", "")
            activos = ops.get("paso", "").split(",") if ops.get("paso") else []
            cinta = ""
            if tipo != "portada":
                cinta = '<ol class="cinta">' + "".join(f'<li{" class=on" if str(i) in activos else ""}><b>{i}</b> {p}</li>' for i, p in enumerate(d["pasos"], 1)) + "</ol>"
            ej = f'<span class="ej">{ops["ejemplo"]}</span>' if "ejemplo" in ops else ""
            h = f'<section class="lamina {tipo}" id="l{k}" aria-label="Lámina {k} de {total}"><header><h2>{MD.renderInline(self.convierte(titulo))}</h2>{ej}</header><div class="cuerpo">{self.cuerpo(cuerpo)}</div>'
            h += f'<footer>{cinta}<span class="num">{k}</span></footer>'
            if nota and self.notas:
                h += f'<aside class="nota">{MD.render(self.convierte(nota))}</aside>'
            secciones.append(h + "</section>")
        t = "\n".join(secciones)
        while re.search(r"%%\d+%%", t):
            t = re.sub(r"%%(\d+)%%", lambda m: self.trozos[int(m[1])], t)
        r = subprocess.run(["node", str(AQUI / "formulas.mjs")], input=json.dumps(self.formulas), capture_output=True, text=True)
        if r.returncode:
            sys.exit(r.stderr[-1500:])
        svgs = json.loads(r.stdout)
        t = re.sub(r"@@(\d+)@@", lambda m: re.sub(r"MJX-(\d+)-", lambda q: f"F{m[1]}-", svgs[int(m[1])]), t)
        boton = '<button data-a="nota" aria-label="Notas de la clase">N</button>' if self.notas else ""
        pagina = f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Clase {d['numero']}. {d['titulo']}</title>
<style>
{(AQUI / "presentacion.css").read_text(encoding="utf-8")}</style>
</head>
<body>
<main id="escena">
{t}
</main>
<nav id="mandos" aria-label="Controles de la presentación"><button data-a="ant" aria-label="Lámina anterior">‹</button><button data-a="ver" aria-label="Ver todas las láminas">▦</button>{boton}<button data-a="sig" aria-label="Lámina siguiente">›</button></nav>
<script>
{(AQUI / "presentacion.js").read_text(encoding="utf-8")}</script>
</body>
</html>
"""
        carpeta = CON_NOTAS if self.notas else SALIDA
        carpeta.mkdir(exist_ok=True)
        destino = carpeta / (self.ruta.stem + ".html")
        destino.write_text(pagina, encoding="utf-8")
        print(f"{destino.name}: {total} láminas, {len(self.formulas)} fórmulas, {len(pagina) // 1024} KB")


if __name__ == "__main__":
    notas = "--notas" in sys.argv
    pedidas = [a for a in sys.argv[1:] if a != "--notas"] or [p.stem for p in sorted((AQUI / "clases").glob("clase*.md"))]
    for c in pedidas:
        Clase(AQUI / "clases" / f"{c}.md", notas).construye()
