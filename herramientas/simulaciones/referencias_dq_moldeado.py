"""Corre con una lista fija de uniformes las funciones de los cuadernos que replican las simulaciones del
capítulo 11 y del laboratorio de hiperparámetros, para comparar con dq_moldeado.js y hiper_lab.js:
- capítulo 11: entrega_registrada, q_learning_ruta, doble_q_ruta, elegir_calibracion y q_learning_calibracion;
- capítulo 10, ejemplo 3: paso_dos, elegir_dos y aprender (SARSA, SARSA esperado y Q-learning), y el
  modelo completo de los dos productos para calcular el valor óptimo.
Aquí no se reemplaza ninguna función: las simulaciones de estos ejemplos sortean como los cuadernos,
con np.random.random() para explorar y np.random.randint(n) = ⌊U·n⌋ para escoger.
Uso: python referencias_dq_moldeado.py <cuaderno cap. 10> <cuaderno cap. 11> <salida.json>"""
import ast, json, sys
import numpy as np


def celdas(ruta):
    nb = json.load(open(ruta, encoding='utf-8'))
    return [''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code']


def solo_funciones(codigo):
    arbol = ast.parse(codigo)
    return compile(ast.Module(body=[n for n in arbol.body if isinstance(n, ast.FunctionDef)], type_ignores=[]), 'cuaderno', 'exec')


class Fuente:
    def __init__(self, lista): self.lista, self.k = lista, 0
    def __call__(self):
        u = self.lista[self.k]; self.k += 1; return u


class AzarFijo:                          # reemplaza np.random dentro de las funciones del cuaderno
    def __init__(self, fuente): self.fuente = fuente
    def random(self): return self.fuente()
    def randint(self, n): return int(self.fuente() * n)
    def seed(self, *a): pass


class NumpyFijo:
    def __init__(self, fuente): self.random = AzarFijo(fuente)
    def __getattr__(self, nombre): return getattr(np, nombre)


rng = np.random.default_rng(20261130)
lista = lambda n: [float(u) for u in rng.random(n)]


def correr(g, f, n_us):
    """Corre f() con np.random reemplazado y devuelve (resultado, uniformes usados)."""
    us = lista(n_us)
    fuente = Fuente(us)
    g['np'] = NumpyFijo(fuente)
    res = f()
    g['np'] = np
    return res, us[:fuente.k]


# ----------------------------------------------------------------------
# Capítulo 11
# ----------------------------------------------------------------------
c11 = celdas(sys.argv[2])
g11 = {'np': np}
for c in c11:
    if 'def q_learning_ruta' in c or 'def q_learning_calibracion' in c:
        exec(c, g11)
assert all(x in g11 for x in ['q_learning_ruta', 'doble_q_ruta', 'q_learning_calibracion', 'GAMMA'])

ruta = []
for calles in [4, 2, 6]:
    g11['CALLES'] = calles
    for alfa in [0.1, 0.5]:
        Q, us = correr(g11, lambda: g11['q_learning_ruta'](60, alfa, 0), 2000)
        ruta.append({'metodo': 'q', 'calles': calles, 'alfa': alfa, 'entregas': 60, 'us': us, 'Q': Q.tolist()})
        (QA, QB), us = correr(g11, lambda: g11['doble_q_ruta'](60, alfa, 0), 2000)
        ruta.append({'metodo': 'doble', 'calles': calles, 'alfa': alfa, 'entregas': 60, 'us': us, 'QA': QA.tolist(), 'QB': QB.tolist()})
g11['CALLES'] = 4

calibracion = []
casos = [
    ([1, 2, 0, 1], 3, [0, 0, 0, 0], 0.0, None, 0.5, 0.1, True),
    ([1, 2, 0, 1], 3, [0, 1, 2, 3], 0.0, None, 0.5, 0.1, True),
    ([1, 2, 0, 1], 3, [0, 0, 0, 0], 0.0, 'phi', 0.5, 0.1, True),
    ([1, 2, 0, 1], 3, [0, 0, 0, 0], 2.0, None, 0.5, 0.1, False),
    ([1, 2, 0, 1], 3, [0, 1, 2, 3], 0.0, None, 0.25, 0.3, False),
    ([2, 0, 3, 1, 1], 4, [0, 1, 2, 3, 4], 0.0, None, 0.5, 0.1, True),
    ([2, 0, 3, 1, 1], 4, [0, 0.5, 1, 1.5, 2], 1.0, 'uno', 0.75, 0.05, False),
]
for (clave, k, phi, bono, q0, alfa, epsilon, parar) in casos:
    Q0 = None
    if q0 == 'phi':
        Q0 = np.repeat(np.array([0.0, 1.0, 2.0, 3.0]).reshape(4, 1), k, axis=1)
    elif q0 == 'uno':
        Q0 = np.ones((len(clave), k))
    (Q, aprendido), us = correr(g11, lambda: g11['q_learning_calibracion'](np.array(clave), k, np.array(phi, dtype=float), bono, 1500, 0,
                                                                            Q0=Q0, alfa=alfa, epsilon=epsilon, parar=parar), 20000)
    calibracion.append({'clave': clave, 'k': k, 'phi': phi, 'bono': bono, 'Q0': None if Q0 is None else Q0.tolist(), 'alfa': alfa, 'epsilon': epsilon,
                        'parar': parar, 'pasos': 1500, 'us': us, 'Q': Q.tolist(), 'aprendido': int(aprendido)})

# ----------------------------------------------------------------------
# Capítulo 10, ejemplo 3: los dos productos
# ----------------------------------------------------------------------
c10 = celdas(sys.argv[1])
g10 = {'np': np, 'GAMMA': 0.9}
for c in c10:
    if 'def paso_dos' in c or 'def valor_politica' in c:
        exec(c, g10)
    elif 'def aprender(' in c:
        exec(solo_funciones(c), g10)
assert all(x in g10 for x in ['aprender', 'paso_dos', 'valor_politica', 'R_dos', 'P_dos'])

# Valor óptimo por iteración de valores (solo para comprobar el del motor)
R, P = g10['R_dos'], g10['P_dos']
V = np.zeros(16)
for _ in range(3000):
    Qm = R + 0.9 * P @ V
    V = Qm.max(axis=1)
politica_optima = [int(a) for a in Qm.argmax(axis=1)]

dos = []
for (metodo, dias, dec, ef, w) in [('q', 2000, 1000, 0.05, 0.7), ('sarsa', 2000, 1000, 0.05, 0.7), ('esperado', 2000, 1000, 0.05, 0.7),
                                   ('q', 1500, 3000, 0.2, 0.5), ('sarsa', 1500, 500, 0.0, 1.0), ('esperado', 1500, 1500, 0.1, 0.9)]:
    (Q, N, historia), us = correr(g10, lambda: g10['aprender'](metodo, dias, 0, dias_decaimiento=dec, epsilon_final=ef, w=w, cada=250), 5 * dias + 10)
    dos.append({'metodo': metodo, 'dias': dias, 'decaimiento': dec, 'epsilon_final': ef, 'w': w, 'cada': 250, 'us': us,
                'Q': Q.tolist(), 'N': N.tolist(), 'historia': historia.tolist()})

json.dump({'ruta': ruta, 'calibracion': calibracion, 'dos': dos,
           'optimo_dos': {'V': V.tolist(), 'politica': politica_optima, 'R': np.where(R < -1e5, None, R).tolist()}},
          open(sys.argv[3], 'w', encoding='utf-8'))
print('ruta', len(ruta), '| calibración', len(calibracion), '| dos productos', len(dos))
