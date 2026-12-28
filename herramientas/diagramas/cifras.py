"""cifras.py: las cuentas de los ejemplos pequeños de los capítulos.

Cada bloque calcula con numpy las cantidades de un ejemplo y las compara con las que aparecen en el texto. Los
diagramas toman de aquí los números que muestran. Se corre con `python3 cifras.py`; un error detiene el programa.
"""
import itertools
import numpy as np

comprobadas = 0


def igual(calculado, escrito, tolerancia=1e-9):
    global comprobadas
    a, b = np.asarray(calculado, float), np.asarray(escrito, float)
    assert a.shape == b.shape and np.all(np.abs(a - b) <= tolerancia), (calculado, escrito)
    comprobadas += a.size


# --- La impresora (capítulos 1 a 3): F funciona, D dañada -------------------------------------------------
P = np.array([[0.8, 0.2], [0.6, 0.4]])
P2 = P @ P
igual(P2, [[0.76, 0.24], [0.72, 0.28]])
igual([0.8 * 0.2, 0.2 * 0.4], [0.16, 0.08])
PI = [np.array([1.0, 0.0])]
for _ in range(3):
    PI.append(PI[-1] @ P)
igual(PI, [[1, 0], [0.8, 0.2], [0.76, 0.24], [0.752, 0.248]])
# Dos días dañada seguidos: la reparación que depende de cuántos días lleva dañada
estac = np.array([0.75, 0.25])
igual(estac @ P, estac)
igual([0.75 * 0.8, 0.25 * 0.6, 0.75 * 0.2, 0.25 * 0.4], [0.6, 0.15, 0.15, 0.1])
igual(estac @ [0, 40], 10)
# Ciclo de dos estados
C2 = np.array([[0, 1], [1, 0.0]])
igual([0.5, 0.5] @ C2, [0.5, 0.5])
# Una clase transitoria y dos estados absorbentes
P3 = np.array([[0, 0.5, 0.5], [0, 1, 0], [0, 0, 1.0]])
for a in (0, 0.3, 1):
    igual([0, a, 1 - a] @ P3, [0, a, 1 - a])
# Nacimiento y muerte con tres estados
NM = np.array([[0.6, 0.4, 0], [0.2, 0.6, 0.2], [0, 0.4, 0.6]])
igual(np.array([0.25, 0.5, 0.25]) @ NM, [0.25, 0.5, 0.25])
igual([0.25 * 0.4, 0.5 * 0.2, 0.5 * 0.2, 0.25 * 0.4], [0.1] * 4)
# Primera pasada
m_FD = 1 / (1 - 0.8)
m_DD = 1 + 0.6 * m_FD
m_DF = 1 / (1 - 0.4)
m_FF = 1 + 0.2 * m_DF
igual([m_FD, m_DD, 1 / 0.25], [5, 4, 4])
igual([m_FF, 1 / 0.75], [4 / 3, 4 / 3])
PT = [0.2 * 0.8 ** (k - 1) for k in range(1, 13)]
igual(PT[:4], [0.2, 0.16, 0.128, 0.1024])
igual([0.8 ** 3, 1 - sum(PT[:3])], [0.512, 0.512])
M2 = np.eye(2) + P + P2
igual(M2, [[2.56, 0.44], [1.32, 1.68]])
igual(M2[0] @ [0, 40], 17.6)

# --- El trámite (capítulo 4): R en revisión, C en corrección; A aprobado, X rechazado ----------------------
Q = np.array([[0, 0.4], [0.5, 0]])
R = np.array([[0.5, 0.1], [0.3, 0.2]])
igual(Q.sum(1) + R.sum(1), [1, 1])
N = np.linalg.inv(np.eye(2) - Q)
igual(N, [[1.25, 0.5], [0.625, 1.25]])
igual(Q @ Q, [[0.2, 0], [0, 0.2]])
igual(np.eye(2) + Q + Q @ Q, [[1.2, 0.4], [0.5, 1.2]])
t = N.sum(1)
igual(t, [1.75, 1.875])
B = N @ R
igual(B, [[0.775, 0.225], [0.6875, 0.3125]])
igual(N @ [20, 10], [30, 25])
SOBREVIVE = [np.linalg.matrix_power(Q, k).sum(1)[0] for k in range(8)]
igual(SOBREVIVE[:5], [1, 0.4, 0.2, 0.08, 0.04])
PT4 = [SOBREVIVE[k - 1] - SOBREVIVE[k] for k in range(1, 8)]
igual(PT4[:4], [0.6, 0.2, 0.12, 0.04])
seg = (2 * N - np.eye(2)) @ t
igual(seg, [4.5, 5])
igual(seg - t ** 2, [1.4375, 1.484375])
igual(np.sqrt(1.4375), 1.199, 5e-4)
igual([1.4375, 1.75 ** 2], [1.4375, 3.0625])

# --- La bicicleta (capítulos 5 a 8 y 10): estados B y M; usar u, reparar r -----------------------------------
r_B, r_Mu, r_Mr = 22, 1, -8


def q_bici(V, g):
    """Valores de usar en B, usar en M y reparar en M cuando mañana vale V = (V(B), V(M))."""
    return np.array([r_B + g * (0.5 * V[0] + 0.5 * V[1]), r_Mu + g * V[1], r_Mr + g * V[0]])


def T(V, g=0.5):
    q = q_bici(V, g)
    return np.array([q[0], max(q[1], q[2])])


# Tres semanas, sin descuento
V4 = np.zeros(2)
V3, V2_, V1 = T(V4, 1), T(T(V4, 1), 1), T(T(T(V4, 1), 1), 1)
igual([V3, V2_, V1], [[22, 1], [33.5, 14], [45.75, 25.5]])
igual(q_bici(V4, 1), [22, 1, -8]); igual(q_bici(V3, 1), [33.5, 2, 14]); igual(q_bici(V2_, 1), [45.75, 15, 25.5])
U = np.zeros(2); US = []
for _ in range(3):
    q = q_bici(U, 1); U = q[:2]; US.append(U)
igual(US, [[22, 1], [33.5, 2], [39.75, 3]])
# Todas las políticas de tres semanas: en M se decide 3 veces, 2^3 = 8
mejores = []
for pol in itertools.product((1, 2), repeat=3):
    V = np.zeros(2)
    for a in reversed(pol):
        q = q_bici(V, 1); V = np.array([q[0], q[a]])
    mejores.append((V[1], V[0], pol))
igual(len(mejores), 8); igual(max(mejores)[:2], [25.5, 45.75]); assert max(mejores)[2] == (2, 2, 1)
# Con descuento 0,5
igual([22 * sum(0.5 ** k for k in range(200)), 22 / 0.5], [44, 44])
igual([0.5 ** k for k in range(5)], [1, 0.5, 0.25, 0.125, 0.0625])
Pu = np.array([[0.5, 0.5], [0, 1]]); Pr = np.array([[0.5, 0.5], [1, 0]])
Vu = np.linalg.solve(np.eye(2) - 0.5 * Pu, [22, 1]); Vr = np.linalg.solve(np.eye(2) - 0.5 * Pr, [22, -8])
igual(Vu, [30, 2]); igual(Vr, [32, 8]); igual(T(Vr), Vr)
igual(q_bici(Vr, 0.5), [32, 5, 8]); igual(q_bici(Vu, 0.5), [30, 2, 7])
igual(T([0, 0]), [22, 1]); igual(T([10, 4]), [25.5, 3])
VS = [np.zeros(2)]
for _ in range(12):
    VS.append(T(VS[-1]))
igual(VS[:4], [[0, 0], [22, 1], [27.75, 3], [29.6875, 5.875]])
igual([np.abs(v - Vr).max() for v in VS[:4]], [32, 10, 5, 2.3125])
# Programa lineal: vértice, dual y tope a las reparaciones
igual([0.75 * 32 - 0.25 * 8, 8 - 0.5 * 32, 0.5 * 8], [22, -8, 4])
A = np.array([[0.75, 0, -0.5], [-0.25, 0.5, 1]])       # columnas x(B,u), x(M,u), x(M,r); filas B y M


def dual(xr):
    xB, xu = np.linalg.solve(A[:, :2], np.array([1, 0]) - A[:, 2] * xr)
    return np.array([xB, xu, xr])


igual(dual(0.4), [1.6, 0, 0.4]); igual(dual(0.4) @ [22, 1, -8], 32); igual(dual(0.4).sum(), 2)
igual(dual(0), [4 / 3, 2 / 3, 0]); igual(dual(0) @ [22, 1, -8], 30)
igual(dual(0.1), [1.4, 0.5, 0.1]); igual(dual(0.1) @ [22, 1, -8], 30.5); igual(0.1 / 0.6, 1 / 6)
# Horizonte rodante y rollout
igual(q_bici([22, 1], 0.5)[1:], [1.5, 3])
igual([2 * 0.5 / 0.5 * 32, 2 * 0.25 / 0.5 * 32], [64, 32])
igual(Vr - Vu, [2, 6])
RUTAS = {"B": -8 + 0.5 * 22 + 0.25 * 22, "M": -8 + 0.5 * 22 + 0.25 * 1}
igual([RUTAS["B"], RUTAS["M"], 1 + 0.5 + 0.25], [8.5, 3.25, 1.75])
igual((8.5 + 3.25 + 8.5 + 3.25) / 4, 5.875)
igual([7 - 5.875, 2 - 1.75], [1.125, 0.25])
# Números comunes: pedir 1 o 2 unidades, demanda 0, 1 o 2 igual de probable; costo 2, precio 5
g1, g2 = [5 * min(1, d) - 2 for d in range(3)], [5 * min(2, d) - 4 for d in range(3)]
igual([g1, g2], [[-2, 3, 3], [-4, 1, 6]])
dif = np.subtract(g2, g1)
igual(dif, [-2, -2, 3])
igual([np.var(dif), np.var(g1) + np.var(g2)], [50 / 9, 200 / 9])
igual([50 / 9, 200 / 9], [5.56, 22.22], 0.005)
igual([g2[2] - g1[0], g2[0] - g1[1], g2[1] - g1[2]], [8, -7, -2])

# --- La bicicleta que se retira (capítulo 9): en M gana 6 y con probabilidad 0,5 se retira ------------------
V9 = np.linalg.solve(np.eye(2) - 0.5 * np.array([[0.5, 0.5], [0, 0.5]]), [22, 6])
igual(V9, [32, 8])


def G(rs, g=0.5):
    sale = [0.0]
    for r in reversed(rs):
        sale.append(r + g * sale[-1])
    return sale[:0:-1]


igual(G([22, 22, 6]), [34.5, 25, 6]); igual(G([22, 6, 6]), [26.5, 9, 6])
igual([(34.5 + 26.5) / 2, (6 + 9) / 2], [30.5, 7.5])
igual([(34.5 + 25 + 26.5) / 3, (6 + 9 + 6) / 3], [28.67, 7], 0.005)
igual(34.5 + 0.5 * (26.5 - 34.5), 30.5)
V, TD = {"B": 0, "M": 0, "fin": 0}, []
for s, r, s2 in [("B", 22, "B"), ("B", 22, "M"), ("M", 6, "fin"), ("B", 22, "M")]:
    d = r + 0.5 * V[s2] - V[s]; V[s] += 0.5 * d; TD.append((d, V[s]))
igual(TD, [[22, 11], [11, 16.5], [6, 3], [7, 20]])
igual([1 - 0.2 + 0.2 / 2, 0.2 / 2], [0.9, 0.1])

# --- Actualizaciones de Q (capítulos 10 y 11): Q(B,u) = 20, Q(M,u) = 4, Q(M,r) = 6; se observa (B, u, 22, M) ---
for siguiente, objetivo, nuevo in [(4, 24, 22), (6, 25, 22.5), (0.9 * 6 + 0.1 * 4, 24.9, 22.45)]:
    igual([22 + 0.5 * siguiente, 20 + 0.5 * (22 + 0.5 * siguiente - 20)], [objetivo, nuevo])
igual(0.9 * 6 + 0.1 * 4, 5.8)
igual([22 + 0.5 * (0.5 * 32 + 0.5 * 8), 32 * 0.5 + 8 * 0.5], [32, 20])
c, u = [0.0], [0.0]
for k, y in enumerate([10, 20, 12], 1):
    c.append(c[-1] + 0.5 * (y - c[-1])); u.append(u[-1] + (y - u[-1]) / k)
igual(c[1:], [5, 12.5, 12.25]); igual(u[1:], [10, 15, 14])
igual([0.125 * 10 + 0.25 * 20 + 0.5 * 12], [12.25])
CASOS = list(itertools.product((8, 12), repeat=2))
igual([np.mean([max(x) for x in CASOS]), np.mean([b for a in CASOS for b in (8, 12)])], [11, 10])
igual([22 + 0.5 * 3, 20 + 0.5 * (23.5 - 20)], [23.5, 21.75])
# Pasillo de tres casillas con premio 10 en la meta, sin descuento
PHI = {1: -2, 2: -1, 3: 0}


def camino(cs):
    pares = list(zip(cs, cs[1:]))
    return [10, 10 + sum(b > a for a, b in pares), 10 + sum(PHI[b] - PHI[a] for a, b in pares)]


igual(camino([1, 2, 3]), [10, 12, 12]); igual(camino([1, 2, 1, 2, 3]), [10, 13, 12])

# Ejemplos sin diagrama: retorno truncado y exploración que se reduce con las visitas
igual([22 * 0.5 ** 5 / 0.5, 22 * 0.5 ** 10 / 0.5], [1.38, 0.04], 0.006)
igual([0.5 / 1, 0.5 / 10, 0.5 / 100], [0.5, 0.05, 0.005])
# Dual con pesos (1; 1), y un retorno del control Monte Carlo
X11 = np.linalg.solve([[0.75, -0.5], [-0.25, 1]], [1, 1])
igual(X11, [2.4, 1.6]); igual([22 * X11[0] - 8 * X11[1]], [40])
igual([6 + 0.5 * 6, 6 + (9 - 6) / 2], [9, 7.5])

if __name__ == "__main__":
    print(f"{comprobadas} cifras comprobadas")
