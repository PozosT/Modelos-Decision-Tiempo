"""Corre las funciones del cuaderno del capítulo 6 (valor_decision, evaluar_politica, iteracion_valor,
iteracion_politica, cadena_de_politica y modelo_transformador) y las celdas que arman la cafetería y la ferretería,
sobre MDP al azar y sobre los tres ejemplos con otros datos, para comparar con mdp_infinito.js.
La ferretería y el deterioro del transformador con otros datos se arman aquí con el mismo código del cuaderno,
con los costos y las probabilidades como parámetros; con los datos del libro se comprueba que coinciden.
Uso: python referencias_mdp_infinito.py <cuaderno del capítulo 6> <salida.json>"""
import json, sys
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
celdas = [''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code']


def celda(empieza):
    encontradas = [c for c in celdas if c.lstrip().startswith(empieza)]
    assert len(encontradas) == 1, empieza
    return encontradas[0]


g = {'np': np, 'print': lambda *a, **k: None}
for empieza in ['estados_cafe', 'def valor_decision', 'V_vi, pol_vi', 'CAPACIDAD = 3', 'def cadena_de_politica', 'estados_tra']:
    texto = celda(empieza)
    if empieza == 'def cadena_de_politica':          # solo la función; la tabla usa jmarkov
        texto = texto.split('\n\nprint(')[0]
    exec(texto, g)
for f in ['valor_decision', 'evaluar_politica', 'iteracion_valor', 'iteracion_politica', 'cadena_de_politica', 'modelo_transformador']:
    assert f in g, f
rng = np.random.default_rng(20261207)
lista = lambda a: np.where(np.isnan(a), None, a).tolist()


def resolver(matrices, retornos, gamma, inicial, eps=0.01):
    V, pol, historia = g['iteracion_valor'](matrices, retornos, gamma, epsilon=eps)
    pol_pi, V_pi, pasos = g['iteracion_politica'](matrices, retornos, gamma, inicial)
    return {'V_vi': V.tolist(), 'pol_vi': pol.tolist(), 'historia': historia.tolist(), 'inicial': list(map(int, inicial)),
            'pol_pi': pol_pi.tolist(), 'V_pi': V_pi.tolist(), 'pasos': [[p.tolist(), v.tolist()] for p, v in pasos]}


def factibles(retornos):
    return [[a for a in range(retornos.shape[1]) if not np.isnan(retornos[s, a])] for s in range(retornos.shape[0])]


def politica_al_azar(retornos):
    return [int(rng.choice(f)) for f in factibles(retornos)]


# 1. MDP al azar
azar = []
for caso in range(250):
    S, A = int(rng.integers(2, 7)), int(rng.integers(2, 5))
    gamma = float(np.round(rng.uniform(0.3, 0.97), 2))
    matrices = []
    for a in range(A):
        P = rng.random((S, S)) * (rng.random((S, S)) < 0.6)
        if caso % 3 == 0: P = np.round(P * 10)
        for s in range(S):
            if P[s].sum() == 0: P[s, rng.integers(S)] = 1
        matrices.append(P / P.sum(axis=1, keepdims=True))
    retornos = np.round(rng.normal(0, 10, (S, A)), int(rng.integers(0, 3)))
    if caso % 5 == 0: retornos = np.round(retornos / 5) * 5          # empates entre decisiones
    for s in range(S):
        for a in range(1, A):
            if rng.random() < 0.25: retornos[s, a] = np.nan
    eps = float(rng.choice([0.1, 0.01, 0.001]))
    x = {'matrices': [P.tolist() for P in matrices], 'retornos': lista(retornos), 'gamma': gamma, 'eps': eps}
    x.update(resolver(matrices, retornos, gamma, politica_al_azar(retornos), eps=eps))
    pol = politica_al_azar(retornos)
    x['politica'] = pol
    x['V_pol'] = g['evaluar_politica'](matrices, retornos, gamma, np.array(pol)).tolist()
    x['P_pol'] = g['cadena_de_politica'](matrices, pol).tolist()
    a = int(rng.choice(factibles(retornos)[0]))
    V = rng.normal(0, 10, S)
    x['q'] = {'V': V.tolist(), 's': 0, 'a': a, 'valor': float(g['valor_decision'](matrices, retornos, gamma, V, 0, a))}
    azar.append(x)

# 2. La cafetería con otros datos
cafes = []
for caso in range(100):
    retornos = np.round(rng.uniform(-2, 12, (2, 2)), int(rng.integers(0, 2)))
    pAA, pBA = np.round(rng.uniform(0, 1, 2), 2)
    qAA, qBA = np.round(rng.uniform(0, 1, 2), 2)
    matrices = [np.array([[pAA, 1 - pAA], [pBA, 1 - pBA]]), np.array([[qAA, 1 - qAA], [qBA, 1 - qBA]])]
    gamma = float(np.round(rng.uniform(0.5, 0.97), 2))
    x = {'retornos': retornos.tolist(), 'matrices': [M.tolist() for M in matrices], 'gamma': gamma}
    x.update(resolver(matrices, retornos, gamma, [0, 0]))
    cafes.append(x)


# 3. La ferretería: la del cuaderno y otras armadas con el mismo código
def ferreteria(capacidad, demanda, c_pedido, c_bodega, c_faltante):
    demanda = np.array(demanda)

    def L(y):
        total = 0.0
        for d in range(len(demanda)):
            total += demanda[d] * (c_bodega * max(y - d, 0) + c_faltante * max(d - y, 0))
        return total
    retornos = np.full((capacidad + 1, capacidad + 1), np.nan)
    matrices = [np.zeros((capacidad + 1, capacidad + 1)) for a in range(capacidad + 1)]
    for s in range(capacidad + 1):
        for a in range(capacidad + 1):
            if s + a <= capacidad:
                retornos[s, a] = -(c_pedido * a + L(s + a))
                for d in range(len(demanda)):
                    matrices[a][s, max(s + a - d, 0)] += demanda[d]
            else:
                matrices[a][s, s] = 1.0
    return matrices, retornos


def estacionaria(P):
    n = len(P)
    A = np.vstack([(P.T - np.eye(n))[:-1], np.ones(n)])
    b = np.zeros(n); b[-1] = 1
    return np.linalg.solve(A, b)


m0, r0 = ferreteria(3, [0.3, 0.5, 0.2], 1, 1, 4)
assert all(np.array_equal(m0[a], g['matrices_fer'][a]) for a in range(4))
assert np.array_equal(np.isnan(r0), np.isnan(g['retornos_fer'])) and np.allclose(np.nan_to_num(r0), np.nan_to_num(g['retornos_fer']), atol=0, rtol=0)
ferreterias = []
for caso in range(100):
    capacidad = int(rng.integers(2, 6))
    demanda = rng.dirichlet(np.ones(int(rng.integers(2, 4))))
    demanda = np.round(demanda, 2); demanda[-1] = np.round(1 - demanda[:-1].sum(), 2)
    if demanda.min() < 0: demanda = np.array([0.3, 0.5, 0.2])
    c_pedido, c_bodega, c_faltante = [float(v) for v in np.round(rng.uniform([0, 0.2, 1], [3, 2, 10]), 1)]
    gamma = float(np.round(rng.uniform(0.5, 0.97), 2))
    matrices, retornos = ferreteria(capacidad, demanda, c_pedido, c_bodega, c_faltante)
    x = {'capacidad': capacidad, 'demanda': demanda.tolist(), 'costos': [c_pedido, c_bodega, c_faltante], 'gamma': gamma,
         'matrices': [M.tolist() for M in matrices], 'retornos': lista(retornos)}
    x.update(resolver(matrices, retornos, gamma, [capacidad] + [0] * capacidad))
    ferreterias.append(x)

libro_fer = {}
pol_fer, V_fer, pasos_fer = g['pol_fer'], g['V_fer'], g['pasos_fer']
libro_fer['pasos'] = [[p.tolist(), v.tolist()] for p, v in pasos_fer]
libro_fer['V_vi'] = g['V_vi_fer'].tolist()
libro_fer['iter_vi'] = len(g['historia_fer']) - 1
libro_fer['tabla'] = []
for pol in [[3, 0, 0, 0], [2, 1, 0, 0], [1, 0, 0, 0]]:
    P_pi = g['cadena_de_politica'](g['matrices_fer'], pol)
    pi = estacionaria(P_pi)
    costo = -sum(pi[s] * g['retornos_fer'][s, pol[s]] for s in range(4))
    perdida = sum(pi[s] * g['prob_demanda'][d] for s in range(4) for d in range(3) if d > s + pol[s])
    libro_fer['tabla'].append({'pol': pol, 'pi': pi.tolist(), 'costo': float(costo), 'perdida': float(perdida),
                               'V0': float(g['evaluar_politica'](g['matrices_fer'], g['retornos_fer'], 0.9, pol)[0])})


# 4. El transformador: modelo_transformador del cuaderno con otros costos y otro gamma, y otro deterioro
transformadores = []
for caso in range(120):
    c_m, c_r = [float(v) for v in np.round(rng.uniform([0, 5], [20, 30]), 1)]
    gamma = float(np.round(rng.uniform(0.5, 0.98), 2))
    matrices, retornos = g['modelo_transformador'](costo_mantenimiento=c_m, costo_reparacion=c_r)
    x = {'costoMantenimiento': c_m, 'costoReparacion': c_r, 'gamma': gamma, 'matrices': [M.tolist() for M in matrices], 'retornos': lista(retornos)}
    if caso % 2:
        p01, p12, p13, p23 = np.round(rng.uniform([0.05, 0.05, 0, 0.1], [0.5, 0.5, 0.3, 0.9]), 2)
        matrices[0][0] = [1 - p01, p01, 0, 0]
        matrices[0][1] = [0, 1 - p12 - p13, p12, p13]
        matrices[0][2] = [0, 0, 1 - p23, p23]
        u = np.round(rng.uniform([6, 3, 0], [14, 10, 8]), 0)
        retornos[:3, 0] = u
        x['deterioro'] = [M[:4] for M in matrices[0][:3].tolist()]
        x['utilidades'] = u.tolist()
        x['matrices'] = [M.tolist() for M in matrices]
        x['retornos'] = lista(retornos)
    x.update(resolver(matrices, retornos, gamma, [0, 0, 0, 1]))
    transformadores.append(x)

# Las cifras del capítulo
libro = {
    'cafe': {'historia': g['historia_cafe'].tolist(), 'V_vi': g['V_vi'].tolist(), 'pol_vi': g['pol_vi'].tolist(),
             'pasos': [[p.tolist(), v.tolist()] for p, v in g['pasos_cafe']]},
    'ferreteria': libro_fer,
    'transformador': {'pasos': [[p.tolist(), v.tolist()] for p, v in g['pasos_tra']], 'iter_vi': len(g['historia_tra']) - 1,
                      'V_vi': g['V_vi_tra'].tolist()},
}
cambios = []
umbral = []
for c in np.arange(0, 20.5, 0.5):
    m, r = g['modelo_transformador'](costo_mantenimiento=c)
    pol, V, _ = g['iteracion_politica'](m, r, 0.9, [0, 0, 0, 1])
    en = [s for s in range(3) if pol[s] == 1]
    umbral.append(min(en) if en else 3)
libro['transformador']['umbral_costos'] = umbral
gammas = []
for gm in [0.5, 0.7, 0.8, 0.9, 0.95, 0.99]:
    pol, V, pasos = g['iteracion_politica'](g['matrices_tra'], g['retornos_tra'], gm, [0, 0, 0, 1])
    _, _, historia = g['iteracion_valor'](g['matrices_tra'], g['retornos_tra'], gm, epsilon=0.01)
    gammas.append({'gamma': gm, 'pol': pol.tolist(), 'iter_vi': len(historia) - 1, 'iter_pi': len(pasos)})
libro['transformador']['gammas'] = gammas

json.dump({'azar': azar, 'cafes': cafes, 'ferreterias': ferreterias, 'transformadores': transformadores, 'libro': libro},
          open(sys.argv[2], 'w', encoding='utf-8'))
print('casos:', len(azar), len(cafes), len(ferreterias), len(transformadores))
