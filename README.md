# Modelos de Decisión en el Tiempo

Notas de clase del curso *Modelos de Decisión en el Tiempo*, Departamento de Ingeniería Industrial, Universidad de los Andes.

El libro está publicado en <https://pozost.github.io/Modelos-Decision-Tiempo/>.

## Laboratorios de decisión

Las páginas de `laboratorios/` incrustan los siete laboratorios de `_extra/ambientes/`, en los que el estudiante juega, escribe su política, recibe su valor exacto y la mejora con el método del capítulo. Las respuestas se guardan en el navegador del estudiante y se entregan como un archivo JSON, que el tablero del docente (`ambientes/tablero.html` en el sitio publicado) lee y vuelve a evaluar. La documentación del código y de sus pruebas está en `herramientas/simulaciones/README.md`.

## Compilar el libro

```bash
pip install -r requirements.txt
jupyter-book build .
```

Los cuadernos se guardan con sus salidas y el libro no los vuelve a ejecutar. Para ejecutarlos se necesitan las bibliotecas de `requirements-curso.txt`.
