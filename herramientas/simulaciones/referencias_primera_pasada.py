"""Corre las funciones del cuaderno del capítulo 3 (primera_pasada, prob_no_llegar, tiempo_hasta, ocupacion,
estacionaria, matriz_ehrenfest y matriz_taller) sobre matrices y destinos al azar, para comparar con cadenas.js.
Cuando np.linalg.solve lanza LinAlgError se guarda singular_numpy = True. Además calcula, por un camino
independiente, qué estados llegan a A con probabilidad 1, la distribución de T_A con A absorbente y los tiempos
exactos de la urna de los Ehrenfest con fracciones.
Uso: python referencias_primera_pasada.py <cuaderno del capítulo 3> <salida.json>"""
import ast, json, math, sys
from fractions import Fraction
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
codigo = '\n'.join(''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code')
arbol = ast.parse(codigo)
FUNCIONES = {'estacionaria', 'primera_pasada', 'prob_no_llegar', 'tiempo_hasta', 'ocupacion', 'matriz_ehrenfest', 'matriz_taller'}
CONSTANTES = {'MAQUINAS', 'PROB_FALLA', 'PROB_REPARACION', 'HORAS_SEMANA', 'CRISIS', 'NORMAL'}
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
exec(compile(ast.Module(body=piezas, type_ignores=[]), 'capitulo3', 'exec'), g)
assert all(x in g for x in FUNCIONES | CONSTANTES)


def llegan_seguro(P, A):
    """Estados fuera de A desde los que se llega a A con probabilidad 1 (por accesibilidad, sin álgebra)."""
    m = len(P)
    fuera = [k for k in range(m) if k not in A]
    alcanza = set()
    cambio = True
    while cambio:
        cambio = False
        for k in fuera:
            if k not in alcanza and any(P[k][l] > 1e-12 and (l in A or l in alcanza) for l in range(m)):
                alcanza.add(k); cambio = True
    trampa = {k for k in fuera if k not in alcanza}
    seguro = []
    for k in fuera:
        visto, pila = {k}, [k]
        cae = k in trampa
        while pila and not cae:
            a = pila.pop()
            for b in fuera:
                if P[a][b] > 1e-12 and b not in visto:
                    if b in trampa: cae = True; break
                    visto.add(b); pila.append(b)
        if not cae: seguro.append(k)
    return seguro, sorted(trampa)


def cola_absorbente(P, A, inicio, n_max):
    """P(T_A > n) con A absorbente: el primer paso con P y después A no se deja."""
    P = np.array(P); m = len(P)
    Pa = P.copy()
    for a in A:
        Pa[a] = 0; Pa[a, a] = 1
    pi = P[inicio].copy()
    fuera = [k for k in range(m) if k not in A]
    r = [1.0, float(pi[fuera].sum())]
    for n in range(2, n_max + 1):
        pi = pi @ Pa
        r.append(float(pi[fuera].sum()))
    return r


def correr(P, A):
    P = np.array(P)
    try:
        return {'m': g['primera_pasada'](P, A).tolist(), 'singular_numpy': False}
    except np.linalg.LinAlgError:
        return {'m': None, 'singular_numpy': True}


rng = np.random.default_rng(20261202)
matrices = []
for k in range(300):
    m = int(rng.integers(2, 9))
    P = rng.random((m, m)) * (rng.random((m, m)) < rng.uniform(0.2, 0.75))
    if k % 4 == 0:
        P = np.round(P * 10) / 10
    for i in range(m):
        if P[i].sum() == 0:
            P[i, rng.integers(m)] = 1
    P = P / P.sum(axis=1, keepdims=True)
    tam = int(rng.integers(1, m))
    A = sorted(int(a) for a in rng.choice(m, size=tam, replace=False))
    seguro, trampa = llegan_seguro(P.tolist(), A)
    fuera = [q for q in range(m) if q not in A]
    caso = {'P': P.tolist(), 'A': A, 'seguro': seguro, 'trampa': trampa, **correr(P, A)}
    # Tiempos sobre los estados seguros, resolviendo solo su sistema (la referencia para el caso singular)
    if seguro:
        Q = P[np.ix_(seguro, seguro)]
        caso['m_seguros'] = np.linalg.solve(np.eye(len(seguro)) - Q, np.ones(len(seguro))).tolist()
    caso['colas'] = {str(i): cola_absorbente(P, A, i, 25) for i in range(m)}
    caso['prob_no_llegar'] = {str(i): g['prob_no_llegar'](P, A, i, 25).tolist() for i in fuera}
    # Viajes con uniformes fijos (solo si desde el inicio se llega seguro, para que el viaje termine)
    viajes = []
    for inicio in range(m):
        if inicio in A and any(P[inicio, q] > 1e-12 and q in fuera and q not in seguro for q in range(m)):
            continue
        if inicio not in A and inicio not in seguro:
            continue
        us = rng.random(4000).tolist()
        azar = AzarFijo(us)
        g['np'] = NumpyFijo(azar)
        try:
            n = int(g['tiempo_hasta'](P, inicio, A))
        except IndexError:
            n = None                      # se acabaron los uniformes
        g['np'] = np
        viajes.append({'inicio': inicio, 'us': us[:azar.k], 'n': n})
    caso['viajes'] = viajes
    matrices.append(caso)

# Matrices irreducibles al azar: la diagonal de H contra 1/pi*
irreducibles = []
while len(irreducibles) < 60:
    m = int(rng.integers(2, 8))
    P = rng.random((m, m)) * (rng.random((m, m)) < 0.6)
    for i in range(m):
        P[i, (i + 1) % m] += 0.05                     # un ciclo que pasa por todos: irreducible
    P = P / P.sum(axis=1, keepdims=True)
    H = np.column_stack([g['primera_pasada'](P, [j]) for j in range(m)])
    irreducibles.append({'P': P.tolist(), 'H': H.tolist(), 'pi': g['estacionaria'](P).tolist()})

# Los ejemplos del capítulo
P_ferr = np.array([[0.0, 0.2, 0.5, 0.3], [0.7, 0.3, 0.0, 0.0], [0.2, 0.5, 0.3, 0.0], [0.0, 0.2, 0.5, 0.3]])
libro = {
    'ferreteria_H': np.column_stack([g['primera_pasada'](P_ferr, [j]) for j in range(4)]).tolist(),
    'ferreteria_cola': g['prob_no_llegar'](P_ferr, [0], 3, 15).tolist(),
    'ehrenfest4': g['primera_pasada'](g['matriz_ehrenfest'](4), [0]).tolist(),
    'ehrenfest4_22': float(g['primera_pasada'](g['matriz_ehrenfest'](4), [2])[2]),
    'taller': {},
}
for t in [1, 2]:
    P_t = g['matriz_taller'](t)
    cola = g['prob_no_llegar'](P_t, g['CRISIS'], 0, 2000)
    libro['taller'][str(t)] = {'P': P_t.tolist(), 'm_crisis': g['primera_pasada'](P_t, g['CRISIS']).tolist(),
                               'm_salida': g['primera_pasada'](P_t, g['NORMAL']).tolist(),
                               'mediana': int(np.argmax(cola <= 0.5)), 'semana': float(1 - cola[g['HORAS_SEMANA']])}

# Urna de los Ehrenfest: tiempos exactos con fracciones y lo que devuelve primera_pasada
ehrenfest = []
for N in range(2, 101, 2):
    pi = [Fraction(math.comb(N, k), 2 ** N) for k in range(N + 1)]
    bajar = [sum(pi[k + 1:]) / (pi[k + 1] * Fraction(k + 1, N)) for k in range(N)]      # de k + 1 a k
    h = N // 2
    pf = [pi[y] + (pi[N - y] if y != N - y else 0) for y in range(h + 1)]               # cadena plegada min(X, N − X)
    pb = [Fraction(y, N) if y < h else Fraction(1) for y in range(h + 1)]
    bajar_pl = [sum(pf[k + 1:]) / (pf[k + 1] * pb[k + 1]) for k in range(h)]
    fila = {'N': N, 'vacia': float(2 ** N), 'mitad': float(Fraction(2 ** N, math.comb(N, h))),
            'mitad_hasta_vacia': float(sum(bajar[:h])), 'mitad_hasta_una': float(sum(bajar_pl)),
            'hasta_vacia': [float(sum(bajar[:i])) for i in range(N + 1)]}
    if N in (4, 10, 20, 50, 60):
        P_N = g['matriz_ehrenfest'](N)
        fila['numpy_vacia'] = float(g['primera_pasada'](P_N, [0])[0])
        fila['numpy_mitad_hasta_vacia'] = float(g['primera_pasada'](P_N, [0])[h])
        if N <= 20:
            fila['numpy_mitad_hasta_una'] = float(g['primera_pasada'](P_N, [0, N])[h])
    ehrenfest.append(fila)

json.dump({'matrices': matrices, 'irreducibles': irreducibles, 'libro': libro, 'ehrenfest': ehrenfest},
          open(sys.argv[2], 'w', encoding='utf-8'))
print(len(matrices), 'matrices,', sum(c['singular_numpy'] for c in matrices), 'singulares para numpy,',
      sum(bool(c['trampa']) or len(c['seguro']) < len(c['P']) - len(c['A']) for c in matrices), 'singulares por estructura')
