# Cómo se escribe una clase

La clase 9 (`clases/clase09.md`) es la referencia aprobada por la profesora. Una clase nueva tiene su misma forma, su mismo nivel y su misma densidad por lámina. El formato del archivo está en `README.md` y el contenido de cada clase, en `ESQUEMA.md`.

## Contenido

- Exactamente 30 láminas, contando portada y cierre, con el reparto de `ESQUEMA.md`.
- Poca teoría. Una definición o un teorema se enuncia en una frase cuando un ejemplo lo necesita, sin demostraciones. La mayor parte son ejemplos de modelamiento y de código.
- Se abre con un problema y una cifra (lo que da una regla sencilla o la pregunta que el estudiante contesta), y la penúltima o la última lámina responde ese problema.
- Escalera ●○○, ●●○, ●●●. Cada ejemplo dice qué dificultad nueva agrega.
- En cada ejemplo, cada elemento del modelo tiene la matemática a la izquierda y las líneas de Python que lo escriben a la derecha, con la misma marca numerada; debajo, la salida real. Lo mismo con cada paso del algoritmo, con letras.
- Primero la cuenta a mano con los números sustituidos y después el código que da el mismo resultado. Lo que se enseña por primera vez se muestra con todos los casos.
- Después de cada resultado, qué significa en el problema y qué decisión cambia.
- Un ejercicio corto por clase, con la respuesta dentro de `<details><summary>Respuesta (tecla R)</summary>`.
- Última lámina: tabla que compara los ejemplos por el mismo procedimiento, qué necesita y qué entrega el método, cuándo deja de servir y qué trae la clase siguiente.
- Notas de la profesora en `notas/claseNN.md`, un archivo que Git no guarda, para unas 10 a 15 láminas: minuto (sesión de unos 90), pregunta literal al curso, error frecuente.

## Clase autocontenida

Quien abre una sola clase, sin haber visto las anteriores, la entiende de principio a fin. Un ejemplo que ya apareció en otra clase se desarrolla completo otra vez.

- El enunciado trae todos los datos: quién decide, cada cuánto, probabilidades, costos, capacidad y pregunta.
- Se recorren todos los pasos del modelo con la matemática y su código. De cada matriz o tabla que se calcula se muestra de dónde sale por lo menos una fila o casilla, y el código que la llena. No se copia una matriz ya resuelta.
- Toda función que se usa se escribe en una lámina visible, con sus pasos marcados. Los bloques `oculto` solo dibujan gráficas o repiten una corrida que el texto describe; no cargan datos ni funciones que el estudiante no ha visto.
- Todo valor con el que se compara (el óptimo, el valor exacto, un promedio de largo plazo) se calcula en la clase, y el método con el que se calcula se explica en una o dos frases.
- El texto no se apoya en «como en la clase 5», «la función de la clase 3» ni «el resultado de la semana 6». Solo el cierre nombra otra clase, para anunciar la siguiente.
- El espacio sale de juntar o quitar láminas menos necesarias. La clase sigue teniendo 30.

## Exactitud

- Los datos, la notación, los nombres de los estados y los resultados son los del capítulo. No se inventan datos, casos reales ni referencias. Las variantes de un ejercicio se calculan con código.
- Toda cifra escrita a mano (texto, tabla, fórmula, nota) se comprueba contra la salida del código de la clase o del cuaderno.
- `np.random.seed(...)` o un generador con semilla en toda simulación, y el texto cita lo que imprime esa corrida. Una clase se construye en menos de un minuto: se usan menos réplicas que en el cuaderno si hace falta.

## Código

- Plano, para estudiantes que están aprendiendo a programar: ciclos visibles, nombres en español, sin clases, sin `lambda` ni comprensiones enredadas, sin docstrings. Una función solo cuando se reutiliza.
- Líneas de 58 caracteres como máximo en una columna de 54 (66 con `chico`). Con salida, unas 20 líneas en total; con `chico`, unas 27.
- El código largo se parte en dos láminas seguidas que comparten variables.

## Redacción

- Español natural de Colombia, de usted. Oraciones completas y sencillas. Coma decimal en el texto y en las fórmulas (`0{,}5`); punto en el código y su salida.
- Los títulos nombran el contenido o el paso, como en un libro de texto. Sin titulares ingeniosos, sin preguntas de efecto y sin «parte 2».
- Sin frases hechas, antítesis («no es X, sino Y»), remates, personificaciones ni entusiasmo. Dos puntos y rayas con moderación. Nada de viñetas con el patrón «**Palabra:** texto».
- Un solo nombre para cada concepto, el del capítulo.

## Forma

- Fondo blanco y solo los colores del tema (`AZUL`, `VINO`, `DORADO`, `VERDE`, `GRIS`, ya disponibles en el código). Sin recuadros, sombras ni iconos.
- Diagramas y flujogramas horizontales, nunca verticales. Se usan los de `diagramas/cNN_*.svg`.
- Gráficas con `matplotlib` en bloques `oculto alt="..."`, de unos 6,4 × 4 pulgadas, con ejes rotulados y sin leyenda cuando se puede rotular la línea.
- `node revisar.mjs claseNN carpeta` no debe dar avisos, y hay que mirar las láminas una por una.

## Cinta de pasos

- Clases 1 a 8: `Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución`
- Clases 9 y 10: `Épocas | Estados | Decisiones | Retornos | Transiciones | Contorno | Algoritmo | Solución`
- Clases 11 a 22: `Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución`
