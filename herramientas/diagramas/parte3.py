"""parte3.py: diagramas de los capítulos 9 a 11 (aprendizaje por refuerzo)."""
from cifras import G, TD
from lienzo import AZUL, VINO, DORADO, VERDE, GRIS, TINTA, CLARO, Lienzo, n
from parte2 import decision


# ------------------------------------------------------------------ Capítulo 9
def c09_episodio():
    L = Lienzo("c09_episodio", 760, 235, "Un episodio de la bicicleta y sus retornos acumulados, que se calculan desde el final hacia el comienzo")
    X = [70, 270, 470, 670]
    for k, s in enumerate(("B", "B", "M", "fin")):
        L.nodo(X[k], 60, s, 25, GRIS if s == "fin" else AZUL, tam=14 if s == "fin" else 15); L.txt(X[k], 16, f"$s_{k}$", 15, GRIS)
        if k < 3:
            L.flecha(X[k] + 25, 60, X[k + 1] - 26, 60, f"$r_{k + 1}$ = {(22, 22, 6)[k]}", DORADO, tam=14.5)
    g = G([22, 22, 6]) + [0]
    t = ["22 + 0,5 · 25", "22 + 0,5 · 6", "6 + 0,5 · 0", ""]
    for k in range(4):
        L.caja(X[k] - 58, 118, 116, 54, f"$G_{k}$ = {n(g[k])}" + (f"\n{t[k]}" if t[k] else ""), VERDE if k < 3 else GRIS, 14)
        if k < 3:
            L.flecha(X[k + 1] - 60, 145, X[k] + 61, 145, color=TINTA, grueso=2)
    L.txt(370, 205, "arriba, el episodio, de izquierda a derecha; abajo, los $G_t$, de derecha a izquierda", 13.5, GRIS)
    return L


def c09_evaluacion():
    L = Lienzo("c09_evaluacion", 760, 215, "Evaluación Monte Carlo de primera visita: un retorno por episodio y por estado, y su promedio")
    for e, (est, gs, y) in enumerate((("BBM", ("34,5", "25", "6"), 45), ("BMM", ("26,5", "9", "6"), 120))):
        L.txt(12, y, f"episodio {e + 1}", 13.5, GRIS, "start")
        vistos = set()
        for k, s in enumerate(est + "f"):
            x = 115 + k * 92
            L.nodo(x, y, "fin" if s == "f" else s, 20, GRIS if s == "f" else AZUL if s == "B" else VINO, tam=12.5 if s == "f" else 14)
            if s != "f":
                L.flecha(x + 20, y, x + 71, y)
                primera = s not in vistos; vistos.add(s)
                c = AZUL if s == "B" else VINO
                L.txt(x, y + 34, gs[k], 14.5 if primera else 13.5, c if primera else "#a0a4ad", negrita=primera)
    L.flecha(425, 82, 468, 82)
    L.caja(478, 30, 268, 46, "$V̂(B)$ = (34,5 + 26,5)/2 = 30,5", AZUL, 14.5); L.caja(478, 98, 268, 46, "$V̂(M)$ = (6 + 9)/2 = 7,5", VINO, 14.5)
    L.txt(612, 170, "valores exactos: 32 y 8", 13.5, GRIS); L.txt(215, 192, "en negrita, el retorno de la primera visita; en gris, visitas repetidas", 13, GRIS)
    return L


def c09_control():
    L = Lienzo("c09_control", 760, 190, "El control Monte Carlo repite tres pasos: generar un episodio, actualizar los promedios y recalcular la parte voraz")
    d = [("generar un episodio", "con la política\n$ε$-voraz actual", AZUL), ("evaluar", "promediar los retornos\nen $Q̂(s, a)$", DORADO), ("mejorar", "parte voraz:\nargmáx$_a$ $Q̂(s, a)$", VERDE)]
    for k, (a, b, c) in enumerate(d):
        x = 40 + k * 250
        L.txt(x + 90, 22, a, 14, c, negrita=True); L.caja(x, 40, 180, 64, b, c, 14)
        if k < 2:
            L.flecha(x + 182, 72, x + 247, 72)
    L.linea([(630, 106), (630, 140), (130, 140), (130, 108)], GRIS, 1.6, True); L.txt(380, 160, "otro episodio, con la política mejorada", 13.5, GRIS)
    return L


def c09_voraz():
    L = Lienzo("c09_voraz", 760, 150, "La política épsilon-voraz con épsilon 0,2 y dos decisiones: la voraz se escoge con probabilidad 0,9 y la otra con 0,1")
    x, a, y = 150, 560, 60
    L.rect(x, y - 17, a * .8, 34, CLARO[VERDE], borde=VERDE); L.rect(x + a * .8, y - 17, a * .1, 34, CLARO[VERDE], borde=VERDE); L.rect(x + a * .9, y - 17, a * .1, 34, CLARO[VINO], borde=VINO)
    L.txt(x - 14, y - 9, "$Q̂(M$, usar$)$ = 6\n$Q̂(M$, reparar$)$ = 7", 13, ancla="end")
    L.txt(x + a * .4, y, "reparar, por ser la voraz: 1 − $ε$ = 0,8", 14, VERDE); L.txt(x + a * .85, y, "reparar", 12.5, VERDE); L.txt(x + a * .95, y, "usar", 12.5, VINO)
    L.linea([(x + a * .8, 30), (x + a * .8, 24), (x + a, 24), (x + a, 30)], GRIS, 1.2); L.txt(x + a * .9, 12, "sorteo: $ε$ = 0,2", 13, GRIS)
    L.linea([(x, 88), (x, 95), (x + a * .9 - 2, 95), (x + a * .9 - 2, 88)], VERDE, 1.4); L.txt(x + a * .45, 112, "reparar: 0,8 + 0,1 = 0,9", 14.5, VERDE, negrita=True)
    L.linea([(x + a * .9 + 2, 88), (x + a * .9 + 2, 95), (x + a, 95), (x + a, 88)], VINO, 1.4); L.txt(x + a * .95, 112, "usar: 0,1", 14.5, VINO, negrita=True)
    return L


def c09_td():
    L = Lienzo("c09_td", 760, 225, "Monte Carlo usa todo lo que falta del episodio; TD(0) usa un paso y la estimación del estado siguiente")
    X = [150, 300, 450, 600]
    for y, met in ((48, "Monte Carlo"), (142, "TD(0)")):
        L.txt(14, y, met, 14.5, negrita=True, ancla="start")
        for k, s in enumerate(("B", "B", "M", "fin")):
            usa = y < 100 or k < 2
            L.nodo(X[k], y, s, 21, (GRIS if s == "fin" else AZUL), tam=13 if s == "fin" else 14, opaco=1 if usa else .28)
            if k < 3:
                activo = y < 100 or k == 0
                L.flecha(X[k] + 21, y, X[k + 1] - 22, y, str((22, 22, 6)[k]) if activo else "", DORADO if activo else "#c9ccd3", grueso=2.2 if activo else 1.2, tam=14)
    L.txt(375, 92, "objetivo $G_0$ = 22 + 0,5 · 22 + 0,25 · 6 = 34,5; hay que esperar al final", 14, DORADO)
    L.txt(375, 186, "objetivo 22 + 0,5 · $V̂(B)$; se actualiza a la semana siguiente", 14, DORADO)
    L.txt(X[1] + 26, 122, "$V̂(B)$", 13.5, AZUL, "start")
    return L


def c09_td_pasos():
    L = Lienzo("c09_td_pasos", 760, 190, "Cuatro actualizaciones de TD(0) con paso 0,5 desde estimaciones en cero")
    d = [("B → B", "22 + 0,5·0 − 0", "B"), ("B → M", "22 + 0,5·0 − 11", "B"), ("M → fin", "6 + 0 − 0", "M"), ("B → M", "22 + 0,5·3 − 16,5", "B")]
    for k, (tr, cu, s) in enumerate(d):
        x = 10 + k * 188; c = AZUL if s == "B" else VINO; dl, v = TD[k]
        L.txt(x + 80, 20, tr, 14.5, c, negrita=True); L.caja(x, 36, 162, 92, f"$δ$ = {cu}\n= {n(dl)}\n$V̂({s})$ ← {n(v)}", c, 13.5)
        if k < 3:
            L.flecha(x + 163, 82, x + 186, 82)
    L.txt(285, 154, "episodio 1: B, B, M, fin", 13.5, GRIS); L.txt(655, 154, "episodio 2: B, M, …", 13.5, GRIS)
    L.linea([(562, 14), (562, 165)], "#d9dbe3", 1.2)
    return L


# ------------------------------------------------------------------ Capítulo 10
def c10_tablas():
    L = Lienzo("c10_tablas", 760, 185, "Con la tabla V* hace falta el modelo para decidir; con la tabla Q* basta mirar la fila del estado")
    L.txt(150, 18, "con $V$*", 14.5, negrita=True)
    L.matriz(50, 58, [["32"], ["8"]], ["B", "M"], 60, 34, {(0, 0): AZUL, (1, 0): AZUL}, 15, [""], False); L.flecha(116, 92, 146, 92)
    L.caja(152, 62, 178, 60, "$r(s, a)$ + 0,5 Σ $P · V$*\nhacen falta $r$ y $P$", VINO, 14); L.txt(180, 156, "sin modelo no se puede comparar", 13.5, VINO)
    L.linea([(365, 12), (365, 172)], "#d9dbe3", 1.2)
    L.txt(560, 18, "con $Q$*", 14.5, negrita=True)
    L.matriz(430, 58, [["32", "—"], ["5", "8"]], ["B", "M"], 66, 34, {(1, 0): AZUL, (1, 1): VERDE}, 15, ["usar", "reparar"], False); L.flecha(568, 109, 602, 109)
    L.caja(608, 88, 138, 42, "en M, reparar", VERDE, 14.5); L.txt(560, 156, "basta el máximo de la fila", 13.5, VERDE)
    return L


def _respaldo(nombre, titulo, metodo):
    L = Lienzo(nombre, 760, 190, titulo)
    L.nodo(45, 85, "B", 24); L.flecha(69, 85, 108, 85); decision(L, 142, 85, "usar", AZUL, 62)
    L.flecha(174, 85, 268, 85, "$r$ = 22", DORADO, tam=14.5); L.nodo(293, 85, "M", 24)
    usa = {"sarsa": (1, 0), "q": (0, 1), "esperado": (1, 1)}[metodo]
    for y, a, q, u, p in ((42, "usar", "4", usa[0], "0,1"), (128, "reparar", "6", usa[1], "0,9")):
        c = VERDE if u else "#c9ccd3"
        L.flecha(293, 85, 372, y, p if metodo == "esperado" else "", c, curva=.01 if y < 80 else -.01, r1=24, grueso=2.4 if u else 1.3); decision(L, 412, y, a, VERDE if u else GRIS)
        L.txt(462, y, f"$Q̂$ = {q}", 14.5, VERDE if u else GRIS, "start", bool(u))
    nota, ob, nu = {"sarsa": ("mañana explora: usar", "22 + 0,5 · 4 = 24", "22"), "q": ("toma el máximo de la fila", "22 + 0,5 · 6 = 25", "22,5"), "esperado": ("promedia con la política", "22 + 0,5 · 5,8 = 24,9", "22,45")}[metodo]
    L.txt(412, 170, nota, 13.5, VERDE); L.txt(150, 170, "transición observada", 13.5, GRIS)
    L.flecha(530, 85, 562, 85); L.caja(568, 48, 184, 74, f"objetivo\n{ob}\n$Q̂(B$, usar$)$: 20 → {nu}", VERDE, 14)
    return L


def c10_sarsa():
    return _respaldo("c10_sarsa", "La actualización de SARSA usa el valor de la decisión que de verdad se toma mañana", "sarsa")


def c10_qlearning():
    return _respaldo("c10_qlearning", "La actualización de Q-learning usa el mayor valor de la fila del estado siguiente", "q")


def c10_esperado():
    return _respaldo("c10_esperado", "La actualización de SARSA esperado usa el promedio de la fila según la política épsilon-voraz", "esperado")


def c10_pasos():
    L = Lienzo("c10_pasos", 760, 220, "El peso de cada objetivo en la estimación con paso 1/n y con paso constante 0,5")
    for x, tit, w, r, c in ((60, "paso $α_n$ = 1/$n$", (1 / 3,) * 3, "(10 + 20 + 12)/3 = 14", AZUL), (430, "paso constante $α$ = 0,5", (.125, .25, .5), "0,125 · 10 + 0,25 · 20 + 0,5 · 12 = 12,25", VINO)):
        L.txt(x + 135, 18, tit, 14.5, c, negrita=True)
        for k, (v, y) in enumerate(zip(w, (10, 20, 12))):
            xx = x + 10 + k * 88
            L.rect(xx, 140 - v * 165, 62, v * 165, c); L.txt(xx + 31, 140 - v * 165 - 10, n(v, 3), 13.5); L.txt(xx + 31, 154, f"objetivo {y}", 13, GRIS)
        L.linea([(x, 140), (x + 262, 140)], GRIS, 1.2); L.txt(x + 135, 188, r, 14.5, c)
    L.linea([(380, 12), (380, 205)], "#d9dbe3", 1.2)
    return L


# ------------------------------------------------------------------ Capítulo 11
def c11_sesgo():
    L = Lienzo("c11_sesgo", 760, 215, "Dos opciones que valen 10 y cuatro pares de estimaciones igual de probables: el máximo promedia 11")
    f = lambda v: 160 - (v - 6) * 18
    for k, (a, b) in enumerate(((8, 8), (8, 12), (12, 8), (12, 12))):
        x = 50 + k * 128
        for j, v in enumerate((a, b)):
            m = v == max(a, b) and (j == 0 or a != b)
            L.rect(x + j * 40, f(v), 32, 160 - f(v), VINO if m else CLARO[GRIS], borde=None if m else GRIS); L.txt(x + 16 + j * 40, f(v) - 9, str(v), 13, VINO if m else GRIS, negrita=m); L.txt(x + 16 + j * 40, 172, ("$X_1$", "$X_2$")[j], 13, GRIS)
        L.txt(x + 36, 196, f"máx = {max(a, b)}", 14, VINO)
    L.linea([(38, f(10)), (538, f(10))], VERDE, 1.6, trazos="6 4"); L.linea([(38, 160), (538, 160)], GRIS, 1.2)
    L.txt(556, f(10), "valor verdadero de\nlas dos: 10", 14, VERDE, "start"); L.txt(556, 150, "promedio del máximo:\n(8 + 12 + 12 + 12)/4 = 11", 14, VINO, "start", True)
    return L


def c11_doble():
    L = Lienzo("c11_doble", 760, 200, "El estimador doble: las estimaciones A escogen la opción y las estimaciones B le ponen el valor")
    L.txt(90, 20, "estimaciones A", 14, AZUL, negrita=True); L.matriz(35, 40, [["8", "12"]], None, 55, 36, {(0, 1): AZUL}, 16); L.txt(90, 94, "$X_1^A$, $X_2^A$", 13.5, GRIS)
    L.txt(90, 124, "estimaciones B", 14, DORADO, negrita=True); L.matriz(35, 144, [["12", "8"]], None, 55, 36, {(0, 1): DORADO}, 16)
    L.flecha(156, 58, 226, 58); L.caja(232, 36, 150, 44, "A escoge: opción 2", AZUL, 14)
    L.flecha(307, 82, 307, 136); L.flecha(156, 162, 226, 162); L.caja(232, 140, 150, 44, "B la califica: 8", DORADO, 14)
    L.flecha(384, 162, 450, 162); L.txt(460, 150, "estimación de esta vez: 8", 14.5, DORADO, "start", True); L.txt(460, 174, "promedio de todos los casos: 10", 13, VERDE, "start")
    L.flecha(384, 58, 450, 58, trazos="4 4"); L.txt(460, 46, "con las mismas estimaciones: 12", 14.5, VINO, "start"); L.txt(460, 70, "promedio de todos los casos: 11", 13, VINO, "start")
    return L


def c11_doble_q():
    L = Lienzo("c11_doble_q", 760, 205, "Una actualización de Double Q-learning: la tabla A escoge la decisión de mañana y la tabla B la califica")
    L.nodo(38, 95, "B", 22); L.flecha(60, 95, 132, 95, "22", DORADO, tam=14.5); L.nodo(156, 95, "M", 22); L.txt(96, 134, "transición", 13, GRIS)
    for y, s, v, c in ((32, "$Q_A(M, ·)$", ["4", "6"], AZUL), (122, "$Q_B(M, ·)$", ["5", "3"], DORADO)):
        L.flecha(156, 95, 268, y + 17, color=GRIS, r1=22); L.txt(309, y - 14, "usar", 12.5, GRIS); L.txt(371, y - 14, "reparar", 12.5, GRIS)
        L.matriz(278, y, [v], None, 62, 34, {(0, 1): c}, 16, paren=False); L.txt(340, y + 48, s, 14, c)
    L.flecha(406, 49, 438, 49, color=AZUL); L.caja(444, 30, 130, 38, "A escoge reparar", AZUL, 13.5); L.flecha(406, 139, 438, 139, color=DORADO); L.caja(444, 120, 130, 38, "B dice: vale 3", DORADO, 13.5); L.flecha(509, 70, 509, 117)
    L.flecha(576, 139, 598, 139); L.caja(602, 98, 152, 74, "objetivo\n22 + 0,5 · 3 = 23,5\n$Q_A$: 20 → 21,75", VERDE, 14); L.txt(678, 46, "$Q$-learning usaría 6:\n20 → 22,5", 13.5, VINO)
    return L


def pasillo(L, y, X):
    for k, x in enumerate(X, 1):
        L.caja(x - 32, y - 24, 64, 48, str(k) if k < 3 else "3\nmeta", VERDE if k == 3 else AZUL, 14.5, negrita=True)


def c11_retornos():
    L = Lienzo("c11_retornos", 760, 215, "Un pasillo de tres casillas: con un bono por avanzar, dar una vuelta paga más que ir directo")
    X = [70, 200, 330]
    pasillo(L, 90, X)
    for k in range(2):
        L.flecha(X[k] + 33, 80, X[k + 1] - 33, 80, "+1", DORADO, tam=14.5)
    L.flecha(X[1] - 33, 102, X[0] + 33, 102, "0", GRIS, tam=14)
    L.txt(200, 160, "avanzar da un bono de 1; retroceder no cuesta;\nllegar a la meta da 10", 13.5, GRIS)
    for y, c, t, v, col in ((60, "1 → 2 → 3", "10 + 1 + 1", "12", AZUL), (125, "1 → 2 → 1 → 2 → 3", "10 + 1 + 0 + 1 + 1", "13", VINO)):
        L.txt(415, y - 16, c, 14.5, col, "start", True); L.txt(415, y + 9, t, 14, TINTA, "start"); L.caja(640, y - 23, 70, 40, v, col, 17, negrita=True)
    L.txt(560, 178, "cada vuelta suma 1 y conviene aplazar la llegada", 13.5, VINO)
    return L


def c11_potencial():
    L = Lienzo("c11_potencial", 760, 215, "El mismo pasillo con un potencial: lo que se gana al avanzar se devuelve al retroceder")
    X = [70, 200, 330]
    pasillo(L, 90, X)
    for k in range(2):
        L.flecha(X[k] + 33, 80, X[k + 1] - 33, 80, "+1", DORADO, tam=14.5)
    L.flecha(X[1] - 33, 102, X[0] + 33, 102, "−1", VINO, tam=14.5)
    for x, v in zip(X, ("−2", "−1", "0")):
        L.txt(x, 44, f"$Φ$ = {v}", 14.5, VERDE)
    L.txt(200, 160, "$F = Φ(s′) − Φ(s)$, con $γ$ = 1;\nllegar a la meta da 10", 13.5, GRIS)
    for y, c, t, col in ((60, "1 → 2 → 3", "10 + 1 + 1", AZUL), (125, "1 → 2 → 1 → 2 → 3", "10 + 1 − 1 + 1 + 1", AZUL)):
        L.txt(415, y - 16, c, 14.5, col, "start", True); L.txt(415, y + 9, t, 14, TINTA, "start"); L.caja(640, y - 23, 70, 40, "12", col, 17, negrita=True)
    L.txt(560, 178, "los dos caminos suben lo mismo: $G$ − $Φ$(1) = 10 + 2", 13.5, VERDE)
    return L


TODOS = [v for k, v in list(globals().items()) if k[:3] in ("c09", "c10", "c11") and callable(v)]
