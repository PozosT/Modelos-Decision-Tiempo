# Simulaciones interactivas

Las páginas están en `_extra/simulaciones/`, que el libro publica en `simulaciones/`, y se incrustan en los capítulos con un `iframe` de clase `simulacion`; `_static/ajustar_marcos.js` ajusta el alto de cada marco a su contenido. Son HTML y JavaScript sin dependencias externas, con el mismo molde que las del libro *Prescriptive Analytics* (de allí vienen `graficos.js` y `estilo.css`).

- `comun.js`: generador con semilla (mulberry32), la fuente «números del libro», el sorteo por intervalos (el primer resultado j con U < p₀ + … + p_j) y el formato numérico.
- `dibujos.js`: la barra del sorteo con el uniforme U, el histograma y la cadena de estados de un episodio.
- `mc_td.js`: los problemas del capítulo 9 (herramienta de corte y ferretería), sin dibujo.
- Capítulo 9: `mc_pasada` (Monte Carlo, episodio por episodio), `td_pasada` (TD(0), día a día) y `td_laboratorio` (TD(0) frente a Monte Carlo).

Pruebas: `referencias_mc_td.py` toma del cuaderno del capítulo 9 las funciones `evaluar_mc`, `valor_exacto_herramienta`, `td0`, `mc_truncado` y las demás, y guarda casos en `referencias_mc_td.json`; `prueba_mc_td.mjs` comprueba que `mc_td.js` los reproduce, junto con las cifras del cálculo a mano y varias invariantes.

```bash
python referencias_mc_td.py ../../09_Monte_Carlo_TD/monte_carlo_td.ipynb referencias_mc_td.json
node prueba_mc_td.mjs ../../_extra/simulaciones referencias_mc_td.json
```

Una compilación incremental (`jupyter-book build .`) no vuelve a copiar `_extra`; después de cambiar una simulación, compile con `jupyter-book build --all .`. En GitHub Actions la compilación siempre parte de cero.
