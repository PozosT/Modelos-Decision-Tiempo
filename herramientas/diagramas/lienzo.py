"""lienzo.py: piezas para dibujar los diagramas de los capítulos como archivos SVG.

Fondo blanco, cuatro colores y lectura de izquierda a derecha. En los textos, lo que va entre $...$ se escribe
como fórmula: las letras en cursiva, _{...} como subíndice y ^{...} como superíndice.
"""
import math
import re
from html import escape
from pathlib import Path

SALIDA = Path(__file__).resolve().parents[2] / "diagramas"
AZUL, VINO, DORADO, VERDE, GRIS, TINTA = "#1C2B4A", "#8B1538", "#A9852B", "#1b7a3c", "#6b7280", "#1a1a2e"
CLARO = {AZUL: "#E8EDF5", VINO: "#F6E6EA", DORADO: "#FBF4DF", VERDE: "#E5F1E9", GRIS: "#F3F4F6"}
SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
SERIF = "'STIX Two Text', 'STIX Two Math', 'Cambria Math', 'Times New Roman', serif"


def n(x, d=4):
    """Número con coma decimal y sin ceros sobrantes."""
    s = f"{round(x, d):.{d}f}"
    s = s.rstrip("0").rstrip(".") if "." in s else s
    return ("0" if s in ("-0", "") else s).replace(".", ",").replace("-", "−")


def _formula(s):
    """Convierte la parte entre $...$ en tspans con cursivas, subíndices y superíndices."""
    piezas, i = [], 0
    while i < len(s):
        c = s[i]
        if c in "_^":
            if s[i + 1] == "{":
                j = s.index("}", i)
                t, i = s[i + 2:j], j + 1
            else:
                t, i = s[i + 1], i + 2
            piezas.append((t, 1 if c == "_" else -1))
        else:
            j = i
            while j < len(s) and s[j] not in "_^":
                j += 1
            piezas.append((s[i:j], 0))
            i = j
    sale, nivel = "", 0.0
    for t, k in piezas:
        destino = {1: 0.28, -1: -0.38, 0: 0.0}[k]
        tam = 0.72 if k else 1.0
        dy = (destino - nivel) / tam      # dy se mide en la letra de la pieza
        nivel = destino
        for m in re.finditer(r"[VQ]\u0302|(?:[A-Za-zα-ωΓΔΦ](?!\u0302))+|[^A-Za-zα-ωΓΔΦ]+", t):
            if m[0][-1] == "\u0302":
                # El acento se dibuja aparte, porque no todas las letras lo centran bien sobre V y Q.
                ini, fin = (0.45, 0.12) if m[0][0] == "V" else (0.5, 0.17)
                sale += (f'<tspan font-family="{SERIF}" font-style="italic" font-size="{1.06 * tam:.3f}em"' + (f' dy="{dy / 1.06:.3f}em"' if abs(dy) > 1e-9 else "") + f">{m[0][0]}</tspan>"
                         f'<tspan font-family="{SERIF}" dx="-{ini}em" dy="-0.2em">ˆ</tspan><tspan dx="{fin}em" dy="0.2em">\u200b</tspan>')
                dy = 0
                continue
            letras = bool(re.match(r"[A-Za-zα-ωΓΔΦ]", m[0])) and m[0] not in ("máx", "mín", "arg", "ln", "Var")
            estilo = f"font-family=\"{SERIF}\"" + (' font-style="italic"' if letras else "")
            sale += f'<tspan {estilo} font-size="{1.06 * tam:.3f}em"' + (f' dy="{dy / 1.06:.3f}em"' if abs(dy) > 1e-9 else "") + f">{escape(m[0])}</tspan>"
            dy = 0
    if abs(nivel) > 1e-9:
        sale += f'<tspan font-size="1em" dy="{-nivel:.3f}em">\u200b</tspan>'
    return sale


def rico(s):
    return "".join(_formula(p) if k % 2 else escape(p) for k, p in enumerate(s.split("$")))


class Lienzo:
    def __init__(self, nombre, ancho, alto, titulo):
        self.nombre, self.w, self.h, self.titulo, self.piezas = nombre, ancho, alto, titulo, []

    def pon(self, s):
        self.piezas.append(s)

    def txt(self, x, y, s, tam=14, color=TINTA, ancla="middle", negrita=False, opaco=1):
        """Texto; `y` es el centro del primer renglón. Los saltos de línea abren renglones nuevos."""
        for k, r in enumerate(s.split("\n")):
            self.pon(f'<text x="{x:.1f}" y="{y + 0.35 * tam + k * tam * 1.3:.1f}" font-size="{tam}" fill="{color}" text-anchor="{ancla}"'
                     + (' font-weight="650"' if negrita else "") + (f' opacity="{opaco}"' if opaco < 1 else "") + f">{rico(r)}</text>")

    def nodo(self, x, y, s, r=22, color=AZUL, lleno=False, tam=15, grueso=1.8, opaco=1):
        self.pon(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{color if lleno else CLARO[color]}" stroke="{color}" stroke-width="{grueso}" opacity="{opaco}"/>')
        self.txt(x, y - (s.count(chr(10)) * tam * 0.65), s, tam, "#ffffff" if lleno else color, negrita=True, opaco=opaco)

    def caja(self, x, y, w, h, s="", color=AZUL, tam=13.5, fondo=None, negrita=False, rx=5, tinta=None, trazos=None, grueso=1.4, ancla="middle"):
        """Rectángulo con esquina superior izquierda en (x, y) y el texto centrado."""
        self.pon(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{rx}" fill="{fondo or CLARO.get(color, "#fff")}" stroke="{color}" stroke-width="{grueso}"' + (f' stroke-dasharray="{trazos}"' if trazos else "") + "/>")
        if s:
            k = s.count("\n")
            self.txt(x + w / 2 if ancla == "middle" else x + 10, y + h / 2 - k * tam * 0.65, s, tam, tinta or TINTA, ancla, negrita)

    def rect(self, x, y, w, h, relleno, opaco=1, borde=None):
        self.pon(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{max(h, 0):.1f}" fill="{relleno}" opacity="{opaco}"' + (f' stroke="{borde}"' if borde else "") + "/>")

    def linea(self, puntos, color=GRIS, grueso=1.5, punta=False, trazos=None, relleno="none", opaco=1):
        p = " ".join(f"{a:.1f},{b:.1f}" for a, b in puntos)
        self.pon(f'<polyline points="{p}" fill="{relleno}" stroke="{color}" stroke-width="{grueso}" opacity="{opaco}"' + (f' stroke-dasharray="{trazos}"' if trazos else "") + (f' marker-end="url(#p{color[1:]})"' if punta else "") + "/>")

    def poligono(self, puntos, relleno, opaco=1):
        self.pon(f'<polygon points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in puntos)}" fill="{relleno}" opacity="{opaco}"/>')

    def flecha(self, x1, y1, x2, y2, rotulo="", color=GRIS, curva=0, grueso=1.6, trazos=None, tam=13, dx=0, dy=0, tinta=None, r1=0, r2=0, negrita=False, en=0.5):
        """Flecha de un punto a otro; `curva` la separa de la recta (positiva, hacia arriba si va a la derecha).
        r1 y r2 recortan los extremos, para salir del borde de un nodo."""
        d = math.hypot(x2 - x1, y2 - y1)
        ux, uy = (x2 - x1) / d, (y2 - y1) / d
        nx, ny = uy, -ux
        cx, cy = (x1 + x2) / 2 + nx * curva * 2, (y1 + y2) / 2 + ny * curva * 2
        a1, a2 = math.atan2(cy - y1, cx - x1), math.atan2(cy - y2, cx - x2)
        xa, ya, xb, yb = x1 + r1 * math.cos(a1), y1 + r1 * math.sin(a1), x2 + r2 * math.cos(a2), y2 + r2 * math.sin(a2)
        self.pon(f'<path d="M{xa:.1f},{ya:.1f} Q{cx:.1f},{cy:.1f} {xb:.1f},{yb:.1f}" fill="none" stroke="{color}" stroke-width="{grueso}"' + (f' stroke-dasharray="{trazos}"' if trazos else "") + f' marker-end="url(#p{color[1:]})"/>')
        if rotulo:
            t = en
            mx, my = (1 - t) ** 2 * xa + 2 * t * (1 - t) * cx + t * t * xb, (1 - t) ** 2 * ya + 2 * t * (1 - t) * cy + t * t * yb
            s = 1 if curva >= 0 else -1
            self.txt(mx + nx * 11 * s + dx, my + ny * 11 * s + dy, rotulo, tam, tinta or color, negrita=negrita)

    def lazo(self, x, y, r, rotulo="", color=GRIS, lado="arriba", grueso=1.6, tam=13):
        s = {"arriba": -1, "abajo": 1}.get(lado)
        if s:
            a = r * 0.55
            self.pon(f'<path d="M{x - a:.1f},{y + s * r * 0.86:.1f} C{x - r * 1.3:.1f},{y + s * r * 2.5:.1f} {x + r * 1.3:.1f},{y + s * r * 2.5:.1f} {x + a + 1:.1f},{y + s * (r * 0.86 + 2):.1f}" fill="none" stroke="{color}" stroke-width="{grueso}" marker-end="url(#p{color[1:]})"/>')
            if rotulo:
                self.txt(x, y + s * (r * 2.12 + 9), rotulo, tam, color)
        else:
            s = 1 if lado == "derecha" else -1
            a = r * 0.55
            self.pon(f'<path d="M{x + s * r * 0.86:.1f},{y - a:.1f} C{x + s * r * 2.5:.1f},{y - r * 1.3:.1f} {x + s * r * 2.5:.1f},{y + r * 1.3:.1f} {x + s * (r * 0.86 + 2):.1f},{y + a + 1:.1f}" fill="none" stroke="{color}" stroke-width="{grueso}" marker-end="url(#p{color[1:]})"/>')
            if rotulo:
                self.txt(x + s * (r * 2.12 + 6), y, rotulo, tam, color, "start" if s > 0 else "end")

    def matriz(self, x, y, filas, nombres=None, cw=46, ch=28, colores=None, tam=14, columnas=None, paren=True):
        """Matriz con esquina superior izquierda en (x, y). `colores` da el fondo de una casilla {(i, j): color}."""
        m, k = len(filas), len(filas[0])
        for (i, j), c in (colores or {}).items():
            self.rect(x + j * cw, y + i * ch, cw, ch, CLARO[c])
        for i, f in enumerate(filas):
            for j, v in enumerate(f):
                self.txt(x + (j + 0.5) * cw, y + (i + 0.5) * ch, v if isinstance(v, str) else n(v), tam, (colores or {}).get((i, j), TINTA))
        for i, s in enumerate(nombres or []):
            self.txt(x - 12, y + (i + 0.5) * ch, s, tam - 1, GRIS, "end")
        for j, s in enumerate(columnas if columnas is not None else (nombres or [])):
            self.txt(x + (j + 0.5) * cw, y - 11, s, tam - 1, GRIS)
        if paren:
            for a, s in ((x - 3, 1), (x + k * cw + 3, -1)):
                self.pon(f'<path d="M{a + 5 * s:.1f},{y:.1f} Q{a - 4 * s:.1f},{y + m * ch / 2:.1f} {a + 5 * s:.1f},{y + m * ch:.1f}" fill="none" stroke="{TINTA}" stroke-width="1.3"/>')

    def barras(self, x, base, valores, alto, ancho=26, sep=8, colores=AZUL, rotulos=None, d=4, tam=12.5, cifras=True):
        """Barras verticales con la base en y = base; `alto` es la altura de un valor igual a 1."""
        for k, v in enumerate(valores):
            c = colores if isinstance(colores, str) else colores[k]
            xx = x + k * (ancho + sep)
            self.rect(xx, base - v * alto, ancho, v * alto, c)
            if cifras:
                self.txt(xx + ancho / 2, base - v * alto - 9, n(v, d), tam)
            if rotulos:
                self.txt(xx + ancho / 2, base + 11, rotulos[k], tam, GRIS)
        self.linea([(x - 6, base), (x + len(valores) * (ancho + sep) - sep + 6, base)], GRIS, 1.2)

    def guarda(self):
        colores = sorted({c for p in self.piezas for c in re.findall(r"#p([0-9A-Fa-f]{6})", p)})
        defs = "".join(f'<marker id="p{c}" viewBox="0 0 10 10" refX="8.5" refY="5" markerUnits="userSpaceOnUse" markerWidth="11" markerHeight="11" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#{c}"/></marker>' for c in colores)
        s = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}" role="img" font-family="{SANS}">'
             f"<title>{escape(self.titulo)}</title><defs>{defs}</defs><rect width=\"100%\" height=\"100%\" fill=\"#ffffff\"/>" + "\n".join(self.piezas) + "</svg>\n")
        SALIDA.mkdir(exist_ok=True)
        (SALIDA / f"{self.nombre}.svg").write_text(s, encoding="utf-8")
