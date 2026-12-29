numero: 1
titulo: De la situación a la matriz de transición
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 1. De la situación a la matriz de transición || tipo=portada
Modelos de decisión en el tiempo · Semana 1, primera clase

Al terminar, usted modela en cuatro pasos un sistema que cambia al azar de un período a otro y escribe su matriz de transición en Python.

=== El problema: cuántos taladros habrá mañana || ejemplo=Ferretería
:::cols 58 42
Una ferretería vende un taladro y tiene espacio para 3 unidades. Al abrir, si no queda ninguna unidad, se piden 3, que llegan antes de atender al primer cliente. Si queda alguna, no se pide.

La demanda de un día no depende de la de los demás días. La demanda que no se puede atender se pierde.

Hoy la ferretería abre con 2 taladros. ¿Con cuántos abrirá mañana? ¿Qué probabilidad le da usted a que mañana la bodega esté vacía?
|||
| Demanda del día | Probabilidad |
|---|---|
| 0 | 0,3 |
| 1 | 0,5 |
| 2 | 0,2 |

| | Su respuesta |
|---|---|
| Unidades mañana | |
| Probabilidad de bodega vacía | |
:::
??? **Minuto 0.** Cada estudiante escribe los dos números antes de avanzar. Se comparan en la lámina 29.

=== Estimación con la demanda media || ejemplo=Ferretería
:::cols 46 54
La demanda media se obtiene al multiplicar cada demanda por su probabilidad y sumar.
$$0\cdot 0{,}3+1\cdot 0{,}5+2\cdot 0{,}2=0{,}9$$

Si hoy hay 2 taladros, para mañana se esperan $2-0{,}9=1{,}1$.

La ferretería nunca abre con 1,1 taladros, y el promedio tampoco informa qué tan probable es encontrar la bodega vacía. Hace falta la probabilidad de cada valor posible.

En Python, `=` guarda el resultado de la derecha con el nombre de la izquierda, `*` multiplica y `print` muestra lo que está entre paréntesis. Los decimales llevan punto.
|||
```python
demanda_media = 0 * 0.3 + 1 * 0.5 + 2 * 0.2

unidades_hoy = 2
estimacion = unidades_hoy - demanda_media

print("Demanda media:", demanda_media)
print("Estimación para mañana:", estimacion)
```
:::

=== Los pasos del modelo y su lugar en el código
| | Paso | Pregunta que responde | En Python |
|---|---|---|---|
| {1} | Temporalidad $n=0,1,2,\dots$ | ¿Cada cuánto y en qué momento se observa? | la posición `n` de una lista |
| {2} | Variable de estado $X_n$ | ¿Qué se mide en cada observación? | el valor `x[n]` |
| {3} | Espacio de estados $\mathcal S$ | ¿Qué valores puede tomar $X_n$? | los números `0`, `1`, `2`, … |
| {4} | Transiciones $p_{ij}$ | ¿Con qué probabilidad se pasa de $i$ a $j$? | `P[i, j]`, fila `i` y columna `j` |
| {5} | Algoritmo | ¿Con qué cuentas se llena la matriz? | un ciclo `for` |
| {6} | Solución | ¿Qué dice la matriz sobre el período siguiente? | una fila, `P[i]` |

Con los cuatro primeros pasos queda modelado el sistema. En toda la clase, el número en círculo que acompaña una línea de código indica qué paso se escribe en ella.

=== Una impresora que funciona o está dañada || ejemplo=●○○ Impresora
![Una trayectoria de la impresora, con el estado de cada día de izquierda a derecha](../../../diagramas/c01_proceso.svg)

Una oficina revisa cada mañana si su impresora funciona (F) o está dañada (D). La que funciona se daña antes de la mañana siguiente con probabilidad 0,2. La dañada queda reparada al día siguiente con probabilidad 0,6, sin importar cuándo se dañó.

El diagrama muestra lo que pasó en seis días. Otra semana daría otra secuencia, porque los daños y las reparaciones son aleatorios.
??? **Minuto 10.** Pregunta: ¿qué hay que saber hoy para decir qué tan probable es que la impresora funcione mañana?

=== Temporalidad y variable de estado de la impresora || paso=1,2 || ejemplo=●○○ Impresora
:::cols 46 54
{1} Se observa una vez al día, en la mañana. El período $n$ es el día, $n=0,1,2,\dots$

{2} $X_n$ es la condición de la impresora la mañana del día $n$. En la semana del diagrama,
$$X_0=F,\quad X_1=F,\quad X_2=D$$

Una **lista** guarda varios valores en orden, entre corchetes y separados por comas.

El **índice** es la posición de un valor en la lista. Python cuenta desde 0, igual que los días del modelo, y por eso `semana[2]` es $X_2$.
|||
```python
semana = ["F", "F", "D", "F", "F", "D"]    #@2

n = 2                                      #@1
print("Día", n, "estado", semana[n])       #@2

n = 4                                      #@1
print("Día", n, "estado", semana[n])       #@2

print("Días observados:", len(semana))
```
:::
??? Error frecuente: creer que `semana[2]` es el segundo valor. Es el tercero, porque el primero es `semana[0]`. `len` cuenta cuántos valores hay.

=== Espacio de estados de la impresora || paso=3 || ejemplo=●○○ Impresora
:::cols 46 54
{3} La impresora solo puede estar en una de dos condiciones,
$$\mathcal S=\{F,D\}$$

Para guardar las probabilidades en una matriz, cada estado necesita un número. Se escoge

| Estado | Número |
|---|---|
| F, funciona | 0 |
| D, dañada | 1 |

La línea `F, D = 0, 1` guarda dos valores de una vez. Desde ahora `F` vale 0 y `D` vale 1, y el código se lee con las letras del modelo.
|||
```python
estados = ["funciona", "dañada"]        #@3
F, D = 0, 1                             #@3

print("Número de estados:", len(estados))
print("El estado", F, "es", estados[F])
print("El estado", D, "es", estados[D])
```
:::

=== La propiedad de Markov || paso=2 || ejemplo=●○○ Impresora
![Con las historias F, F, D y D, D, D la probabilidad de cada estado de mañana es la misma](../../../diagramas/c01_markov.svg)

Si hoy está dañada, mañana funciona con probabilidad 0,6, tanto después de F, F, D como después de D, D, D. Esta es la **propiedad de Markov**, según la cual el estado de hoy basta para predecir el de mañana. Un modelo que la cumple, con probabilidades que no cambian de un día a otro, es una **cadena de Markov**.

Si el técnico tardara siempre dos días exactos, haría falta saber cuántos días lleva dañada. La propiedad se recupera con tres estados, que son F, D1 (primer día dañada) y D2 (segundo día).
??? **Minuto 20.** Muestre el caso del técnico de dos días antes de dar la solución y pida un estado que sí alcance. Elegir el estado es la parte más importante del modelo.

=== De dos datos del enunciado a cuatro probabilidades || paso=4 || ejemplo=●○○ Impresora
:::cols 46 54
{4} $p_{ij}$ es la probabilidad de estar mañana en $j$ si hoy se está en $i$. El enunciado da dos de las cuatro.

| Hoy | Mañana | Probabilidad |
|---|---|---|
| F | D | $p_{FD}=0{,}2$ |
| F | F | $p_{FF}=1-0{,}2=0{,}8$ |
| D | F | $p_{DF}=0{,}6$ |
| D | D | $p_{DD}=1-0{,}6=0{,}4$ |

Las otras dos salen por diferencia, porque mañana la impresora tiene que estar en alguno de los dos estados.
|||
```python
p_FD = 0.2           #@4
p_FF = 1 - p_FD      #@4

p_DF = 0.6           #@4
p_DD = 1 - p_DF      #@4

print("Hoy funciona:", p_FF, "y", p_FD)
print("Hoy dañada:  ", p_DF, "y", p_DD)
```
:::

=== Diagrama y matriz de transición de la impresora || paso=4 || ejemplo=●○○ Impresora
![El diagrama de transición de la impresora y su matriz, con una fila por estado de partida](../../../diagramas/c01_matriz.svg)

Cada flecha del diagrama es una casilla de la matriz $P$. La fila es el estado de hoy y la columna, el de mañana. La flecha que sale de F y llega a D es $p_{FD}=0{,}2$, en la fila F y la columna D.

Las flechas que salen de un estado suman uno, y por eso cada fila suma uno. Las columnas suman 1,4 y 0,6, porque reúnen probabilidades que parten de estados distintos.
??? Pregunta: ¿qué flecha es la casilla de la fila D y la columna F? Error frecuente: leer primero la columna.

=== La matriz como arreglo de `numpy` || paso=4 || ejemplo=●○○ Impresora
:::cols 46 54
{4} La matriz pasa al código con la misma forma.
$$P=\quad\begin{array}{c|cc} & F & D\\ \hline F&0{,}8&0{,}2\\ D&0{,}6&0{,}4\end{array}$$

`import numpy as np` carga la librería de matrices y le da el nombre corto `np`.

`np.array` crea un **arreglo**, una tabla de números. Cada fila va entre corchetes.

`P[F, D]` pide una casilla, primero la fila y después la columna. `P[D]` pide la fila completa.

Lo que sigue a `#` es un comentario y Python no lo ejecuta.
|||
```python
import numpy as np

P = np.array([
    [0.8, 0.2],     # fila F      #@4
    [0.6, 0.4],     # fila D      #@4
])

print(P)
print("p_FD =", P[F, D])
print("Fila de D:", P[D])
```
:::

=== Revisión de la matriz con un ciclo || paso=5,6 || ejemplo=●○○ Impresora
:::cols 47 53
Un ciclo `for` repite las líneas que están corridas a la derecha. `range(2)` da los valores 0 y 1.

{a} Para cada fila $i$, la suma empieza en cero. {b} Para cada columna $j$ se agrega $p_{ij}$. {c} Al terminar la fila se muestra la suma.

| `i` | `j` | `P[i, j]` | `suma` |
|---|---|---|---|
| 0 | 0 | 0,8 | 0,8 |
| 0 | 1 | 0,2 | 1,0 |
| 1 | 0 | 0,6 | 0,6 |
| 1 | 1 | 0,4 | 1,0 |

{6} La fila de hoy contesta la pregunta sobre mañana. Si hoy está dañada, mañana funciona con probabilidad 0,6.
|||
```python
for i in range(2):                    #@a
    suma = 0.0                        #@a
    for j in range(2):                #@b
        suma = suma + P[i, j]         #@b
    print("Fila", i, "suma", suma)    #@c

print("Con numpy:", P.sum(axis=1))

print("P(funciona mañana | dañada hoy) =",
      P[D, F])                        #@6
```

`P.sum(axis=1)` hace las mismas sumas en una sola instrucción. Será la primera revisión de toda matriz de transición.
:::
??? **Minuto 32.** Recorra la tabla con el dedo sobre el código. La sangría indica qué se repite: el `print` de la línea {c} está dentro del ciclo de `i` y fuera del de `j`.

=== Vocales y consonantes en un texto || ejemplo=●●○ Vocales
:::cols 56 44
En 1913, Markov tomó las primeras 20 000 letras de la novela *Eugenio Oneguin* y contó a mano las vocales, las consonantes y los pares de letras seguidas.

El 43 % de las letras son vocales. Si la letra que usted acaba de leer es una vocal, ¿la siguiente es vocal con más o con menos del 43 %? Anote un número.

Respecto a la impresora hay una dificultad nueva. Las probabilidades de transición no vienen en el enunciado y hay que **estimarlas** con los datos.
|||
| Conteo de Markov | |
|---|---|
| Letras | 20 000 |
| Vocales | 8638 |
| Consonantes | 11 362 |
| Pares vocal-vocal | 1104 |
| Pares consonante-consonante | 3827 |
:::
??? **Minuto 36.** Pida levantar la mano por «más», «menos» e «igual» y anote los votos en el tablero. Se retoman en la lámina 19.

=== Los tres primeros pasos en una frase corta || paso=1,2,3 || ejemplo=●●○ Vocales
:::cols 46 54
{1} El período es una letra. Se avanza una posición en el texto, sin contar los espacios.

{2} $X_n$ es el tipo de la letra $n$.

{3} $\mathcal S=\{V,C\}$, con $V=0$ y $C=1$.

`for letra in frase` recorre el texto letra por letra.

`if` ejecuta sus líneas solo cuando la condición se cumple, y `else` da la alternativa. El signo `!=` significa «distinto de».

`x = []` crea una lista vacía y `x.append(V)` agrega un valor al final. Así, `x[n]` queda igual a $X_n$.
|||
```python
frase = "la lengua alterna"

V, C = 0, 1                      #@3
x = []                           #@2

for letra in frase:              #@1
    if letra != " ":             #@1
        if letra in "aeiou":     #@2
            x.append(V)          #@2
        else:                    #@2
            x.append(C)          #@2

print(x)
print("Letras:", len(x))
```
:::

=== Conteo de los pares a mano || paso=4 || ejemplo=●●○ Vocales
| $n$ | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Letra | l | a | l | e | n | g | u | a | a | l | t | e | r | n | a |
| $X_n$ | C | V | C | V | C | C | V | V | V | C | C | V | C | C | V |

:::cols 50 50
{4} Cada letra forma un par con la siguiente, $(X_n,X_{n+1})$, y las 15 letras dan 14 pares.

| Par | Empieza en $n$ | Cantidad |
|---|---|---|
| VV | 6, 7 | 2 |
| VC | 1, 3, 8, 11 | 4 |
| CV | 0, 2, 5, 10, 13 | 5 |
| CC | 4, 9, 12 | 3 |
|||
Los conteos se ordenan como la matriz, con la primera letra del par en la fila y la segunda en la columna.

$$\text{conteo}=\quad\begin{array}{c|cc} & V & C\\ \hline V&2&4\\ C&5&3\end{array}$$

De las 6 veces que una vocal inicia un par, 2 van seguidas de otra vocal.
:::
??? **Minuto 45.** Deje que cuenten los pares antes de mostrar la tabla. Error frecuente: saltar de dos en dos. La letra 1 termina el par (0, 1) y empieza el par (1, 2).

=== El conteo con un ciclo || paso=5 || ejemplo=●●○ Vocales
:::cols 46 54
{a} Empezar con una tabla de ceros de 2 por 2.

{b} Recorrer las posiciones que tienen una letra después. Con 15 letras, `range(14)` da de 0 a 13.

{c} Leer la fila $i=X_n$ y la columna $j=X_{n+1}$.

{d} Sumar 1 en esa casilla. `+= 1` significa «aumente en 1 lo que había».

| `n` | `i` | `j` | Casilla que aumenta |
|---|---|---|---|
| 0 | 1 | 0 | `conteo[1, 0]`, par CV |
| 1 | 0 | 1 | `conteo[0, 1]`, par VC |
| 2 | 1 | 0 | `conteo[1, 0]`, par CV |
|||
```python
conteo = np.zeros((2, 2))          #@a

for n in range(len(x) - 1):        #@b
    i = x[n]                       #@c
    j = x[n + 1]                   #@c
    conteo[i, j] += 1              #@d

print(conteo)
print("Pares contados:", conteo.sum())
```

La tabla es la misma que se obtuvo a mano. `numpy` escribe `2.` para el número decimal 2,0.
:::
??? Pregunta: ¿qué pasa si se escribe `range(len(x))`? En la última vuelta se pediría `x[15]`, que no existe, y Python se detiene con un error de índice.

=== De los conteos a las probabilidades || paso=5 || ejemplo=●●○ Vocales
:::cols 47 53
El estimador de $p_{ij}$ es el número de pares $(i,j)$ dividido entre los pares que empiezan en $i$.

{e} Sumar cada fila del conteo.

{f} Dividir la fila entre su suma.

$$\hat p_{VV}=\frac{2}{6}=0{,}333\qquad \hat p_{VC}=\frac{4}{6}=0{,}667$$
$$\hat p_{CV}=\frac{5}{8}=0{,}625\qquad \hat p_{CC}=\frac{3}{8}=0{,}375$$

`conteo[i]` es una fila completa. Al dividirla entre un número, `numpy` divide todas sus casillas. `np.round` redondea, aquí a tres decimales.
|||
```python
P_frase = np.zeros((2, 2))

for i in range(2):
    total = conteo[i].sum()           #@e
    P_frase[i] = conteo[i] / total    #@f
    print("Fila", i, "total", total)

print(np.round(P_frase, 3))
print("Sumas:", P_frase.sum(axis=1))
```

Quince letras son muy pocas para confiar en estos valores. Markov contó 20 000.
:::

=== La matriz que estimó Markov || paso=4,5 || ejemplo=●●○ Vocales
:::cols 48 52
Faltan los pares de letras distintas. Casi todas las vocales inician un par, y casi todas terminan uno, así que hay
$$8638-1104=7534$$
pares VC y otros tantos pares CV. Los cuatro conteos suman 19 999, uno menos que las letras.

{4} Los conteos forman la tabla. {e} Se suma cada fila y {f} se divide entre esa suma, igual que en la frase corta.

$$\hat p_{VV}=\frac{1104}{8638}=0{,}1278$$
$$\hat p_{CV}=\frac{7534}{11\,361}=0{,}6631$$
|||
```python
conteo_markov = np.array([
    [1104.0, 7534.0],     #@4
    [7534.0, 3827.0],     #@4
])
print("Pares:", conteo_markov.sum())

P_markov = np.zeros((2, 2))
for i in range(2):
    total = conteo_markov[i].sum()                #@e
    P_markov[i] = conteo_markov[i] / total   #@f

print(np.round(P_markov, 4))
```
:::

=== Lectura de la matriz de Markov || paso=6 || ejemplo=●●○ Vocales
:::cols 52 48
```python oculto alt="Probabilidad de que la letra siguiente sea vocal después de una vocal, después de una consonante y en general"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.0))
valores = [P_markov[0, 0], P_markov[1, 0]]
eje.bar([0, 1], valores, width=0.5, color=[AZUL, VINO])
for k in range(2):
    eje.text(k, valores[k] + 0.012, f"{valores[k]:.2f}".replace(".", ","), ha="center")
eje.axhline(0.4319, color=GRIS, linestyle="--", linewidth=1.2)
eje.text(0, 0.447, "todas las letras: 0,43", ha="center", color=GRIS, fontsize=10)
eje.set_xticks([0, 1]); eje.set_xticklabels(["después de una vocal", "después de una consonante"])
eje.set_xlim(-0.5, 1.5); eje.set_ylim(0, 0.75); eje.set_yticks([0, 0.2, 0.4, 0.6]); eje.set_yticklabels(["0", "0,2", "0,4", "0,6"]); eje.set_ylabel("P(la siguiente es vocal)")
```
|||
{6} Después de una vocal, la siguiente es vocal en el 13&nbsp;% de los casos. Después de una consonante, en el 66&nbsp;%.

Si las letras fueran independientes, las dos barras tendrían la misma altura, 0,43, y las dos filas de la matriz serían iguales. Saber el tipo de la letra actual cambia mucho la predicción de la siguiente.

```python
print("Vocal tras vocal:     ",
      round(P_markov[V, V], 4))        #@6
print("Vocal tras consonante:",
      round(P_markov[C, V], 4))        #@6
print("Vocales en general:   ", 8638 / 20000)
```

Compare con el número que anotó.
:::

=== El procedimiento completo como función || paso=5 || ejemplo=●●○ Vocales
:::cols 44 56
Una **función** guarda un procedimiento con un nombre para usarlo con otros datos.

`def` le da el nombre. Entre paréntesis va lo que recibe, aquí una lista de estados. `return` indica lo que entrega.

{a} Crear la tabla de ceros.

{b} Recorrer los pares. {d} Sumar 1 en la casilla de cada par.

{f} Dividir cada fila entre su suma.

Antes de usarla con datos nuevos, la función se prueba con la frase corta, cuya respuesta ya se calculó a mano, $\hat p_{VV}=0{,}333$ y $\hat p_{CV}=0{,}625$.
|||
```python
def estimar_matriz(x):
    conteo = np.zeros((2, 2))              #@a
    for n in range(len(x) - 1):            #@b
        i = x[n]
        j = x[n + 1]
        conteo[i, j] += 1                  #@d

    matriz = np.zeros((2, 2))
    for i in range(2):
        total = conteo[i].sum()
        matriz[i] = conteo[i] / total      #@f
    return matriz

print("Frase corta:")
print(np.round(estimar_matriz(x), 3))
```
:::
??? **Minuto 58.** Las líneas dentro de `def` solo se ejecutan cuando se llama la función. Pregunta: ¿qué línea habría que cambiar si hubiera tres estados? Las dos tablas de ceros y el `range(2)`.

=== La misma estimación con un texto en español || paso=2,5,6 || ejemplo=●●○ Vocales
```python oculto
texto = '''A comienzos del siglo XX la ley de los grandes números se demostraba para variables
aleatorias independientes, y nadie sabía bien qué pasaba sin esa hipótesis. En 1902 el
matemático moscovita Pável Nekrásov publicó un trabajo en el que afirmaba que la
independencia era una condición necesaria para que la ley se cumpliera. De ahí sacaba
una conclusión que iba más allá de las matemáticas. Las estadísticas sociales, como las
tasas de delitos o de matrimonios, se estabilizan tal como lo predice la ley de los
grandes números; si la ley exige independencia, los actos individuales que producen esas
estadísticas tienen que ser independientes, y por tanto libres. La probabilidad, según
Nekrásov, ofrecía una prueba del libre albedrío.

Andréi Andréievich Markov, profesor de la Universidad de San Petersburgo, calificó ese
razonamiento de abuso de las matemáticas y se propuso refutarlo con un contraejemplo. En
un artículo fechado en 1906 y publicado en Kazán en 1907 estudió una sucesión de
variables que toman dos valores y en la que la probabilidad de cada valor depende del
valor anterior. Demostró que, si esas probabilidades están estrictamente entre cero y
uno, la frecuencia de cada valor converge, de modo que la ley de los grandes números se
cumple sin independencia. Esa sucesión es lo que hoy se llama una cadena de Markov con
dos estados.

Faltaba mostrar que la dependencia de ese tipo aparece en datos reales. El 23 de enero
de 1913 Markov presentó ante la división de ciencias físicas y matemáticas de la
Academia Imperial de Ciencias de San Petersburgo un análisis de Eugenio Oneguin, la
novela en verso de Alexandr Pushkin. Tomó las primeras 20 000 letras, que cubren el
primer capítulo completo y dieciséis estrofas del segundo, y quitó los espacios, la
puntuación y los signos duro y blando, dos letras del ruso que no representan un sonido
propio. Escribió las letras en doscientos cuadrados de diez por diez y contó a mano.
Encontró 8638 vocales, es decir, 43,19 por cada cien letras, y apenas 1104 pares de
vocales seguidas. Si las letras fueran independientes, una vocal iría seguida de otra en
el 43 % de los casos, y habría unos 3700 pares de ese tipo. Markov halló que una vocal
va seguida de otra vocal en el 12,8 % de los casos, mientras que una consonante va
seguida de vocal en el 66,3 %. La lengua alterna, y la letra presente dice mucho sobre
la siguiente.

Markov no se detuvo en los pares. Comparó la variabilidad del número de vocales en
bloques de cien letras con la que tendrían letras independientes y la encontró mucho
menor, cercana a la que predice la cadena. Después contó ternas de letras para probar
una cadena en la que la letra siguiente depende de las dos anteriores, y el ajuste
mejoró. Poco después repitió el estudio con 100 000 letras de Años de infancia de Bagrov
nieto, de Serguéi Aksákov, y obtuvo un patrón muy parecido.

Markov no buscaba una aplicación a la lingüística, sino un ejemplo para un argumento
teórico. Sin embargo, la idea de que basta con el estado presente para describir la
evolución de un sistema resultó útil mucho más allá del texto de Pushkin. El término
«cadena de Markov» apareció en la literatura años después. Hoy las cadenas de Markov
describen inventarios, máquinas que se desgastan, carteras de crédito y la navegación
por la web, y son la base de los modelos de decisión y del aprendizaje por refuerzo que
estudia este curso. El ejemplo 1 rehace las cuentas de Markov con Python y las repite
con el texto en español de esta lectura.'''
```
:::cols 44 56
El texto es una nota de cinco párrafos que cuenta cómo Markov hizo su conteo. Empieza así:

*«A comienzos del siglo XX la ley de los grandes números se demostraba para variables aleatorias independientes…»*

Está guardado en `texto`. `texto.lower()` lo pasa a minúsculas y `letra.isalpha()` descarta espacios, signos y números.

{2} Cada letra se convierte en un estado, con las vocales tildadas incluidas.

{5} Se llama la función con esa lista de 2787 letras.

{6} En español, una vocal va seguida de otra en el 16&nbsp;% de los casos, y una consonante va seguida de vocal en el 69&nbsp;%. Los dos idiomas alternan vocales y consonantes.
|||
```python
x_texto = []
for letra in texto.lower():
    if letra.isalpha():
        if letra in "aeiouáéíóúü":     #@2
            x_texto.append(V)          #@2
        else:                          #@2
            x_texto.append(C)          #@2

P_texto = estimar_matriz(x_texto)      #@5

print("Letras:", len(x_texto))
print(np.round(P_texto, 4))            #@6
print("Matriz de Markov, en ruso:")
print(np.round(P_markov, 4))
```
:::
??? **Minuto 61.** El texto completo está en la lectura del capítulo 1. Error frecuente: olvidar las vocales con tilde, que quedarían contadas como consonantes.

=== La ferretería: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●● Ferretería
| | Frase del enunciado | Paso del modelo |
|---|---|---|
| {1} | «al abrir, si no queda ninguna unidad…» | se observa cada día, al abrir y antes de pedir |
| {2} | «abre con 2 taladros» | $X_n$: unidades en bodega al abrir el día $n$ |
| {3} | «tiene espacio para 3 unidades» | $\mathcal S=\{0,1,2,3\}$ |
| {4} | «si no queda ninguna unidad, se piden 3»; «la demanda que no se puede atender se pierde» | $X_{n+1}=\max(\ell-D_n,\ 0)$, donde $\ell$ son las unidades después de pedir |

Hay una dificultad nueva. Cada probabilidad de transición se calcula a partir de la demanda y de la regla de pedido.

La demanda de cada día no depende de los anteriores. Por eso las unidades de hoy bastan para predecir las de mañana, y se cumple la propiedad de Markov.
??? **Minuto 64.** Muestre primero solo la columna de frases y pida el paso. Pregunta: ¿qué cambia si se observa al cerrar en lugar de al abrir?

=== Demanda y unidades disponibles después de pedir || paso=2,3,4,5 || ejemplo=●●● Ferretería
:::cols 46 54
{2} El estado $i$ es el número de taladros al abrir.

{3} Con espacio para 3 hay cuatro estados.

{4} `prob_demanda[d]` es $P(D=d)$, con $d=0,1,2$. Se atiende con $\ell_i$ unidades:

| Abre con $i$ | ¿Pide? | $\ell_i$ |
|---|---|---|
| 0 | sí, 3 | 3 |
| 1 | no | 1 |
| 2 | no | 2 |
| 3 | no | 3 |

{a} Se recorren los cuatro estados.

{b} La regla de pedido es una condición. El signo `==` pregunta si dos valores son iguales; un solo `=` guarda un valor.
|||
```python
CAPACIDAD = 3                      #@3
n_estados = CAPACIDAD + 1          #@3
prob_demanda = [0.3, 0.5, 0.2]     #@4

for i in range(n_estados):         #@a
    if i == 0:                     #@b
        nivel = CAPACIDAD          #@b
    else:                          #@b
        nivel = i                  #@b
    print("Abre con", i,           #@2
          "y atiende con", nivel)
```

Abrir con 0 y abrir con 3 deja las mismas 3 unidades para atender. Más adelante esos dos estados tendrán la misma fila en la matriz.
:::

=== La fila de 2 unidades a mano y en código || paso=4,5 || ejemplo=●●● Ferretería
:::cols 47 53
Se abre con $i=2$ y no se pide, así que $\ell_2=2$.

| $D$ | Probabilidad | $2-D$ | Mañana |
|---|---|---|---|
| 0 | 0,3 | 2 | 2 |
| 1 | 0,5 | 1 | 1 |
| 2 | 0,2 | 0 | 0 |

$$P(\,\cdot\mid 2)=\quad\begin{array}{cccc} j=0&1&2&3\\ \hline 0{,}2&0{,}5&0{,}3&0\end{array}$$

{c} Para cada demanda se calcula con cuántas unidades se abre mañana, $\max(\ell-d,\,0)$.

{d} La probabilidad de esa demanda se suma en la columna correspondiente.
|||
```python
nivel = 2
fila = np.zeros(n_estados)

for d in range(3):                      #@c
    manana = max(nivel - d, 0)          #@c
    fila[manana] += prob_demanda[d]     #@d
    print("Demanda", d, "mañana", manana,
          "fila", fila)

print("Suma:", fila.sum())
```

`max(nivel - d, 0)` entrega el mayor de los dos números. Aquí nunca hace falta el 0; con 1 unidad sí.
:::

=== La fila de 1 unidad: dos demandas llegan a 0 || paso=4,5 || ejemplo=●●● Ferretería
:::cols 47 53
Se abre con $i=1$ y no se pide, así que $\ell_1=1$.

| $D$ | Probabilidad | $\max(1-D,0)$ | Venta perdida |
|---|---|---|---|
| 0 | 0,3 | 1 | 0 |
| 1 | 0,5 | 0 | 0 |
| 2 | 0,2 | 0 | 1 |

$$P(\,\cdot\mid 1)=\quad\begin{array}{cccc} j=0&1&2&3\\ \hline 0{,}5+0{,}2=0{,}7&0{,}3&0&0\end{array}$$

{d} Las demandas 1 y 2 dejan la bodega vacía, y sus probabilidades se suman. Para eso sirve `+=`. Con `=` la segunda borraría a la primera, y la fila sumaría 0,5.
|||
```python
nivel = 1
fila = np.zeros(n_estados)
fila_mala = np.zeros(n_estados)

for d in range(3):                       #@c
    manana = max(nivel - d, 0)           #@c
    fila[manana] += prob_demanda[d]      #@d
    fila_mala[manana] = prob_demanda[d]

print("Con +=", fila, "suma", fila.sum())
print("Con = ", fila_mala, "suma", fila_mala.sum())
```
:::
??? La revisión de que cada fila suma uno detecta este error, uno de los más comunes al programar una matriz de transición.

=== Las filas de 0 y de 3 unidades y la matriz completa || paso=4 || ejemplo=●●● Ferretería
:::cols 48 52
{4} En los dos casos se atiende con 3 unidades, $\ell_0=\ell_3=3$.

| $D$ | Probabilidad | Mañana, $3-D$ |
|---|---|---|
| 0 | 0,3 | 3 |
| 1 | 0,5 | 2 |
| 2 | 0,2 | 1 |

La bodega no puede amanecer vacía después de atender con 3 unidades, porque la demanda llega como máximo a 2.
|||
$$P=\quad\begin{array}{c|cccc} & 0&1&2&3\\ \hline 0&0&0{,}2&0{,}5&0{,}3\\ 1&0{,}7&0{,}3&0&0\\ 2&0{,}2&0{,}5&0{,}3&0\\ 3&0&0{,}2&0{,}5&0{,}3\end{array}$$

Las cuatro filas suman uno. En las filas 1 y 2 hay ceros a la derecha de la diagonal, porque sin pedido las unidades no aumentan.
:::

=== La función que llena la matriz de la ferretería || paso=5 || ejemplo=●●● Ferretería
:::cols 40 60
La función recibe $s$, el número que define la regla de pedido. Si al abrir quedan $s$ unidades o menos, se pide hasta completar 3. La regla actual es $s=0$.

{a} Recorrer los estados de hoy, uno por fila.

{b} Calcular el nivel después de pedir. El signo `<=` significa «menor o igual que».

{c} Recorrer las demandas y calcular con cuánto se abre mañana.

{d} Acumular la probabilidad en su casilla de `P`.

La salida es la matriz que se armó a mano.
|||
```python
def matriz_ferreteria(s):
    P = np.zeros((n_estados, n_estados))
    for i in range(n_estados):                  #@a
        if i <= s:                              #@b
            nivel = CAPACIDAD                   #@b
        else:                                   #@b
            nivel = i                           #@b
        for d in range(3):                      #@c
            manana = max(nivel - d, 0)          #@c
            P[i, manana] += prob_demanda[d]     #@d
    return P

P_actual = matriz_ferreteria(0)
print(P_actual)
print("Sumas:", P_actual.sum(axis=1))
```
:::
??? **Minuto 80.** Pida que señalen las líneas que ya se habían escrito en las láminas 23 a 25. Lo único nuevo es que ahora todo queda dentro del ciclo de `i`. La `P` de adentro de la función es distinta de la matriz de la impresora.

=== Ejercicio: pedir también cuando queda una unidad || ejemplo=●●● Ferretería
:::cols 50 50
La ferretería estudia otra regla. Al abrir, si quedan 0 o 1 unidades, pide hasta completar 3.

1. ¿Qué filas de la matriz cambian y cuáles siguen iguales?
2. Escriba a mano la fila que cambia.
3. ¿Qué número recibe ahora la función?
4. ¿Puede perder ventas la ferretería con esta regla?
|||
<details>
<summary>Respuesta (tecla R)</summary>

Solo cambia la fila 1. Ahora se atiende con 3 unidades, y la fila es igual a las de 0 y 3: $(0;\ 0{,}2;\ 0{,}5;\ 0{,}3)$.

```python
P_nueva = matriz_ferreteria(1)
print(P_nueva)
print("Fila 1 antes:", P_actual[1])
print("Fila 1 ahora:", P_nueva[1])
```

Siempre se atiende con 2 unidades o más, y la demanda máxima es 2, así que no se pierden ventas. A cambio, se pide más a menudo.

</details>
:::
??? **Minuto 83.** Tres minutos en parejas. La respuesta se abre con la tecla R o con un clic. En la próxima clase se calcula cuánto cuesta cada regla.

=== Con cuántos taladros abrirá mañana la ferretería || paso=6 || ejemplo=●●● Ferretería
:::cols 50 50
```python oculto alt="Probabilidad de cada inventario de mañana según las unidades con que se abre hoy"
fig, ejes = plt.subplots(3, 1, figsize=(6.4, 4.9), sharex=True)
casos = [(0, "Hoy abre con 0 o con 3", GRIS), (1, "Hoy abre con 1", GRIS), (2, "Hoy abre con 2", VINO)]
for eje, (i, rotulo, color) in zip(ejes, casos):
    eje.bar(range(4), P_actual[i], width=0.55, color=color)
    for j in range(4):
        eje.text(j, P_actual[i, j] + 0.03, f"{P_actual[i, j]:.1f}".replace(".", ",").replace("0,0", "0"), ha="center", fontsize=10)
    eje.set_ylim(0, 0.95); eje.set_yticks([0, 0.5]); eje.set_yticklabels(["0", "0,5"])
    eje.set_title(rotulo, loc="left", fontsize=11, color=color)
ejes[2].set_xticks(range(4)); ejes[2].set_xlabel("Unidades al abrir mañana"); ejes[1].set_ylabel("Probabilidad")
fig.tight_layout(h_pad=0.6)
```
|||
{6} La respuesta es la fila 2 de la matriz.

```python
hoy = 2
for j in range(n_estados):                #@6
    print("Mañana", j, "con probabilidad",
          P_actual[hoy, j])               #@6
```

Lo más probable es abrir con 1 taladro, y la bodega estará vacía con probabilidad 0,2. La estimación de 1,1 es el promedio de estos valores.

Con 1 taladro hoy, la probabilidad de encontrar la bodega vacía mañana sube a 0,7. Con 0 o con 3 es 0. Compare con los dos números que escribió al comienzo.
:::

=== Del enunciado a la matriz en los tres ejemplos || paso=1,2,3,4,5,6
| | | Impresora | Vocales | Ferretería |
|---|---|---|---|---|
| {1} | Temporalidad | cada mañana | cada letra | cada día, al abrir |
| {2} | Variable | condición | tipo de letra | unidades en bodega |
| {3} | Espacio | F, D | V, C | 0, 1, 2, 3 |
| {4} | Transiciones | dadas en el enunciado | conteo de pares | demanda y regla de pedido |
| {5} | Algoritmo | sumar cada fila | contar y dividir por filas | recorrer estados y demandas |
| {6} | Solución | dañada hoy, funciona mañana: 0,6 | vocal tras vocal: 0,13 | con 2 hoy, vacía mañana: 0,2 |

El procedimiento necesita un estado que resuma la historia y probabilidades que no cambien de un período a otro, y entrega la distribución del período siguiente. Deja de servir cuando el futuro depende también de los períodos anteriores; en ese caso se amplía el estado.

La fila de la matriz llega hasta mañana. En la próxima clase se calcula el estado después de varios días y, con él, la probabilidad de perder ventas y el costo de la regla de pedido.
