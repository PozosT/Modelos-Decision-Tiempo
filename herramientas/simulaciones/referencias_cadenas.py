"""Corre con listas fijas de uniformes las funciones del cuaderno del capítulo 1 (distribuciones, simular_cadena,
contar_pares, periodo y matriz_ferreteria) y clasifica matrices al azar por fuerza bruta, para comparar con
cadenas.js. np.random.choice(estados, p=fila) se reemplaza por lo que hace numpy por dentro con el uniforme U:
el primer índice cuya probabilidad acumulada supera a U (searchsorted con side="right").
Uso: python referencias_cadenas.py <cuaderno del capítulo 1> <salida.json>"""
import ast, json, math, sys
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
codigo = '\n'.join(''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code')
arbol = ast.parse(codigo)
FUNCIONES = {'distribuciones', 'simular_cadena', 'contar_pares', 'periodo', 'matriz_ferreteria'}
CONSTANTES = {'CAPACIDAD', 'prob_demanda', 'COSTO_PEDIDO', 'COSTO_BODEGA', 'COSTO_FALTANTE'}
piezas = [n for n in arbol.body if (isinstance(n, ast.FunctionDef) and n.name in FUNCIONES) or
          (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in CONSTANTES for t in n.targets))]
g = {'np': np, 'math': math}
exec(compile(ast.Module(body=piezas, type_ignores=[]), 'capitulo1', 'exec'), g)
assert all(x in g for x in FUNCIONES | CONSTANTES)


class AzarFijo:
    def __init__(self, lista): self.lista, self.k = lista, 0
    def random(self):
        u = self.lista[self.k]; self.k += 1; return u
    def choice(self, a, p):
        cdf = np.cumsum(p); cdf = cdf / cdf[-1]
        return np.asarray(a)[int(np.searchsorted(cdf, self.random(), side='right'))]
    def seed(self, *a): pass


class NumpyFijo:
    def __init__(self, azar): self.random = azar
    def __getattr__(self, nombre): return getattr(np, nombre)


rng = np.random.default_rng(20261201)
P_markov = np.array([[1104 / 8638, 1 - 1104 / 8638], [(8638 - 1104) / 11362, 1 - (8638 - 1104) / 11362]])
casos = {'markov': P_markov, 'ferreteria0': g['matriz_ferreteria'](0)[0], 'ferreteria1': g['matriz_ferreteria'](1)[0],
         'navegante': np.array([[0, .5, .5, 0], [0, 0, 1, 0], [1, 0, 0, 0], [1 / 3, 1 / 3, 1 / 3, 0]]),
         'ehrenfest': np.array([[0, 1, 0, 0, 0], [.25, 0, .75, 0, 0], [0, .5, 0, .5, 0], [0, 0, .75, 0, .25], [0, 0, 0, 1, 0]])}

# Ferretería con otras demandas y políticas
ferreteria = []
for s in [0, 1, 2]:
    for demanda in [[0.3, 0.5, 0.2], [0.1, 0.6, 0.3], [0.5, 0.25, 0.25]]:
        g['prob_demanda'] = np.array(demanda)
        ferreteria.append({'s': s, 'demanda': demanda, 'P': g['matriz_ferreteria'](s)[0].tolist()})
g['prob_demanda'] = np.array([0.3, 0.5, 0.2])

# Distribuciones, trayectorias y conteos
dist, tray = [], []
for nombre, P in casos.items():
    m = len(P)
    for x0 in range(m):
        pi0 = np.zeros(m); pi0[x0] = 1
        dist.append({'caso': nombre, 'P': P.tolist(), 'pi0': pi0.tolist(), 'filas': g['distribuciones'](P, pi0, 25).tolist()})
    us = [float(u) for u in rng.random(400)]
    azar = AzarFijo(us)
    g['np'] = NumpyFijo(azar)
    t = g['simular_cadena'](P, 0, 400)
    g['np'] = np
    tray.append({'caso': nombre, 'P': P.tolist(), 'us': us, 'trayectoria': [int(x) for x in t], 'conteo': g['contar_pares'](t, m).tolist(),
                 'periodo': int(g['periodo'](P))})


# Clasificación por fuerza bruta en matrices al azar
def fuerza_bruta(P):
    m = len(P)
    B = (P > 1e-12).astype(int)
    alcanza = np.eye(m, dtype=int)
    pot = np.eye(m, dtype=int)
    for _ in range(m):
        pot = np.minimum(pot @ B, 1)
        alcanza = np.minimum(alcanza + pot, 1)
    clases, visto = [], set()
    for i in range(m):
        if i in visto:
            continue
        c = [j for j in range(m) if alcanza[i, j] and alcanza[j, i]]
        visto.update(c)
        cerrada = all(not B[a, b] for a in c for b in range(m) if b not in c)
        # Período: mcd de los n <= m^2 con regreso a c[0] en exactamente n pasos (None si nunca regresa)
        d, pot = 0, np.eye(m, dtype=int)
        for n in range(1, m * m + 1):
            pot = np.minimum(pot @ B, 1)
            if pot[c[0], c[0]]:
                d = math.gcd(d, n)
        clases.append({'miembros': c, 'cerrada': bool(cerrada), 'periodo': d if d > 0 else None})
    return {'clases': clases, 'alcanza': alcanza.tolist()}


aleatorias = []
for k in range(300):
    m = int(rng.integers(2, 8))
    densidad = rng.uniform(0.15, 0.6)
    P = rng.random((m, m)) * (rng.random((m, m)) < densidad)
    for i in range(m):
        if P[i].sum() == 0:
            P[i, rng.integers(m)] = 1
    P = P / P.sum(axis=1, keepdims=True)
    caso = {'P': P.tolist(), **fuerza_bruta(P)}
    if len(caso['clases']) == 1:
        caso['periodo_cuaderno'] = int(g['periodo'](P))
    aleatorias.append(caso)

json.dump({'ferreteria': ferreteria, 'distribuciones': dist, 'trayectorias': tray, 'aleatorias': aleatorias}, open(sys.argv[2], 'w', encoding='utf-8'))
print('ferretería', len(ferreteria), '| distribuciones', len(dist), '| trayectorias', len(tray), '| matrices al azar', len(aleatorias),
      '| irreducibles', sum(len(a['clases']) == 1 for a in aleatorias))
