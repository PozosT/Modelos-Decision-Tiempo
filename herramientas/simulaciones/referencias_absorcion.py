"""Corre las funciones del cuaderno del capítulo 4 (analisis_absorbente, jugar, ruina, simular_pieza, linea_con_limite y
resumen_linea) sobre cadenas al azar y sobre los casos del libro, para comparar con cadenas.js. Por un camino
independiente decide qué cadenas son absorbentes (accesibilidad) y calcula P(T > n) con potencias de Q.
Uso: python referencias_absorcion.py <cuaderno del capítulo 4> <salida.json>"""
import ast, json, math, sys
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
codigo = '\n'.join(''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code')
arbol = ast.parse(codigo)
FUNCIONES = {'analisis_absorbente', 'jugar', 'ruina', 'simular_pieza', 'linea_con_limite', 'resumen_linea'}
CONSTANTES = {'Q_linea', 'R_linea', 'costo_operacion', 'MATERIAL', 'PRECIO', 'PIEZAS_DIA', 'Q_cxc', 'R_cxc'}
piezas = [n for n in arbol.body if (isinstance(n, ast.FunctionDef) and n.name in FUNCIONES) or
          (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in CONSTANTES for t in n.targets))]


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


g = {'np': np, 'math': math}
exec(compile(ast.Module(body=piezas, type_ignores=[]), 'capitulo4', 'exec'), g)
assert all(x in g for x in FUNCIONES | CONSTANTES)


def absorbente(P):
    """Absorbentes (p_aa = 1), transitorios y si desde todos los transitorios se llega a un absorbente con probabilidad 1."""
    m = len(P)
    A = [a for a in range(m) if abs(P[a][a] - 1) < 1e-12]
    T = [i for i in range(m) if i not in A]
    alcanza = set()
    cambio = True
    while cambio:
        cambio = False
        for k in T:
            if k not in alcanza and any(P[k][l] > 1e-12 and (l in A or l in alcanza) for l in range(m)):
                alcanza.add(k); cambio = True
    # Con probabilidad 1: desde ningún transitorio se llega (sin absorberse) a uno que no alcanza A
    trampa = [k for k in T if k not in alcanza]
    seguro = []
    for k in T:
        visto, pila, cae = {k}, [k], k in trampa
        while pila and not cae:
            a = pila.pop()
            for b in T:
                if P[a][b] > 1e-12 and b not in visto:
                    if b in trampa: cae = True; break
                    visto.add(b); pila.append(b)
        if not cae: seguro.append(k)
    return A, T, bool(A) and len(seguro) == len(T)


def llevar(x):
    return {k: (v.tolist() if isinstance(v, np.ndarray) else v) for k, v in x.items()}


rng = np.random.default_rng(20261203)

# 1. Cadenas al azar con algunos estados absorbentes
cadenas = []
for caso in range(300):
    m = int(rng.integers(2, 9))
    P = rng.random((m, m)) * (rng.random((m, m)) < rng.uniform(0.25, 0.8))
    if caso % 4 == 0:
        P = np.round(P * 10) / 10
    for i in range(m):
        if P[i].sum() == 0:
            P[i, rng.integers(m)] = 1
    P = P / P.sum(axis=1, keepdims=True)
    for a in rng.choice(m, size=int(rng.integers(0, m)), replace=False):
        P[a] = 0; P[a, a] = 1
    A, T, es_abs = absorbente(P.tolist())
    x = {'P': P.tolist(), 'A': A, 'T': T, 'absorbente': es_abs}
    if A and T:
        Q, R = P[np.ix_(T, T)], P[np.ix_(T, A)]
        costos = rng.integers(1, 30, size=len(T)).astype(float)
        x['costos'] = costos.tolist()
        if es_abs:
            x['res'] = llevar(g['analisis_absorbente'](Q, R, costos))
            v, cola = np.ones(len(T)), [np.ones(len(T)).tolist()]
            for n in range(1, 31):
                v = Q @ v; cola.append(v.tolist())
            x['colas'] = cola
            # Recorridos con uniformes fijos, desde cada transitorio
            x['piezas'] = []
            for inicio in range(len(T)):
                us = rng.random(5000).tolist()
                azar = AzarFijo(us)
                g['np'] = NumpyFijo(azar)
                try:
                    final, ops = g['simular_pieza'](Q, R, inicio)
                    x['piezas'].append({'inicio': inicio, 'us': us[:azar.k], 'final': int(final), 'ops': int(ops)})
                except IndexError:
                    pass
                g['np'] = np
        else:
            try:
                g['analisis_absorbente'](Q, R)
                x['numpy_error'] = False
            except np.linalg.LinAlgError:
                x['numpy_error'] = True
    cadenas.append(x)

# 2. La ruina del jugador: ruina, analisis_absorbente y jugar
ruinas = []
for caso in range(200):
    G = int(rng.integers(2, 41))
    p = float(rng.choice([0.5, rng.uniform(0.05, 0.95), round(float(rng.uniform(0.1, 0.9)), 2)]))
    Q, R = g['ruina'](G, p)
    r = g['analisis_absorbente'](Q, R)
    partidas = []
    for _ in range(3):
        i = int(rng.integers(1, G))
        us = rng.random(20000).tolist()
        azar = AzarFijo(us)
        g['np'] = NumpyFijo(azar)
        try:
            gano, rondas = g['jugar'](i, G, p)
            partidas.append({'capital': i, 'us': us[:azar.k], 'gano': bool(gano), 'rondas': int(rondas)})
        except IndexError:
            pass
        g['np'] = np
    ruinas.append({'G': G, 'p': p, 'Q': Q.tolist(), 'R': R.tolist(), 'h': r['B'][:, 1].tolist(), 't': r['t'].tolist(),
                   'var': r['var'].tolist(), 'partidas': partidas})

# 3. La línea con límite de reprocesos, con los datos del cuaderno y con otros
lineas = []
for prob in [0.0, 0.05, 0.1, 0.15, 0.2]:
    for maximo in range(0, 7):
        nombres, Q, R, c = g['linea_con_limite'](prob, maximo)
        p_ap, costo, costo_ap = g['resumen_linea'](Q, R, c)
        lineas.append({'prob': prob, 'max': maximo, 'dano': 0.1, 'costo_r': 12, 'nombres': nombres, 'Q': Q.tolist(), 'R': R.tolist(),
                       'costos': c.tolist(), 'p': p_ap, 'costo': costo, 'costo_ap': costo_ap,
                       'margen': g['PIEZAS_DIA'] * (p_ap * g['PRECIO'] - costo)})
# Otro daño y otro costo del reproceso: se cambian a mano las filas de R_r, como diría el cuaderno
for dano, costo_r in [(0.3, 12), (0.1, 40), (0.5, 90)]:
    for maximo in range(0, 5):
        nombres, Q, R, c = g['linea_con_limite'](0.15, maximo)
        for j, n in enumerate(nombres):
            if n.startswith('R'):
                c[j] = costo_r
                Q[j, nombres.index('I' + str(int(n[1:])))] = 1 - dano
                R[j, 1] = dano
        p_ap, costo, costo_ap = g['resumen_linea'](Q, R, c)
        lineas.append({'prob': 0.15, 'max': maximo, 'dano': dano, 'costo_r': costo_r, 'nombres': nombres, 'Q': Q.tolist(), 'R': R.tolist(),
                       'costos': c.tolist(), 'p': p_ap, 'costo': costo, 'costo_ap': costo_ap,
                       'margen': g['PIEZAS_DIA'] * (p_ap * g['PRECIO'] - costo)})

# 4. Las cifras del libro
p_ruleta = 18 / 38
tabla = []
for b in [1, 2, 5, 10, 25, 50]:
    meta, inicio = 100 // b, 50 // b
    r = g['analisis_absorbente'](*g['ruina'](meta, p_ruleta))
    tabla.append({'b': b, 'prob': float(r['B'][inicio - 1, 1]), 'rondas': float(r['t'][inicio - 1])})
Q_p, R_p = g['ruina'](24, 9 / 14)
r_p = g['analisis_absorbente'](Q_p, R_p)
lin = g['analisis_absorbente'](g['Q_linea'], g['R_linea'], g['costo_operacion'])
cxc = g['analisis_absorbente'](g['Q_cxc'], g['R_cxc'])
libro = {'ruleta': tabla, 'pascal': {'h': float(r_p['B'][11, 1]), 't': float(r_p['t'][11])},
         'jugadora': llevar(g['analisis_absorbente'](*g['ruina'](4, 0.4))),
         'linea': llevar(lin), 'cxc': llevar(cxc)}

json.dump({'cadenas': cadenas, 'ruinas': ruinas, 'lineas': lineas, 'libro': libro}, open(sys.argv[2], 'w', encoding='utf-8'))
print(len(cadenas), 'cadenas,', sum(x['absorbente'] for x in cadenas), 'absorbentes,',
      sum(1 for x in cadenas if x.get('numpy_error') is False), 'no absorbentes en las que numpy no lanzó el error;',
      len(ruinas), 'ruinas,', len(lineas), 'líneas')
