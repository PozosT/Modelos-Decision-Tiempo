# Presentaciones de clase

Cada clase es un archivo de texto en `clases/`. `construir.py` ejecuta su código, incrusta la salida, convierte las fórmulas y escribe un HTML completo en `_extra/presentaciones/`, que se abre sin conexión. El plan de las 22 clases está en `ESQUEMA.md`.

```bash
npm install
```

```bash
pip install numpy matplotlib markdown-it-py pygments pulp
```

```bash
python construir.py clase09
```

Las presentaciones del sitio salen sin las notas para dictar. Las notas están en `notas/claseNN.md`, cada una debajo de una línea `=== ` con el título de su lámina. La profesora guarda esa carpeta y la copia aquí cuando la necesita. Esta orden escribe en `con_notas/` las presentaciones con notas. Git no guarda ninguna de las dos carpetas.

```bash
python construir.py --notas
```

**Controles.** Flechas o espacio para avanzar, O para ver todas las láminas, N para las notas de la profesora (solo en la copia con notas), R para abrir la respuesta de un ejercicio. Al imprimir desde el navegador sale una lámina por página.

## Formato

- La cabecera lleva `numero`, `titulo` y `pasos` (separados por `|`), que forman la cinta del pie.
- `=== Título || paso=4,6 || ejemplo=●●○ Embalse` abre una lámina.
- `:::cols 46 54`, `|||` y `:::` arman dos columnas con esos anchos.
- `{4}` en el texto y `#@4` al final de una línea de código ponen la misma marca. Los números son pasos del modelo y las letras `a` a `h`, pasos de un algoritmo.
- Los bloques `python` comparten variables en toda la clase. Opciones: `chico` (letra menor), `oculto` (solo la gráfica), `ver` (no se ejecuta), `nosalida`.

Las reglas de contenido, redacción y código están en `GUIA.md`. `node revisar.mjs clase09 carpeta` avisa de desbordes y guarda una imagen de cada lámina.
