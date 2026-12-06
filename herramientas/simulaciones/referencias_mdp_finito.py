"""Corre las funciones del cuaderno del capítulo 5 (induccion_hacia_atras, evaluar_politica, simular_venta,
matrices_embalse, simular_embalse y modelo_vuelo) sobre modelos al azar y sobre los tres ejemplos con otros datos,
para comparar con mdp.js. Las simulaciones usan listas fijas de uniformes.
Uso: python referencias_mdp_finito.py <cuaderno del capítulo 5> <salida.json>"""
import ast, json, sys
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
codigo = '\n'.join(''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code')
arbol = ast.parse(codigo)
FUNCIONES = {'induccion_hacia_atras', 'evaluar_politica', 'simular_venta', 'matrices_embalse', 'simular_embalse', 'modelo_vuelo'}
piezas = [n for n in arbol.body if isinstance(n, ast.FunctionDef) and n.name in FUNCIONES]


class AzarFijo:
    """np.random con una lista de uniformes: choice hace lo que numpy por dentro (searchsorted sobre la fila acumulada)."""
    def __init__(self, lista): self.lista, self.k = lista, 0
    def random(self):
        u = self.lista[self.k]; self.k += 1; return u
    def choice(self, a, p):
        cdf = np.cumsum(p); cdf = cdf / cdf[-1]
        opciones = np.arange(a) if np.isscalar(a) else np.asarray(a)
        return opciones[int(np.searchsorted(cdf, self.random(), side='right'))]


class NumpyFijo:
    def __init__(self, azar): self.random = azar
    def __getattr__(self, nombre): return getattr(np, nombre)


g = {'np': np}
exec(compile(ast.Module(body=piezas, type_ignores=[]), 'capitulo5', 'exec'), g)
assert all(x in g for x in FUNCIONES)
rng = np.random.default_rng(20261206)
lista = lambda a: np.where(np.isnan(a), None, a).tolist() if isinstance(a, np.ndarray) else a


def resolver(matrices, retornos, contorno, gamma=1.0):
    V, pol, Q = g['induccion_hacia_atras'](matrices, retornos, contorno, gamma)
    return {'V': V.tolist(), 'pol': pol.tolist(), 'Q': lista(Q)}


# 1. Modelos al azar: matrices que cambian con la época, decisiones no factibles y descuento
azar_mdp = []
for caso in range(250):
    T, S, A = int(rng.integers(1, 7)), int(rng.integers(2, 6)), int(rng.integers(2, 4))
    gamma = float(rng.choice([1.0, rng.uniform(0.5, 1.0)]))
    matrices = []
    for t in range(T):
        porA = []
        for a in range(A):
            P = rng.random((S, S)) * (rng.random((S, S)) < 0.6)
            if caso % 3 == 0: P = np.round(P * 10)
            for s in range(S):
                if P[s].sum() == 0: P[s, rng.integers(S)] = 1
            porA.append(P / P.sum(axis=1, keepdims=True))
        matrices.append(porA)
    retornos = np.round(rng.normal(0, 10, (T, S, A)), int(rng.integers(0, 3)))
    if caso % 5 == 0: retornos = np.round(retornos)          # empates entre decisiones
    for t in range(T):
        for s in range(S):
            for a in range(1, A):
                if rng.random() < 0.25: retornos[t, s, a] = np.nan
    contorno = np.round(rng.normal(0, 10, S), 1)
    x = {'matrices': [[P.tolist() for P in porA] for porA in matrices], 'retornos': lista(retornos), 'contorno': contorno.tolist(), 'gamma': gamma}
    x.update(resolver(matrices, retornos, contorno, gamma))
    politica = np.zeros((T, S), dtype=int)
    for t in range(T):
        for s in range(S):
            factibles = [a for a in range(A) if not np.isnan(retornos[t, s, a])]
            politica[t, s] = rng.choice(factibles)
    x['politica'] = politica.tolist()
    x['V_pol'] = g['evaluar_politica'](matrices, retornos, contorno, politica, gamma).tolist()
    azar_mdp.append(x)

# 2. La máquina usada con otros datos, armada como en el cuaderno
ventas = []
for caso in range(120):
    probs = rng.dirichlet(np.ones(3)) if caso % 3 else np.round(rng.dirichlet(np.ones(3)) * 20) / 20
    probs = probs / probs.sum()
    costo = float(rng.choice([0.3, round(float(rng.uniform(0, 2)), 2)]))
    chatarra = float(rng.choice([5.0, round(float(rng.uniform(0, 12)), 1)]))
    semanas = int(rng.integers(1, 21))
    ofertas = [6.0, 8.0, 10.0]
    retornos_venta = np.array([[6.0, -costo], [8.0, -costo], [10.0, -costo], [0.0, 0.0]])
    P_aceptar = np.array([[0.0, 0.0, 0.0, 1.0]] * 4)
    P_rechazar = np.array([list(probs) + [0.0]] * 3 + [[0.0, 0.0, 0.0, 1.0]])
    matrices_venta = [P_aceptar, P_rechazar]
    contorno_venta = np.array([chatarra] * 3 + [0.0])
    x = {'probs': probs.tolist(), 'costo': costo, 'chatarra': chatarra, 'semanas': semanas,
         'P_rechazar': P_rechazar.tolist()}
    x.update(resolver([matrices_venta] * semanas, np.array([retornos_venta] * semanas), contorno_venta))
    ventas.append(x)

# simular_venta con los datos del cuaderno (los tiene fijos) y uniformes fijos, con tres reglas
retornos_venta = np.array([[6.0, -0.3], [8.0, -0.3], [10.0, -0.3], [0.0, 0.0]])
P_aceptar = np.array([[0.0, 0.0, 0.0, 1.0]] * 4)
P_rechazar = np.array([[0.3, 0.5, 0.2, 0.0]] * 3 + [[0.0, 0.0, 0.0, 1.0]])
contorno_venta = np.array([5.0, 5.0, 5.0, 0.0])
V_venta, pol_venta, _ = g['induccion_hacia_atras']([[P_aceptar, P_rechazar]] * 4, np.array([retornos_venta] * 4), contorno_venta)
g['ofertas'] = np.array([6, 8, 10])
reglas = {'optima': lambda t, i: pol_venta[t - 1, i] == 0, 'primera': lambda t, i: True,
          'solo10': lambda t, i: g['ofertas'][i] == 10 or t == 4}
sim_venta = []
for nombre, regla in reglas.items():
    for _ in range(40):
        us = rng.random(10).tolist()
        azar = AzarFijo(us)
        g['np'] = NumpyFijo(azar)
        total = float(g['simular_venta'](regla, 1)[0])
        g['np'] = np
        sim_venta.append({'regla': nombre, 'us': us[:azar.k], 'total': total})

# 3. El embalse con otros datos: se cambian las variables globales que usan las funciones del cuaderno
embalses = []
for caso in range(120):
    lluvia = rng.dirichlet(np.ones(3)); seca = rng.dirichlet(np.ones(3))
    if caso % 4 == 0: lluvia, seca = np.array([0.2, 0.5, 0.3]), np.array([0.6, 0.3, 0.1])
    precios = np.array([40, 40, 70, 80]) if caso % 4 == 0 else rng.integers(0, 121, 4)
    valor_final = int(rng.choice([30, int(rng.integers(0, 101))]))
    CAP = 3
    g.update(CAPACIDAD=CAP, estados_embalse=np.arange(CAP + 1), acciones_embalse=np.arange(CAP + 1), precios=precios,
             aportes=[lluvia, lluvia, seca, seca], VALOR_FINAL=valor_final, SEMANAS=4)
    retornos = np.full((4, CAP + 1, CAP + 1), np.nan)
    for t in range(4):
        for s in range(CAP + 1):
            for a in range(s + 1):
                retornos[t, s, a] = precios[t] * a
    matrices = [g['matrices_embalse'](g['aportes'][t]) for t in range(4)]
    contorno = valor_final * np.arange(CAP + 1).astype(float)
    V, pol, Q = g['induccion_hacia_atras'](matrices, retornos, contorno)
    miope = np.array([np.arange(CAP + 1)] * 4)
    V_miope = g['evaluar_politica'](matrices, retornos, contorno, miope)
    x = {'lluvia': lluvia.tolist(), 'seca': seca.tolist(), 'precios': precios.tolist(), 'valor_final': valor_final,
         'matrices': [[P.tolist() for P in porA] for porA in matrices], 'V': V.tolist(), 'pol': pol.tolist(), 'Q': lista(Q),
         'V_miope': V_miope.tolist(), 'simulaciones': []}
    for nombre, politica in [('optima', pol), ('miope', miope)]:
        for inicio in range(CAP + 1):
            us = rng.random(10).tolist()
            azar = AzarFijo(us)
            g['np'] = NumpyFijo(azar)
            ingresos, vertido = g['simular_embalse'](politica, inicio, 1)
            g['np'] = np
            x['simulaciones'].append({'politica': nombre, 'inicio': inicio, 'us': us[:azar.k], 'ingresos': float(ingresos[0]), 'vertido': float(vertido[0])})
    embalses.append(x)

# 4. El vuelo con otros datos
vuelos = []
for caso in range(120):
    llegada = float(rng.choice([0.6, round(float(rng.uniform(0.05, 1)), 2)]))
    acepta = np.sort(rng.uniform(0.05, 1, 2)) if caso % 2 else np.array([0.4, 0.9])
    precios_vuelo = np.array([float(rng.integers(150, 301)), float(rng.integers(50, 150))]) if caso % 3 else np.array([200.0, 120.0])
    cupos, periodos = int(rng.integers(1, 12)), int(rng.integers(1, 41))
    g['prob_venta'] = llegada * acepta
    g['precios_vuelo'] = precios_vuelo
    m, r, c = g['modelo_vuelo'](cupos, periodos)
    x = {'llegada': llegada, 'acepta': acepta.tolist(), 'precios': precios_vuelo.tolist(), 'cupos': cupos, 'periodos': periodos,
         'P': [P.tolist() for P in m[0]], 'r': r[0].tolist()}
    x.update(resolver(m, r, c))
    vuelos.append(x)

# 5. Las cifras del libro
g['prob_venta'] = 0.6 * np.array([0.4, 0.9]); g['precios_vuelo'] = np.array([200.0, 120.0])
m, r, c = g['modelo_vuelo'](10, 40)
V10, pol10, _ = g['induccion_hacia_atras'](m, r, c)
libro = {
    'venta': {'V': V_venta.tolist(), 'pol': pol_venta.tolist(), 'inicial': float(np.array([0.3, 0.5, 0.2]) @ V_venta[0, :3])},
    'vuelo10': {'optima': float(V10[0, 10]),
                'alto': float(g['evaluar_politica'](m, r, c, np.full((40, 11), 0))[0, 10]),
                'bajo': float(g['evaluar_politica'](m, r, c, np.full((40, 11), 1))[0, 10]), 'pol': pol10.tolist()},
}
json.dump({'azar': azar_mdp, 'ventas': ventas, 'sim_venta': sim_venta, 'embalses': embalses, 'vuelos': vuelos, 'libro': libro},
          open(sys.argv[2], 'w', encoding='utf-8'))
print(len(azar_mdp), 'modelos al azar,', len(ventas), 'ventas,', len(sim_venta), 'ventas simuladas,', len(embalses), 'embalses,', len(vuelos), 'vuelos')
