numero: 2
titulo: El estado después de n períodos
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 2. El estado después de $n$ períodos || tipo=portada
Modelos de decisión en el tiempo · Semana 1, segunda clase

Al terminar, usted calcula a mano y con un ciclo la probabilidad de cada estado después de varios períodos, la usa para estimar costos y comprueba el resultado con una simulación.

=== El problema: perder una venta dentro de tres días || ejemplo=Ferretería
:::cols 56 44
Una ferretería vende un taladro y tiene espacio para 3 unidades. Al abrir, si no queda ninguna, se piden 3, que llegan antes del primer cliente. Si queda alguna, no se pide.

La demanda de un día no depende de la de los demás. La que no se puede atender se pierde.

Hoy, día 0, se abre con 3 taladros. ¿Qué probabilidad hay de perder una venta el día 3?

El dueño también quiere saber cuánto le costará ese día.
|||
| Demanda del día | 0 | 1 | 2 |
|---|---|---|---|
| Probabilidad | 0,3 | 0,5 | 0,2 |

| Costo | Valor |
|---|---|
| Cada unidad pedida | 1 |
| Cada unidad en bodega al cierre | 1 |
| Cada venta perdida | 4 |

| | Su respuesta |
|---|---|
| Probabilidad, día 3 | |
:::
??? **Minuto 0.** Cada estudiante escribe un número antes de avanzar. Se responde en la lámina 14 y se retoma en la 30. Aclare que se pregunta por el día 3 y no por los tres días juntos.

=== Estados en los que se puede perder una venta || ejemplo=Ferretería
:::cols 48 52
Se pierde una venta cuando la demanda es mayor que las unidades disponibles.

| Abre con | Atiende con | Demandas que no caben | Probabilidad |
|---|---|---|---|
| 0 | 3 | ninguna | 0 |
| 1 | 1 | 2 | 0,2 |
| 2 | 2 | ninguna | 0 |
| 3 | 3 | ninguna | 0 |

La probabilidad de que lleguen 2 clientes es 0,2, pero la venta solo se pierde si ese día se abrió con 1 taladro. Falta entonces la probabilidad de abrir el día 3 con 1 taladro,
$$P(X_3=1)$$
que se multiplica por 0,2.
|||
```python
prob_demanda = [0.3, 0.5, 0.2]
niveles = [3, 1, 2, 3]

for i in range(4):
    perder = 0.0
    for d in range(3):
        if d > niveles[i]:
            perder += prob_demanda[d]
    print("Abre con", i, "pierde con", perder)
```

`niveles[i]` son las unidades con que se atiende cuando se abre con `i`. El ciclo `for` repite sus líneas para cada estado `i` y cada demanda `d`, y `+=` agrega un valor a lo que ya había.
:::

=== Una impresora que funciona o está dañada || paso=4 || ejemplo=●○○ Impresora
Una oficina revisa cada mañana si su impresora funciona (F) o está dañada (D). La que funciona se daña antes de la mañana siguiente con probabilidad 0,2. La dañada queda reparada al día siguiente con probabilidad 0,6, sin importar cuándo se dañó.

![El diagrama de transición de la impresora y su matriz, con una fila por estado de partida](../../../diagramas/c01_matriz.svg)

{4} Cada flecha es la probabilidad de pasar de un estado a otro en un día. La **matriz de transición** $P$ reúne esas probabilidades, y $p_{FD}=0{,}2$ está en la fila F y la columna D.

Hoy, día 0, la impresora funciona. ¿Con qué probabilidad funcionará el día 2?
??? **Minuto 6.** Pida una respuesta a ojo antes de calcular. Error frecuente: leer primero la columna. La fila es el estado de hoy.

=== Los cuatro pasos del modelo de la impresora || paso=1,2,3,4 || ejemplo=●○○ Impresora
:::cols 46 54
{1} El período es un día. Se observa cada mañana, en $n=0,1,2,\dots$

{2} La variable de estado $X_n$ es la condición de la impresora el día $n$. Hoy, $X_0=F$.

{3} El espacio de estados es $\mathcal S=\{F,D\}$. En el código, $F=0$ y $D=1$ son también su fila y su columna.

{4} De las transiciones, el enunciado da $p_{FD}=0{,}2$ y $p_{DF}=0{,}6$. Las otras dos salen por diferencia:
$$p_{FF}=1-0{,}2=0{,}8\qquad p_{DD}=1-0{,}6=0{,}4$$

Para predecir el estado de mañana basta conocer el de hoy. Es la **propiedad de Markov**, y un modelo que la cumple con probabilidades fijas es una **cadena de Markov**.

`np.zeros((2, 2))` crea una tabla de ceros y `P[F, D]` es la casilla de la fila F y la columna D.
|||
```python
import numpy as np

n = 0                        #@1
F, D = 0, 1                  #@3
hoy = F                      #@2

P = np.zeros((2, 2))
P[F, D] = 0.2                #@4
P[F, F] = 1 - P[F, D]        #@4
P[D, F] = 0.6                #@4
P[D, D] = 1 - P[D, F]        #@4

print("Día", n, "estado", hoy)
print(P)
print("Suma de cada fila:", P.sum(axis=1))
```

La última línea revisa que cada fila sume uno.
:::
??? **Minuto 9.** Pregunta: si el técnico tardara siempre dos días exactos, ¿bastaría saber que hoy está dañada? No. Habría que separar el primero y el segundo día dañada.

=== Distribución inicial y distribución del día 1 || paso=5 || ejemplo=●○○ Impresora
:::cols 50 50
La **distribución** del día $n$ es el vector con la probabilidad de cada estado, $\boldsymbol\pi(n)=\big(\pi_F(n);\ \pi_D(n)\big)$.

{a} Hoy funciona con certeza, $\boldsymbol\pi(0)=(1;\ 0)$.

Para llegar a un estado se suman los aportes de cada procedencia, es decir, la probabilidad de estar allí hoy por la de pasar al estado de llegada.

{b} Llegar a F desde F o desde D:
$$\pi_F(1)=\underbrace{1\cdot 0{,}8}_{\text{desde }F}+\underbrace{0\cdot 0{,}6}_{\text{desde }D}=0{,}8$$

{c} Llegar a D desde F o desde D:
$$\pi_D(1)=\underbrace{1\cdot 0{,}2}_{\text{desde }F}+\underbrace{0\cdot 0{,}4}_{\text{desde }D}=0{,}2$$
|||
```python
pi_0 = np.array([1.0, 0.0])      #@a

pi_1 = np.zeros(2)
pi_1[F] = pi_0[F] * P[F, F] \   #@b
        + pi_0[D] * P[D, F]      #@b
pi_1[D] = pi_0[F] * P[F, D] \   #@c
        + pi_0[D] * P[D, D]      #@c

print("pi(0) =", pi_0)
print("pi(1) =", pi_1)
print("Suma:", pi_1.sum())
```

`np.array` convierte una lista en un vector. La barra `\` indica que la cuenta sigue en la línea de abajo.

Como hoy funciona con certeza, $\boldsymbol\pi(1)$ es la fila F de la matriz.
:::
??? **Minuto 13.** Pregunta: ¿qué vector se escribe si hoy está dañada? $(0;\ 1)$. Error frecuente: recorrer la fila en lugar de la columna. Para llegar a F se usan `P[F, F]` y `P[D, F]`, que están en la columna F.

=== Dos caminos hasta el día 2 || paso=5 || ejemplo=●○○ Impresora
![De F a D en dos pasos hay dos caminos, uno por F y otro por D](../../../diagramas/c01_pasos.svg)

La impresora funciona hoy y se quiere la probabilidad de encontrarla dañada el día 2. El día 1 pudo funcionar o estar dañada. En cada camino se multiplican las dos probabilidades, y los dos resultados se suman, $0{,}16+0{,}08=0{,}24$. El diagrama llama $p_{FD}^{(2)}$ a esta probabilidad de pasar de F a D en dos días.

La probabilidad de que funcione el día 2 es $1-0{,}24=0{,}76$.

=== Distribución del día 2 con dos ciclos y con `@` || paso=5 || ejemplo=●○○ Impresora
:::cols 48 52
Se repite la cuenta del día 1, ahora desde $\boldsymbol\pi(1)$:
$$\pi_j(2)=\sum_{i}\pi_i(1)\,p_{ij}$$

{a} Recorrer los estados de llegada $j$. {b} Para cada uno, recorrer las procedencias $i$ y acumular.

| `j` | `i` | `pi_1[i] * P[i, j]` | `pi_2[j]` |
|---|---|---|---|
| 0 | 0 | $0{,}8\cdot 0{,}8=0{,}64$ | 0,64 |
| 0 | 1 | $0{,}2\cdot 0{,}6=0{,}12$ | 0,76 |
| 1 | 0 | $0{,}8\cdot 0{,}2=0{,}16$ | 0,16 |
| 1 | 1 | $0{,}2\cdot 0{,}4=0{,}08$ | 0,24 |

{c} El signo `@` es el producto de un vector por una matriz, $\boldsymbol\pi(2)=\boldsymbol\pi(1)\,P$. Hace los dos ciclos en una instrucción.
|||
```python
pi_2 = np.zeros(2)
for j in range(2):                      #@a
    for i in range(2):                  #@b
        pi_2[j] += pi_1[i] * P[i, j]    #@b

con_arroba = pi_1 @ P                   #@c

print("Con ciclos:", np.round(pi_2, 4))
print("Con @:     ", np.round(con_arroba, 4))
print("Suma:", round(pi_2.sum(), 4))
```

`range(2)` da los valores 0 y 1, que son los números de los estados. `np.round` redondea, aquí a cuatro decimales.

El vector va a la izquierda de la matriz, porque cada probabilidad de hoy multiplica una fila.
:::
??? **Minuto 22.** Recorra la tabla con el dedo sobre el código. Error frecuente: escribir `P @ pi_1` o usar `*`, que multiplica casilla por casilla sin sumar.

=== El ciclo que avanza $n$ períodos || paso=5,6 || ejemplo=●○○ Impresora
:::cols 47 53
Una **función** guarda un procedimiento con un nombre. `def` la define, entre paréntesis va lo que recibe y `return` indica lo que entrega.

{a} Crear una tabla con una fila por período.

{b} Guardar $\boldsymbol\pi(0)$ en la fila 0.

{c} Para $n=1,2,\dots$, calcular
$$\boldsymbol\pi(n)=\boldsymbol\pi(n-1)\,P$$

`range(1, n_pasos + 1)` empieza en 1 y termina en `n_pasos`, porque Python no incluye el segundo número.

{6} La impresora que hoy funciona estará funcionando el día 2 con probabilidad 0,76 y el día 3 con 0,752.
|||
```python
def distribuciones(P, pi_0, n_pasos):
    n_estados = len(pi_0)
    tabla = np.zeros((n_pasos + 1, n_estados))  #@a
    tabla[0] = pi_0                             #@b
    for n in range(1, n_pasos + 1):             #@c
        tabla[n] = tabla[n - 1] @ P             #@c
    return tabla

dist = distribuciones(P, pi_0, 3)
for n in range(4):
    print("Día", n, np.round(dist[n], 4))       #@6
```

La función recibe la matriz, la distribución inicial y el número de períodos, y sirve para cualquier matriz de transición.
:::
??? **Minuto 28.** Pregunta: si hoy está dañada, ¿qué se cambia para repetir la cuenta? Solo `pi_0`, que pasa a ser `[0.0, 1.0]`.

=== La ferretería: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●○ Ferretería
Al abrir, si no queda ninguna unidad, se piden 3, que llegan antes del primer cliente. Si queda alguna, no se pide. La demanda del día es 0, 1 o 2, con probabilidades 0,3, 0,5 y 0,2, y la que no se puede atender se pierde.

| | Paso | En la ferretería | En Python |
|---|---|---|---|
| {1} | Temporalidad | cada día $n$, al abrir y antes de pedir | la fila `n` de la tabla de distribuciones |
| {2} | Variable | $X_n$: unidades en bodega al abrir | `i` hoy y `manana` al día siguiente |
| {3} | Espacio | $\mathcal S=\{0,1,2,3\}$, porque caben 3 | `n_estados = CAPACIDAD + 1` |
| {4} | Transiciones | $X_{n+1}=\max(\ell-D_n,\ 0)$, con $\ell$ las unidades después de pedir | `max(nivel - d, 0)` |

La demanda de cada día no depende de la de los anteriores, así que basta conocer las unidades de hoy para predecir las de mañana.

Respecto a la impresora hay dos dificultades nuevas. Las probabilidades de la matriz se calculan con la demanda y la regla de pedido, y la distribución se usa después para obtener ventas perdidas y costos.

=== Las filas de la matriz de la ferretería a mano || paso=4 || ejemplo=●●○ Ferretería
{4} En cada casilla de las tres últimas columnas está con cuántas unidades se abre mañana, $\max(\ell_i-D,\,0)$.

| Abre con $i$ | Atiende con $\ell_i$ | $D=0$, prob. 0,3 | $D=1$, prob. 0,5 | $D=2$, prob. 0,2 |
|---|---|---|---|---|
| 0 | 3, porque pide | 3 | 2 | 1 |
| 1 | 1 | 1 | 0 | 0 |
| 2 | 2 | 2 | 1 | 0 |
| 3 | 3 | 3 | 2 | 1 |

:::cols 52 48
Cada renglón de la tabla da una fila de $P$. En el de $i=1$, las demandas 1 y 2 dejan la bodega vacía y sus probabilidades se suman:
$$p_{10}=0{,}5+0{,}2=0{,}7\qquad p_{11}=0{,}3$$

Abrir con 0 o con 3 deja 3 unidades para atender, y por eso las dos filas son iguales.
|||
$$P=\quad\begin{array}{c|cccc} & 0&1&2&3\\ \hline 0&0&0{,}2&0{,}5&0{,}3\\ 1&0{,}7&0{,}3&0&0\\ 2&0{,}2&0{,}5&0{,}3&0\\ 3&0&0{,}2&0{,}5&0{,}3\end{array}$$
:::
??? **Minuto 35.** Reparta las cuatro filas entre cuatro grupos. Error frecuente: poner 1 en la primera casilla de la fila 0, como si la bodega vacía se quedara vacía.

=== La función que llena la matriz de la ferretería || paso=3,4 || ejemplo=●●○ Ferretería
:::cols 42 58
La función recibe $s$. Si al abrir quedan $s$ unidades o menos, se pide hasta completar 3. La regla del enunciado es $s=0$.

{3} Hay cuatro estados, de 0 a 3.

{a} Recorrer los estados de hoy, uno por fila.

{b} Calcular las unidades con que se atiende. `if` revisa la condición y `else` da la alternativa.

{c} Para cada demanda, calcular con cuánto se abre mañana. `max` da el mayor de los dos números y `prob_demanda` es la lista `[0.3, 0.5, 0.2]`.

{d} Sumar la probabilidad en su casilla. Con `+=` se acumulan las demandas que llevan al mismo estado, como 1 y 2 en la fila 1.

La salida es la matriz hecha a mano, y cada fila suma uno.
|||
```python
CAPACIDAD = 3
n_estados = CAPACIDAD + 1                       #@3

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
```
:::

=== Inventario de los días 1, 2 y 3 || paso=5,6 || ejemplo=●●○ Ferretería
:::cols 56 44
Se abre con 3 unidades, $\boldsymbol\pi(0)=(0;0;0;1)$, y el día 1 es la fila del estado 3, $\boldsymbol\pi(1)=(0;\ 0{,}2;\ 0{,}5;\ 0{,}3)$.

El día 2 combina las filas 1, 2 y 3 con esos pesos:
$$\begin{aligned}
\pi_0(2)&=0{,}2\cdot 0{,}7+0{,}5\cdot 0{,}2+0{,}3\cdot 0=0{,}24\\
\pi_1(2)&=0{,}2\cdot 0{,}3+0{,}5\cdot 0{,}5+0{,}3\cdot 0{,}2=0{,}37\\
\pi_2(2)&=0{,}2\cdot 0+0{,}5\cdot 0{,}3+0{,}3\cdot 0{,}5=0{,}30\\
\pi_3(2)&=0{,}2\cdot 0+0{,}5\cdot 0+0{,}3\cdot 0{,}3=0{,}09
\end{aligned}$$

El día 3 usa los pesos del día 2. Para abrir con 1 unidad,
$$\begin{aligned}\pi_1(3)&=0{,}24\cdot 0{,}2+0{,}37\cdot 0{,}3\\ &\quad+0{,}30\cdot 0{,}5+0{,}09\cdot 0{,}2=0{,}327\end{aligned}$$

Este es el dato que faltaba en el problema inicial. En el código es `dist[3, 1]`.
|||
```python
pi_0 = np.array([0.0, 0.0, 0.0, 1.0])

dist = distribuciones(
    P_actual, pi_0, 3)            #@5

for n in range(4):
    print("Día", n,
          np.round(dist[n], 4))   #@6
```

{5} Es la misma función de la impresora, con otra matriz y otra distribución inicial.

{6} Cada fila es un día y cada columna, un número de unidades. En tres días, la probabilidad de abrir con la bodega vacía pasa de 0 a 0,319.
:::
??? **Minuto 42.** Reparta los cuatro renglones del día 2 y arme el vector en el tablero. Después pida las otras tres casillas del día 3 como tarea y compruébelas con la salida.

=== Probabilidad de perder una venta cada día || paso=6 || ejemplo=●●○ Ferretería
:::cols 48 52
Se pierde una venta si se abre con 1 unidad y llegan 2 clientes. La demanda del día no depende del inventario al abrir, así que las probabilidades se multiplican.

$$P(\text{venta perdida en }n)=\pi_1(n)\cdot 0{,}2$$

| Día $n$ | $\pi_1(n)$ | Venta perdida |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 0,2 | 0,04 |
| 2 | 0,37 | 0,074 |
| 3 | 0,327 | 0,0654 |

{6} El día 3 se pierde una venta con probabilidad 0,0654, cerca de una vez en quince.
|||
```python
for n in range(4):
    perdida = dist[n, 1] * prob_demanda[2]     #@6
    print("Día", n, "venta perdida:",
          round(perdida, 4))
```

De estos cuatro días, el de mayor riesgo es el día 2, porque es cuando más probable resulta abrir con una sola unidad.

Compare 0,0654 con el número que escribió al comienzo.
:::
??? **Minuto 45.** Pregunta: ¿por qué el riesgo del día 0 es cero? Porque se abre con 3 unidades y la demanda no pasa de 2.

=== Costo esperado del día según el estado || paso=5 || ejemplo=●●○ Ferretería
Se paga 1 por unidad pedida, 1 por unidad en bodega al cierre y 4 por venta perdida. Los dos últimos dependen de la demanda y se promedian con sus probabilidades.

| Abre con $i$ | Atiende con $\ell_i$ | Pedido, $\ell_i-i$ | Bodega al cierre | Ventas perdidas | $c(i)$ |
|---|---|---|---|---|---|
| 0 | 3 | 3 | $3\cdot 0{,}3+2\cdot 0{,}5+1\cdot 0{,}2=2{,}1$ | 0 | 5,1 |
| 1 | 1 | 0 | $1\cdot 0{,}3=0{,}3$ | $4\cdot 1\cdot 0{,}2=0{,}8$ | 1,1 |
| 2 | 2 | 0 | $2\cdot 0{,}3+1\cdot 0{,}5=1{,}1$ | 0 | 1,1 |
| 3 | 3 | 0 | $3\cdot 0{,}3+2\cdot 0{,}5+1\cdot 0{,}2=2{,}1$ | 0 | 2,1 |

El estado más costoso es abrir con la bodega vacía, porque ese día se pagan las 3 unidades del pedido. Abrir con 1 o con 2 cuesta lo mismo en promedio, aunque por motivos distintos. Con 1 se paga sobre todo por la venta que se puede perder, y con 2, por las unidades que se guardan.
??? **Minuto 50.** Haga la fila 1 con el curso y deje la fila 2 para que la calculen en parejas.

=== El costo por estado en Python || paso=5 || ejemplo=●●○ Ferretería
:::cols 40 60
{a} Recorrer los estados y calcular con cuántas unidades se atiende.

{b} El pedido se paga siempre, $\ell_i-i$.

{c} Para cada demanda, calcular lo que sobra y lo que falta.

{d} Sumar el costo de esa demanda multiplicado por su probabilidad.

La estructura es la de `matriz_ferreteria`, pero aquí se acumula el costo multiplicado por la probabilidad.

La salida coincide con la última columna de la tabla hecha a mano.
|||
```python
def costo_por_estado(s):
    costo = np.zeros(n_estados)
    for i in range(n_estados):               #@a
        if i <= s:                           #@a
            nivel = CAPACIDAD                #@a
        else:                                #@a
            nivel = i                        #@a
        costo[i] = 1 * (nivel - i)           #@b
        for d in range(3):                   #@c
            sobra = max(nivel - d, 0)        #@c
            falta = max(d - nivel, 0)        #@c
            costo[i] += prob_demanda[d] * (  #@d
                1 * sobra + 4 * falta)       #@d
    return costo

c_actual = costo_por_estado(0)
print("Costo por estado:", np.round(c_actual, 2))
```
:::

=== Costo esperado de cada día || paso=6 || ejemplo=●●○ Ferretería
:::cols 54 46
{6} El costo del día $n$ es el promedio de los costos por estado, con las probabilidades de ese día,
$$E[c(X_n)]=\sum_i \pi_i(n)\,c(i)$$

| $n$ | Cuenta | Costo |
|---|---|---|
| 0 | $1\cdot 2{,}1$ | 2,100 |
| 1 | $0{,}2\cdot 1{,}1+0{,}5\cdot 1{,}1+0{,}3\cdot 2{,}1$ | 1,400 |
| 2 | $0{,}24\cdot 5{,}1+0{,}37\cdot 1{,}1+0{,}30\cdot 1{,}1+0{,}09\cdot 2{,}1$ | 2,150 |
| 3 | $0{,}319\cdot 5{,}1+0{,}327\cdot 1{,}1+0{,}255\cdot 1{,}1+0{,}099\cdot 2{,}1$ | 2,475 |

El día 1 es el más barato, porque la bodega todavía no puede estar vacía. Desde el día 2 aparece la posibilidad de pagar un pedido.
|||
Entre dos vectores, `@` multiplica casilla por casilla y suma, es decir, calcula este promedio.

```python
for n in range(4):
    costo_dia = dist[n] @ c_actual       #@6
    print("Día", n, "costo esperado:",
          round(costo_dia, 3))
```

El costo esperado del día 3 es 2,475. Es un promedio sobre todos los inventarios y demandas posibles; lo que el dueño pague ese día será un número entero.
:::

=== Comprobación con 5000 simulaciones || paso=5,6 || ejemplo=●●○ Ferretería
:::cols 44 56
Una simulación repite el enunciado con demandas sorteadas y no usa la matriz. Sirve para comprobar el cálculo por otro camino.

{a} Empezar cada repetición con 3 unidades.

{b} Cada día, aplicar la regla de pedido.

{c} Sortear la demanda. `np.random.choice` escoge un valor de la lista con las probabilidades `p`.

{d} Calcular con cuánto se abre el día siguiente.

{e} Contar en qué estado se abrió el día 3 y dividir entre 5000.

`np.random.seed(2026)` fija el sorteo, y así todos obtienen los mismos números.

{6} La mayor diferencia con $\boldsymbol\pi(3)$ es de 0,0098, en 2 unidades. Los dos caminos coinciden.
|||
```python
np.random.seed(2026)
conteo = np.zeros(n_estados)

for r in range(5000):
    inventario = 3                            #@a
    for dia in range(3):
        nivel = inventario                    #@b
        if inventario == 0:                   #@b
            nivel = CAPACIDAD                 #@b
        demanda = np.random.choice(           #@c
            [0, 1, 2], p=prob_demanda)        #@c
        inventario = max(nivel - demanda, 0)  #@d
    conteo[inventario] += 1                   #@e

frecuencia = conteo / 5000                    #@e
print("Simulada: ", np.round(frecuencia, 4))  #@6
print("Calculada:", np.round(dist[3], 4))     #@6
```
:::
??? **Minuto 60.** Cambie la semilla y corra varias veces. Los números cambian en la segunda o tercera cifra decimal.

=== Otra regla: pedir cuando queda una unidad || paso=4,5,6 || ejemplo=●●○ Ferretería
:::cols 50 50
```python oculto alt="Costo esperado diario de las dos reglas de pedido durante 15 días"
import matplotlib.pyplot as plt
P_nueva = matriz_ferreteria(1)
costo_0 = distribuciones(P_actual, pi_0, 15) @ costo_por_estado(0)
costo_1 = distribuciones(P_nueva, pi_0, 15) @ costo_por_estado(1)
fig, eje = plt.subplots(figsize=(6.4, 3.9))
eje.plot(range(16), costo_0, marker="o", markersize=4, color=AZUL)
eje.plot(range(16), costo_1, marker="s", markersize=4, color=VINO)
eje.text(15, 2.72, "pedir con 1 o menos ($s=1$)", color=VINO, ha="right")
eje.text(15, 2.12, "pedir con la bodega vacía ($s=0$)", color=AZUL, ha="right")
eje.set_ylim(1.2, 3.3); eje.set_yticks([1.5, 2, 2.5, 3]); eje.set_yticklabels(["1,5", "2", "2,5", "3"])
eje.set_xlabel("Día"); eje.set_ylabel("Costo esperado del día")
```

Con $s=1$ también se piden 2 unidades cuando se abre con 1. Siempre se atiende con 2 o más y nunca se pierde una venta. En 30 días cuesta 76,53, frente a 68,83 de la regla actual, porque se pide más a menudo y se guarda más.
|||
```python
for s in [0, 1]:
    P_s = matriz_ferreteria(s)              #@4
    c_s = costo_por_estado(s)
    dist_s = distribuciones(P_s, pi_0, 29)  #@5
    total = 0.0
    for n in range(30):
        total += dist_s[n] @ c_s            #@6
    print("s =", s, "costo en 30 días:",
          round(total, 2))
```

{4} En la matriz solo cambia la fila 1, que pasa a ser igual a la 3. {5} Se repite el mismo cálculo y {6} se suman los costos de los días 0 a 29.

Entre las dos reglas, conviene la actual cuando una venta perdida cuesta 4. La conclusión puede cambiar si ese costo sube.
:::
??? **Minuto 64.** En el capítulo 2 se calcula desde qué costo de venta perdida conviene cambiar de regla.

=== Una estación de bicicletas compartidas || ejemplo=●●● Bicicletas
:::cols 56 44
Una estación tiene 6 anclajes. Cada hora, desde las 6:00 hasta las 12:00, llegan personas a devolver y a retirar bicicletas. Los dos números son aleatorios, siguen una distribución de Poisson y no dependen entre sí.

En cada hora llegan primero las devoluciones y después los retiros. Si la estación está llena, quien devuelve se va a otra. Si está vacía, quien quería retirar se queda sin bicicleta.

¿Con cuántas bicicletas empezaría usted a las 6:00 para que el número esperado de clientes no atendidos en la mañana sea el menor?
|||
| Promedio por hora | Devuelven | Retiran |
|---|---|---|
| 6:00 a 9:00, hora pico | 1 | 2 |
| 9:00 a 12:00, tranquila | 1,5 | 1 |

| | Su respuesta |
|---|---|
| Bicicletas a las 6:00 | |
:::

Hay dos dificultades nuevas. En una misma hora ocurren dos eventos aleatorios, y las probabilidades cambian a las 9:00.
??? **Minuto 67.** Pida el número y el riesgo del que se protege cada estudiante, quedarse sin bicicletas o sin anclajes.

=== La estación: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●● Bicicletas
| | Frase del enunciado | Paso del modelo |
|---|---|---|
| {1} | «cada hora, desde las 6:00 hasta las 12:00» | $n=0,1,\dots,6$, con $n=0$ a las 6:00 |
| {2} | «con cuántas bicicletas…» | $X_n$: bicicletas al comenzar la hora $n$ |
| {3} | «tiene 6 anclajes» | $\mathcal S=\{0,1,\dots,6\}$ |
| {4} | «primero las devoluciones»; «si la estación está llena, quien devuelve se va a otra» | $Y_n=\min(X_n+R_n,\ 6)$ |
| {4} | «después los retiros»; «si está vacía…» | $X_{n+1}=\max(Y_n-W_n,\ 0)$ |

$R_n$ son las personas que devuelven, $W_n$ las que retiran y $Y_n$ las bicicletas que hay entre los dos eventos.

La hora se divide en dos transiciones y cada una tiene su matriz, $P_R$ para las devoluciones y $P_W$ para los retiros. La matriz de la hora completa es el producto de las dos, en el orden en que ocurren, $P=P_R\,P_W$.

=== Devoluciones cuando hay 2 bicicletas || paso=4 || ejemplo=●●● Bicicletas
:::cols 52 48
{4} Con promedio $\lambda$, la probabilidad de que lleguen $k$ personas es
$$P(R=k)=\frac{e^{-\lambda}\lambda^k}{k!}$$

En la hora pico $\lambda=1$ y se empieza con $X_n=2$.

| Devuelven | Probabilidad | Quedan $Y_n$ |
|---|---|---|
| 0 | 0,3679 | 2 |
| 1 | 0,3679 | 3 |
| 2 | 0,1839 | 4 |
| 3 | 0,0613 | 5 |
| 4 o más | $1-0{,}9810=0{,}0190$ | 6 |

Desde 4 devoluciones la estación queda llena, y esa probabilidad se obtiene por diferencia.
|||
```python
import math

def prob_poisson(k, tasa):
    return math.exp(-tasa) * tasa**k \   #@4
           / math.factorial(k)            #@4

suma = 0.0
for k in range(4):
    p = prob_poisson(k, 1.0)
    suma += p
    print("Devuelven", k, "->", round(p, 4))
print("4 o más ->", round(1 - suma, 4))
```

`math.exp` es la exponencial, `tasa**k` es una potencia y `math.factorial(k)` es $k!$.
:::

=== La matriz de devoluciones || paso=4,5 || ejemplo=●●● Bicicletas
:::cols 42 58
{a} Recorrer las bicicletas del comienzo, $i=0,\dots,6$.

{b} Si quedan $k$ bicicletas y $k<6$, se devolvieron exactamente $k-i$. Con devoluciones nunca disminuyen, así que $k$ empieza en $i$.

{c} La última columna reúne el resto de la probabilidad. En ese momento la fila tiene llenas las demás casillas, y `P_R[i].sum()` es su suma.

La fila 2 de la salida tiene las probabilidades de la tabla anterior, desde la columna 2 hasta la 6.
|||
```python
ANCLAJES = 6

def matriz_devoluciones(tasa):
    P_R = np.zeros((7, 7))
    for i in range(7):                           #@a
        for k in range(i, ANCLAJES):             #@b
            P_R[i, k] = prob_poisson(k - i, tasa)  #@b
        P_R[i, ANCLAJES] = 1 - P_R[i].sum()      #@c
    return P_R

P_R = matriz_devoluciones(1.0)
print("Fila 2:", np.round(P_R[2], 4))
print("Fila 6:", np.round(P_R[6], 4))
print("Sumas:", P_R.sum(axis=1))
```
:::

=== La matriz de retiros || paso=4,5 || ejemplo=●●● Bicicletas
:::cols 42 58
Después de las devoluciones hay $k$ bicicletas y en la hora pico retiran 2 personas en promedio.

{a} Recorrer las bicicletas disponibles.

{b} Quedan $j\ge 1$ bicicletas si se retiran exactamente $k-j$.

{c} Quedan 0 si los que llegan son $k$ o más. Esa probabilidad se obtiene por diferencia y va en la columna 0.

Con 2 bicicletas disponibles, la estación se vacía con probabilidad $P(W\ge 2)=0{,}5940$. Con 6, con probabilidad 0,0166.
|||
```python
def matriz_retiros(tasa):
    P_W = np.zeros((7, 7))
    for k in range(7):                           #@a
        for j in range(1, k + 1):                #@b
            P_W[k, j] = prob_poisson(k - j, tasa)  #@b
        P_W[k, 0] = 1 - P_W[k].sum()             #@c
    return P_W

P_W = matriz_retiros(2.0)
print("Fila 2:", np.round(P_W[2], 4))
for k in range(2, 7):
    print("Con", k, "queda vacía:",
          round(P_W[k, 0], 4))
```
:::

=== La hora completa como producto de dos matrices || paso=5 || ejemplo=●●● Bicicletas
:::cols 48 52
Se empieza con 2 bicicletas. ¿Con qué probabilidad está vacía al final de la hora? {a} Se suma sobre las que hay después de las devoluciones, $k=2,\dots,6$.

| $k$ | $(P_R)_{2k}$ | $(P_W)_{k0}$ | Producto |
|---|---|---|---|
| 2 | 0,3679 | 0,5940 | 0,2185 |
| 3 | 0,3679 | 0,3233 | 0,1189 |
| 4 | 0,1839 | 0,1429 | 0,0263 |
| 5 | 0,0613 | 0,0527 | 0,0032 |
| 6 | 0,0190 | 0,0166 | 0,0003 |

La suma, con todos los decimales, es $p_{20}=0{,}3673$.

{b} `P_R @ P_W` hace esta cuenta para las 49 casillas.
|||
```python
p_20 = 0.0
for k in range(7):                       #@a
    p_20 += P_R[2, k] * P_W[k, 0]        #@a
print("Con el ciclo:", round(p_20, 4))

P_pico = P_R @ P_W                       #@b
print("Con @:       ", round(P_pico[2, 0], 4))

P_tranquila = matriz_devoluciones(1.5) \   #@b
              @ matriz_retiros(1.0)       #@b

print("Sumas:", P_pico.sum(axis=1))
```

Con 2 bicicletas a las 6:00, la estación está vacía a las 7:00 en más de un tercio de los días.
:::

=== Ejercicio: primero los retiros || ejemplo=●●● Bicicletas
:::cols 48 52
Suponga que en cada hora de la franja pico llegan primero los retiros y después las devoluciones. Se empieza con 2 bicicletas.

1. ¿Qué tiene que pasar con los retiros y con las devoluciones para que la hora termine con la estación vacía?
2. Calcule esa probabilidad a mano. Use $P(W\ge 2)=0{,}5940$ y $P(R=0)=0{,}3679$.
3. ¿Qué línea del código cambia?
|||
<details>
<summary>Respuesta (tecla R)</summary>

Los retiros deben agotar las 2 bicicletas y después nadie debe devolver, $0{,}5940\cdot 0{,}3679=0{,}2185$.

```python
P_al_reves = P_W @ P_R
print("Devoluciones primero:",
      round(P_pico[2, 0], 4))
print("Retiros primero:     ",
      round(P_al_reves[2, 0], 4))
```

Solo cambia el orden del producto. La probabilidad baja de 0,37 a 0,22, porque las devoluciones que llegan al final vuelven a ocupar los anclajes. El orden de los eventos es un supuesto del modelo y cambia el resultado.

</details>
:::
??? **Minuto 80.** Tres minutos en parejas. La respuesta se abre con la tecla R o con un clic.

=== La mañana completa con dos matrices || paso=5,6 || ejemplo=●●● Bicicletas
:::cols 48 52
```python oculto alt="Probabilidad de encontrar la estación vacía y llena en cada hora, empezando con 3 bicicletas"
def distribuciones_manana(pi_0, matrices):
    tabla = np.zeros((7, 7))
    tabla[0] = pi_0
    for n in range(6):
        tabla[n + 1] = tabla[n] @ matrices[n]
    return tabla
pi_ini = np.zeros(7); pi_ini[3] = 1.0
d = distribuciones_manana(pi_ini, [P_pico] * 3 + [P_tranquila] * 3)
fig, eje = plt.subplots(figsize=(6.4, 3.9))
eje.axvline(3, color=GRIS, linewidth=1, linestyle="--")
eje.text(3.08, 0.585, "cambian los promedios", color=GRIS, fontsize=10)
eje.plot(range(7), d[:, 0], marker="o", color=VINO)
eje.plot(range(7), d[:, 6], marker="s", color=AZUL)
eje.text(4.35, 0.32, "vacía", color=VINO); eje.text(4.35, 0.075, "llena", color=AZUL)
eje.set_xticks(range(7)); eje.set_xticklabels(["6:00", "7:00", "8:00", "9:00", "10:00", "11:00", "12:00"])
eje.set_ylim(0, 0.63); eje.set_yticks([0, 0.2, 0.4, 0.6]); eje.set_yticklabels(["0", "0,2", "0,4", "0,6"])
eje.set_xlabel("Hora"); eje.set_ylabel("Probabilidad")
```

{6} Si se empieza con 3 bicicletas, la estación está vacía a las 9:00 con probabilidad 0,52. Después baja, porque desde esa hora se devuelven más de las que se retiran.
|||
```python
matrices = [P_pico, P_pico, P_pico,         #@a
            P_tranquila, P_tranquila,       #@a
            P_tranquila]                    #@a

def distribuciones_manana(pi_0, matrices):
    tabla = np.zeros((7, 7))
    tabla[0] = pi_0                         #@b
    for n in range(6):                      #@c
        tabla[n + 1] = tabla[n] @ matrices[n]  #@c
    return tabla

pi_ini = np.zeros(7)
pi_ini[3] = 1.0                             #@b
dist = distribuciones_manana(pi_ini, matrices)
print("Vacía a las 9:00: ", round(dist[3, 0], 4))
print("Vacía a las 12:00:", round(dist[6, 0], 4))
```

{a} Una lista guarda la matriz de cada hora. {b} Se empieza con 3 bicicletas. {c} La hora $n$ usa `matrices[n]`.
:::

=== Clientes no atendidos en una hora || paso=5 || ejemplo=●●● Bicicletas
:::cols 40 60
Falta el costo de cada estado, como en la ferretería. Aquí $g(i)$ es el número esperado de clientes no atendidos en una hora que empieza con $i$ bicicletas.

{a} Recorrer los estados y los valores de $R$ y $W$. Llegar a 40 o más tiene una probabilidad despreciable.

{b} Bicicletas después de las devoluciones.

{c} Devoluciones rechazadas y retiros sin bicicleta.

{d} Sumar, multiplicando por la probabilidad de esos dos valores.

En la hora pico el estado menos costoso es 3, con 0,136, y el más costoso es 0, con 1,268.
|||
```python chico
def no_atendidos(tasa_R, tasa_W):
    g = np.zeros(7)
    for i in range(7):                             #@a
        for r in range(40):                        #@a
            y = min(i + r, ANCLAJES)               #@b
            for w in range(40):                    #@a
                rechazadas = max(i + r - ANCLAJES, 0)  #@c
                sin_bici = max(w - y, 0)               #@c
                prob = prob_poisson(r, tasa_R) \   #@d
                       * prob_poisson(w, tasa_W)   #@d
                g[i] += prob * (rechazadas + sin_bici)  #@d
    return g

g_pico = no_atendidos(1.0, 2.0)
g_tranquila = no_atendidos(1.5, 1.0)
print("Pico:     ", np.round(g_pico, 3))
print("Tranquila:", np.round(g_tranquila, 3))
```
:::

=== Bicicletas con que conviene empezar || paso=6 || ejemplo=●●● Bicicletas
:::cols 48 52
```python oculto alt="Clientes no atendidos esperados en la mañana según las bicicletas a las 6:00"
g_horas = [g_pico] * 3 + [g_tranquila] * 3
t = np.zeros(7)
for x0 in range(7):
    p = np.zeros(7); p[x0] = 1.0
    d = distribuciones_manana(p, matrices)
    for n in range(6):
        t[x0] += d[n] @ g_horas[n]
fig, eje = plt.subplots(figsize=(6.4, 3.8))
eje.bar(range(7), t, width=0.62, color=[VINO if k == np.argmin(t) else GRIS for k in range(7)])
for k in range(7):
    eje.text(k, t[k] + 0.07, f"{t[k]:.2f}".replace(".", ","), ha="center")
eje.set_ylim(0, 4.8); eje.set_xticks(range(7)); eje.set_xlabel("Bicicletas a las 6:00"); eje.set_ylabel("Clientes no atendidos")
```

{a} Se prueba cada número inicial. {b} Se calcula la distribución de cada hora. {c} Se suman los clientes no atendidos de las seis horas.

Si se empieza con pocas, faltan bicicletas para los retiros de la hora pico. Si se empieza con 6, no hay dónde recibir las primeras devoluciones.
|||
```python chico
g_horas = [g_pico, g_pico, g_pico,
           g_tranquila, g_tranquila, g_tranquila]

for x0 in range(7):                            #@a
    pi_ini = np.zeros(7)                       #@a
    pi_ini[x0] = 1.0                           #@a
    dist = distribuciones_manana(pi_ini, matrices)  #@b
    total = 0.0
    for n in range(6):                         #@c
        total += dist[n] @ g_horas[n]          #@c
    print("Con", x0, "->", round(total, 3))
```

{6} Conviene empezar con 4 bicicletas, con 2,07 clientes no atendidos en promedio. Compare con el número que escribió.
:::
??? **Minuto 87.** La decisión se toma una sola vez, a las 6:00. Si un camión pudiera mover bicicletas cada hora, habría que decidir en cada hora y cada estado, que es el tema de la clase 9.

=== El estado después de $n$ períodos en los tres ejemplos || paso=1,2,3,4,5,6
| | | Impresora | Ferretería | Bicicletas |
|---|---|---|---|---|
| {1} | Temporalidad | cada mañana | cada día, al abrir | cada hora, de 6:00 a 12:00 |
| {2} | Variable | condición | unidades en bodega | bicicletas en la estación |
| {3} | Espacio | F, D | 0 a 3 | 0 a 6 |
| {4} | Transiciones | dadas | demanda y regla de pedido | $P_R\,P_W$, una por franja |
| {5} | Algoritmo | $\boldsymbol\pi(n)=\boldsymbol\pi(n-1)P$ | el mismo, con costo por estado | el mismo, con la matriz de cada hora |
| {6} | Solución | funciona el día 2: 0,76 | pierde una venta el día 3: 0,0654 | empezar con 4 |

Al abrir hoy con 3 taladros, la ferretería pierde una venta el día 3 con probabilidad 0,0654, y ese día le cuesta 2,475 en promedio.

El método necesita la matriz de cada período y la distribución inicial, y entrega la probabilidad de cada estado en una fecha. No alcanza para preguntas sobre la primera vez que ocurre algo.

En la próxima clase se calcula el límite de $\boldsymbol\pi(n)$ cuando $n$ crece, con un sistema de ecuaciones en lugar del ciclo.
