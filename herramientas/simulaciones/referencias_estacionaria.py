"""Corre las funciones del cuaderno del capítulo 2 (estacionaria, matriz_pagerank, matriz_taller,
estacionaria_nacimiento_muerte y distribuciones) sobre matrices al azar y redes de enlaces al azar, para
comparar con cadenas.js. Cuando np.linalg.solve lanza LinAlgError se guarda singular = True.
Uso: python referencias_estacionaria.py <cuaderno del capítulo 2> <salida.json>"""
import ast, json, math, sys
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
codigo = '\n'.join(''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code')
arbol = ast.parse(codigo)
FUNCIONES = {'estacionaria', 'matriz_pagerank', 'matriz_taller', 'estacionaria_nacimiento_muerte', 'distribuciones'}
CONSTANTES = {'MAQUINAS', 'PROB_FALLA', 'PROB_REPARACION'}
piezas = [n for n in arbol.body if (isinstance(n, ast.FunctionDef) and n.name in FUNCIONES) or
          (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in CONSTANTES for t in n.targets))]
g = {'np': np, 'math': math}
exec(compile(ast.Module(body=piezas, type_ignores=[]), 'capitulo2', 'exec'), g)
assert all(x in g for x in FUNCIONES | CONSTANTES)


def resolver(P):
    try:
        return {'pi': g['estacionaria'](np.array(P)).tolist(), 'singular': False}
    except np.linalg.LinAlgError:
        return {'pi': None, 'singular': True}


def clases_cerradas(P):
    m = len(P)
    B = (np.array(P) > 1e-12).astype(int)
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
        if all(not B[a, b] for a in c for b in range(m) if b not in c):
            clases.append(c)
    return clases


rng = np.random.default_rng(20261202)
matrices = []
for k in range(400):
    m = int(rng.integers(2, 9))
    densidad = rng.uniform(0.15, 0.7)
    P = rng.random((m, m)) * (rng.random((m, m)) < densidad)
    if k % 4 == 0:                      # algunas con números «redondos», como las del libro
        P = np.round(P * 10) / 10
    for i in range(m):
        if P[i].sum() == 0:
            P[i, rng.integers(m)] = 1
    P = P / P.sum(axis=1, keepdims=True)
    caso = {'P': P.tolist(), 'cerradas': len(clases_cerradas(P)), **resolver(P)}
    pi0 = np.zeros(m); pi0[0] = 1
    caso['filas'] = g['distribuciones'](P, pi0, 12).tolist()
    matrices.append(caso)

redes = []
for k in range(150):
    N = int(rng.integers(2, 9))
    enlaces = np.zeros((N, N), dtype=bool)
    for i in range(N):
        otros = [j for j in range(N) if j != i]
        cuantos = int(rng.integers(1, min(3, N - 1) + 1))
        enlaces[i, rng.choice(otros, size=cuantos, replace=False)] = True
    P = enlaces / enlaces.sum(axis=1, keepdims=True)
    for alfa in [0.5, 0.7, 0.85, 0.95, 1.0]:
        G = g['matriz_pagerank'](P, alfa)
        redes.append({'enlaces': enlaces.astype(int).tolist(), 'alfa': alfa, 'G': G.tolist(), **resolver(G)})

# Las redes de partida del laboratorio de PageRank
LIBRO = {'ejemplo': [[1, 2], [2], [0], [0, 1, 2]], 'ciclo': [[1], [2], [0]], 'dosGrupos': [[1], [0], [3], [2]],
         'seis': [[1], [2], [0], [2, 4], [5], [3]]}
redes_libro = []
for nombre, lista in LIBRO.items():
    N = len(lista)
    enlaces = np.array([[j in l for j in range(N)] for l in lista])
    P = enlaces / enlaces.sum(axis=1, keepdims=True)
    for alfa in [0.5, 0.85, 1.0]:
        G = g['matriz_pagerank'](P, alfa)
        pi0 = np.zeros(N); pi0[0] = 1
        redes_libro.append({'red': nombre, 'alfa': alfa, 'G': G.tolist(), 'filas': g['distribuciones'](G, pi0, 40).tolist(), **resolver(G)})

taller = []
for tecnicos in [1, 2, 3]:
    P = g['matriz_taller'](tecnicos)
    taller.append({'tecnicos': tecnicos, 'P': P.tolist(), 'pi': g['estacionaria'](P).tolist(),
                   'producto': g['estacionaria_nacimiento_muerte'](P).tolist()})

json.dump({'matrices': matrices, 'redes': redes, 'redes_libro': redes_libro, 'taller': taller}, open(sys.argv[2], 'w', encoding='utf-8'))
print('matrices', len(matrices), '| singulares', sum(c['singular'] for c in matrices),
      '| con más de una clase cerrada', sum(c['cerradas'] > 1 for c in matrices),
      '| redes', len(redes), '| redes singulares', sum(r['singular'] for r in redes))
