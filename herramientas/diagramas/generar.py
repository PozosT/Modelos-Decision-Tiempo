"""generar.py: dibuja todos los diagramas de los capítulos en la carpeta `diagramas/`.

Uso: python3 herramientas/diagramas/generar.py
"""
import importlib

total = 0
for parte in ("parte1", "parte2", "parte3"):
    try:
        modulo = importlib.import_module(parte)
    except ModuleNotFoundError as e:
        if e.name != parte:
            raise
        continue
    for dibujo in modulo.TODOS:
        dibujo().guarda()
        total += 1
print(f"{total} diagramas")
