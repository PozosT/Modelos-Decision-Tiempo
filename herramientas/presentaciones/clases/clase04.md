numero: 4
titulo: Costos de largo plazo
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 4. Costos de largo plazo || tipo=portada
Modelos de decisión en el tiempo · Semana 2, segunda clase

Al terminar, usted calcula el costo promedio por período de un sistema que opera mucho tiempo y lo usa para escoger entre dos políticas.

=== El problema: dos reglas de pedido || ejemplo=Ferretería
:::cols 54 46
Una ferretería vende un taladro y tiene espacio para 3 unidades. Cada día, al abrir, se cuentan las unidades en bodega y se decide si se pide. El pedido llega antes del primer cliente y llena la bodega hasta 3.

La demanda que no se puede atender se pierde.

| Regla | Se pide cuando al abrir quedan |
|---|---|
| $s=0$ | 0 unidades |
| $s=1$ | 0 o 1 unidades |

¿Cuál de las dos cuesta menos por día a la larga? ¿Qué fracción de los días se abre sin inventario con $s=0$?
|||
| Demanda del día | 0 | 1 | 2 |
|---|---|---|---|
| Probabilidad | 0,3 | 0,5 | 0,2 |

| Costo | Valor |
|---|---|
| Por unidad pedida | 1 |
| Por unidad en bodega al cierre | 1 |
| Por venta perdida | 4 |
:::
??? **Minuto 0.** Pida las dos respuestas por escrito. La primera se retoma en la lámina 16 y la segunda, en la 13.

=== Un primer cálculo: promedio simple de los cuatro costos || ejemplo=Ferretería
:::cols 48 52
El costo esperado de un día depende de cuántas unidades hay al abrir. En la lámina 9 se calcula cada valor.

| Unidades al abrir | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Costo con $s=0$ | 5,1 | 1,1 | 1,1 | 2,1 |
| Costo con $s=1$ | 5,1 | 4,1 | 1,1 | 2,1 |

El promedio simple da 2,35 para $s=0$ y 3,10 para $s=1$.

Esta cuenta supone que la tienda abre con 0, 1, 2 o 3 unidades con la misma frecuencia. Sin embargo, con $s=1$ la tienda abre sin inventario muchas menos veces, y ese es el estado más costoso. Falta ponderar cada costo por la fracción de los días en que ocurre.
|||
```python
import numpy as np

costo_s0 = np.array([5.1, 1.1, 1.1, 2.1])
costo_s1 = np.array([5.1, 4.1, 1.1, 2.1])

iguales = np.array([0.25, 0.25, 0.25, 0.25])

print("s = 0:", round(iguales @ costo_s0, 2))
print("s = 1:", round(iguales @ costo_s1, 2))
```
:::

=== La impresora: un costo para cada estado || paso=1,2,3,4 || ejemplo=●○○ Impresora
:::cols 48 52
{1} Se revisa cada mañana. {2} $X_n$ es la condición de la impresora el día $n$. {3} $\mathcal S=\{F,D\}$. {4} Se daña con probabilidad 0,2 y se repara con probabilidad 0,6.

Cada día con la impresora dañada cuesta 40 mil pesos en copias por fuera. Con la impresora en buen estado no hay costo.

El costo se guarda en un vector con un valor por estado, **en el mismo orden de las filas de $P$**:
$$P=\begin{pmatrix}0{,}8&0{,}2\\0{,}6&0{,}4\end{pmatrix}\begin{matrix}\leftarrow F\\ \leftarrow D\end{matrix}\qquad \mathbf c=\begin{pmatrix}0\\40\end{pmatrix}\begin{matrix}\leftarrow F\\ \leftarrow D\end{matrix}$$
|||
```python
estados = ["F", "D"]              #@3
F, D = 0, 1                       #@3

P = np.array([[0.8, 0.2],         #@4
              [0.6, 0.4]])        #@4

c = np.array([0.0, 40.0])         # miles de pesos

for i in range(2):
    print("Un día en", estados[i], "cuesta", c[i])
```
:::
??? **Minuto 6.** Pregunta: ¿cuánto cuesta en promedio un día? Error frecuente: responder 20, el promedio de 0 y 40.

=== Fracción de los días en cada estado || paso=5 || ejemplo=●○○ Impresora
:::cols 48 52
{a} La fila de $F$ es su ecuación con todo a la izquierda:
$$(0{,}8-1)\,\pi^*_F+0{,}6\,\pi^*_D=0$$

{b} La última fila es $\pi^*_F+\pi^*_D=1$.

{c} El lado derecho tiene un cero y un uno.

{d} `np.linalg.solve` recibe
$$A=\begin{pmatrix}-0{,}2&0{,}6\\1&1\end{pmatrix},\qquad \mathbf b=\begin{pmatrix}0\\1\end{pmatrix}$$

La impresora funciona el 75 % de los días y está dañada el 25 %.
|||
Es la función de la clase 3. Se vuelve a escribir para usarla en los tres ejemplos.

```python
def estacionaria(P):
    n = len(P)
    A = P.T - np.eye(n)              #@a
    A[-1, :] = 1.0                   #@b
    b = np.zeros(n)                  #@c
    b[-1] = 1.0                      #@c
    return np.linalg.solve(A, b)     #@d

pi = estacionaria(P)
print("pi* =", np.round(pi, 4))
```
:::

=== Costo promedio por día de la impresora || paso=6 || ejemplo=●○○ Impresora
![El costo promedio pondera el costo de cada estado por la fracción del tiempo](../../../diagramas/c02_metricas.svg)

:::cols 46 54
{6} El **costo promedio de largo plazo** es
$$\bar c=\sum_j\pi^*_j\,c(j)=\boldsymbol\pi^*\mathbf c$$
$$\bar c=0{,}75\cdot 0+0{,}25\cdot 40=10$$

`pi @ c` hace la suma del ciclo en una sola operación.
|||
```python
total = 0.0
for j in range(2):
    total += pi[j] * c[j]                #@6

print("Con el ciclo:", round(total, 2))
print("Con @:", round(pi @ c, 2))        #@6
```
:::

=== Comprobación con mil días simulados || paso=6 || ejemplo=●○○ Impresora
:::cols 44 56
Con $\boldsymbol\pi^*$ se esperan $0{,}25\cdot 1000=250$ días con la impresora dañada y un costo de 10 mil pesos por día.

La simulación recorre mil días. Cada día suma el costo del estado de hoy y sortea el de mañana con la fila correspondiente de $P$.

En esta corrida la impresora estuvo dañada 261 días y el costo fue de 10,44 mil por día. La diferencia con 10 se reduce al simular más días.

En una cadena irreducible, el promedio de los costos observados se acerca a $\boldsymbol\pi^*\mathbf c$ cuando el número de días crece.
|||
```python
np.random.seed(2026)
x = F
costo_total = 0.0
dias_danada = 0

for dia in range(1000):
    costo_total += c[x]                     #@6
    if x == D:
        dias_danada += 1
    x = np.random.choice(2, p=P[x])

print("Días dañada:", dias_danada)
print("Costo por día:", costo_total / 1000)    #@6
```
:::
??? **Minuto 16.** Este resultado se llama teorema ergódico y no necesita que la cadena sea aperiódica.

=== La ferretería: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●○ Ferretería
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «cada día, al abrir» | $n=0,1,2,\dots$, antes de pedir |
| {2} | «se cuentan las unidades en bodega» | $X_n$ es el inventario al abrir el día $n$ |
| {3} | «espacio para 3 unidades» | $\mathcal S=\{0,1,2,3\}$ |
| {4} | «llena la bodega hasta 3» si $X_n\le s$ | nivel después del pedido: $\ell_i=3$ si $i\le s$, y $\ell_i=i$ si no |
| {4} | «la demanda que no se puede atender se pierde» | $X_{n+1}=\max(\ell_{X_n}-D_n,\ 0)$ |

El modelo es el de las clases 1 y 2. Respecto a la impresora hay dos dificultades nuevas. El costo de un día depende de la demanda, así que en el vector $\mathbf c$ va un costo **esperado**. Además, la regla de pedido cambia tanto la matriz como los costos.
??? **Minuto 20.** Pregunta: con $s=1$, ¿cuál es $\ell_1$? Es 3, porque se piden 2 unidades.

=== Una fila de la matriz y su costo, a mano || paso=4 || ejemplo=●●○ Ferretería
Con $s=0$ y una unidad al abrir no se pide, y el nivel es $\ell_1=1$.

| Demanda | Probabilidad | Inventario mañana | Bodega | Ventas perdidas | Costo del día |
|---|---|---|---|---|---|
| 0 | 0,3 | 1 | 1 | 0 | $1$ |
| 1 | 0,5 | 0 | 0 | 0 | $0$ |
| 2 | 0,2 | 0 | 0 | 1 | $4\cdot 1=4$ |

{a} **Fila 1 de $P$.** Se suman las probabilidades que llevan al mismo inventario: $p_{10}=0{,}5+0{,}2=0{,}7$ y $p_{11}=0{,}3$.

{b} **Costo esperado.** $c(1)=0{,}3\cdot 1+0{,}5\cdot 0+0{,}2\cdot 4=1{,}1$.

Si se abre con 0 unidades, se piden 3 y el nivel es $\ell_0=3$. El pedido cuesta 3 y al cierre quedan 3, 2 o 1 unidades:
$$c(0)=3+0{,}3\cdot 3+0{,}5\cdot 2+0{,}2\cdot 1=3+2{,}1=5{,}1$$

Con $s=1$ la única cuenta que cambia es la del estado 1. Se piden 2 unidades y $c(1)=2+2{,}1=4{,}1$.
??? **Minuto 25.** Pida la fila y el costo de $i=2$: $(0{,}2;\ 0{,}5;\ 0{,}3;\ 0)$ y $0{,}3\cdot 2+0{,}5\cdot 1=1{,}1$. Error frecuente: olvidar el costo del pedido en $c(0)$.

=== Matriz y costos de cualquier regla de pedido || paso=4 || ejemplo=●●○ Ferretería
:::cols 38 62
{4} La regla fija el nivel con que se atiende el día.

{a} La probabilidad de cada demanda se acumula en la columna del inventario que queda.

{b} El costo empieza con el pedido, $\ell_i-i$, y suma bodega y ventas perdidas, ponderadas por la probabilidad de cada demanda.

La fila 1 de la salida es la que se calculó a mano. Los costos de los estados 0 y 1 también coinciden, 5,1 y 1,1.

El costo de una venta perdida entra como dato para poder cambiarlo después.
|||
```python chico
prob_demanda = np.array([0.3, 0.5, 0.2])
def matriz_ferreteria(s, faltante):
    P = np.zeros((4, 4))
    costo = np.zeros(4)
    for i in range(4):
        nivel = i                                   #@4
        if i <= s:                                  #@4
            nivel = 3                               #@4
        costo[i] = nivel - i                        #@b
        for d in range(3):
            queda = max(nivel - d, 0)               #@a
            perdida = max(d - nivel, 0)
            P[i, queda] += prob_demanda[d]          #@a
            costo[i] += prob_demanda[d] * (queda + faltante * perdida)   #@b
    return P, costo

P_s0, costo_s0 = matriz_ferreteria(0, 4)
print(P_s0)
print("Costos:", np.round(costo_s0, 2))
```
:::

=== Ecuaciones de la regla $s=0$ y solución a mano || paso=5 || ejemplo=●●○ Ferretería
:::cols 45 55
Una ecuación por columna de $P$:
$$\begin{aligned}\pi^*_0&=0{,}7\,\pi^*_1+0{,}2\,\pi^*_2\\ \pi^*_1&=0{,}2\,\pi^*_0+0{,}3\,\pi^*_1+0{,}5\,\pi^*_2+0{,}2\,\pi^*_3\\ \pi^*_2&=0{,}5\,\pi^*_0+0{,}3\,\pi^*_2+0{,}5\,\pi^*_3\\ \pi^*_3&=0{,}3\,\pi^*_0+0{,}3\,\pi^*_3\end{aligned}$$

Se descarta la de $\pi^*_1$, que es la más larga, y las demás se expresan en función de $\pi^*_0$.

La suma es
$$\pi^*_0\,\frac{343+390+350+147}{343}=\pi^*_0\,\frac{1230}{343}=1$$
|||
| Ecuación | Sustitución | Resultado |
|---|---|---|
| $\pi^*_3$ | $0{,}7\,\pi^*_3=0{,}3\,\pi^*_0$ | $\pi^*_3=\tfrac{3}{7}\pi^*_0=\tfrac{147}{343}\pi^*_0$ |
| $\pi^*_2$ | $0{,}7\,\pi^*_2=0{,}5\,\pi^*_0+0{,}5\cdot\tfrac37\pi^*_0$ | $\pi^*_2=\tfrac{50}{49}\pi^*_0=\tfrac{350}{343}\pi^*_0$ |
| $\pi^*_0$ | $0{,}7\,\pi^*_1=\pi^*_0-0{,}2\cdot\tfrac{50}{49}\pi^*_0$ | $\pi^*_1=\tfrac{390}{343}\pi^*_0$ |

$$\boldsymbol\pi^*=\left(\tfrac{343}{1230};\ \tfrac{390}{1230};\ \tfrac{350}{1230};\ \tfrac{147}{1230}\right)$$
$$\boldsymbol\pi^*=(0{,}2789;\ 0{,}3171;\ 0{,}2846;\ 0{,}1195)$$
:::
??? **Minuto 34.** La ecuación descartada sirve de comprobación: $0{,}2\cdot 343+0{,}3\cdot 390+0{,}5\cdot 350+0{,}2\cdot 147=390$.

=== El sistema de la ferretería en `np.linalg.solve` || paso=5 || ejemplo=●●○ Ferretería
:::cols 50 50
{a} Todo a la izquierda, con una columna por incógnita. En la fila de $\pi^*_2$, el coeficiente propio es $0{,}3-1=-0{,}7$.

{b} La última ecuación se cambia por la suma.

$$\begin{array}{rrrrl}-1\,\pi^*_0&+\,0{,}7\,\pi^*_1&+\,0{,}2\,\pi^*_2&+\,0\,\pi^*_3&=0\\ 0{,}2\,\pi^*_0&-\,0{,}7\,\pi^*_1&+\,0{,}5\,\pi^*_2&+\,0{,}2\,\pi^*_3&=0\\ 0{,}5\,\pi^*_0&+\,0\,\pi^*_1&-\,0{,}7\,\pi^*_2&+\,0{,}5\,\pi^*_3&=0\\ 1\,\pi^*_0&+\,1\,\pi^*_1&+\,1\,\pi^*_2&+\,1\,\pi^*_3&=1\end{array}$$

$$A=\begin{pmatrix}-1&0{,}7&0{,}2&0\\0{,}2&-0{,}7&0{,}5&0{,}2\\0{,}5&0&-0{,}7&0{,}5\\1&1&1&1\end{pmatrix}\quad \mathbf b=\begin{pmatrix}0\\0\\0\\1\end{pmatrix}$$
|||
```python
A = P_s0.T - np.eye(4)             #@a
A[-1, :] = 1.0                     #@b
b = np.array([0, 0, 0, 1.0])       #@b
print(np.round(A, 2))

solucion = np.linalg.solve(A, b)
print("Sistema:", np.round(solucion, 4))

pi_s0 = estacionaria(P_s0)
print("Función:", np.round(pi_s0, 4))
print("Por 1230:", np.round(pi_s0 * 1230, 2))
```

A mano se descartó la ecuación de $\pi^*_1$ y en el código, la de $\pi^*_3$. La solución es la misma.
:::

=== Costo promedio y días sin inventario con $s=0$ || paso=6 || ejemplo=●●○ Ferretería
:::cols 50 50
{6} Se pondera el costo de cada estado:

| Al abrir | $\pi^*_j$ | $c(j)$ | $\pi^*_j\,c(j)$ |
|---|---|---|---|
| 0 | 0,2789 | 5,1 | 1,4222 |
| 1 | 0,3171 | 1,1 | 0,3488 |
| 2 | 0,2846 | 1,1 | 0,3130 |
| 3 | 0,1195 | 2,1 | 0,2510 |
| Suma | 1 | | **2,3350** |

En fracciones, $\bar c_0=2872/1230=2{,}3350$.

La tienda abre sin inventario el 27,9 % de los días, y esos días aportan 1,42 de los 2,34 que se gastan en promedio.
|||
```python
total = 0.0
for j in range(4):
    aporte = pi_s0[j] * costo_s0[j]        #@6
    total += aporte                        #@6
    print(j, "unidades:", round(aporte, 4))

print("Costo por día:", round(total, 4))
print("Con @:", round(pi_s0 @ costo_s0, 4))
print("Días sin inventario:",
      round(pi_s0[0], 4))
```

Compare el 27,9 % con la fracción que escribió al comienzo.
:::
??? **Minuto 42.** Los aportes se calculan con todos los decimales de $\boldsymbol\pi^*$ y su suma es 2,3350. Pregunta: ¿qué estado aporta más y por qué? El 0, que ocurre en más de la cuarta parte de los días y es el más costoso.

=== Otras medidas de largo plazo con el mismo $\boldsymbol\pi^*$ || paso=6 || ejemplo=●●○ Ferretería
:::cols 50 50
{6} Se cambia el vector que multiplica a $\boldsymbol\pi^*$.

| Medida | Vector | Resultado |
|---|---|---|
| Fracción de días con pedido | $(1;\ 0;\ 0;\ 0)$ | 0,2789 |
| Inventario medio al abrir | $(0;\ 1;\ 2;\ 3)$ | 1,2447 |
| Ventas perdidas por día | $(0;\ 0{,}2;\ 0;\ 0)$ | 0,0634 |

Se pierde una venta solo si se abre con una unidad y llegan dos clientes, lo que tiene probabilidad 0,2.

La demanda media es $0{,}5\cdot 1+0{,}2\cdot 2=0{,}9$. Se pierde $0{,}0634/0{,}9=7{,}0\,\%$ de la demanda.
|||
```python
con_pedido = np.array([1, 0, 0, 0])
unidades = np.array([0, 1, 2, 3])
perdidas = np.array([0, 0.2, 0, 0])

print("Días con pedido:",
      round(pi_s0 @ con_pedido, 4))        #@6
print("Inventario medio:",
      round(pi_s0 @ unidades, 4))          #@6

por_dia = pi_s0 @ perdidas                 #@6
print("Ventas perdidas por día:",
      round(por_dia, 4))
print("Fracción de la demanda:",
      round(por_dia / 0.9, 4))
```
:::

=== La regla $s=1$: matriz, sistema y solución || paso=4,5 || ejemplo=●●○ Ferretería
:::cols 50 50
{4} Cambia la fila 1 de $P$, que ahora es igual a las filas 0 y 3. En el sistema, esa fila es la **columna** 1 de $A$.

$$\begin{array}{c|cccc} P & 0&1&2&3\\ \hline 0&0&0{,}2&0{,}5&0{,}3\\ 1&0&0{,}2&0{,}5&0{,}3\\ 2&0{,}2&0{,}5&0{,}3&0\\ 3&0&0{,}2&0{,}5&0{,}3\end{array}$$

{5} A mano se aprovecha que $\pi^*_0+\pi^*_1+\pi^*_3=1-\pi^*_2$:
$$\pi^*_2=0{,}5\,(1-\pi^*_2)+0{,}3\,\pi^*_2\ \Rightarrow\ \pi^*_2=\tfrac{5}{12}$$
$$\pi^*_0=0{,}2\,\pi^*_2=\tfrac{1}{12},\qquad \pi^*_3=0{,}3\cdot\tfrac{7}{12}=\tfrac{2{,}1}{12}$$

Por diferencia, $\pi^*_1=\tfrac{3{,}9}{12}$.
|||
```python
P_s1, costo_s1 = matriz_ferreteria(1, 4)   #@4

A = P_s1.T - np.eye(4)                     #@5
A[-1, :] = 1.0                             #@5
print(np.round(A, 2))

pi_s1 = estacionaria(P_s1)                 #@5
print("pi* =", np.round(pi_s1, 4))
print("Por 12:", np.round(pi_s1 * 12, 2))
```

La tienda abre sin inventario 1 de cada 12 días, el 8,3 %. Con $s=0$ era el 27,9 %.
:::

=== Comparación de las reglas de pedido || paso=6 || ejemplo=●●○ Ferretería
:::cols 42 58
Con $s=1$, el costo promedio es
$$\bar c_1=\frac{5{,}1+3{,}9\cdot 4{,}1+5\cdot 1{,}1+2{,}1\cdot 2{,}1}{12}=\frac{31}{12}$$

{6} El ciclo repite el procedimiento con cada regla. La regla $s=2$ pide siempre que la bodega no esté llena.

Conviene $s=0$, que cuesta 2,335 por día frente a 2,583 con $s=1$. La diferencia es de 0,248 por día.

Con $s=1$ se deja de perder el 7 % de la demanda. A cambio se pide el 41 % de los días en lugar del 28 % y se guarda más inventario.
|||
```python
for s in range(3):
    P_s, costo_s = matriz_ferreteria(s, 4)    #@6
    pi_s = estacionaria(P_s)                  #@6
    costo_medio = pi_s @ costo_s              #@6

    dias_pedido = 0.0
    for i in range(s + 1):
        dias_pedido += pi_s[i]

    print("s =", s,
          "| costo", round(costo_medio, 4),
          "| pedidos", round(dias_pedido, 4),
          "| inventario", round(pi_s @ unidades, 4))
```

Compare con la regla que escogió al comienzo. El promedio simple exageraba la diferencia, 0,75 por día.
:::
??? **Minuto 52.** La diferencia del promedio simple era $3{,}10-2{,}35=0{,}75$. Con $s=2$ tampoco se pierden ventas y se paga más bodega, así que siempre cuesta más que $s=1$.

=== Costo promedio en 3000 días simulados || paso=6 || ejemplo=●●○ Ferretería
:::cols 52 48
```python chico
def simular_costos(s, dias):
    costos = []
    i = 3                    # bodega llena
    for dia in range(dias):
        nivel = i
        if i <= s:
            nivel = 3
        d = np.random.choice(3, p=prob_demanda)
        queda = max(nivel - d, 0)
        perdida = max(d - nivel, 0)
        costos.append(nivel - i + queda + 4 * perdida)
        i = queda
    return np.array(costos)

np.random.seed(2026)
simulado_s0 = simular_costos(0, 3000)
simulado_s1 = simular_costos(1, 3000)
print("s = 0:", round(simulado_s0.mean(), 3))    #@6
print("s = 1:", round(simulado_s1.mean(), 3))    #@6
```
|||
```python oculto alt="Costo promedio acumulado de las dos reglas en 3000 días; cada uno se acerca a su valor de largo plazo"
import matplotlib.pyplot as plt
dias = np.arange(1, 3001)
fig, eje = plt.subplots(figsize=(6.4, 4.4))
for serie, valor, color, rotulo in [(simulado_s0, pi_s0 @ costo_s0, AZUL, "s = 0"), (simulado_s1, pi_s1 @ costo_s1, VINO, "s = 1")]:
    eje.plot(dias, np.cumsum(serie) / dias, color=color)
    eje.plot([1, 3000], [valor, valor], color=color, linewidth=1, linestyle="--")
    eje.text(3600, valor, rotulo, color=color, va="center", fontweight="bold")
eje.set_xscale("log"); eje.set_xlim(1, 9000); eje.set_ylim(1, 4)
eje.set_yticks([1, 1.5, 2, 2.5, 3, 3.5, 4]); eje.set_yticklabels(["1", "1,5", "2", "2,5", "3", "3,5", "4"])
eje.set_xticks([1, 10, 100, 1000]); eje.set_xticklabels(["1", "10", "100", "1000"])
eje.set_xlabel("Días simulados (escala logarítmica)"); eje.set_ylabel("Costo promedio acumulado")
```

La simulación usa la regla y las demandas, sin la matriz $P$. Los promedios se acercan a 2,335 y a 2,583, que son las líneas punteadas.
:::
??? En los primeros cien días el promedio todavía cambia mucho. Pregunta: ¿qué decisión se tomaría con solo diez días de datos?

=== Ejercicio: una venta perdida más costosa || paso=4,6 || ejemplo=●●○ Ferretería
:::cols 44 56
Perder una venta cuesta ahora 10 en lugar de 4, porque el cliente no regresa.

1. ¿Qué componente de $\mathbf c_0$ cambia? ¿Cambia $\boldsymbol\pi^*$?
2. Calcule el costo promedio con $s=0$. Con el costo de 4 era $\bar c_0=2{,}33496$, y $\pi^*_1=0{,}31707$.
3. ¿Cambia el costo con $s=1$? ¿Qué regla conviene?
4. ¿Con qué costo $k$ de una venta perdida cuestan lo mismo las dos reglas?
|||
<details>
<summary>Respuesta (tecla R)</summary>

Solo cambia $c(1)=0{,}3\cdot 1+0{,}2\cdot 10=2{,}3$. La matriz y $\boldsymbol\pi^*$ son iguales.
$$\bar c_0=2{,}33496+0{,}31707\,(2{,}3-1{,}1)=2{,}7154$$
Con $s=1$ no se pierden ventas, así que cuesta 2,5833 y ahora conviene. El punto de igualdad cumple
$$2{,}33496+0{,}2\cdot 0{,}31707\,(k-4)=2{,}5833$$

```python
P_10, costo_10 = matriz_ferreteria(0, 10)         #@4
print("Costos:", np.round(costo_10, 2))
print("s = 0:", round(estacionaria(P_10) @ costo_10, 4))  #@6

diferencia = pi_s1 @ costo_s1 - pi_s0 @ costo_s0
print("k =", round(4 + diferencia / (0.2 * pi_s0[1]), 3))
```

</details>
:::
??? **Minuto 58.** Seis minutos en parejas. Con $k=7{,}917$ las dos cuestan lo mismo. Por debajo conviene $s=0$ y por encima, $s=1$.

=== Un taller con cinco máquinas || ejemplo=●●● Taller
:::cols 52 48
Un taller tiene 5 máquinas iguales y un técnico. Se observa cada hora. Cada máquina que funciona falla en una hora con probabilidad 0,02.

Si hay máquinas dañadas, el técnico termina la reparación de una en la hora con probabilidad 0,15. Atiende una a la vez. En una hora ocurre a lo sumo un evento, una falla o una reparación.

¿Cuántas máquinas dañadas cree que hay en promedio a cualquier hora? ¿Contrataría a un segundo técnico?
|||
| Dato | Valor |
|---|---|
| Máquinas | 5 |
| Falla de cada máquina, por hora | 0,02 |
| Reparación, por hora | 0,15 |
| Costo por máquina dañada, por hora | 120 mil pesos |
| Costo de cada técnico, por hora | 40 mil pesos |

| Su respuesta | |
|---|---|
| Máquinas dañadas en promedio | |
| ¿Segundo técnico? | |
:::

Respecto a la ferretería hay una dificultad nueva. La probabilidad de falla cambia con el estado, porque depende de cuántas máquinas funcionan. A cambio, el estado solo sube o baja de a uno, lo que permite calcular $\boldsymbol\pi^*$ sin resolver un sistema.
??? **Minuto 65.** Una máquina falla en promedio cada 50 horas y una reparación tarda casi siete. Las respuestas se comparan en las láminas 26 y 28.

=== Modelo del taller y probabilidades de cada estado || paso=1,2,3,4 || ejemplo=●●● Taller
{1} Cada hora. {2} $X_n$ es el número de máquinas dañadas al comenzar la hora $n$. {3} $\mathcal S=\{0,1,2,3,4,5\}$.

{4} Con $i$ máquinas dañadas funcionan $5-i$. Como hay a lo sumo un evento por hora, las probabilidades de falla se suman.

| Dañadas $i$ | Funcionan | Sube, $p_{i,i+1}=(5-i)\cdot 0{,}02$ | Baja, $p_{i,i-1}$ | Sigue igual, $p_{ii}$ |
|---|---|---|---|---|
| 0 | 5 | $5\cdot 0{,}02=0{,}10$ | 0 | $1-0{,}10=0{,}90$ |
| 1 | 4 | $4\cdot 0{,}02=0{,}08$ | 0,15 | $1-0{,}08-0{,}15=0{,}77$ |
| 2 | 3 | $3\cdot 0{,}02=0{,}06$ | 0,15 | $1-0{,}06-0{,}15=0{,}79$ |
| 3 | 2 | $2\cdot 0{,}02=0{,}04$ | 0,15 | $1-0{,}04-0{,}15=0{,}81$ |
| 4 | 1 | $1\cdot 0{,}02=0{,}02$ | 0,15 | $1-0{,}02-0{,}15=0{,}83$ |
| 5 | 0 | 0 | 0,15 | $1-0{,}15=0{,}85$ |

Una cadena que solo sube o baja de a una unidad se llama **de nacimiento y muerte**. Desde cualquier estado se llega a todos los demás y $p_{00}>0$, de modo que es irreducible y aperiódica.
??? Pida la fila $i=2$ antes de mostrarla. Error frecuente: usar $i\cdot 0{,}02$, que cuenta las máquinas dañadas en lugar de las que funcionan.

=== La matriz del taller en Python || paso=3,4 || ejemplo=●●● Taller
:::cols 42 58
{a} Subir, si queda alguna máquina que pueda fallar.

{b} Bajar, si hay alguna dañada. `min(i, tecnicos)` cuenta las máquinas que se están reparando. Con un técnico vale 1 desde $i=1$.

{c} La diagonal completa la fila. En ese momento la fila solo tiene las entradas de subir y bajar.

El número de técnicos entra como dato, porque se va a cambiar en la comparación.
|||
```python
def matriz_taller(tecnicos):
    P = np.zeros((6, 6))
    for i in range(6):                          #@3
        if i < 5:                               #@a
            P[i, i + 1] = (5 - i) * 0.02        #@a
        if i > 0:                               #@b
            P[i, i - 1] = 0.15 * min(i, tecnicos)  #@b
        P[i, i] = 1 - P[i].sum()                #@c
    return P

P_1 = matriz_taller(1)
print(np.round(P_1, 2))
```
:::

=== Balance entre dos estados vecinos || paso=5 || ejemplo=●●● Taller
![Balance de flujos en la impresora y corte de una cadena de tres estados](../../../diagramas/c02_balance.svg)

A la larga, la cadena pasa de $i$ a $i+1$ tantas veces como regresa de $i+1$ a $i$, porque para volver a subir primero tiene que bajar. En la figura de la derecha, el corte entre 0 y 1 da $0{,}25\cdot 0{,}4=0{,}50\cdot 0{,}2$. En general,
$$\pi^*_i\,p_{i,i+1}=\pi^*_{i+1}\,p_{i+1,i}\quad\Rightarrow\quad \pi^*_{i+1}=\pi^*_i\,\frac{p_{i,i+1}}{p_{i+1,i}}$$
??? **Minuto 72.** En la impresora, de cada cien días en unos 15 se daña y en unos 15 se repara.

=== Balance del taller, a mano || paso=5 || ejemplo=●●● Taller
{a} Se empieza con un peso de 1 para el estado 0. {b} Cada peso es el anterior por la probabilidad de subir sobre la de bajar. {c} Se divide por la suma.

| $i$ | Subir desde $i-1$ | Bajar desde $i$ | Peso | $\pi^*_i$ = peso / 2,20743 |
|---|---|---|---|---|
| 0 | | | 1 | 0,4530 |
| 1 | 0,10 | 0,15 | $1\cdot\tfrac{0{,}10}{0{,}15}=0{,}66667$ | 0,3020 |
| 2 | 0,08 | 0,15 | $0{,}66667\cdot\tfrac{0{,}08}{0{,}15}=0{,}35556$ | 0,1611 |
| 3 | 0,06 | 0,15 | $0{,}35556\cdot\tfrac{0{,}06}{0{,}15}=0{,}14222$ | 0,0644 |
| 4 | 0,04 | 0,15 | $0{,}14222\cdot\tfrac{0{,}04}{0{,}15}=0{,}03793$ | 0,0172 |
| 5 | 0,02 | 0,15 | $0{,}03793\cdot\tfrac{0{,}02}{0{,}15}=0{,}00506$ | 0,0023 |
| Suma | | | 2,20743 | 1 |

El taller tiene todas las máquinas funcionando el 45,3 % de las horas. Las cinco dañadas a la vez se ven en el 0,23 % de las horas.

=== El balance escrito con un ciclo || paso=5 || ejemplo=●●● Taller
:::cols 42 58
{a} El peso del estado 0 es 1.

{b} Cada peso se obtiene del anterior:
$$w_{i+1}=w_i\,\frac{p_{i,i+1}}{p_{i+1,i}}$$

`P[i, i + 1]` es la entrada a la derecha de la diagonal, y `P[i + 1, i]`, la que está debajo.

{c} Se divide por la suma y los pesos quedan como probabilidades:
$$\pi^*_i=\frac{w_i}{\sum_k w_k}$$

Los pesos de la salida son los de la tabla anterior.
|||
```python
def nacimiento_muerte(P):
    n = len(P)
    pesos = np.zeros(n)
    pesos[0] = 1.0                       #@a
    for i in range(n - 1):               #@b
        subir = P[i, i + 1]              #@b
        bajar = P[i + 1, i]              #@b
        pesos[i + 1] = pesos[i] * subir / bajar  #@b
        print("Peso", i + 1, "=", round(pesos[i + 1], 5))
    print("Suma =", round(pesos.sum(), 5))
    return pesos / pesos.sum()           #@c

pi_1 = nacimiento_muerte(P_1)
print("pi* =", np.round(pi_1, 4))
```
:::

=== El mismo resultado con el sistema de ecuaciones || paso=5 || ejemplo=●●● Taller
:::cols 48 52
{a} Las dos primeras filas de $P^\top-I$ son
$$\begin{aligned}-0{,}10\,\pi^*_0+0{,}15\,\pi^*_1&=0\\ 0{,}10\,\pi^*_0-0{,}23\,\pi^*_1+0{,}15\,\pi^*_2&=0\end{aligned}$$

La primera es el balance entre 0 y 1. Al sumar las dos queda $-0{,}08\,\pi^*_1+0{,}15\,\pi^*_2=0$, que es el balance entre 1 y 2.

En cada fila hay a lo sumo tres números distintos de cero, porque a un estado solo se llega desde sus vecinos o desde él mismo.

{b} La última fila es la normalización.

El balance sirve solo en cadenas de nacimiento y muerte. El sistema sirve también para la ferretería y la red de páginas.
|||
```python
A = P_1.T - np.eye(6)             #@a
A[-1, :] = 1.0                    #@b
b = np.zeros(6)                   #@b
b[-1] = 1.0                       #@b
print(np.round(A, 2))

x = np.linalg.solve(A, b)
print("Sistema:", np.round(x, 4))
print("Balance:", np.round(pi_1, 4))
print("¿Iguales?", np.allclose(x, pi_1))
```
:::
??? **Minuto 78.** El coeficiente $-0{,}23$ es $0{,}77-1$. Pida la tercera fila: $0{,}08\,\pi^*_1-0{,}21\,\pi^*_2+0{,}15\,\pi^*_3=0$.

=== Disponibilidad, ocupación y costo con un técnico || paso=6 || ejemplo=●●● Taller
:::cols 48 52
{a} Máquinas dañadas en promedio, $\sum_i i\,\pi^*_i$:
$$0{,}3020+2\cdot 0{,}1611+3\cdot 0{,}0644+4\cdot 0{,}0172+5\cdot 0{,}0023=0{,}898$$

{b} **Disponibilidad**, la fracción de las máquinas que funciona: $1-0{,}898/5=82{,}0\,\%$.

{c} **Ocupación** del técnico, la fracción de las horas con al menos una máquina dañada: $1-0{,}4530=54{,}7\,\%$.

{d} Con $c(i)=120\,i+40$, el costo por hora es $120\cdot 0{,}8976+40=147{,}7$ mil pesos.

El técnico está libre casi la mitad del tiempo y, aun así, hay casi una máquina dañada en promedio.
|||
```python
danadas = np.arange(6)
media_1 = pi_1 @ danadas                #@a

disponibilidad = 1 - media_1 / 5        #@b
ocupacion = 1 - pi_1[0]                 #@c

costo = 120 * danadas + 40              #@d
costo_1 = pi_1 @ costo                  #@d

print("Dañadas:", round(media_1, 4))
print("Disponibilidad:", round(disponibilidad, 4))
print("Ocupación:", round(ocupacion, 4))
print("Costo por estado:", costo)
print("Costo por hora:", round(costo_1, 2))
```
:::

=== El segundo técnico en el modelo || paso=4,5 || ejemplo=●●● Taller
:::cols 50 50
{4} Con dos técnicos se reparan dos máquinas a la vez cuando hay dos o más dañadas. La probabilidad de bajar pasa a $2\cdot 0{,}15=0{,}30$ desde $i=2$. Las fallas no cambian.

{5} Los pesos se calculan igual, con 0,30 en el denominador desde $i=2$:

| $i$ | Subir / bajar | Peso | $\pi^*_i$ |
|---|---|---|---|
| 0 | | 1 | 0,5305 |
| 1 | 0,10 / 0,15 | 0,66667 | 0,3537 |
| 2 | 0,08 / 0,30 | 0,17778 | 0,0943 |
| 3 | 0,06 / 0,30 | 0,03556 | 0,0189 |
| 4 | 0,04 / 0,30 | 0,00474 | 0,0025 |
| 5 | 0,02 / 0,30 | 0,00032 | 0,0002 |
|||
```python
P_2 = matriz_taller(2)                  #@4
print(np.round(P_2, 2))
```

```python
pi_2 = nacimiento_muerte(P_2)           #@5
np.set_printoptions(suppress=True)
print("pi* =", np.round(pi_2, 4))
```
:::
??? `suppress=True` evita la notación científica al imprimir. En la función de la matriz cambia un solo dato, `tecnicos`. Pregunta: ¿por qué la fila $i=1$ es igual con uno y con dos técnicos? Porque hay una sola máquina para reparar.

=== Costo por hora con uno y con dos técnicos || paso=6 || ejemplo=●●● Taller
:::cols 48 52
```python oculto alt="Fracción del tiempo con cada número de máquinas dañadas, con uno y con dos técnicos"
fig, eje = plt.subplots(figsize=(6.4, 4.3))
eje.bar(danadas - 0.2, pi_1, width=0.38, color=AZUL)
eje.bar(danadas + 0.2, pi_2, width=0.38, color=VINO)
eje.text(2.45, 0.40, "Un técnico", color=AZUL, fontweight="bold")
eje.text(2.45, 0.355, "Dos técnicos", color=VINO, fontweight="bold")
eje.set_yticks([0, 0.1, 0.2, 0.3, 0.4, 0.5]); eje.set_yticklabels(["0", "0,1", "0,2", "0,3", "0,4", "0,5"])
eje.set_xlabel("Máquinas dañadas"); eje.set_ylabel("Fracción del tiempo, $\\pi^*_i$")
```
|||
```python
media_2 = pi_2 @ danadas
costo_2 = pi_2 @ (120 * danadas + 80)         #@6

print("Dañadas:", round(media_1, 4),
      "y", round(media_2, 4))
print("Costo por hora:", round(costo_1, 2),
      "y", round(costo_2, 2))                 #@6
```

| Técnicos | Dañadas | Disponibilidad | Costo por hora |
|---|---|---|---|
| 1 | 0,898 | 82,0 % | 147,7 |
| 2 | 0,610 | 87,8 % | 153,2 |

El segundo técnico evita en promedio 0,2879 máquinas dañadas, que valen $120\cdot 0{,}2879=34{,}5$ por hora, y cuesta 40. No conviene contratarlo.
:::
??? **Minuto 84.** Compare con la decisión que escribieron. Las horas con dos o más máquinas dañadas bajan del 24,5 % al 11,6 %.

=== Costo de parada que justifica el segundo técnico || paso=6 || ejemplo=●●● Taller
:::cols 46 54
Sea $k$ el costo por hora de una máquina dañada. Con uno y con dos técnicos, el costo por hora es
$$\bar c_1=0{,}8976\,k+40,\qquad \bar c_2=0{,}6098\,k+80$$

{a} Son iguales cuando $0{,}2879\,k=40$, es decir, $k\approx 139$ mil pesos por hora.

{b} La tabla que imprime el código muestra el cambio de decisión entre 120 y 140.

La distribución $\boldsymbol\pi^*$ no depende de los costos, así que se calcula una vez y se reutiliza con cada valor de $k$.

Si el taller estima que una hora de parada cuesta más de 139 mil pesos, le conviene contratar.
|||
```python
k_igual = 40 / (media_1 - media_2)          #@a
print("Igualan los costos: k =", round(k_igual, 1))

for k in [100, 120, 140, 160]:              #@b
    uno = k * media_1 + 40                  #@b
    dos = k * media_2 + 80                  #@b
    mejor = 1                               #@b
    if dos < uno:                           #@b
        mejor = 2                           #@b
    print("k =", k, "| uno", round(uno, 1),
          "| dos", round(dos, 1),
          "| técnicos:", mejor)
```
:::

=== Del modelo a la decisión en los tres ejemplos || paso=1,2,3,4,5,6
| | | Impresora | Ferretería | Taller |
|---|---|---|---|---|
| {2} | Variable | condición | inventario al abrir | máquinas dañadas |
| {4} | Transiciones | tabla fija | regla de pedido y demanda | fallas y reparaciones, de a una |
| {4} | Costo $c(j)$ | 0 o 40 | pedido, bodega y ventas perdidas | $120\,i$ más 40 por técnico |
| {5} | Cálculo de $\boldsymbol\pi^*$ | sistema | sistema | balance o sistema |
| {6} | $\boldsymbol\pi^*\mathbf c$ | 10 por día | 2,335 con $s=0$ y 2,583 con $s=1$ | 147,7 con uno y 153,2 con dos |

**Respuesta al problema inicial.** Conviene la regla $s=0$, aunque la tienda abra sin inventario el 27,9 % de los días. Si una venta perdida cuesta más de 7,92, conviene $s=1$.

El método necesita una matriz que no cambie con el tiempo, un costo por estado y una operación larga. Entrega el promedio por período. No dice cuánto varía el costo de una semana ni cuánto tarda en ocurrir un evento.

En la próxima clase se calcula cuántos días pasan, en promedio, hasta que la bodega queda vacía.
