numero: 2
titulo: El estado después de n períodos
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 2. El estado después de $n$ períodos || tipo=portada
Modelos de decisión en el tiempo · Semana 1, segunda clase

Al terminar, usted calcula a mano y con un ciclo la probabilidad de cada estado después de varios períodos, la usa para estimar costos y comprueba el resultado con una simulación.

=== El problema: perder una venta dentro de tres días || ejemplo=Ferretería
:::cols 56 44
La ferretería de la clase anterior tiene espacio para 3 taladros. Si al abrir no queda ninguno, se piden 3, que llegan antes del primer cliente. Si queda alguno, no se pide. La demanda que no se puede atender se pierde.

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
??? **Minuto 0.** Cada estudiante escribe un número antes de avanzar. Se responde en la lámina 13 y se retoma en la 30. Aclare que se pregunta por el día 3 y no por los tres días juntos.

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

`niveles[i]` son las unidades con que se atiende cuando se abre con `i`.
:::

=== Distribución inicial de la impresora || paso=2,3,4 || ejemplo=●○○ Impresora
:::cols 46 54
La impresora funciona hoy, día 0. ¿Qué probabilidad hay de que funcione el día 2?

{4} La matriz es la de la clase anterior.

{2} Ahora el estado se describe con un vector de probabilidades, la **distribución** del estado,
$$\boldsymbol\pi(n)=\big(P(X_n=F);\ P(X_n=D)\big)$$

Hoy se sabe que funciona, y toda la probabilidad está en F:
$$\boldsymbol\pi(0)=(1;\ 0)$$

Las casillas de $\boldsymbol\pi(n)$ siempre suman uno. En el código, `pi_0[F]` es la probabilidad de funcionar el día 0.
|||
```python
import numpy as np

F, D = 0, 1                      #@3

P = np.array([
    [0.8, 0.2],     # fila F     #@4
    [0.6, 0.4],     # fila D     #@4
])

pi_0 = np.array([1.0, 0.0])      #@2

print("Funciona hoy:", pi_0[F])
print("Dañada hoy:  ", pi_0[D])
print("Suma:", pi_0.sum())
```
:::
??? **Minuto 8.** Pregunta: ¿qué vector se escribe si la impresora está dañada? $(0;\ 1)$. ¿Y si nadie la ha revisado y se cree que hay la misma probabilidad de cada estado? $(0{,}5;\ 0{,}5)$.

=== Distribución del día 1 || paso=5 || ejemplo=●○○ Impresora
:::cols 48 52
A un estado se puede llegar desde cualquiera de los dos. Cada procedencia aporta la probabilidad de estar hoy allí multiplicada por la de pasar al estado de llegada, y los aportes se suman.

{a} Llegar a F desde F o desde D:
$$\pi_F(1)=\underbrace{1\cdot 0{,}8}_{\text{desde }F}+\underbrace{0\cdot 0{,}6}_{\text{desde }D}=0{,}8$$

{b} Llegar a D desde F o desde D:
$$\pi_D(1)=\underbrace{1\cdot 0{,}2}_{\text{desde }F}+\underbrace{0\cdot 0{,}4}_{\text{desde }D}=0{,}2$$

Como la impresora funcionaba con certeza, $\boldsymbol\pi(1)=(0{,}8;\ 0{,}2)$ es la fila F de la matriz.
|||
```python
pi_1 = np.zeros(2)

pi_1[F] = pi_0[F] * P[F, F] \   #@a
        + pi_0[D] * P[D, F]      #@a

pi_1[D] = pi_0[F] * P[F, D] \   #@b
        + pi_0[D] * P[D, D]      #@b

print("pi(1) =", pi_1)
print("Suma:", pi_1.sum())
```

La barra `\` al final de una línea indica que la cuenta sigue en la línea de abajo.
:::
??? Error frecuente: recorrer la fila en lugar de la columna. Para llegar a F se usan `P[F, F]` y `P[D, F]`, que están en la columna F.

=== Dos caminos hasta el día 2 || paso=5 || ejemplo=●○○ Impresora
![De F a D en dos pasos hay dos caminos, uno por F y otro por D](../../../diagramas/c01_pasos.svg)

La impresora funciona hoy y se quiere la probabilidad de encontrarla dañada el día 2. El día 1 pudo funcionar o estar dañada. En cada camino se multiplican las dos probabilidades, y los dos resultados se suman, $0{,}16+0{,}08=0{,}24$.

La probabilidad de que funcione el día 2 es $1-0{,}24=0{,}76$.
??? **Minuto 15.** Pida que dibujen los dos caminos que terminan en F: $0{,}8\cdot 0{,}8+0{,}2\cdot 0{,}6=0{,}76$.

=== Distribución del día 2 con dos ciclos || paso=5 || ejemplo=●○○ Impresora
:::cols 47 53
La cuenta es la misma del día 1, con $\boldsymbol\pi(1)$ en lugar de $\boldsymbol\pi(0)$:
$$\pi_j(2)=\sum_{i}\pi_i(1)\,p_{ij}$$

{a} Recorrer los estados de llegada $j$.

{b} Para cada uno, recorrer las procedencias $i$ y acumular $\pi_i(1)\,p_{ij}$.

| `j` | `i` | `pi_1[i] * P[i, j]` | `pi_2[j]` |
|---|---|---|---|
| 0 | 0 | $0{,}8\cdot 0{,}8=0{,}64$ | 0,64 |
| 0 | 1 | $0{,}2\cdot 0{,}6=0{,}12$ | 0,76 |
| 1 | 0 | $0{,}8\cdot 0{,}2=0{,}16$ | 0,16 |
| 1 | 1 | $0{,}2\cdot 0{,}4=0{,}08$ | 0,24 |
|||
```python
pi_2 = np.zeros(2)

for j in range(2):                      #@a
    for i in range(2):                  #@b
        pi_2[j] += pi_1[i] * P[i, j]    #@b

print("pi(2) =", np.round(pi_2, 4))
print("Suma:", round(pi_2.sum(), 4))
```

El símbolo $\sum_i$ de la fórmula es el ciclo de `i`. La casilla `pi_2[j]` empieza en cero y crece en cada vuelta.
:::

=== El producto de un vector por una matriz con `@` || paso=5 || ejemplo=●○○ Impresora
:::cols 47 53
Los dos ciclos hacen un producto de vector por matriz,
$$\boldsymbol\pi(2)=\boldsymbol\pi(1)\,P=(0{,}8;\ 0{,}2)\begin{pmatrix}0{,}8&0{,}2\\0{,}6&0{,}4\end{pmatrix}$$

{a} El signo `@` es el producto de matrices de `numpy`. Multiplica el vector por cada columna y suma.

{b} `P @ P` es $P^2$, las probabilidades de pasar de un estado a otro en dos días. La casilla de la fila F y la columna D es 0,24, igual que en los dos caminos.

El signo `*` multiplica casilla por casilla sin sumar. El resultado es una tabla y no una distribución.
|||
```python
con_arroba = pi_1 @ P              #@a
print("pi(1) @ P =", np.round(con_arroba, 4))

P2 = P @ P                         #@b
print("P @ P =")
print(np.round(P2, 4))
print("De F a D en dos días:", round(P2[F, D], 4))

print("Con * no da un vector:")
print(np.round(pi_1 * P, 4))
```
:::
??? **Minuto 22.** Error frecuente: escribir `P @ pi_1`. El vector va a la izquierda, porque las probabilidades de hoy multiplican las filas.

=== El ciclo que avanza $n$ períodos || paso=5,6 || ejemplo=●○○ Impresora
:::cols 47 53
La cuenta que lleva del día 1 al 2 sirve también del 2 al 3 y para cualquier día. Se escribe una sola vez y se repite.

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

La función recibe la matriz, la distribución inicial y el número de períodos. Se usará sin cambios en la ferretería.
:::
??? **Minuto 28.** Pregunta: si hoy está dañada, ¿qué se cambia para repetir la cuenta? Solo `pi_0`, que pasa a ser `[0.0, 1.0]`.

=== Modelo de la ferretería de la clase anterior || paso=1,2,3,4 || ejemplo=●●○ Ferretería
:::cols 42 58
{1} Se observa cada día, al abrir y antes de pedir.

{2} $X_n$ es el número de unidades en bodega al abrir el día $n$.

{3} $\mathcal S=\{0,1,2,3\}$.

{4} Si se atiende con $\ell$ unidades, mañana se abre con $\max(\ell-D_n,\,0)$.

La función es la de la clase 1. Con $s=0$ se pide solo cuando la bodega está vacía, que es la regla actual.

Respecto a la impresora hay más estados, y la distribución se usa para calcular ventas perdidas y costos.
|||
```python chico
CAPACIDAD = 3
n_estados = CAPACIDAD + 1                       #@3

def matriz_ferreteria(s):
    P = np.zeros((n_estados, n_estados))
    for i in range(n_estados):                  #@2
        if i <= s:
            nivel = CAPACIDAD
        else:
            nivel = i
        for d in range(3):
            manana = max(nivel - d, 0)          #@4
            P[i, manana] += prob_demanda[d]     #@4
    return P

P_actual = matriz_ferreteria(0)
print(P_actual)
```
:::
??? **Minuto 32.** Pida a un estudiante que explique la fila 1 con sus palabras antes de seguir. {1} no aparece en el código porque el día es el número de la fila en la tabla de distribuciones.

=== Inventario de los días 1 y 2 a mano || paso=5 || ejemplo=●●○ Ferretería
:::cols 54 46
Se abre con 3 unidades, $\boldsymbol\pi(0)=(0;0;0;1)$. {a} El día 1 es la fila del estado 3,
$$\boldsymbol\pi(1)=(0;\ 0{,}2;\ 0{,}5;\ 0{,}3)$$

{b} El día 2 combina las filas 1, 2 y 3 de $P$, con pesos 0,2, 0,5 y 0,3. Cada renglón usa una columna.

$$\begin{aligned}
\pi_0(2)&=0{,}2\cdot 0{,}7+0{,}5\cdot 0{,}2+0{,}3\cdot 0=0{,}24\\
\pi_1(2)&=0{,}2\cdot 0{,}3+0{,}5\cdot 0{,}5+0{,}3\cdot 0{,}2=0{,}37\\
\pi_2(2)&=0{,}2\cdot 0+0{,}5\cdot 0{,}3+0{,}3\cdot 0{,}5=0{,}30\\
\pi_3(2)&=0{,}2\cdot 0+0{,}5\cdot 0+0{,}3\cdot 0{,}3=0{,}09
\end{aligned}$$

Las cuatro probabilidades suman uno.
|||
```python
pi_0 = np.array([0.0, 0.0, 0.0, 1.0])

pi_1 = pi_0 @ P_actual                #@a
pi_2 = pi_1 @ P_actual                #@b

print("Día 1:", np.round(pi_1, 4))
print("Día 2:", np.round(pi_2, 4))
print("Suma: ", round(pi_2.sum(), 4))
```

En el día 2 ya es posible encontrar la bodega vacía, con probabilidad 0,24.
:::

=== Inventario del día 3 || paso=5,6 || ejemplo=●●○ Ferretería
:::cols 58 42
Los pesos son ahora $\boldsymbol\pi(2)=(0{,}24;\ 0{,}37;\ 0{,}30;\ 0{,}09)$.

$$\begin{aligned}
\pi_0(3)&=0{,}24\cdot 0+0{,}37\cdot 0{,}7+0{,}30\cdot 0{,}2+0{,}09\cdot 0=0{,}319\\
\pi_1(3)&=0{,}24\cdot 0{,}2+0{,}37\cdot 0{,}3+0{,}30\cdot 0{,}5+0{,}09\cdot 0{,}2=0{,}327\\
\pi_2(3)&=0{,}24\cdot 0{,}5+0{,}37\cdot 0+0{,}30\cdot 0{,}3+0{,}09\cdot 0{,}5=0{,}255\\
\pi_3(3)&=0{,}24\cdot 0{,}3+0{,}37\cdot 0+0{,}30\cdot 0+0{,}09\cdot 0{,}3=0{,}099
\end{aligned}$$

{5} La función `distribuciones` hace las tres multiplicaciones.

{6} Cada fila de la tabla es un día y cada columna, un número de unidades.

En tres días, la probabilidad de abrir con la bodega vacía pasa de 0 a casi un tercio.
|||
```python
dist = distribuciones(
    P_actual, pi_0, 3)       #@5

for n in range(4):
    print("Día", n,
          np.round(dist[n], 4))      #@6
```

`dist[3, 1]` es la probabilidad de abrir el día 3 con 1 taladro, el número que hacía falta en el problema inicial.
:::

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

La estructura es la de `matriz_ferreteria`. Donde aquella acumulaba probabilidades en una casilla, esta acumula costo por probabilidad.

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

=== Simulación de tres días || paso=5 || ejemplo=●●○ Ferretería
:::cols 44 56
Una simulación repite el enunciado con demandas sorteadas y no usa la matriz. Sirve para comprobar el cálculo por otro camino.

{a} Empezar con las unidades de hoy.

{b} Cada día, aplicar la regla de pedido.

{c} Sortear la demanda. `np.random.choice` escoge un valor de la lista con las probabilidades `p`.

{d} Calcular con cuánto se abre mañana.

`np.random.seed(2026)` fija el sorteo, y así todos obtienen los mismos números.
|||
```python
np.random.seed(2026)

inventario = 3                              #@a
for dia in range(3):
    if inventario == 0:                     #@b
        nivel = CAPACIDAD                   #@b
    else:                                   #@b
        nivel = inventario                  #@b
    demanda = np.random.choice(             #@c
        [0, 1, 2], p=prob_demanda)          #@c
    print("Día", dia, "abre con", inventario,
          "demanda", demanda)
    inventario = max(nivel - demanda, 0)    #@d

print("Día 3 abre con", inventario)
```
:::

=== Comparación de 5000 simulaciones con el cálculo || paso=6 || ejemplo=●●○ Ferretería
:::cols 50 50
```python nosalida
repeticiones = 5000
conteo = np.zeros(n_estados)

for r in range(repeticiones):
    inventario = 3
    for dia in range(3):
        nivel = inventario
        if inventario == 0:
            nivel = CAPACIDAD
        demanda = np.random.choice(
            [0, 1, 2], p=prob_demanda)
        inventario = max(nivel - demanda, 0)
    conteo[inventario] += 1               #@6

frecuencia = conteo / repeticiones        #@6
```

{6} Se cuenta en cuántas repeticiones se abrió el día 3 con cada número de unidades y se divide entre 5000.
|||
```python oculto alt="Frecuencia simulada y probabilidad calculada de cada inventario del día 3"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 3.0))
pos = np.arange(4)
eje.bar(pos - 0.2, dist[3], width=0.38, color=AZUL)
eje.bar(pos + 0.2, frecuencia, width=0.38, color=DORADO)
eje.text(2.5, 0.335, "calculada, $\\pi(3)$", color=AZUL, ha="left")
eje.text(2.5, 0.298, "simulada", color=DORADO, ha="left")
eje.set_xticks(pos); eje.set_xlabel("Unidades al abrir el día 3"); eje.set_ylabel("Probabilidad")
eje.set_yticks([0, 0.1, 0.2, 0.3]); eje.set_yticklabels(["0", "0,1", "0,2", "0,3"]); eje.set_ylim(0, 0.36)
```

```python
print("Simulada: ", np.round(frecuencia, 4))
print("Calculada:", np.round(dist[3], 4))
```

La mayor diferencia está en 2 unidades y es de 0,0096. La simulación, que no usa $P$, confirma el cálculo.
:::

=== Otra regla: pedir cuando queda una unidad || paso=4,5,6 || ejemplo=●●○ Ferretería
:::cols 50 50
```python oculto alt="Costo esperado diario de las dos reglas de pedido durante 15 días"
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

Con $s=1$ siempre se atiende con 2 unidades o más y nunca se pierde una venta. En 30 días cuesta 76,53, frente a 68,83 de la regla actual, porque se pide más a menudo y se guarda más.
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

{4} Cambia la matriz, {5} se repite el mismo cálculo y {6} se suman los costos de los días 0 a 29.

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
??? `range(i, 6)` va de `i` a 5. Con `i = 6` no hay ninguna vuelta y toda la probabilidad va a la última columna. La estación ya estaba llena.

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
??? Compare con `costo_por_estado`. Allá había un solo valor aleatorio y aquí hay dos, por eso aparece un ciclo más.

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

El método necesita la matriz de cada período y la distribución inicial, y entrega la probabilidad de cada estado en una fecha. No alcanza para preguntas sobre la primera vez que ocurre algo, que se estudian en la semana 3.

En la próxima clase se calcula el límite de $\boldsymbol\pi(n)$ cuando $n$ crece, con un sistema de ecuaciones en lugar del ciclo.
