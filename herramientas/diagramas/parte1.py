"""parte1.py: diagramas de los capítulos 1 a 4 (cadenas de Markov)."""
from cifras import P, P2, PI, PT, PT4, N, B, Q, R, t
from lienzo import AZUL, VINO, DORADO, VERDE, GRIS, TINTA, CLARO, Lienzo, n

EST = [("F", AZUL), ("D", VINO)]


def impresora(L, x, y, sep=150, r=24, rotulos=("0,8", "0,2", "0,6", "0,4"), g=None):
    """El diagrama de transición de la impresora, con F a la izquierda y D a la derecha."""
    g = g or {}
    L.lazo(x, y, r, rotulos[0], g.get("FF", GRIS), "izquierda")
    L.lazo(x + sep, y, r, rotulos[3], g.get("DD", GRIS), "derecha")
    L.flecha(x, y, x + sep, y, rotulos[1], g.get("FD", GRIS), 20, r1=r, r2=r + 1)
    L.flecha(x + sep, y, x, y, rotulos[2], g.get("DF", GRIS), 20, r1=r, r2=r + 1)
    L.nodo(x, y, "F", r); L.nodo(x + sep, y, "D", r, VINO)


# ------------------------------------------------------------------ Capítulo 1
def c01_proceso():
    L = Lienzo("c01_proceso", 760, 190, "Una trayectoria de la impresora: el estado de cada día, de izquierda a derecha")
    for k, s in enumerate("FFDFFD"):
        x = 150 + k * 108
        L.nodo(x, 70, s, 25, dict(EST)[s])
        L.txt(x, 118, f"$X_{{{k}}} = {s}$", 14)
        L.txt(x, 142, f"día {k}", 13, GRIS)
        if k < 5:
            L.flecha(x + 25, 70, x + 82, 70)
    L.txt(20, 70, "estado", 13, GRIS, "start"); L.txt(20, 142, "período $n$", 13, GRIS, "start")
    L.txt(410, 172, "$S$ = {F, D}: F, funciona; D, dañada", 13.5)
    return L


def c01_markov():
    L = Lienzo("c01_markov", 760, 205, "La propiedad de Markov: mañana depende de hoy y no de los días anteriores")
    for y, h in ((50, "FFD"), (120, "DDD")):
        for k, s in enumerate(h):
            x = 90 + k * 120
            L.nodo(x, y, s, 23, dict(EST)[s], opaco=1 if k == 2 else 0.35)
            if k < 2:
                L.flecha(x + 24, y, x + 95, y, color=GRIS, trazos="4 4")
    L.linea([(270, 12), (270, 160)], GRIS, 1.2, trazos="3 4")
    L.txt(150, 178, "historia: $X_0$, $X_1$", 13.5, GRIS); L.txt(330, 178, "hoy: $X_2$ = D", 13.5, VINO, negrita=True)
    L.nodo(560, 50, "F", 23); L.nodo(560, 120, "D", 23, VINO)
    for y in (50, 120):
        L.flecha(330, y, 560, 50, color=AZUL, r1=25, r2=25); L.flecha(330, y, 560, 120, color=VINO, r1=25, r2=25)
    L.txt(560, 178, "mañana: $X_3$", 13.5)
    L.txt(596, 50, "0,6 con las dos historias", 13, AZUL, "start"); L.txt(596, 120, "0,4 con las dos historias", 13, VINO, "start")
    return L


def c01_matriz():
    L = Lienzo("c01_matriz", 760, 200, "El diagrama de transición de la impresora y su matriz: cada fila son las flechas que salen de un estado")
    g = {"FF": AZUL, "FD": AZUL, "DF": VINO, "DD": VINO}
    impresora(L, 110, 95, 170, 26, g=g)
    L.txt(400, 95, "⟷", 26, GRIS)
    L.txt(470, 104, "$P$ =", 17)
    L.matriz(530, 70, [[0.8, 0.2], [0.6, 0.4]], ["F", "D"], 58, 34, {(0, 0): AZUL, (0, 1): AZUL, (1, 0): VINO, (1, 1): VINO}, 16)
    L.txt(656, 87, "suma 1", 13, AZUL, "start"); L.txt(656, 121, "suma 1", 13, VINO, "start")
    L.txt(588, 165, "columna: estado de mañana", 13, GRIS)
    L.txt(588, 32, "fila: estado de hoy", 13, GRIS)
    L.txt(195, 180, "flechas: probabilidades de un día al siguiente", 13, GRIS)
    return L


def c01_pasos():
    L = Lienzo("c01_pasos", 760, 215, "De F a D en dos pasos hay dos caminos, uno por F y otro por D")
    L.nodo(90, 95, "F", 26); L.nodo(290, 45, "F", 26); L.nodo(290, 145, "D", 26, VINO); L.nodo(490, 95, "D", 26, VINO)
    L.flecha(90, 95, 290, 45, "0,8", AZUL, r1=26, r2=27); L.flecha(290, 45, 490, 95, "0,2", AZUL, r1=26, r2=27)
    L.flecha(90, 95, 290, 145, "0,2", VINO, curva=-0.01, r1=26, r2=27); L.flecha(290, 145, 490, 95, "0,4", VINO, curva=-0.01, r1=26, r2=27)
    for x, s in ((90, "$X_0$"), (290, "$X_1 = k$"), (490, "$X_2$")):
        L.txt(x, 194, s, 14, GRIS)
    L.txt(545, 45, "por F: 0,8 · 0,2 = 0,16", 14, AZUL, "start"); L.txt(545, 145, "por D: 0,2 · 0,4 = 0,08", 14, VINO, "start")
    L.txt(545, 95, "$p_{FD}^{(2)}$ = 0,24", 16, TINTA, "start", True)
    return L


def c01_distribucion():
    L = Lienzo("c01_distribucion", 760, 215, "La distribución del estado en los días 0 a 3, cada una igual a la anterior por la matriz P")
    for k in range(4):
        x = 40 + k * 190
        L.barras(x, 150, PI[k], 105, 38, 12, [AZUL, VINO], ["F", "D"], 3)
        L.txt(x + 44, 188, f"$π$({k})", 15, negrita=True)
        if k < 3:
            L.flecha(x + 108, 100, x + 168, 100, "× $P$", GRIS, tam=15)
    return L


def c01_clases():
    L = Lienzo("c01_clases", 760, 212, "Cinco estados en tres clases: una transitoria, una cerrada y un estado absorbente")
    L.caja(20, 30, 230, 150, "", GRIS, fondo="#fff", trazos="5 4", rx=14); L.caja(300, 30, 230, 150, "", AZUL, fondo="#fff", trazos="5 4", rx=14)
    L.caja(580, 30, 160, 150, "", VINO, fondo="#fff", trazos="5 4", rx=14)
    X = {1: 75, 2: 195, 3: 355, 4: 475, 5: 660}
    L.flecha(X[1], 105, X[2], 105, "", GRIS, 15, r1=22, r2=23); L.flecha(X[2], 105, X[1], 105, "", GRIS, 15, r1=22, r2=23)
    L.flecha(X[3], 105, X[4], 105, "", AZUL, 15, r1=22, r2=23); L.flecha(X[4], 105, X[3], 105, "", AZUL, 15, r1=22, r2=23)
    L.flecha(X[2], 105, X[3], 105, "", TINTA, r1=22, r2=23, grueso=2.2)
    L.linea([(X[1], 127), (X[1], 197), (X[5], 197), (X[5], 129)], TINTA, 2.2, True)
    L.lazo(X[3], 105, 22, "", AZUL); L.lazo(X[5], 105, 22, "1", VINO)
    for k, c in ((1, GRIS), (2, GRIS), (3, AZUL), (4, AZUL), (5, VINO)):
        L.nodo(X[k], 105, str(k), 22, c)
    L.txt(135, 16, "clase {1, 2}, transitoria", 13.5, GRIS); L.txt(415, 16, "clase {3, 4}, cerrada", 13.5, AZUL); L.txt(660, 16, "clase {5}, absorbente", 13.5, VINO)
    return L


def c01_periodo():
    L = Lienzo("c01_periodo", 760, 190, "Una cadena de período 2 y la misma cadena con un lazo, que la vuelve aperiódica")
    for x0, lazo in ((60, False), (430, True)):
        a, b = x0 + 40, x0 + 190
        L.flecha(a, 75, b, 75, "1", GRIS, 18, r1=23, r2=24)
        L.flecha(b, 75, a, 75, "0,9" if lazo else "1", GRIS, 18, r1=23, r2=24)
        if lazo:
            L.lazo(b, 75, 23, "0,1", VINO, "derecha")
        L.nodo(a, 75, "A", 23); L.nodo(b, 75, "B", 23)
    L.txt(175, 145, "regresos a A en $n$ = 2, 4, 6, …", 14); L.txt(175, 169, "período 2", 14.5, AZUL, negrita=True)
    L.txt(545, 145, "regresos a A en $n$ = 2, 3, 4, …", 14); L.txt(545, 169, "período 1: aperiódica", 14.5, VINO, negrita=True)
    L.linea([(385, 20), (385, 175)], "#d9dbe3", 1.2)
    return L


def c01_sorteo():
    L = Lienzo("c01_sorteo", 760, 175, "El sorteo del estado siguiente: el número U cae en un tramo de la fila del estado de hoy")
    x0, a = 130, 560
    for y, f, nom in ((55, 0.8, "hoy F"), (120, 0.6, "hoy D")):
        L.rect(x0, y - 15, a * f, 30, CLARO[AZUL], borde=AZUL); L.rect(x0 + a * f, y - 15, a * (1 - f), 30, CLARO[VINO], borde=VINO)
        L.txt(x0 - 16, y, nom, 14.5, ancla="end", negrita=True)
        L.txt(x0 + 90, y, "mañana F", 14, AZUL); L.txt(x0 + a * (f + 1) / 2, y, "mañana D", 14, VINO)
        for v in (0, f, 1):
            L.txt(x0 + a * v, y + 27, n(v), 12.5, GRIS)
    for u, y in ((0.35, 55), (0.91, 55), (0.47, 120)):
        L.linea([(x0 + a * u, y - 37), (x0 + a * u, y - 16)], TINTA, 2, True)
        L.txt(x0 + a * u + 8, y - 29, f"$U$ = {n(u)}", 13, ancla="start", negrita=True)
    return L


def c01_modelar():
    L = Lienzo("c01_modelar", 760, 150, "Los cuatro pasos para modelar la impresora como una cadena de Markov")
    datos = [("1. Temporalidad", "cada mañana,\nal abrir la oficina"), ("2. Variable $X_n$", "condición de la\nimpresora el día $n$"), ("3. Espacio $S$", "{F, D}"), ("4. Transiciones", "daños del día: 0,2\nreparación: 0,6")]
    for k, (a, b) in enumerate(datos):
        x = 12 + k * 189
        L.caja(x, 40, 160, 78, b, AZUL, 13.5)
        L.txt(x + 80, 22, a, 14, AZUL, negrita=True)
        if k < 3:
            L.flecha(x + 161, 79, x + 187, 79)
    return L


# ------------------------------------------------------------------ Capítulo 2
def c02_estacionaria():
    L = Lienzo("c02_estacionaria", 760, 215, "Si hoy la distribución es π*, mañana también: lo que sale de cada estado se repone")
    for x, s in ((80, "hoy"), (560, "mañana")):
        L.barras(x, 150, [0.75, 0.25], 130, 46, 26, [AZUL, VINO], ["F", "D"])
        L.txt(x + 59, 190, f"$π$* , {s}", 14.5, negrita=True)
    x1, x2 = 262, 500
    L.nodo(x1, 55, "F", 19); L.nodo(x1, 145, "D", 19, VINO); L.nodo(x2, 55, "F", 19); L.nodo(x2, 145, "D", 19, VINO)
    L.flecha(x1, 55, x2, 55, "0,60", AZUL, r1=19, r2=20, grueso=4.5); L.flecha(x1, 145, x2, 145, "0,10", VINO, curva=-0.01, r1=19, r2=20, grueso=1.4)
    L.flecha(x1, 55, x2, 145, "0,15", AZUL, r1=19, r2=20, grueso=1.8, en=0.22, dx=4); L.flecha(x1, 145, x2, 55, "0,15", VINO, r1=19, r2=20, grueso=1.8, curva=-0.01, en=0.22, dx=4)
    L.txt((x1 + x2) / 2, 190, "probabilidad que pasa por cada flecha", 13, GRIS)
    return L


def c02_unicidad():
    L = Lienzo("c02_unicidad", 760, 205, "Una sola clase cerrada da una distribución estacionaria; dos clases cerradas dan infinitas")
    g = 21
    impresora(L, 95, 70, 110, g, ("", "", "", ""))
    L.txt(150, 125, "una clase", 14, negrita=True); L.txt(150, 150, "$π$* única y positiva", 13.5); L.txt(150, 176, "(0,75; 0,25)", 14, AZUL)
    L.flecha(330, 70, 430, 70, "", GRIS, r1=g, r2=g + 1); L.lazo(430, 70, g, "1", VINO); L.nodo(330, 70, "1", g, GRIS); L.nodo(430, 70, "2", g, VINO)
    L.txt(380, 125, "una clase cerrada", 14, negrita=True); L.txt(380, 150, "$π$* única, 0 en el transitorio", 13.5); L.txt(380, 176, "(0; 1)", 14, VINO)
    L.flecha(625, 70, 540, 70, "0,5", GRIS, curva=-0.01, r1=g, r2=g + 1); L.flecha(625, 70, 710, 70, "0,5", GRIS, r1=g, r2=g + 1)
    L.lazo(540, 70, g, "1", AZUL); L.lazo(710, 70, g, "1", VINO); L.nodo(540, 70, "2", g); L.nodo(625, 70, "1", g, GRIS); L.nodo(710, 70, "3", g, VINO)
    L.txt(625, 125, "dos clases cerradas", 14, negrita=True); L.txt(625, 150, "infinitas", 13.5); L.txt(625, 176, "(0; $a$; 1 − $a$), 0 ≤ $a$ ≤ 1", 14, DORADO)
    for x in (265, 495):
        L.linea([(x, 15), (x, 190)], "#d9dbe3", 1.2)
    return L


def ejes(L, x, y, w, h, nx, rot_x, rot_y, marcas):
    L.linea([(x, y - h), (x, y), (x + w, y)], GRIS, 1.2)
    for v in marcas:
        L.txt(x - 8, y - v * h, n(v), 12, GRIS, "end")
        L.linea([(x, y - v * h), (x + w, y - v * h)], "#eceef2", 1)
    for k in range(nx + 1):
        L.txt(x + k * w / nx, y + 12, str(k), 12, GRIS)
    L.txt(x + w / 2, y + 31, rot_x, 13, GRIS); L.txt(x - 4, y - h - 14, rot_y, 13, TINTA, "start")


def c02_convergencia():
    L = Lienzo("c02_convergencia", 760, 235, "A la izquierda, las curvas de la impresora se juntan en 0,75; a la derecha, las de una cadena periódica oscilan")
    import numpy as np
    for x0, M, tit in ((55, P, "impresora: $P(X_n = F)$"), (440, np.array([[0, 1], [1, 0.0]]), "cadena de período 2: $P(X_n = A)$")):
        ejes(L, x0, 180, 280, 135, 6, "$n$", tit, (0, 0.5, 1))
        for ini, c in ((0, AZUL), (1, VINO)):
            v, pts = np.eye(2)[ini], []
            for k in range(7):
                pts.append((x0 + k * 280 / 6, 180 - v[0] * 135)); v = v @ M
            L.linea(pts, c, 2.4)
            for a, b in pts:
                L.pon(f'<circle cx="{a:.1f}" cy="{b:.1f}" r="3.2" fill="{c}"/>')
        if x0 < 100:
            L.linea([(x0, 180 - .75 * 135), (x0 + 280, 180 - .75 * 135)], VERDE, 1.5, trazos="5 4"); L.txt(x0 + 276, 180 - .75 * 135 + 14, "$π$*$_F$ = 0,75", 13, VERDE, "end")
    L.txt(120, 224, "— desde F (o A)", 13, AZUL); L.txt(240, 224, "— desde D (o B)", 13, VINO)
    return L


def c02_calculo():
    L = Lienzo("c02_calculo", 760, 150, "El cálculo de la distribución estacionaria de la impresora, en cuatro pasos")
    datos = [("1. Una ecuación por estado", "$π_F$ = 0,8$π_F$ + 0,6$π_D$\n$π_D$ = 0,2$π_F$ + 0,4$π_D$", 172), ("2. Descartar una", "queda\n0,2$π_F$ = 0,6$π_D$", 142), ("3. Normalizar", "$π_F$ = 3$π_D$\n3$π_D$ + $π_D$ = 1", 142), ("4. Resolver", "$π_D$ = 0,25\n$π_F$ = 0,75", 124)]
    x = 14
    for k, (a, b, w) in enumerate(datos):
        L.caja(x, 40, w, 74, b, VERDE if k == 3 else AZUL, 14.5)
        L.txt(x + w / 2, 21, a, 13.5, AZUL, negrita=True)
        if k < 3:
            L.flecha(x + w + 2, 77, x + w + 48, 77)
        x += w + 51
    return L


def c02_balance():
    L = Lienzo("c02_balance", 760, 215, "Balance de flujos: a la izquierda, entre los dos estados de la impresora; a la derecha, el corte de una cadena de nacimiento y muerte")
    a, b = 80, 250
    L.flecha(a, 85, b, 85, "0,75 · 0,2 = 0,15", AZUL, 24, r1=26, r2=27, grueso=2.6); L.flecha(b, 85, a, 85, "0,25 · 0,6 = 0,15", VINO, 24, r1=26, r2=27, grueso=2.6)
    L.nodo(a, 85, "F", 26); L.nodo(b, 85, "D", 26, VINO)
    L.txt(165, 172, "lo que sale de F es lo que vuelve de D", 13.5); L.txt(165, 194, "(no se dibujan los lazos)", 13, GRIS); L.linea([(345, 15), (345, 200)], "#d9dbe3", 1.2)
    X = [420, 555, 690]
    for i, (s, v) in enumerate(((0.4, 0.2), (0.2, 0.4))):
        L.flecha(X[i], 85, X[i + 1], 85, n(s), AZUL, 17, r1=22, r2=23, en=0.72); L.flecha(X[i + 1], 85, X[i], 85, n(v), VINO, 17, r1=22, r2=23, en=0.72)
    for k, p in enumerate(("0,25", "0,50", "0,25")):
        L.nodo(X[k], 85, str(k), 22); L.txt(X[k], 142, f"$π$*$_{k}$ = {p}", 13.5)
    L.linea([(487, 28), (487, 125)], VERDE, 2, trazos="6 4"); L.txt(487, 16, "corte entre 0 y 1", 13, VERDE)
    L.txt(555, 172, "sube: 0,25 · 0,4 = 0,10", 13.5, AZUL); L.txt(555, 194, "baja: 0,50 · 0,2 = 0,10", 13.5, VINO)
    return L


def c02_metricas():
    L = Lienzo("c02_metricas", 760, 160, "El costo promedio de largo plazo pondera el costo de cada estado por la fracción del tiempo que pasa en él")
    x0, a = 40, 400
    L.rect(x0, 50, a * .75, 44, CLARO[AZUL], borde=AZUL); L.rect(x0 + a * .75, 50, a * .25, 44, CLARO[VINO], borde=VINO)
    L.txt(x0 + a * .375, 72, "F: 75 % de los días", 14, AZUL, negrita=True); L.txt(x0 + a * .875, 72, "D: 25 %", 14, VINO, negrita=True)
    L.txt(x0 + a * .375, 115, "costo 0", 14); L.txt(x0 + a * .875, 115, "costo 40", 14); L.txt(x0 + a / 2, 30, "fracción del tiempo, $π$*", 13.5, GRIS)
    L.flecha(x0 + a + 10, 72, x0 + a + 65, 72)
    L.caja(520, 42, 220, 60, "0,75 · 0 + 0,25 · 40 = 10\npor día", VERDE, 14.5)
    return L


# ------------------------------------------------------------------ Capítulo 3
def c03_pasada():
    L = Lienzo("c03_pasada", 760, 190, "Una trayectoria que empieza en F y llega a D por primera vez en el día 3")
    for k, s in enumerate("FFFDFD"):
        x = 90 + k * 116
        L.nodo(x, 60, s, 25, dict(EST)[s], lleno=(k == 3), opaco=1 if k <= 3 else 0.4)
        L.txt(x, 104, f"$n$ = {k}", 13.5, GRIS)
        if k < 5:
            L.flecha(x + 25, 60, x + 90, 60, color=TINTA if k < 3 else GRIS, grueso=2 if k < 3 else 1.2)
    L.linea([(90, 128), (90, 140), (438, 140), (438, 128)], VINO, 1.6); L.txt(264, 160, "$T_D$ = 3, la primera vez que está en D", 14.5, VINO, negrita=True)
    L.txt(640, 160, "lo que pasa después no cuenta", 13, GRIS)
    return L


def c03_primer_paso():
    L = Lienzo("c03_primer_paso", 760, 200, "El análisis del primer paso desde F: se llega a D con probabilidad 0,2 o se vuelve a empezar con probabilidad 0,8")
    L.nodo(80, 95, "F", 27); L.nodo(290, 45, "D", 25, VINO, True); L.nodo(290, 145, "F", 25)
    L.flecha(80, 95, 290, 45, "0,2", VINO, r1=27, r2=26); L.flecha(80, 95, 290, 145, "0,8", AZUL, curva=-0.01, r1=27, r2=26)
    L.txt(80, 145, "falta $m$", 14, GRIS)
    L.txt(330, 45, "llegó: tardó 1 día", 14.5, VINO, "start"); L.txt(330, 145, "pasó 1 día y falta otra vez $m$", 14.5, AZUL, "start")
    L.flecha(545, 95, 590, 95); L.caja(600, 58, 148, 74, "$m$ = 1 + 0,8 $m$\n$m$ = 5 días", VERDE, 15)
    return L


def c03_recurrencia():
    L = Lienzo("c03_recurrencia", 760, 165, "Veinte días de la impresora con cinco días dañada: las visitas a D ocurren en promedio cada cuatro días")
    dias = "FFFDFFDDFFFFFFDFFFFD"
    assert dias.count("D") == 5 and len(dias) == 20
    for k, s in enumerate(dias):
        L.caja(20 + k * 36, 40, 32, 34, s, dict(EST)[s], 14.5, fondo=VINO if s == "D" else None, tinta="#fff" if s == "D" else AZUL, negrita=True, rx=3)
        L.txt(36 + k * 36, 88, str(k + 1), 12, GRIS)
    pos = [k for k, s in enumerate(dias) if s == "D"]
    for a, b in zip(pos, pos[1:]):
        xa, xb = 36 + a * 36 + 2, 36 + b * 36 - 2
        L.linea([(xa, 104), (xa, 111), (xb, 111), (xb, 104)], VINO, 1.4); L.txt((xa + xb) / 2, 124, str(b - a), 14, VINO, negrita=True)
    L.txt(380, 18, "D ocupa 5 de 20 días, la misma fracción que $π$*$_D$ = 0,25", 14); L.txt(380, 150, "promedio entre visitas: (3 + 1 + 7 + 5)/4 = 4 = 1/0,25", 14.5)
    assert [b - a for a, b in zip(pos, pos[1:])] == [3, 1, 7, 5]
    return L


def c03_distribucion():
    L = Lienzo("c03_distribucion", 760, 235, "La distribución del tiempo hasta el primer daño: la probabilidad de más de tres días es la suma de las barras desde el día 4")
    v = PT[:12]
    L.barras(60, 175, v, 590, 38, 14, [AZUL] * 3 + [VINO] * 9, [str(k) for k in range(1, 13)], 3)
    L.txt(370, 208, "día del primer daño, $n$", 13.5, GRIS); L.txt(710, 175, "…", 18, VINO)
    L.txt(420, 40, "$P(T_D > 3)$ = 0,8 · 0,8 · 0,8 = 0,512", 16, VINO, "start", True); L.txt(420, 66, "tres días seguidos sin salir de F", 13.5, VINO, "start")
    L.txt(60, 20, "$P(T_D = n)$", 14, ancla="start")
    return L


def c03_ocupacion():
    L = Lienzo("c03_ocupacion", 760, 190, "El tiempo de ocupación suma, período a período, la probabilidad de estar dañada")
    vals = [0, 0.2, 0.24]
    for k, v in enumerate(vals):
        x = 40 + k * 150
        L.rect(x, 40, 84, 90, CLARO[AZUL]); L.rect(x, 130 - 90 * v, 84, 90 * v, VINO)
        L.txt(x + 42, 146, f"día {k}", 13.5, GRIS); L.txt(x + 42, 24, f"$p_{{FD}}^{{({k})}}$ = {n(v)}", 14.5, VINO)
        L.txt(x + 117, 85, "+" if k < 2 else "=", 22, GRIS)
    L.caja(495, 54, 240, 62, "0,44 días dañada, en promedio,\nentre los días 0 y 2", VERDE, 14.5)
    L.txt(40, 174, "Cada recuadro es un día; la parte roja, la probabilidad de estar dañada ese día saliendo de F.", 13, GRIS, "start")
    return L


# ------------------------------------------------------------------ Capítulo 4
def tramite(L, x, y, dx=130, dy=55, r=22):
    """X a la izquierda, A a la derecha y los dos transitorios, V y C, en el centro."""
    X = {"X": (x, y), "V": (x + dx, y - dy), "C": (x + dx, y + dy), "A": (x + 2 * dx, y)}
    for a, b, p, c, k, e in (("V", "C", "0,4", AZUL, 14, .5), ("C", "V", "0,5", AZUL, 14, .5), ("V", "A", "0,5", VERDE, .01, .5), ("C", "A", "0,3", VERDE, -.01, .5), ("V", "X", "0,1", VINO, -.01, .5), ("C", "X", "0,2", VINO, .01, .5)):
        L.flecha(*X[a], *X[b], p, c, k, r1=r, r2=r + 1, en=e, dx=(4 if a + b == "VC" else -4 if a + b == "CV" else 0))
    for s, c in (("X", VINO), ("C", AZUL), ("V", AZUL), ("A", VERDE)):
        L.nodo(*X[s], s, r, c, lleno=s in "XA")
    L.lazo(*X["X"], r, "1", VINO); L.lazo(*X["A"], r, "1", VERDE)


def c04_canonica():
    L = Lienzo("c04_canonica", 760, 220, "El trámite como cadena absorbente y su matriz en forma canónica, con los bloques Q, R, cero e identidad")
    tramite(L, 45, 95)
    L.txt(200, 200, "V en revisión, C en corrección, A aprobado, X rechazado", 13, GRIS)
    M = [[0, .4, .5, .1], [.5, 0, .3, .2], [0, 0, 1, 0], [0, 0, 0, 1]]
    c = {(i, j): AZUL if i < 2 and j < 2 else DORADO if i < 2 else VERDE if j >= 2 else GRIS for i in range(4) for j in range(4)}
    L.matriz(470, 45, M, ["V", "C", "A", "X"], 52, 34, c, 15)
    L.linea([(574, 42), (574, 184)], TINTA, 1.4); L.linea([(468, 113), (680, 113)], TINTA, 1.4)
    L.txt(522, 202, "$Q$ y 0", 14, AZUL); L.txt(626, 202, "$R$ e $I$", 14, DORADO)
    return L


def c04_fundamental():
    L = Lienzo("c04_fundamental", 760, 190, "La matriz fundamental suma las matrices de estar todavía en cada estado transitorio después de 0, 1, 2 y más pasos")
    import numpy as np
    x = 22
    for k, (M, s) in enumerate(((np.eye(2), "$I$"), (Q, "$Q$"), (Q @ Q, "$Q^2$"), (np.linalg.matrix_power(Q, 3), "$Q^3$"))):
        col = {(i, j): AZUL for i in range(2) for j in range(2) if M[i, j] > 0}
        L.matriz(x, 60, M.tolist(), None, 48, 34, col, 14.5); L.txt(x + 48, 38, s, 15, AZUL, negrita=True); L.txt(x + 48, 148, f"paso {k}", 13, GRIS)
        L.txt(x + 118, 94, "+", 20, GRIS); x += 138
    L.txt(x + 2, 94, "…  =", 18, GRIS)
    L.matriz(x + 42, 60, N.tolist(), None, 60, 34, {(i, j): VERDE for i in range(2) for j in range(2)}, 15); L.txt(x + 102, 38, "$N = (I − Q)^{−1}$", 15, VERDE, negrita=True); L.txt(x + 102, 148, "visitas esperadas", 13, GRIS)
    L.txt(380, 176, "filas: estado inicial, V y C; columnas: estado visitado, V y C", 13, GRIS)
    return L


def c04_resultados():
    L = Lienzo("c04_resultados", 760, 250, "De la fila de V en la matriz fundamental salen el tiempo, el destino y el costo del trámite")
    L.txt(110, 70, "fila de V en $N$", 14, VERDE, negrita=True)
    L.matriz(50, 98, [[1.25, 0.5]], None, 62, 38, {(0, 0): VERDE, (0, 1): VERDE}, 16); L.txt(81, 150, "visitas a V", 12.5, GRIS); L.txt(150, 150, "a C", 12.5, GRIS)
    filas = [("tiempo: se suman", "1,25 + 0,5 = 1,75 días", AZUL, 38), ("destino: por la columna de la matriz $R$", "aprobado 1,25 · 0,5 + 0,5 · 0,3 = 0,775", VERDE, 116), ("costo: por el costo de cada día", "1,25 · 20 + 0,5 · 10 = 30", DORADO, 194)]
    for a, b, c, y in filas:
        L.flecha(190, 117, 268, y + 8, color=c); L.txt(280, y - 12, a, 13.5, GRIS, "start"); L.caja(280, y, 330, 34, b, c, 15)
    L.txt(622, 55, "$N1$", 16, AZUL, "start"); L.txt(622, 133, "$NR$", 16, VERDE, "start"); L.txt(622, 211, "$Nc$", 16, DORADO, "start")
    return L


def c04_varianza():
    L = Lienzo("c04_varianza", 760, 225, "La distribución del número de días hasta terminar el trámite, con su media y una desviación estándar hacia la derecha")
    x0, esc = 70, 84
    for k, p in enumerate(PT4[:7], 1):
        x = x0 + k * esc
        L.rect(x - 22, 165 - p * 210, 44, p * 210, AZUL); L.txt(x, 165 - p * 210 - 10, n(p, 3), 13); L.txt(x, 178, str(k), 13, GRIS)
    L.linea([(x0 + 30, 165), (x0 + 7.6 * esc, 165)], GRIS, 1.2); L.txt(x0 + 4 * esc, 206, "días hasta terminar, $T$", 13.5, GRIS)
    m = x0 + 1.75 * esc
    L.linea([(m, 22), (m, 165)], VINO, 1.8, trazos="5 4"); L.txt(m + 8, 20, "media 1,75", 14, VINO, "start", True)
    L.linea([(m, 52), (m + 1.199 * esc, 52)], VINO, 2, True); L.txt(m + 1.199 * esc + 10, 52, "una desviación estándar: √1,4375 ≈ 1,20", 14, VINO, "start")
    return L


TODOS = [v for k, v in list(globals().items()) if k.startswith("c0") and callable(v)]
