"""Referencias de los laboratorios de decisión (_extra/ambientes/modelos.js), calculadas aparte con numpy y scipy.

Uso: node prueba_ambientes.mjs --exportar casos.json ; python referencias_ambientes.py casos.json referencias_ambientes.json
`casos.json` trae los datos de cada versión y unas políticas al azar; aquí se evalúan y se resuelven por otro camino:
sistemas de ecuaciones para las cadenas, programación lineal (scipy) para el promedio de largo plazo y para el tope, y
recursión hacia atrás escrita de nuevo para el embalse y la batería.
"""
import json
import sys

import numpy as np
from scipy.optimize import linprog


def apuestas(d, pols):
    G, p, ini = d["meta"], d["p"], d["inicial"]

    def valor(pol):
        A, b = np.eye(G + 1), np.zeros(G + 1)
        b[G] = 1
        for s in range(1, G):
            A[s, s + pol[s]] -= p
            A[s, s - pol[s]] -= 1 - p
        return np.linalg.solve(A, b)[ini]

    h = np.zeros(G + 1)
    h[G] = 1
    for _ in range(20000):                                    # iteración de valor
        n = h.copy()
        for s in range(1, G):
            n[s] = max(p * h[s + a] + (1 - p) * h[s - a] for a in range(1, min(s, G - s) + 1))
        if abs(n - h).max() < 1e-15:
            break
        h = n
    return [valor(x) for x in pols], h[ini]


def largo_plazo(P, r, ini):
    """Promedio de largo plazo desde ini: clases cerradas por alcanzabilidad y probabilidades de absorción."""
    n = len(P)
    alc = np.linalg.matrix_power((P > 0).astype(float) + np.eye(n), n) > 0
    cerradas, visto = [], set()
    for i in range(n):
        clase = [j for j in range(n) if alc[i, j] and alc[j, i]]
        if i not in visto and all(alc[j, i] for j in range(n) if alc[i, j]):
            cerradas.append(clase)
        visto.update(clase)
    g = np.zeros(n)
    for C in cerradas:
        Q = P[np.ix_(C, C)]
        A = np.vstack([Q.T - np.eye(len(C)), np.ones(len(C))])
        pi = np.linalg.lstsq(A, np.append(np.zeros(len(C)), 1), rcond=None)[0]
        g[C] = pi @ r[C]
    T = [i for i in range(n) if not any(i in C for C in cerradas)]
    if T:
        R = [j for j in range(n) if j not in T]
        g[T] = np.linalg.solve(np.eye(len(T)) - P[np.ix_(T, T)], P[np.ix_(T, R)] @ g[R])
    return g[ini]


def lp_promedio(P, r, factible):
    """max del promedio de largo plazo (cadena de una sola clase bajo la óptima): LP de frecuencias."""
    nA, n = len(P), len(P[0])
    pares = [(s, a) for s in range(n) for a in range(nA) if factible(s, a)]
    A = np.zeros((n + 1, len(pares)))
    for k, (s, a) in enumerate(pares):
        A[s, k] += 1
        A[:n, k] -= P[a][s]
        A[n, k] = 1
    res = linprog([-r[s][a] for s, a in pares], A_eq=A, b_eq=np.append(np.zeros(n), 1), method="highs")
    return -res.fun


def ferreteria(d, pols):
    C, dem = d["capacidad"], d["demanda"]
    n = C + 1
    P, c = np.zeros((n, n, n)), np.full((n, n), np.nan)
    for s in range(n):
        for a in range(n - s):
            y = s + a
            c[s, a] = d["compra"] * a + d["flete"] * (a > 0) + sum(q * (d["bodega"] * max(y - x, 0) + d["faltante"] * max(x - y, 0)) for x, q in enumerate(dem))
            for x, q in enumerate(dem):
                P[a, s, max(y - x, 0)] += q
    vals = [largo_plazo(np.array([P[a][s] for s, a in enumerate(x)]), np.array([c[s, a] for s, a in enumerate(x)]), d["inicial"]) for x in pols]
    return vals, -lp_promedio(P, -c, lambda s, a: s + a <= C)


def embalse(d, pols):
    C, T = d["capacidad"], len(d["precios"])

    def resolver(pol=None):
        V = {s: d["valorFinal"] * s for s in range(C + 1)}
        for t in reversed(range(T)):
            ap = d["lluvia"] if t < d["semanasLluvia"] else d["seca"]
            q = lambda s, a: d["precios"][t] * a + sum(p * V[min(s - a + i, C)] for i, p in enumerate(ap))
            V = {s: (q(s, pol[t][s]) if pol else max(q(s, a) for a in range(s + 1))) for s in range(C + 1)}
        return V[d["inicial"]]
    return [resolver(x) for x in pols], resolver()


def transformador(d, pols):
    g = d["gamma"]
    PO = np.array(d["deterioro"] + [[0, 0, 0, 1]], float)
    r = np.array([[u, -d["mantenimiento"]] for u in d["utilidades"]] + [[0, -d["reparacion"]]], float)
    e0 = np.eye(4)[0]
    vals = []
    for q in pols:
        m = np.array(list(q) + [1.0])
        P = (1 - m)[:, None] * PO + m[:, None] * e0
        V = np.linalg.solve(np.eye(4) - g * P, (1 - m) * r[:, 0] + m * r[:, 1])[0]
        F = np.linalg.solve(np.eye(4) - g * P, np.eye(4)[3])[0]
        vals.append([V, F])
    pares = [(s, a) for s in range(4) for a in range(2) if not (s == 3 and a == 0)]
    A = np.array([[(s == j) - g * (PO[s, j] if a == 0 else e0[j]) for s, a in pares] for j in range(4)])
    res = linprog([-r[s, a] for s, a in pares], A_eq=A, b_eq=e0, A_ub=[[float(s == 3) for s, a in pares]], b_ub=[d["tope"]], method="highs")
    return vals, -res.fun


def bateria(d, pols):
    C, q, ef = d["capacidad"], d["persistencia"], d["eficiencia"]
    P = [[q, 1 - q, 0], [(1 - q) / 2, q, (1 - q) / 2], [0, 1 - q, q]]

    def resolver(pol=None):
        V = np.zeros((C + 1, 3))
        for t in reversed(range(24)):
            N = np.zeros_like(V)
            for c in range(C + 1):
                for k in range(3):
                    p = d["perfil"][t] + (k - 1) * d["amplitud"]
                    val = {m: (-p if m == 1 else ef * p if m == -1 else 0) + sum(P[k][j] * V[c + m, j] for j in range(3)) for m in (-1, 0, 1) if 0 <= c + m <= C}
                    if pol:
                        f = t // 8
                        m = -1 if c > 0 and p >= pol["venta"][f] else 1 if c < C and p <= pol["compra"][f] else 0
                        N[c, k] = val[m]
                    else:
                        N[c, k] = max(val.values())
            V = N
        return V[d["inicial"], 1]
    return [resolver(x) for x in pols], resolver()


def maquina(d, pols):
    P = np.zeros((3, 4, 4))
    for s in range(3):
        for a in range(2):
            P[a, s, s], P[a, s, s + 1] = 1 - d["avance"][s][a], d["avance"][s][a]
    P[0, 3, 3] = P[1, 3, 3] = 1
    for s in range(4):
        P[2, s, 0] += d["arreglo"]
        P[2, s, s] += 1 - d["arreglo"]
    u = np.array(d["utilidad"], float)
    vals = [largo_plazo(np.array([P[a][s] for s, a in enumerate(x)]), np.array([u[s, a] for s, a in enumerate(x)]), 0) for x in pols]
    return vals, lp_promedio(P, u, lambda s, a: True)


def robot(d, pols):
    plano = ["......C", ".##.##.", ".......", ".......", "S~~~~~E"]
    F, C = 5, 7
    dirs = [(-1, 0), (0, 1), (1, 0), (0, -1)]
    libres = [(i, j) for i in range(F) for j in range(C) if plano[i][j] not in "#~E"]
    ind = {x: k for k, x in enumerate(libres)}

    def res(x, a):
        for p, b in ((1 - d["desliz"], a), (d["desliz"] / 2, (a + 1) % 4), (d["desliz"] / 2, (a - 1) % 4)):
            i, j = x[0] + dirs[b][0], x[1] + dirs[b][1]
            if not (0 <= i < F and 0 <= j < C) or plano[i][j] == "#":
                yield p, x, 1
            elif plano[i][j] == "~":
                yield p, (4, 0), 16
            else:
                yield p, (i, j), 1

    vals = []
    for pol in pols:                                          # minutos esperados sin el tope de 200
        A, b = np.eye(len(libres)), np.zeros(len(libres))
        for x in libres:
            for p, y, m in res(x, pol[x[0] * C + x[1]]):
                b[ind[x]] += p * m
                if y in ind:
                    A[ind[x], ind[y]] -= p
        vals.append(float(np.linalg.solve(A, b)[ind[(4, 0)]]))
    V = np.zeros(len(libres))
    for _ in range(20000):
        N = np.array([min(sum(p * (m + (V[ind[y]] if y in ind else 0)) for p, y, m in res(x, a)) for a in range(4)) for x in libres])
        if abs(N - V).max() < 1e-12:
            break
        V = N
    return vals, V[ind[(4, 0)]]


if __name__ == "__main__":
    casos = json.load(open(sys.argv[1], encoding="utf-8"))
    salida = []
    for c in casos:
        vals, opt = globals()[c["id"]](c["datos"], c["politicas"])
        salida.append({**c, "valores": np.array(vals, float).tolist(), "optimo": float(opt)})
    json.dump(salida, open(sys.argv[2], "w", encoding="utf-8"), ensure_ascii=False)
    print(len(salida), "casos")
