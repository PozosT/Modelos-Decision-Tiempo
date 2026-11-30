"""Corre las funciones del capítulo 9, tomadas del cuaderno publicado, y guarda casos para comparar
con mc_td.js: episodios de la herramienta con evaluar_mc, valores exactos y la ferretería con td0 y
mc_truncado sobre secuencias de demanda fijas.
Uso: python referencias_mc_td.py <cuaderno del capítulo 9> <salida.json>"""
import ast, json, sys
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
codigo = '\n'.join(''.join(c['source']) for c in nb['cells'] if c['cell_type'] == 'code')
arbol = ast.parse(codigo)
FUNCIONES = {'paso_herramienta', 'generar_episodio', 'retornos_acumulados', 'evaluar_mc', 'valor_exacto_herramienta',
             'paso_ferreteria', 'td0', 'mc_truncado', 'L_ferreteria'}
CONSTANTES = {'GAMMA', 'nombres_herramienta', 'utilidad', 'P_uso', 'TERMINAL', 'prob_demanda', 'politica_f'}
piezas = []
for n in arbol.body:
    if isinstance(n, ast.FunctionDef) and n.name in FUNCIONES:
        piezas.append(n)
    elif isinstance(n, ast.Assign) and all(isinstance(t, ast.Name) and t.id in CONSTANTES for t in n.targets):
        piezas.append(n)
ambiente = {'np': np}
exec(compile(ast.Module(body=piezas, type_ignores=[]), 'capitulo9', 'exec'), ambiente)
faltan = (FUNCIONES | CONSTANTES) - set(ambiente)
assert not faltan, faltan
g = ambiente

rng = np.random.default_rng(2026)
casos_mc = []
for politica in ([0, 0, 0], [0, 0, 1], [0, 1, 1]):
    np.random.seed(int(rng.integers(1, 10**6)))
    episodios = [g['generar_episodio'](np.array(politica), 0) for _ in range(60)]
    episodios = [([int(s) for s in e], [float(r) for r in rr]) for (e, rr) in episodios]
    caso = {'politica': politica, 'episodios': episodios,
            'exacto': [float(v) for v in g['valor_exacto_herramienta'](np.array(politica))]}
    for primera in (True, False):
        V, N, hist = g['evaluar_mc'](episodios, primera_visita=primera)
        caso['pv' if primera else 'cv'] = {'V': V.tolist(), 'N': N.tolist(), 'historia': hist.tolist()}
    casos_mc.append(caso)

# Regla de sorteo por intervalos del libro: el primer j con U < p_0 + ... + p_j
uniformes = rng.random(400).tolist()
siguientes = {str(s): [int(np.searchsorted(np.cumsum(g['P_uso'][s]), u, side='right')) for u in uniformes] for s in range(3)}

casos_td = []
for k, (alfa, dias, cada) in enumerate([(0.2, 6, 1), (0.02, 3000, 200), (0.1, 3000, 200), (0.3, 3000, 100), (0.5, 1000, 50)]):
    demandas = rng.choice(3, size=dias, p=g['prob_demanda']).astype(int) if k else np.array([1, 2, 0, 1, 1, 2])
    V, hist = g['td0'](demandas, alfa, cada=cada)
    caso = {'alfa': alfa, 'cada': cada, 'demandas': demandas.tolist(), 'V': V.tolist(), 'historia': hist.tolist()}
    if dias >= 1000:
        Vm, histm = g['mc_truncado'](demandas, H=40, cada=cada)
        caso['mc'] = {'V': Vm.tolist(), 'historia': histm.tolist()}
    casos_td.append(caso)

P_pi = np.zeros((4, 4)); r_pi = np.zeros(4)
for s in range(4):
    y = s + g['politica_f'][s]
    r_pi[s] = -(g['politica_f'][s] + g['L_ferreteria'](y))
    for d in range(3):
        P_pi[s, max(y - d, 0)] += g['prob_demanda'][d]
V_f = np.linalg.solve(np.eye(4) - g['GAMMA'] * P_pi, r_pi)

json.dump({'mc': casos_mc, 'uniformes': uniformes, 'siguientes': siguientes, 'td': casos_td, 'exacto_ferreteria': V_f.tolist()},
          open(sys.argv[2], 'w', encoding='utf-8'))
print(len(casos_mc), 'casos de Monte Carlo,', len(casos_td), 'de TD')
