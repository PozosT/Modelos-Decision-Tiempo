"""parte2.py: diagramas de los capítulos 5 a 8 (procesos de decisión de Markov)."""
from cifras import V1, V2_, V3, VS
from lienzo import AZUL, VINO, DORADO, VERDE, GRIS, TINTA, CLARO, Lienzo, n


def decision(L, x, y, s, color=AZUL, w=74, h=30, llena=False):
    """Las decisiones van en cuadros y los estados en círculos."""
    L.caja(x - w / 2, y - h / 2, w, h, s, color, 14, fondo=color if llena else None, tinta="#fff" if llena else color, negrita=True, rx=3)


# ------------------------------------------------------------------ Capítulo 5
def c05_estructura():
    L = Lienzo("c05_estructura", 760, 200, "En cada época se observa el estado, se decide, se recibe un retorno y el sistema pasa al estado siguiente")
    for k in range(3):
        x = 60 + k * 240
        L.nodo(x, 85, f"$s_{{{k + 1}}}$" if k < 2 else "$s_3$", 25, tam=17)
        if k < 2:
            L.flecha(x + 25, 85, x + 70, 85); decision(L, x + 105, 85, f"$a_{k + 1}$", VERDE, 66, 32)
            L.flecha(x + 139, 85, x + 213, 85, f"$P_{k + 1}$", GRIS, tam=15)
            L.flecha(x + 105, 68, x + 105, 32, color=DORADO); L.txt(x + 105, 18, f"$r_{k + 1}(s_{k + 1}, a_{k + 1})$", 15, DORADO)
            L.linea([(x - 28, 128), (x - 28, 136), (x + 205, 136), (x + 205, 128)], GRIS, 1.2); L.txt(x + 88, 152, f"época {k + 1}", 13.5, GRIS)
    L.flecha(565, 85, 620, 85, color=GRIS, trazos="4 4"); L.txt(680, 85, "$g(s_{T+1})$", 16, DORADO)
    L.txt(380, 184, "círculo: estado que se observa; cuadro: decisión; hacia arriba: retorno", 13, GRIS)
    return L


def bici(L, x, y, dx=190, usar=True, reparar=True):
    """Los dos estados de la bicicleta, con las flechas de usar (azul) y de reparar (vino)."""
    b, m, r = x, x + dx, 26
    if usar:
        L.lazo(b, y, r, "0,5", AZUL, "izquierda"); L.flecha(b, y, m, y, "0,5", AZUL, 20, r1=r, r2=r + 1); L.lazo(m, y, r, "1", AZUL, "derecha")
    if reparar:
        L.flecha(m, y, b, y, "1", VINO, 20, r1=r, r2=r + 1)
    L.nodo(b, y, "B", r); L.nodo(m, y, "M", r)


def c05_bicicleta():
    L = Lienzo("c05_bicicleta", 760, 180, "La bicicleta: estados buena y mala, con las transiciones y los retornos de usar y de reparar")
    bici(L, 95, 80, 210)
    L.txt(200, 160, "B, buena; M, mala", 13.5, GRIS)
    L.txt(600, 22, "retornos $r(s, a)$, en miles de pesos", 13.5, GRIS)
    L.matriz(530, 62, [["22", "—"], ["1", "−8"]], ["B", "M"], 84, 36, {(0, 0): AZUL, (1, 0): AZUL, (1, 1): VINO}, 16, ["usar", "reparar"], False)
    L.txt(600, 160, "en B solo se puede usar", 13, GRIS)
    return L


def c05_politica():
    L = Lienzo("c05_politica", 760, 205, "Al fijar la política usar siempre queda una cadena de Markov, y su valor se calcula de la última semana a la primera")
    bici(L, 85, 85, 150, reparar=False)
    L.txt(160, 150, "política «usar siempre»", 14, AZUL, negrita=True); L.txt(160, 172, "queda una cadena de Markov", 13, GRIS)
    vals = [("39,75", "3"), ("33,5", "2"), ("22", "1"), ("0", "0")]
    for k, (b, m) in enumerate(vals):
        x = 392 + k * 95
        L.txt(x + 34, 28, f"$V_{k + 1}$", 15.5, negrita=True)
        L.caja(x, 46, 68, 36, b, GRIS if k == 3 else AZUL, 15); L.caja(x, 90, 68, 36, m, GRIS if k == 3 else AZUL, 15)
        if k < 3:
            L.flecha(x + 94, 86, x + 71, 86, color=TINTA)
    L.txt(378, 64, "B", 15, AZUL, "end", True); L.txt(378, 108, "M", 15, AZUL, "end", True)
    L.txt(572, 156, "se llena de derecha a izquierda", 13.5, GRIS); L.txt(572, 182, "$V_2(B)$ = 22 + 0,5 · 22 + 0,5 · 1 = 33,5", 14.5)
    return L


def c05_bellman():
    L = Lienzo("c05_bellman", 760, 225, "La ecuación de Bellman en el estado M de la semana 1: se compara usar con reparar y se guarda el máximo")
    L.nodo(60, 105, "M", 27)
    L.txt(60, 150, "semana 1", 13, GRIS)
    decision(L, 235, 50, "usar"); decision(L, 235, 160, "reparar", VERDE)
    L.flecha(60, 105, 198, 50, "", GRIS, r1=27); L.flecha(60, 105, 198, 160, "", VERDE, r1=27, grueso=2.6)
    L.flecha(272, 50, 420, 50, "$r$ = 1", DORADO); L.flecha(272, 160, 420, 160, "$r$ = −8", DORADO)
    L.nodo(446, 50, "M", 24); L.nodo(446, 160, "B", 24)
    L.txt(480, 50, "$V_2(M)$ = 14", 14.5, GRIS, "start"); L.txt(480, 160, "$V_2(B)$ = 33,5", 14.5, GRIS, "start")
    L.txt(600, 50, "$Q$ = 1 + 14 = 15", 14.5, TINTA, "start"); L.txt(600, 160, "$Q$ = −8 + 33,5 = 25,5", 14.5, VERDE, "start", True)
    L.txt(600, 105, "$V_1(M)$ = 25,5", 16, VERDE, "start", True); L.txt(480, 105, "máx {15; 25,5}  →", 14.5, GRIS, "start")
    L.txt(446, 205, "semana 2, ya calculada", 13, GRIS)
    return L


def c05_induccion():
    L = Lienzo("c05_induccion", 760, 195, "La inducción hacia atrás llena los valores y la política de la semana 3 a la semana 1")
    cols = [("semana 1", V1, "reparar"), ("semana 2", V2_, "reparar"), ("semana 3", V3, "usar"), ("al final", (0, 0), "")]
    for k, (s, V, a) in enumerate(cols):
        x = 90 + k * 170
        L.txt(x + 60, 22, s, 14, GRIS if k == 3 else TINTA, negrita=True)
        L.caja(x, 42, 120, 44, n(V[0]) + ("\nusar" if a else ""), GRIS if k == 3 else AZUL, 14)
        c = GRIS if k == 3 else VERDE if a == "reparar" else AZUL
        L.caja(x, 98, 120, 44, n(V[1]) + (f"\n{a}" if a else ""), c, 14, negrita=False)
        if k < 3:
            L.flecha(x + 167, 92, x + 124, 92, color=TINTA, grueso=2)
    L.txt(70, 64, "B", 16, AZUL, "end", True); L.txt(70, 120, "M", 16, AZUL, "end", True)
    L.txt(400, 174, "orden del cálculo: de derecha a izquierda. En cada casilla, el valor óptimo y la decisión.", 13.5, GRIS)
    return L


def c05_optimalidad():
    L = Lienzo("c05_optimalidad", 760, 190, "Principio de optimalidad: lo que queda del plan desde la semana 2 es óptimo para el problema de dos semanas que empieza con la bicicleta buena")
    X = [90, 330, 570]
    L.caja(262, 14, 480, 116, "", VERDE, fondo="#F4FAF6", trazos="6 4", rx=12)
    for k, (x, s, a, b) in enumerate(zip(X, ("M", "B", "B o M"), ("reparar", "usar", "usar"), ("semana 1", "semana 2", "semana 3"))):
        c = AZUL if k else VERDE
        L.nodo(x, 62, s, 26, GRIS if k == 0 else AZUL, tam=12.5 if k == 2 else 15); decision(L, x + 98, 62, a, c); L.flecha(x + 26, 62, x + 60, 62, color=c)
        L.txt(x + 46, 110, b, 13.5, GRIS)
        if k < 2:
            L.flecha(x + 136, 62, X[k + 1] - 28, 62, color=GRIS, trazos="4 4")
    L.txt(502, 152, "el plan óptimo si solo quedaran dos semanas y la bicicleta estuviera buena;", 13.5, VERDE)
    L.txt(502, 174, "vale $V_2(B)$ = 33,5, que ya estaba calculado", 13.5, VERDE); L.txt(130, 152, "$V_1(M)$ = −8 + 33,5 = 25,5", 14, GRIS)
    return L


# ------------------------------------------------------------------ Capítulo 6
def c06_descuento():
    L = Lienzo("c06_descuento", 760, 205, "Un retorno de 22 en cada semana vale hoy 22, 11, 5,5 y así sucesivamente; la suma es 44")
    v = [22 * 0.5 ** k for k in range(6)]
    for k, a in enumerate(v):
        x = 40 + k * 78
        L.rect(x, 150 - 22 * 4.7, 44, 22 * 4.7, CLARO[AZUL]); L.rect(x, 150 - a * 4.7, 44, a * 4.7, AZUL)
        L.txt(x + 22, 163, f"$t$ = {k}", 13, GRIS); L.txt(x + 22, 150 - a * 4.7 - 9, n(a, 2), 13)
    L.txt(500, 142, "…", 20, AZUL); L.flecha(530, 95, 572, 95)
    L.caja(582, 60, 164, 70, "22 (1 + 0,5 + 0,25 + …)\n= 22/(1 − 0,5) = 44", VERDE, 14)
    L.txt(272, 190, "recuadro claro: lo que se recibe esa semana; barra oscura: lo que vale hoy, $0,5^t$ · 22", 13, GRIS)
    return L


def c06_evaluacion():
    L = Lienzo("c06_evaluacion", 760, 195, "Evaluar la política usar siempre: cada flecha de la cadena aporta un término al sistema de ecuaciones")
    bici(L, 85, 75, 160, reparar=False)
    L.txt(85, 125, "$r$ = 22", 14, DORADO); L.txt(245, 125, "$r$ = 1", 14, DORADO)
    L.flecha(320, 75, 362, 75)
    L.caja(372, 32, 236, 88, "$V(B)$ = 22 + 0,5 (0,5 $V(B)$ + 0,5 $V(M)$)\n\n$V(M)$ = 1 + 0,5 $V(M)$", AZUL, 13)
    L.flecha(612, 75, 642, 75); L.caja(650, 40, 98, 72, "$V(B)$ = 30\n$V(M)$ = 2", VERDE, 14.5)
    L.txt(380, 165, "Primero la ecuación de M, que solo depende de ella misma; después, la de B.", 13.5, GRIS)
    return L


def c06_operador():
    L = Lienzo("c06_operador", 760, 215, "El operador de Bellman toma un vector de valores, calcula el valor de cada decisión y se queda con el máximo de cada estado")
    L.txt(80, 24, "entra $V$", 14, GRIS); L.caja(35, 50, 90, 36, "$V(B)$ = 10", AZUL, 14); L.caja(35, 128, 90, 36, "$V(M)$ = 4", AZUL, 14)
    L.txt(350, 24, "valor de cada decisión", 14, GRIS)
    L.caja(210, 44, 290, 32, "usar en B:  22 + 0,5 (5 + 2) = 25,5", AZUL, 14); L.caja(210, 100, 290, 32, "usar en M:  1 + 0,5 · 4 = 3", AZUL, 14); L.caja(210, 142, 290, 32, "reparar en M:  −8 + 0,5 · 10 = −3", VINO, 14)
    for a, b in ((68, 60), (68, 158), (146, 60), (146, 116)):
        L.flecha(126, a, 206, b, color=GRIS)
    L.txt(665, 24, "sale $\u200bTV$".replace("\u200b", ""), 14, GRIS)
    L.caja(605, 42, 120, 36, "$TV(B)$ = 25,5", VERDE, 14); L.caja(605, 119, 120, 36, "$TV(M)$ = 3", VERDE, 14)
    L.flecha(502, 60, 601, 60, "máx", VERDE); L.flecha(502, 116, 601, 134, "máx", VERDE); L.flecha(502, 158, 601, 141, color=GRIS, trazos="4 4")
    L.txt(355, 200, "la flecha punteada es la decisión que pierde", 13, GRIS)
    return L


def plano(L, x, y, w, h, mx, my, sx, sy, rx="$V(B)$", ry="$V(M)$"):
    L.linea([(x, y - h), (x, y), (x + w, y)], GRIS, 1.3)
    for v in range(0, mx + 1, sx):
        L.txt(x + v * w / mx, y + 12, n(v), 12, GRIS)
    for v in range(0, my + 1, sy):
        L.txt(x - 8, y - v * h / my, n(v), 12, GRIS, "end"); L.linea([(x, y - v * h / my), (x + w, y - v * h / my)], "#eef0f4", 1)
    L.txt(x + w, y + 28, rx, 13.5, GRIS, "end"); L.txt(x - 6, y - h - 14, ry, 13.5, GRIS, "start")
    return lambda a, b: (x + a * w / mx, y - b * h / my)


def punto(L, p, c, r=4.5):
    L.pon(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{r}" fill="{c}"/>')


def c06_contraccion():
    L = Lienzo("c06_contraccion", 760, 225, "Dos vectores separados por 10 quedan separados por 3,5 después de aplicarles el operador de Bellman")
    f = plano(L, 60, 175, 430, 140, 35, 10, 5, 5)
    a, b, c, d = f(0, 0), f(10, 4), f(22, 1), f(25.5, 3)
    L.linea([a, b], VINO, 1.6, trazos="5 4"); L.linea([c, d], VERDE, 1.6, trazos="5 4")
    L.flecha(*a, *c, "", GRIS, 30, r1=6, r2=7); L.flecha(*b, *d, "", GRIS, 20, r1=6, r2=7)
    for p, s, col, dx, dy in ((a, "$V$ = (0; 0)", VINO, 48, 0), (b, "$W$ = (10; 4)", VINO, -4, -14), (c, "$TV$ = (22; 1)", VERDE, 12, 4), (d, "$TW$ = (25,5; 3)", VERDE, 12, -4)):
        punto(L, p, col); L.txt(p[0] + dx, p[1] + dy - (8 if s.startswith("$V$") else 0), s, 13.5, col, "end" if dy == -14 else "start")
    L.txt(530, 60, "antes:  máx {10; 4} = 10", 14.5, VINO, "start"); L.txt(530, 92, "después:  máx {3,5; 2} = 3,5", 14.5, VERDE, "start"); L.txt(530, 128, "cota:  0,5 · 10 = 5 ≥ 3,5", 14.5, TINTA, "start", True)
    return L


def c06_codiciosa():
    L = Lienzo("c06_codiciosa", 760, 185, "De los valores óptimos a la política: en cada estado se calcula el valor de cada decisión y se escoge la mayor")
    L.caja(20, 52, 130, 66, "$V$*$(B)$ = 32\n$V$*$(M)$ = 8", AZUL, 15); L.flecha(154, 85, 208, 85)
    L.txt(385, 20, "$Q(s, a) = r + 0,5 · Σ P · V$*", 14.5, GRIS)
    L.matriz(255, 62, [["32", "—"], ["1 + 4 = 5", "−8 + 16 = 8"]], ["B", "M"], 130, 38, {(0, 0): VERDE, (1, 1): VERDE}, 15, ["usar", "reparar"], False)
    L.flecha(528, 100, 582, 85); L.caja(590, 52, 152, 66, "$π$*$(B)$ = usar\n$π$*$(M)$ = reparar", VERDE, 15)
    L.txt(385, 160, "el máximo de cada fila es otra vez $V$*: 32 y 8", 13.5, GRIS)
    return L


def c06_iteracion_valor():
    L = Lienzo("c06_iteracion_valor", 760, 240, "La iteración de valor en el plano de los valores: cada paso reduce al menos a la mitad la distancia a V*")
    f = plano(L, 60, 190, 420, 150, 35, 10, 5, 5)
    ps = [f(*v) for v in VS[:9]]; e = f(32, 8)
    L.linea(ps, AZUL, 1.4)
    for k, p in enumerate(ps[:7]):
        punto(L, p, AZUL, 4)
    for k, (dx, dy) in enumerate(((10, -12), (0, -16), (14, 6), (14, 6))):
        L.txt(ps[k][0] + dx, ps[k][1] + dy, f"$V_{k}$", 14, AZUL)
    punto(L, e, VERDE, 6); L.txt(e[0] - 6, e[1] - 16, "$V$* = (32; 8)", 14, VERDE, negrita=True)
    L.txt(630, 30, "distancia a $V$*", 13.5, GRIS)
    for k, d in enumerate((32, 10, 5, 2.3125)):
        y = 60 + k * 38
        L.txt(538, y, f"$V_{k}$", 14, AZUL); L.rect(560, y - 9, d * 4.4, 18, AZUL); L.txt(566 + d * 4.4, y, n(d, 2), 13.5, ancla="start")
    return L


def c06_iteracion_politica():
    L = Lienzo("c06_iteracion_politica", 760, 175, "La iteración de política en la bicicleta: evaluar, mejorar, volver a evaluar y parar")
    d = [("$π_0$", "usar en B\nusar en M", AZUL, 88), ("evaluar", "$V$ = (30; 2)", GRIS, 98), ("mejorar en M", "usar 2\nreparar 7", GRIS, 98), ("$π_1$", "usar en B\nreparar en M", VERDE, 104), ("evaluar", "$V$ = (32; 8)", GRIS, 98)]
    x = 12
    for k, (a, b, c, w) in enumerate(d):
        L.txt(x + w / 2, 24, a, 14.5, c, negrita=True); L.caja(x, 44, w, 60, b, c, 14)
        if k < 4:
            L.flecha(x + w + 2, 74, x + w + 28, 74)
        x += w + 30
    L.txt(702, 56, "mejorar:\nnada cambia,\n$π_1$ es óptima", 13.5, VERDE); L.flecha(x - 28, 74, x + 4, 74, color=VERDE)
    L.txt(380, 145, "El valor sube en los dos estados: de 30 a 32 en B y de 2 a 8 en M.", 13.5, GRIS)
    return L


# ------------------------------------------------------------------ Capítulo 7
def c07_primal():
    L = Lienzo("c07_primal", 760, 270, "El programa primal de la bicicleta: la región factible está por encima de las tres rectas y V* es su esquina más baja")
    x0, y0, w, h, mx, my = 60, 220, 430, 180, 50, 25
    f = lambda a, b: (x0 + a * w / mx, y0 - b * h / my)
    # región: V_M >= 2, V_M >= 0,5 V_B − 8, V_B >= (22 + 0,25 V_M)/0,75
    izq = lambda m: (22 + 0.25 * m) / 0.75
    L.poligono([f(32, 8), f(izq(25), 25), f(50, 25), f(50, 17)], CLARO[VERDE])
    f = plano(L, x0, y0, w, h, mx, my, 10, 5)
    L.linea([f(izq(0), 0), f(izq(25), 25)], AZUL, 2.2); L.linea([f(0, 2), f(50, 2)], GRIS, 1.8); L.linea([f(16, 0), f(50, 17)], VINO, 2.2)
    L.linea([f(15, 25), f(40, 0)], DORADO, 1.6, trazos="6 4")
    L.txt(*f(30.5, 20), "usar en B", 13.5, AZUL, "end"); L.txt(*f(1, 3.4), "usar en M", 13.5, GRIS, "start"); L.txt(*f(43, 11), "reparar en M", 13.5, VINO, "start"); L.txt(*f(41.5, 21), "factible", 14.5, VERDE)
    p = f(32, 8); punto(L, p, TINTA, 5.5); L.txt(p[0] + 36, p[1] + 15, "(32; 8)", 14, TINTA, "start", True)
    L.txt(*f(15, 23), "$V(B)+V(M)$ = 40", 13.5, DORADO, "end")
    L.txt(585, 80, "en el vértice óptimo\nestán activas", 14, ancla="start"); L.txt(585, 126, "usar en B", 14.5, AZUL, "start", True); L.txt(585, 150, "reparar en M", 14.5, VINO, "start", True); L.txt(585, 182, "esa es la política óptima", 14, ancla="start")
    return L


def c07_dual():
    L = Lienzo("c07_dual", 760, 215, "El balance de las visitas descontadas de la bicicleta con la política óptima")
    b, m, y, r = 220, 500, 95, 32
    L.flecha(60, y, b, y, "empieza: 1", GRIS, r2=r + 1); L.lazo(b, y, r, "0,5 · 0,5 · 1,6 = 0,4", AZUL)
    L.flecha(b, y, m, y, "0,5 · 0,5 · 1,6 = 0,4", AZUL, 24, r1=r, r2=r + 1); L.flecha(m, y, b, y, "0,5 · 1 · 0,4 = 0,2", VINO, 24, r1=r, r2=r + 1)
    L.nodo(b, y, "B", r); L.nodo(m, y, "M", r)
    L.txt(b - 20, 160, "$x(B$, usar$)$ = 1 + 0,4 + 0,2 = 1,6", 14.5, AZUL, negrita=True); L.txt(m + 60, 160, "$x(M$, reparar$)$ = 0,4", 14.5, VINO, negrita=True)
    L.txt(380, 196, "En cada estado, las visitas son lo que empieza ahí más lo que llega por las flechas.", 13.5, GRIS)
    return L


def c07_tope():
    L = Lienzo("c07_tope", 760, 235, "El valor óptimo según el tope a las reparaciones: con tope 0,1 se mezclan las dos políticas")
    x0, y0 = 80, 180
    f = lambda d, v: (x0 + d * 900, y0 - (v - 29.5) * 50)
    L.linea([(x0, 35), (x0, y0), (x0 + 430, y0)], GRIS, 1.3)
    for v in (30, 31, 32):
        L.txt(x0 - 10, f(0, v)[1], n(v), 12.5, GRIS, "end"); L.linea([f(0, v), (x0 + 430, f(0, v)[1])], "#eef0f4", 1)
    for d in (0, .1, .2, .3, .4):
        L.txt(f(d, 30)[0], y0 + 13, n(d), 12.5, GRIS)
    L.linea([f(0, 30), f(.4, 32), f(.47, 32)], AZUL, 2.4); L.linea([f(.1, 29.5), f(.1, 30.5)], VINO, 1.6, trazos="5 4")
    for d, v, c in ((0, 30, AZUL), (.4, 32, AZUL), (.1, 30.5, VINO)):
        punto(L, f(d, v), c, 5.5)
    L.txt(f(0, 30)[0] + 8, f(0, 30)[1] - 46, "usar siempre: 30", 13.5, AZUL, "start"); L.txt(f(.4, 32)[0], 40, "reparar siempre: 32", 13.5, AZUL); L.txt(f(.1, 30.5)[0] + 12, f(.1, 30.5)[1] + 12, "mezcla: 30,5", 14, VINO, "start", True)
    L.txt(x0 + 215, y0 + 36, "tope a las reparaciones descontadas, $D$", 13.5, GRIS); L.txt(20, 20, "valor desde B", 13.5, GRIS, "start")
    L.txt(545, 70, "con $D$ = 0,1", 14.5, VINO, "start", True); L.txt(545, 98, "$x(M$, usar$)$ = 0,5", 14.5, ancla="start"); L.txt(545, 124, "$x(M$, reparar$)$ = 0,1", 14.5, ancla="start"); L.txt(545, 156, "se repara 0,1 de cada 0,6\nvisitas a M: 1 de cada 6", 14, ancla="start")
    return L


# ------------------------------------------------------------------ Capítulo 8
def c08_rodante():
    L = Lienzo("c08_rodante", 760, 215, "El horizonte rodante: en cada época se planea una ventana, se aplica solo la primera decisión y la ventana avanza")
    x0, w, H = 130, 88, 3
    for k in range(7):
        L.txt(x0 + (k + .5) * w, 18, f"época {k}", 13, GRIS)
    for f in range(3):
        y = 38 + f * 48
        L.txt(x0 - 14, y + 17, f"en la época {f}", 13.5, ancla="end")
        for k in range(f):
            L.caja(x0 + k * w + 3, y, w - 6, 34, "aplicada", GRIS, 12.5, tinta=GRIS)
        L.caja(x0 + f * w + 3, y, w - 6, 34, "se aplica", VERDE, 13, fondo=VERDE, tinta="#fff", negrita=True)
        for k in range(f + 1, f + H):
            L.caja(x0 + k * w + 3, y, w - 6, 34, "se planea", AZUL, 13, trazos="4 3")
        L.txt(x0 + (f + H) * w + 12, y + 17, "+ $ĝ$", 16, DORADO, "start")
    L.txt(400, 194, "ventana de $H$ = 3 épocas; $ĝ$ resume lo que vale seguir después de la ventana", 13.5, GRIS)
    return L


def c08_ventana():
    L = Lienzo("c08_ventana", 760, 200, "La bicicleta mala con ventana de una y de dos semanas: con la segunda semana a la vista, conviene reparar")
    for x0, t, u, r, g, W in ((20, "ventana $H$ = 1, $ĝ$ = 0", "usar: 1 + 0,5 · 0 = 1", "reparar: −8 + 0,5 · 0 = −8", 0, "(0; 0)"), (400, "ventana $H$ = 2, $ĝ$ = 0", "usar: 1 + 0,5 · 1 = 1,5", "reparar: −8 + 0,5 · 22 = 3", 1, "(22; 1)")):
        L.txt(x0 + 170, 20, t, 14.5, negrita=True); L.nodo(x0 + 26, 92, "M", 24)
        L.caja(x0 + 110, 48, 232, 36, u, VERDE if not g else GRIS, 14.5, negrita=not g); L.caja(x0 + 110, 102, 232, 36, r, VERDE if g else GRIS, 14.5, negrita=bool(g))
        L.flecha(x0 + 50, 84, x0 + 106, 68, color=GRIS if g else VERDE, grueso=1.4 if g else 2.6); L.flecha(x0 + 50, 100, x0 + 106, 118, color=VERDE if g else GRIS, grueso=2.6 if g else 1.4)
        L.txt(x0 + 170, 162, f"valor de la semana siguiente: $W$ = {W}", 13.5, GRIS); L.txt(x0 + 170, 184, "repara, como la óptima" if g else "no repara: pierde 6 desde M", 14, VERDE if g else VINO)
    L.linea([(380, 12), (380, 190)], "#d9dbe3", 1.2)
    return L


def c08_rollout():
    L = Lienzo("c08_rollout", 760, 190, "El rollout prueba cada decisión hoy y supone que desde mañana se sigue la política base")
    L.nodo(45, 90, "M", 26)
    for y, a, r, s, v, q, g in ((45, "usar", "1", "M", 2, "1 + 0,5 · 2 = 2", 0), (135, "reparar", "−8", "B", 30, "−8 + 0,5 · 30 = 7", 1)):
        c = VERDE if g else GRIS
        L.flecha(45, 90, 143, y, color=c, r1=26, grueso=2.6 if g else 1.5); decision(L, 182, y, a, c); L.flecha(221, y, 300, y, f"$r$ = {r}", DORADO); L.nodo(324, y, s, 22)
        L.caja(368, y - 19, 208, 38, f"base desde mañana: {v}", AZUL, 14, trazos="4 3"); L.flecha(347, y, 364, y)
        L.txt(592, y, q, 15, c if g else TINTA, "start", bool(g))
    L.txt(182, 90, "hoy, todas", 13, GRIS); L.txt(472, 90, "política base: usar siempre", 13, AZUL); L.txt(592, 90, "gana reparar", 14, VERDE, "start")
    return L


def c08_simulacion():
    L = Lienzo("c08_simulacion", 760, 235, "Cuatro trayectorias de tres semanas que empiezan reparando y su promedio")
    y0, dy = 45, 40
    for k, s in enumerate(("semana 0", "semana 1", "semana 2", "retorno descontado")):
        L.txt((70, 230, 390, 580)[k], 16, s, 13, GRIS)
    for m, s in enumerate("BMBM"):
        y = y0 + m * dy; g = "8,5" if s == "B" else "3,25"
        L.nodo(70, y, "M", 16, tam=13); L.nodo(230, y, "B", 16, tam=13); L.nodo(390, y, s, 16, VINO if s == "M" else AZUL, tam=13)
        L.flecha(87, y, 212, y, "−8", GRIS, tam=12.5); L.flecha(247, y, 372, y, "22", GRIS, tam=12.5)
        L.txt(415, y, "22" if s == "B" else "1", 13, GRIS, "start")
        L.txt(580, y, f"−8 + 11 + {'5,5' if s == 'B' else '0,25'} = {g}", 14.5)
    L.linea([(490, 188), (680, 188)], GRIS, 1.2); L.txt(580, 206, "promedio $Q̂$ = 5,875", 15, VERDE, negrita=True)
    L.txt(230, 206, "reparar hoy, usar después", 13.5, GRIS)
    return L


def c08_crn():
    L = Lienzo("c08_crn", 760, 230, "La diferencia entre dos decisiones con las mismas demandas y con demandas distintas")
    def tabla(x, tit, d1, d2, g1, g2, dif, var, c):
        L.txt(x + 170, 18, tit, 14.5, c, negrita=True)
        for i, (nom, fila, col) in enumerate((("pedir 1", list(zip(d1, g1)), AZUL), ("pedir 2", list(zip(d2, g2)), DORADO))):
            y = 48 + i * 48; L.txt(x + 66, y + 17, nom, 13.5, col, "end")
            for k, (d, g) in enumerate(fila):
                L.caja(x + 76 + k * 88, y, 80, 36, f"dem. {d}: {n(g)}", col, 13)
        L.txt(x + 66, 162, "diferencia", 13.5, TINTA, "end")
        for k, v in enumerate(dif):
            L.txt(x + 116 + k * 88, 162, n(v), 17, c, negrita=True)
        L.txt(x + 180, 200, var, 14, c)
    tabla(10, "números comunes", (0, 1, 2), (0, 1, 2), (-2, 3, 3), (-4, 1, 6), (-2, -2, 3), "varianza de la diferencia: 5,56", VERDE)
    tabla(395, "independientes: 3 de las 9 parejas", (0, 1, 2), (2, 0, 1), (-2, 3, 3), (6, -4, 1), (8, -7, -2), "varianza con las 9 parejas: 22,22", VINO)
    L.linea([(384, 12), (384, 215)], "#d9dbe3", 1.2)
    return L


TODOS = [v for k, v in list(globals().items()) if k.startswith("c0") and callable(v)]
