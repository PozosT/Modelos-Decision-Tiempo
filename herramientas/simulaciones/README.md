# Simulaciones interactivas

Las páginas están en `_extra/simulaciones/`, que el libro publica en `simulaciones/`, y se incrustan en los capítulos con un `iframe` de clase `simulacion`; `_static/ajustar_marcos.js` ajusta el alto de cada marco a su contenido. Son HTML y JavaScript sin dependencias externas, con el mismo molde que las del libro *Prescriptive Analytics* (de allí vienen `graficos.js` y `estilo.css`).

- `comun.js`: generador con semilla (mulberry32), la fuente «números del libro», el sorteo por intervalos (el primer resultado j con U < p₀ + … + p_j) y el formato numérico.
- `dibujos.js`: la barra del sorteo con el uniforme U (o varias marcas, una por día), el histograma, la cadena de estados de un episodio y el mapa de calor.
- `mc_td.js`: los problemas del capítulo 9 (herramienta de corte y ferretería), sin dibujo.
- `hr_rollout.js`: los problemas del capítulo 8 (batería con horizonte rodante y dos productos con rollout por simulación), sin dibujo.
- Capítulo 8: `hr_pasada` (horizonte rodante, hora por hora), `rollout_pasada` (rollout por simulación, trayectoria por trayectoria) y `rollout_laboratorio` (trayectorias, ventana y números comunes, con mapa de calor).
- Capítulo 9: `mc_pasada` (Monte Carlo, episodio por episodio), `td_pasada` (TD(0), día a día) y `td_laboratorio` (TD(0) frente a Monte Carlo).

Pruebas: `referencias_mc_td.py` toma del cuaderno del capítulo 9 las funciones `evaluar_mc`, `valor_exacto_herramienta`, `td0`, `mc_truncado` y las demás, y guarda casos en `referencias_mc_td.json`; `prueba_mc_td.mjs` comprueba que `mc_td.js` los reproduce, junto con las cifras del cálculo a mano y varias invariantes.

`referencias_hr_rollout.py` ejecuta las celdas de cálculo del cuaderno del capítulo 8 (sin gráficos ni el experimento largo) y guarda políticas de horizonte rodante, valores exactos de los dos productos, retornos de `simular_retorno` con demandas fijas y valores de la ventana por enumeración; `prueba_hr_rollout.mjs` los compara con `hr_rollout.js`.

```bash
python referencias_hr_rollout.py ../../08_Horizonte_rodante_rollout/horizonte_rodante_rollout.ipynb referencias_hr_rollout.json
node prueba_hr_rollout.mjs ../../_extra/simulaciones referencias_hr_rollout.json
python referencias_mc_td.py ../../09_Monte_Carlo_TD/monte_carlo_td.ipynb referencias_mc_td.json
node prueba_mc_td.mjs ../../_extra/simulaciones referencias_mc_td.json
```

Una compilación incremental (`jupyter-book build .`) no vuelve a copiar `_extra`; después de cambiar una simulación, compile con `jupyter-book build --all .`. En GitHub Actions la compilación siempre parte de cero.
