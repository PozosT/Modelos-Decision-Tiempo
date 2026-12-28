# Modelos de Decisión en el Tiempo

Notas de clase del curso *Modelos de Decisión en el Tiempo*, del Departamento de Ingeniería Industrial de la Universidad de los Andes. El curso trata los sistemas que cambian de estado con el paso del tiempo y de forma aleatoria, como un inventario que sube y baja con la demanda, una máquina que se desgasta o un mercado que alterna entre rachas buenas y malas, y enseña a describirlos, a predecir su comportamiento y a decidir sobre ellos período tras período.

El recorrido tiene tres partes. La primera estudia las cadenas de Markov a tiempo discreto, que describen cómo evoluciona un sistema cuando nadie interviene. La segunda agrega las decisiones y llega a los procesos de decisión de Markov, que se resuelven con programación dinámica (inducción hacia atrás, iteración de valor, iteración de política y programación lineal) o se aproximan con horizonte rodante y *rollout*. La tercera parte quita el supuesto de que se conoce el modelo y presenta el aprendizaje por refuerzo, en el que la política se aprende a partir de la experiencia, con Monte Carlo, diferencias temporales, SARSA y Q-learning.

## Primero decidir, después calcular

El libro tiene siete [laboratorios de decisión](laboratorios/laboratorios.md). En ellos usted maneja un sistema (una ferretería, un embalse, una batería, un robot), escribe su propia política antes de conocer el método y recibe su valor exacto. Después de estudiar el capítulo vuelve al laboratorio, mejora la respuesta con lo que aprendió y explica qué cambió. Cada capítulo indica qué laboratorio le corresponde y en qué momento usarlo; el capítulo 3 no tiene uno propio.

Con la misma idea, cada ejemplo trae después del enunciado una sección llamada «Su primera respuesta», que le pide una decisión o una predicción. Escríbala antes de seguir leyendo. No importa si es equivocada: sirve para saber qué suponía usted antes de hacer las cuentas.

## Cómo está organizado cada capítulo

Cada capítulo es un cuaderno de Python con la misma estructura:

1. una lectura breve sobre el origen de la idea o sobre un problema real que la motivó;
2. las definiciones y resultados del tema, con la notación del curso;
3. tres ejemplos de dificultad creciente, en los que primero se resuelve el problema a mano, con todos los pasos, y después se programa la solución para comprobar las cuentas y ver, con gráficos y simulaciones, lo que el cálculo a mano no deja ver;
4. las referencias.

El código usa las herramientas de la complementaria de fundamentos de Python, es decir, listas, ciclos, funciones, `numpy` y `matplotlib`, además de `scipy.stats` para las distribuciones de probabilidad. Casi todos los ejemplos terminan con una verificación con `jmarkov`, la librería de cadenas de Markov del curso. Las simulaciones interactivas de cada capítulo recorren los algoritmos paso a paso y permiten cambiar los datos.

## Cómo usar los cuadernos

Los cuadernos están guardados con sus resultados, de modo que se pueden leer sin ejecutar nada. Para ejecutarlos, cada página tiene un botón (el cohete de la barra superior) que la abre en Google Colab. Colab ya trae `numpy`, `scipy` y `matplotlib`, pero no `jmarkov` ni `pulp`; antes de ejecutar un cuaderno allí, agregue al comienzo una celda con

```
!pip install jmarkov "pulp<4"
```

Para trabajar en un computador propio, las bibliotecas necesarias están en `requirements-curso.txt` del repositorio:

```bash
pip install -r requirements-curso.txt
```

Los ejemplos fijan la semilla de los generadores aleatorios, así que una nueva ejecución reproduce las figuras y las cifras del libro.

## Textos guía

- V. G. Kulkarni, *Modeling and Analysis of Stochastic Systems*, tercera edición, CRC Press, 2016.
- M. L. Puterman, *Markov Decision Processes: Discrete Stochastic Dynamic Programming*, Wiley, 1994.
- R. S. Sutton y A. G. Barto, *Reinforcement Learning: An Introduction*, segunda edición, MIT Press, 2018.
- S. Zhao, *Mathematical Foundations of Reinforcement Learning*, Springer, 2025.
