# Diagramas de los conceptos

Los SVG de `diagramas/` acompañan los conceptos de los capítulos, cada uno seguido de un ejemplo pequeño en el texto. Se dibujan con Python, sin dependencias, y son horizontales, de 760 píxeles de ancho.

```bash
python3 herramientas/diagramas/cifras.py
python3 herramientas/diagramas/generar.py
```

- `cifras.py`: calcula y comprueba todas las cifras de los ejemplos pequeños. Al cambiar un dato hay que actualizar también el texto del cuaderno.
- `lienzo.py`: las piezas del dibujo (nodos, cajas, flechas, lazos, matrices y barras) y la paleta. El texto entre `$` va en cursiva matemática, con `_{}` y `^{}`.
- `parte1.py`, `parte2.py` y `parte3.py`: los diagramas de los capítulos 1 a 4, 5 a 8 y 9 a 11. El nombre de cada archivo empieza por el capítulo (`c05_bellman.svg`).

Tres ejemplos sirven de hilo: la impresora (capítulos 1 a 3), el trámite (capítulo 4) y la bicicleta de alquiler (capítulos 5 a 11).
