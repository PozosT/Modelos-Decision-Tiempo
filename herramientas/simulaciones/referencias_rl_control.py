"""Toma del cuaderno del capítulo 10 las funciones de la herramienta y de la línea y las corre con una
lista fija de uniformes, para comparar con rl_control.js. Las funciones del cuaderno sortean la decisión
ε-voraz con dos números (uno para explorar y otro para escoger); las simulaciones usan la regla de los
cálculos a mano, con un solo número y la decisión voraz en el primer tramo. Por eso aquí se reemplazan
elegir_herramienta y elegir_linea por esa regla; todo lo demás (simulador, objetivos, pasos y
actualizaciones) es el código del cuaderno. En el estado terminal de la herramienta no se sortea nada.
Uso: python referencias_rl_control.py <cuaderno del capítulo 10> <salida.json>"""
import ast, json, sys
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
codigo = '\n'.join(''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code')
arbol = ast.parse(codigo)
FUNCIONES = {'paso_herramienta', 'elegir_herramienta', 'aprender_herramienta', 'factibles_linea', 'paso_linea', 'voraz_linea',
             'elegir_linea', 'sarsa_linea', 'q_learning_linea', 'politica_epsilon_linea', 'cadena_politica', 'valor_linea',
             'utilidad_por_hora', 'punto_fijo_sarsa'}
CONSTANTES = {'GAMMA', 'nombres_herramienta', 'utilidad', 'P_uso', 'TERMINAL', 'niveles', 'acciones_linea', 'utilidad_linea', 'PERDIDA_ATASCO'}
piezas = [n for n in arbol.body if (isinstance(n, ast.FunctionDef) and n.name in FUNCIONES) or
          (isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in CONSTANTES for t in n.targets))]
g = {'np': np}
exec(compile(ast.Module(body=piezas, type_ignores=[]), 'capitulo10', 'exec'), g)
faltan = [x for x in FUNCIONES | CONSTANTES if x not in g]
assert not faltan, faltan


class Fuente:
    def __init__(self, lista): self.lista, self.k = lista, 0
    def __call__(self):
        u = self.lista[self.k]; self.k += 1; return u


class AzarFijo:                          # reemplaza np.random dentro de las funciones del cuaderno
    def __init__(self, fuente): self.fuente = fuente
    def random(self): return self.fuente()
    def seed(self, *a): pass


class NumpyFijo:
    def __init__(self, fuente): self.random = AzarFijo(fuente)
    def __getattr__(self, nombre): return getattr(np, nombre)


def elegir_intervalo(fila, factibles, epsilon, u):
    voraz = factibles[0]
    for a in factibles:
        if fila[a] > fila[voraz]:
            voraz = a
    orden = [voraz] + [a for a in factibles if a != voraz]
    acumulada = 0.0
    for a in orden:
        acumulada += (1 - epsilon + epsilon / len(factibles)) if a == voraz else epsilon / len(factibles)
        if u < acumulada - 1e-12:
            return a
    return orden[-1]


def preparar(fuente):
    g['np'] = NumpyFijo(fuente)
    g['elegir_herramienta'] = lambda Q, estado, epsilon: 0 if estado == g['TERMINAL'] else elegir_intervalo(Q[estado], [0, 1], epsilon, fuente())
    g['elegir_linea'] = lambda Q, estado, epsilon: elegir_intervalo(Q[estado], g['factibles_linea'](estado), epsilon, fuente())


rng = np.random.default_rng(10)
herramienta = []
for metodo in ('q', 'sarsa'):
    for (epsilon, w, alfa_fijo) in ((0.2, 1.0, None), (0.2, 0.8, None), (1.0, 0.8, None), (0.2, 1.0, 0.5), (0.3, 1.0, 0.1)):
        us = rng.random(20000).tolist()
        fuente = Fuente(us)
        preparar(fuente)
        Q, N, hist = g['aprender_herramienta'](metodo, 300, epsilon, w=w, alfa_fijo=alfa_fijo)
        herramienta.append({'metodo': metodo, 'epsilon': epsilon, 'w': w, 'alfa_fijo': alfa_fijo, 'us': us[:fuente.k],
                            'Q': Q.tolist(), 'N': N.tolist(), 'historia': hist[::10].tolist()})
linea = []
for metodo, funcion in (('sarsa', 'sarsa_linea'), ('q', 'q_learning_linea')):
    for (epsilon, alfa) in ((0.3, 0.1), (0.1, 0.02), (0.2, 0.5)):
        us = rng.random(3002).tolist()
        preparar(Fuente(us))
        Q, retornos = g[funcion](3000, epsilon, alfa, 1)
        linea.append({'metodo': metodo, 'epsilon': epsilon, 'alfa': alfa, 'us': us, 'Q': Q.tolist(), 'suma': float(retornos.sum()),
                      'atascos': int(np.sum(retornos == -g['PERDIDA_ATASCO']))})
g['np'] = np
fijos = []
for epsilon in (0.0, 0.05, 0.1, 0.15, 0.16, 0.2, 0.3, 0.4):
    pol = g['punto_fijo_sarsa'](epsilon)
    fijos.append({'epsilon': epsilon, 'politica': [int(a) for a in pol],
                  'por_hora': float(g['utilidad_por_hora'](g['politica_epsilon_linea'](pol, epsilon))),
                  'V': g['valor_linea'](g['politica_epsilon_linea'](pol, epsilon)).tolist()})
json.dump({'herramienta': herramienta, 'linea': linea, 'fijos': fijos}, open(sys.argv[2], 'w', encoding='utf-8'))
print(len(herramienta), 'casos de la herramienta,', len(linea), 'de la línea,', len(fijos), 'puntos fijos')
