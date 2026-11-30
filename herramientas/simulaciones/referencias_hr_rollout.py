"""Ejecuta las celdas de cálculo del cuaderno del capítulo 8 (sin gráficos ni el experimento largo del
rollout) y guarda casos para comparar con hr_rollout.js: políticas de horizonte rodante de la batería,
valores exactos de los dos productos, retornos de simular_retorno con demandas fijas y valores exactos
de la ventana del rollout por enumeración.
Uso: python referencias_hr_rollout.py <cuaderno del capítulo 8> <salida.json>"""
import contextlib, io, itertools, json, sys
import matplotlib
matplotlib.use("Agg")
import numpy as np

nb = json.load(open(sys.argv[1], encoding='utf-8'))
g = {}
for c in nb['cells']:
    if c['cell_type'] != 'code':
        continue
    src = ''.join(c['source'])
    if 'plt.show()' in src or 'for comunes in' in src or 'dtmdp(' in src:
        continue
    with contextlib.redirect_stdout(io.StringIO()):
        exec(src, g)
for nombre in ('codiciosa', 'evaluar_politica', 'iteracion_valor', 'horizonte_rodante', 'matrices_bat', 'retornos_bat',
               'matrices_2', 'retornos_2', 'base_2', 'V_base_2', 'rollout_2', 'Q_base_2', 'V_opt_2', 'opt_2', 'simular_retorno',
               'estados_2', 'acciones_2', 'prob_demanda', 'GAMMA'):
    assert nombre in g, nombre

V_opt_bat, pol_opt_bat = g['iteracion_valor'](g['matrices_bat'], g['retornos_bat'], g['GAMMA'])
bateria = []
for kappa in (0, 10, 20, 30, 40):
    terminal = np.array([kappa * c for c in (0, 0, 1, 1, 2, 2)], dtype=float)
    for H in range(1, 7):
        pol = g['horizonte_rodante'](g['matrices_bat'], g['retornos_bat'], g['GAMMA'], terminal, H)
        V = g['evaluar_politica'](g['matrices_bat'], g['retornos_bat'], g['GAMMA'], pol)
        bateria.append({'kappa': kappa, 'H': H, 'politica': [int(a) for a in pol], 'V': V.tolist()})

rng = np.random.default_rng(8)
simulaciones = []
for _ in range(40):
    s = int(rng.integers(16))
    factibles = [a for a in range(16) if not np.isnan(g['retornos_2'][s, a])]
    a = int(rng.choice(factibles))
    M, H = int(rng.integers(1, 8)), int(rng.integers(1, 12))
    dem = rng.choice(3, size=(M, H, 2), p=g['prob_demanda'])
    simulaciones.append({'estado': s, 'accion': a, 'demandas': dem.tolist(),
                         'media': float(g['simular_retorno'](g['estados_2'][s], g['acciones_2'][a], dem))})

# Valor exacto de la ventana por enumeración de todas las demandas
ventanas = []
p = g['prob_demanda']
for (s, H) in ((1, 2), (0, 2), (5, 3), (12, 2)):
    valores = {}
    for a in range(16):
        if np.isnan(g['retornos_2'][s, a]):
            continue
        total = 0.0
        for combo in itertools.product(range(3), repeat=2 * H):
            prob = np.prod([p[d] for d in combo])
            dem = np.array(combo).reshape(1, H, 2)
            total += prob * g['simular_retorno'](g['estados_2'][s], g['acciones_2'][a], dem)
        valores[str(a)] = total
    ventanas.append({'estado': s, 'H': H, 'valores': valores})

nan_a_none = lambda M: [[None if np.isnan(x) else float(x) for x in fila] for fila in M]
json.dump({'V_opt_bat': V_opt_bat.tolist(), 'pol_opt_bat': [int(a) for a in pol_opt_bat], 'bateria': bateria,
           'V_base_2': g['V_base_2'].tolist(), 'rollout_2': [int(a) for a in g['rollout_2']], 'Q_base_2': nan_a_none(g['Q_base_2']),
           'V_opt_2': g['V_opt_2'].tolist(), 'opt_2': [int(a) for a in g['opt_2']], 'base_2': [int(a) for a in g['base_2']],
           'simulaciones': simulaciones, 'ventanas': ventanas}, open(sys.argv[2], 'w', encoding='utf-8'))
print(len(bateria), 'ventanas de la batería,', len(simulaciones), 'simulaciones,', len(ventanas), 'valores de ventana')
