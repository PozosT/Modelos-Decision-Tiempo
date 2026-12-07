"""Corre las funciones del cuaderno del capítulo 7 (lp_primal y lp_dual con PuLP, ocupacion_politica y
simular_politica) y las celdas de los tres ejemplos, sobre MDP al azar, cafeterías, transformadores con un tope
a las fallas y las cifras del libro, para comparar con lp_mdp.js.
simular_politica se corre con uniformes fijos en lugar de np.random.choice, con el mismo sorteo por intervalos
(np.random.choice toma el primer índice con U < probabilidad acumulada).
Uso: python referencias_lp_mdp.py <cuaderno del capítulo 7> <salida.json>"""
import json, sys
import numpy as np
import matplotlib
matplotlib.use('Agg')

nb = json.load(open(sys.argv[1], encoding='utf-8'))
celdas = [''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code']


def celda(empieza):
    encontradas = [c for c in celdas if c.lstrip().startswith(empieza)]
    assert len(encontradas) == 1, empieza
    return encontradas[0]


g = {'print': lambda *a, **k: None}
exec(celda('import itertools'), g)
g['print'] = lambda *a, **k: None
g['plt'].show = lambda *a, **k: None
for empieza in ['def lp_primal', 'estados_cafe', 'CAPACIDAD = 3', 'def ocupacion_politica', 'estados_tra',
                'print("política', 'topes = ', 'def simular_politica']:
    texto = celda(empieza)
    if empieza == 'def ocupacion_politica':
        exec(texto.split('\n\n\ninicio_lleno')[0], g)
        g['texto_barras'] = texto
        continue
    if empieza == 'def simular_politica':
        g['texto_simular'] = texto.split('\n\n\nret_sim')[0]
        continue
    exec(texto, g)
for f in ['lp_primal', 'lp_dual', 'ocupacion_politica']:
    assert f in g, f
np_ = np
rng = np.random.default_rng(20261208)
lista = lambda a: np.where(np.isnan(np.asarray(a, dtype=float)), None, np.asarray(a, dtype=float)).tolist()


def mdp_al_azar(S, A, nan_frac=0.2):
    retornos = np.round(rng.normal(0, 10, (S, A)), int(rng.integers(0, 3)))
    matrices = []
    for a in range(A):
        P = rng.random((S, S)) * (rng.random((S, S)) < 0.6)
        for s in range(S):
            if P[s].sum() == 0: P[s, rng.integers(S)] = 1
        matrices.append(P / P.sum(axis=1, keepdims=True))
    for s in range(S):
        for a in range(1, A):
            if rng.random() < nan_frac:
                retornos[s, a] = np.nan
                matrices[a][s] = 0
                matrices[a][s, s] = 1.0
    return matrices, retornos


def holgura_minima(matrices, retornos, gamma, V):
    """Diferencia entre las dos holguras más chicas de cada estado: si es grande, la política es única."""
    out = []
    for s in range(retornos.shape[0]):
        h = sorted(V[s] - retornos[s, a] - gamma * matrices[a][s] @ V for a in range(retornos.shape[1]) if not np.isnan(retornos[s, a]))
        out.append(float(h[1] - h[0]) if len(h) > 1 else 1e9)
    return min(out)


def dual_seguro(matrices, retornos, gamma, pesos, extras=()):
    try:
        X, v, estado, precios = g['lp_dual'](matrices, retornos, gamma, pesos, extras)
        return {'X': X.tolist(), 'valor': float(v), 'estado': estado, 'precios': [float(p) for p in precios]}
    except TypeError:                     # PuLP deja las variables en None cuando el programa no es factible
        return {'X': None, 'valor': None, 'estado': 'Infeasible', 'precios': None}


# 1. MDP al azar: primal y dual
azar = []
for caso in range(200):
    S, A = int(rng.integers(2, 6)), int(rng.integers(2, 4))
    gamma = float(np.round(rng.uniform(0.5, 0.95), 2))
    matrices, retornos = mdp_al_azar(S, A)
    pesos = [1.0] * S if caso % 3 == 0 else np.round(rng.uniform(0.1, 3, S), 2).tolist()
    V, pol, duales = g['lp_primal'](matrices, retornos, gamma, pesos)
    d = dual_seguro(matrices, retornos, gamma, pesos)
    azar.append({'gamma': gamma, 'pesos': pesos, 'matrices': [M.tolist() for M in matrices], 'retornos': lista(retornos),
                 'V': V.tolist(), 'politica': pol.tolist(), 'duales': lista(duales), 'margen': holgura_minima(matrices, retornos, gamma, V), 'dual': d})

# 2. MDP al azar con restricciones extra (algunos no factibles)
restringidos = []
for caso in range(150):
    S, A = int(rng.integers(2, 5)), int(rng.integers(2, 4))
    gamma = float(np.round(rng.uniform(0.5, 0.95), 2))
    matrices, retornos = mdp_al_azar(S, A, 0.1)
    pesos = (rng.dirichlet(np.ones(S))).round(3)
    pesos[-1] = 1 - pesos[:-1].sum()
    pesos = pesos.tolist()
    libre = g['lp_dual'](matrices, retornos, gamma, pesos)[0]
    extras = []
    for k in range(int(rng.integers(1, 3))):
        dd = np.round(rng.random((S, A)) * (rng.random((S, A)) < 0.5), 2)
        uso = float((dd * libre).sum())
        tope = float(np.round(uso * rng.uniform(0.1, 1.3), 3)) if uso > 0 else 0.5
        extras.append((dd, tope))
    d = dual_seguro(matrices, retornos, gamma, pesos, extras)
    restringidos.append({'gamma': gamma, 'pesos': pesos, 'matrices': [M.tolist() for M in matrices], 'retornos': lista(retornos),
                         'extras': [{'d': dd.tolist(), 'tope': t} for dd, t in extras], 'res': d})

# 3. Cafeterías con otros datos: los seis cortes del plano, como la tabla del libro
cafes = []
for caso in range(100):
    R = np.round(rng.uniform(-5, 12, (2, 2)), 1)
    P = [rng.dirichlet(np.ones(2)).round(2) for _ in range(4)]
    mats = [np.array([P[0], P[1]]), np.array([P[2], P[3]])]
    for M in mats:
        M[:, 1] = 1 - M[:, 0]
    gamma = float(np.round(rng.uniform(0.5, 0.95), 2))
    pesos = [1.0, 1.0] if caso % 2 == 0 else np.round(rng.uniform(0.2, 3, 2), 2).tolist()
    restr = {}
    for s in range(2):
        for a in range(2):
            coef = -gamma * mats[a][s].copy()
            coef[s] += 1
            restr[(s, a)] = (coef, R[s, a])
    cortes = []
    for (k1, k2) in __import__('itertools').combinations(list(restr), 2):
        Am = np.array([restr[k1][0], restr[k2][0]])
        if abs(np.linalg.det(Am)) < 1e-12:
            cortes.append(None)
            continue
        v = np.linalg.solve(Am, np.array([restr[k1][1], restr[k2][1]]))
        violadas = [i for i, k in enumerate(restr) if restr[k][0] @ v < restr[k][1] - 1e-9]
        cortes.append({'punto': v.tolist(), 'violadas': violadas, 'objetivo': float(pesos[0] * v[0] + pesos[1] * v[1])})
    V, pol, duales = g['lp_primal'](mats, R, gamma, pesos)
    cafes.append({'gamma': gamma, 'pesos': pesos, 'matrices': [M.tolist() for M in mats], 'retornos': R.tolist(), 'cortes': cortes,
                  'V': V.tolist(), 'politica': pol.tolist(), 'duales': duales.tolist(), 'margen': holgura_minima(mats, R, gamma, V)})

# 4. Transformadores con otros datos y un tope a las fallas (el modelo se arma como en el cuaderno)
def transformador(utilidades, c_mant, c_rep, deterioro):
    retornos = np.array([[utilidades[0], -c_mant], [utilidades[1], -c_mant], [utilidades[2], -c_mant], [np.nan, -c_rep]], float)
    P_O = np.array(deterioro + [[0, 0, 0, 1.0]])
    P_M = np.array([[1.0, 0, 0, 0]] * 4)
    return [P_O, P_M], retornos


m_libro, r_libro = transformador([10, 8, 5], 4, 15, [[0.8, 0.2, 0, 0], [0, 0.6, 0.3, 0.1], [0, 0, 0.5, 0.5]])
assert all(np.allclose(m_libro[a], g['matrices_tra'][a]) for a in range(2))
assert np.allclose(np.nan_to_num(r_libro), np.nan_to_num(g['retornos_tra']))
fallas = g['fallas']
trafos = []
for caso in range(120):
    u = np.round(np.sort(rng.uniform(3, 12, 3))[::-1], 1).tolist()
    p01, p12 = float(np.round(rng.uniform(0.05, 0.5), 2)), float(np.round(rng.uniform(0.1, 0.5), 2))
    p13 = float(np.round(rng.uniform(0, 1 - p12), 2))
    p23 = float(np.round(rng.uniform(0.1, 0.9), 2))
    det = [[1 - p01, p01, 0, 0], [0, 1 - p12 - p13, p12, p13], [0, 0, 1 - p23, p23]]
    c_mant, c_rep = float(np.round(rng.uniform(0, 12), 1)), float(np.round(rng.uniform(5, 30), 1))
    gamma = float(np.round(rng.uniform(0.6, 0.97), 2))
    mats, R = transformador(u, c_mant, c_rep, det)
    tope = float(np.round(rng.uniform(0, 0.4), 3))
    d = dual_seguro(mats, R, gamma, g['inicio_nuevo'], [(fallas, tope)])
    trafos.append({'utilidades': u, 'deterioro': det, 'costoMantenimiento': c_mant, 'costoReparacion': c_rep, 'gamma': gamma, 'tope': tope, 'res': d})

# 5. Medidas de ocupación de políticas al azar
ocupaciones = []
for caso in range(100):
    S, A = int(rng.integers(2, 6)), int(rng.integers(2, 4))
    gamma = float(np.round(rng.uniform(0.3, 0.97), 2))
    matrices, retornos = mdp_al_azar(S, A, 0)
    pol = rng.integers(0, A, S).tolist()
    inicial = rng.dirichlet(np.ones(S)).tolist()
    y = g['ocupacion_politica'](matrices, gamma, pol, np.array(inicial))
    ocupaciones.append({'gamma': gamma, 'matrices': [M.tolist() for M in matrices], 'politica': pol, 'inicial': inicial, 'y': y.tolist()})

# 6. simular_politica con uniformes fijos
class _Random:
    def __init__(self, u): self.u, self.k = u, 0
    def choice(self, n, p):
        cdf = np.cumsum(p); cdf = cdf / cdf[-1]
        u = self.u[self.k]; self.k += 1
        return int(np.searchsorted(cdf, u, side='right'))


class _Np:
    def __init__(self, u): self.random = _Random(u)
    def __getattr__(self, k): return getattr(np_, k)


simulaciones = []
for caso, (politica, n_sim) in enumerate([(g['politica_aleatoria'], 40), (np.array([[1, 0], [0, 1], [0, 1], [0, 1.0]]), 30), (np.array([[0.5, 0.5], [0.3, 0.7], [0.9, 0.1], [0, 1.0]]), 30)]):
    meses = 200 if caso == 0 else 60
    u = rng.random(2 * meses * n_sim).tolist()
    h = {'np': _Np(u), 'GAMMA': g['GAMMA'], 'retornos_tra': g['retornos_tra'], 'matrices_tra': g['matrices_tra']}
    exec(g['texto_simular'], h)
    ret, fal = h['simular_politica'](politica, n_sim, meses)
    simulaciones.append({'politica': politica.tolist(), 'n_sim': n_sim, 'meses': meses, 'uniformes': u, 'retornos': ret.tolist(), 'fallas': fal.tolist()})

# 7. Las cifras del libro
barras = {}
for nombre, pol in [('optima', [1, 0, 0, 0]), ('capitulos', [3, 0, 0, 0])]:
    y = g['ocupacion_politica'](g['matrices_fer'], g['GAMMA'], pol, np.array([0.0, 0, 0, 1]))
    barras[nombre] = {'y': y.tolist(), 'costo': float(sum(-g['retornos_fer'][s, pol[s]] * y[s] for s in range(4)))}
deterministas = []
for decisiones in __import__('itertools').product([0, 1], repeat=3):
    pol = list(decisiones) + [1]
    y = g['ocupacion_politica'](g['matrices_tra'], g['GAMMA'], pol, g['inicio_nuevo'])
    deterministas.append({'politica': pol, 'valor': float(sum(g['retornos_tra'][s, pol[s]] * y[s] for s in range(4))), 'fallas': float(y[3])})
libro = {
    'cafe': {'V': g['V_cafe'].tolist(), 'politica': g['pol_cafe'].tolist(), 'duales': g['duales_cafe'].tolist(), 'X': g['X_cafe'].tolist(), 'objetivo': float(g['objetivo_dual'])},
    'ferreteria': {'V': g['V_fer'].tolist(), 'politica': g['pol_fer'].tolist(), 'X': g['X_fer'].tolist(), 'barras': barras},
    'transformador': {'v_sin': float(g['v_sin']), 'v_con': float(g['v_con']), 'X_con': g['X_con'].tolist(), 'precio': float(g['precios'][0]),
                      'politica_aleatoria': g['politica_aleatoria'].tolist(), 'deterministas': deterministas, 'mejor_determinista': float(g['mejor_determinista']),
                      'topes': g['topes'].tolist(), 'valores': [float(v) for v in g['valores']], 'prob_mantenimiento': [float(v) for v in g['prob_mantenimiento']]},
}
json.dump({'azar': azar, 'restringidos': restringidos, 'cafes': cafes, 'trafos': trafos, 'ocupaciones': ocupaciones,
           'simulaciones': simulaciones, 'libro': libro}, open(sys.argv[2], 'w'))
print('casos:', len(azar), len(restringidos), len(cafes), len(trafos), len(ocupaciones), len(simulaciones),
      '| no factibles:', sum(r['res']['estado'] != 'Optimal' for r in restringidos), sum(r['res']['estado'] != 'Optimal' for r in trafos))
