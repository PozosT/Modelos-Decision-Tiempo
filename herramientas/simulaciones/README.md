# Simulaciones interactivas

Las páginas están en `_extra/simulaciones/`, que el libro publica en `simulaciones/`, y se incrustan en los capítulos con un `iframe` de clase `simulacion`; `_static/ajustar_marcos.js` ajusta el alto de cada marco a su contenido. Son HTML y JavaScript sin dependencias externas, con el mismo molde que las del libro *Prescriptive Analytics* (de allí vienen `graficos.js` y `estilo.css`).

- `comun.js`: generador con semilla (mulberry32), la fuente «números del libro», el sorteo por intervalos (el primer resultado j con U < p₀ + … + p_j) y el formato numérico.
- `dibujos.js`: la barra del sorteo con el uniforme U (o varias marcas, una por día), el histograma, la cadena de estados de un episodio y el mapa de calor.
- `cadenas.js`: las cadenas del módulo 1 (matrices de los ejemplos, validación, π(n), trayectorias con U, conteo de pares, accesibilidad, clases, clases cerradas, período, el sistema de `estacionaria` resuelto con eliminación gaussiana y pivoteo parcial, `matriz_pagerank` y el taller del capítulo 2, y del capítulo 3 `primera_pasada`, `prob_no_llegar` y `tiempo_hasta`, qué estados llegan a A con probabilidad 1 y los tiempos exactos de la urna de los Ehrenfest para N grande, y del capítulo 4 la forma canónica, `analisis_absorbente` con N, B, t, la varianza y los costos, la cola P(T > n), `ruina`, `jugar`, `simular_pieza`, `linea_con_limite` y `resumen_linea`), sin dibujo.
- `grafo.js`: el diagrama de transición en SVG (hasta 8 estados; en línea si solo hay transiciones entre vecinos, o en posiciones fijas; el marco se agranda si un lazo se sale) y el editor de la matriz, con la suma de cada fila y el botón para normalizarla.
- `graficos.js`: además de las líneas, barras pareadas (`graficoBarras`) para comparar una distribución exacta con frecuencias simuladas.
- `flujograma.js`: dibuja una función del cuaderno como flujograma (inicio, procesos, ciclos con su regreso, condiciones y fin), resalta el paso activo (o varios, cuando un paso de la página recorre varias cajas) y las líneas de código que le corresponden, y llena la franja que une fórmula, flujograma, código y valores; si el paso pasa fuera de la función, la franja lo dice. Corta los textos largos después de un paréntesis y reduce el dibujo si no cabe en su columna.
- Capítulo 1: `cadena_pasada` (una trayectoria o π(n), paso a paso, con `simular_cadena` y `distribuciones` como flujogramas), `ergodicidad` (accesibilidad, clases, clases cerradas, recurrencia, período con la función `periodo` y veredicto) y `estimar_laboratorio` (estimar P contando pares, con `contar_pares`).
- Capítulo 2: `hacia_estacionaria` (π(n) desde cada estado, fracción del tiempo de una trayectoria y la función `estacionaria` como flujograma, con el sistema fila por fila) y `pagerank_laboratorio` (enlaces que se ponen o quitan con clics en el diagrama, α, convergencia con la cota αⁿ y la matriz G).
- Capítulo 3: `primera_pasada` (un viaje hasta A con `tiempo_hasta` como flujograma, la distribución de T_A en muchos viajes frente a (Qⁿ1)ᵢ, la función `primera_pasada` con su sistema fila por fila y el tiempo de regreso frente a 1/π*) y `ehrenfest_laboratorio` (la urna con N entre 2 y 100 bolas y los tiempos exactos para vaciarla y para volver a la mitad).
- Capítulo 4: `absorcion` (la forma canónica Q | R, una partida o una pieza hasta la absorción con `jugar` o `simular_pieza` como flujograma, las visitas y el estado final de muchas frente a N y B, y `analisis_absorbente` paso a paso), `apuestas_laboratorio` (apostar de a poco o de una vez, con trayectorias, valores exactos frente a simulados y las curvas de probabilidad de ganar) y `reprocesos_laboratorio` (cómo arma `linea_con_limite` la cadena ampliada y si conviene el límite, con el costo del reproceso desde el que conviene).
- `mc_td.js`: los problemas del capítulo 9 (herramienta de corte y ferretería), sin dibujo.
- `hr_rollout.js`: los problemas del capítulo 8 (batería con horizonte rodante y dos productos con rollout por simulación), sin dibujo.
- `rl_control.js`: los problemas del capítulo 10 (herramienta con Q-learning o SARSA y línea con los dos), sin dibujo. La decisión ε-voraz se sortea con un solo uniforme, la regla de los cálculos a mano: la voraz ocupa el primer tramo.
- `dq_moldeado.js`: los problemas del capítulo 11 (piloto de ubicaciones, ruta con Q-learning y Double Q, calibración con moldeado), sin dibujo. Sortean como el cuaderno: `azar()` hace de `np.random.random()` y ⌊U·n⌋ de `np.random.randint(n)`.
- `hiper_lab.js`: motor del laboratorio del módulo 3. Los dos productos del capítulo 10 con SARSA, SARSA esperado, Q-learning y Double Q (reproduce `aprender` del cuaderno), el modelo completo para la pérdida frente al óptimo, y la calibración con Φ = κ·s.
- Capítulo 11: `optimizador_pasada` (la maldición del optimizador, piloto por piloto), `ruta_doble` (Q-learning y Double Q, entrega por entrega) y `calib_pasada` (tres técnicos, con y sin moldeado y con bono, con `q_learning_calibracion` como flujograma). Al final del capítulo, `hiper_laboratorio` (laboratorio del módulo 3: cómo se combinan los hiperparámetros).
- Capítulo 10: `herramienta_q` (Q-learning o SARSA, herramienta por herramienta, con `aprender_herramienta` como flujograma), `linea_pasada` (SARSA y Q-learning lado a lado, hora por hora) y `linea_laboratorio` (ε y α, con mapas de calor).
- Capítulo 8: `hr_pasada` (horizonte rodante, hora por hora, con `horizonte_rodante` como flujograma), `rollout_pasada` (rollout por simulación, trayectoria por trayectoria, con `simular_retorno` y `rollout_simulado` como flujograma) y `rollout_laboratorio` (trayectorias, ventana y números comunes, con mapa de calor).
- Capítulo 9: `mc_pasada` (Monte Carlo, episodio por episodio, con `generar_episodio`, `retornos_acumulados` y `evaluar_mc` como flujograma), `td_pasada` (TD(0), día a día, con `paso_ferreteria` y `td0` como flujograma) y `td_laboratorio` (TD(0) frente a Monte Carlo).

El código que muestran los flujogramas es el del cuaderno, línea por línea; al cambiar una de esas funciones en el cuaderno hay que copiarla de nuevo en la constante `CODIGO` de la página.

Pruebas: `referencias_mc_td.py` toma del cuaderno del capítulo 9 las funciones `evaluar_mc`, `valor_exacto_herramienta`, `td0`, `mc_truncado` y las demás, y guarda casos en `referencias_mc_td.json`; `prueba_mc_td.mjs` comprueba que `mc_td.js` los reproduce, junto con las cifras del cálculo a mano y varias invariantes.

`referencias_hr_rollout.py` ejecuta las celdas de cálculo del cuaderno del capítulo 8 (sin gráficos ni el experimento largo) y guarda políticas de horizonte rodante, valores exactos de los dos productos, retornos de `simular_retorno` con demandas fijas y valores de la ventana por enumeración; `prueba_hr_rollout.mjs` los compara con `hr_rollout.js`.

`referencias_rl_control.py` toma del cuaderno del capítulo 10 las funciones de la herramienta y de la línea y las corre con listas fijas de uniformes. Como el cuaderno sortea la decisión ε-voraz con dos números y las simulaciones con uno, reemplaza solo `elegir_herramienta` y `elegir_linea` por la regla de un número; el simulador, los objetivos y las actualizaciones son los del cuaderno. `prueba_rl_control.mjs` compara con `rl_control.js`.

`referencias_dq_moldeado.py` corre, con listas fijas de uniformes, `q_learning_ruta`, `doble_q_ruta` y `q_learning_calibracion` del cuaderno del capítulo 11 y `aprender` del ejemplo 3 del capítulo 10, sin reemplazar nada, y guarda además el modelo y el óptimo de los dos productos; `prueba_dq_moldeado.mjs` compara con `dq_moldeado.js` y `hiper_lab.js` y comprueba las cifras a mano del capítulo 11, la equivalencia entre moldear y empezar con Q = Φ y varias invariantes.

`referencias_cadenas.py` corre `distribuciones`, `simular_cadena`, `contar_pares`, `periodo` y `matriz_ferreteria` del cuaderno del capítulo 1 con uniformes fijos (reemplaza `np.random.choice` por lo que hace numpy por dentro, `searchsorted` sobre la fila acumulada) y clasifica 300 matrices al azar por fuerza bruta; `prueba_cadenas.mjs` compara con `cadenas.js`.

`referencias_estacionaria.py` corre `estacionaria`, `matriz_pagerank`, `matriz_taller`, `estacionaria_nacimiento_muerte` y `distribuciones` del cuaderno del capítulo 2 sobre 400 matrices y 150 redes al azar y sobre las redes del laboratorio; guarda `singular` cuando `np.linalg.solve` lanza `LinAlgError`. `prueba_estacionaria.mjs` compara con `cadenas.js`, comprueba que el sistema es singular exactamente cuando hay más de una clase cerrada (numpy, por redondeo, a veces no lanza el error y devuelve una de las soluciones; la prueba verifica que es estacionaria), la cota ‖π(n) − π*‖ ≤ αⁿ ‖π(0) − π*‖ y las cifras del libro.

`referencias_primera_pasada.py` corre `primera_pasada`, `prob_no_llegar`, `tiempo_hasta` (con uniformes fijos), `estacionaria`, `matriz_ehrenfest` y `matriz_taller` del cuaderno del capítulo 3 sobre 300 matrices con destinos al azar y 60 cadenas irreducibles; calcula por otro camino qué estados llegan a A con probabilidad 1 y la cola de T_A con A absorbente, y los tiempos de la urna con fracciones exactas. `prueba_primera_pasada.mjs` compara con `cadenas.js`, comprueba m_jj = 1/π*_j, las cifras del capítulo (ferretería, urna, taller con uno y dos técnicos) y que `np.linalg.solve` pierde la precisión con la urna grande (con N = 60 devuelve un número negativo).

`referencias_absorcion.py` corre `analisis_absorbente`, `ruina`, `jugar` y `simular_pieza` (con uniformes fijos), `linea_con_limite` y `resumen_linea` del cuaderno del capítulo 4 sobre 300 cadenas al azar, 200 ruinas y 50 líneas (con otro daño y otro costo del reproceso cambiando a mano las filas del reproceso), decide por otro camino qué cadenas son absorbentes y calcula la cola P(T > n) con potencias de Q. `prueba_absorcion.mjs` compara con `cadenas.js`, comprueba la forma canónica, que I − Q es singular exactamente cuando la cadena no es absorbente, la fórmula cerrada de la ruina, las cifras del capítulo (ruleta, Pascal, la jugadora, la línea con y sin límite, cuentas por cobrar) y las respuestas de los laboratorios.

```bash
python referencias_absorcion.py ../../04_Cadenas_absorbentes/cadenas_absorbentes.ipynb referencias_absorcion.json
node prueba_absorcion.mjs ../../_extra/simulaciones referencias_absorcion.json
python referencias_primera_pasada.py ../../03_Primera_pasada/primera_pasada_y_ocupacion.ipynb referencias_primera_pasada.json
node prueba_primera_pasada.mjs ../../_extra/simulaciones referencias_primera_pasada.json
python referencias_estacionaria.py ../../02_Distribucion_estacionaria/distribucion_estacionaria.ipynb referencias_estacionaria.json
node prueba_estacionaria.mjs ../../_extra/simulaciones referencias_estacionaria.json
python referencias_cadenas.py ../../01_Cadenas_de_Markov/cadenas_de_markov.ipynb referencias_cadenas.json
node prueba_cadenas.mjs ../../_extra/simulaciones referencias_cadenas.json
python referencias_dq_moldeado.py ../../10_SARSA_Q_learning/sarsa_q_learning.ipynb ../../11_Double_Q_shaping/double_q_shaping.ipynb referencias_dq_moldeado.json
node prueba_dq_moldeado.mjs ../../_extra/simulaciones referencias_dq_moldeado.json
python referencias_rl_control.py ../../10_SARSA_Q_learning/sarsa_q_learning.ipynb referencias_rl_control.json
node prueba_rl_control.mjs ../../_extra/simulaciones referencias_rl_control.json
python referencias_hr_rollout.py ../../08_Horizonte_rodante_rollout/horizonte_rodante_rollout.ipynb referencias_hr_rollout.json
node prueba_hr_rollout.mjs ../../_extra/simulaciones referencias_hr_rollout.json
python referencias_mc_td.py ../../09_Monte_Carlo_TD/monte_carlo_td.ipynb referencias_mc_td.json
node prueba_mc_td.mjs ../../_extra/simulaciones referencias_mc_td.json
```

Una compilación incremental (`jupyter-book build .`) no vuelve a copiar `_extra`; después de cambiar una simulación, compile con `jupyter-book build --all .`. En GitHub Actions la compilación siempre parte de cero.
