numero: 6
titulo: Distribución del tiempo y días de ocupación
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 6. Distribución del tiempo y días de ocupación || tipo=portada
Modelos de decisión en el tiempo · Semana 3, segunda clase

Al terminar, usted calcula la probabilidad de llegar a un estado antes de una fecha y el número esperado de períodos que la cadena pasa en cada estado, a mano y en Python.

=== El problema: probabilidad de una crisis en la semana || ejemplo=Taller
:::cols 56 44
Un taller tiene 5 máquinas iguales y un técnico. Cada máquina que funciona falla en una hora con probabilidad 0,02. El técnico termina una reparación en una hora con probabilidad 0,15 y atiende una máquina a la vez.

La gerencia llama **crisis** a toda hora que empieza con tres o más máquinas dañadas.

Hoy funcionan las cinco máquinas. ¿Qué probabilidad hay de tener al menos una crisis en la semana, que tiene 168 horas? ¿Cuánto bajaría con un segundo técnico?
|||
| Su respuesta | Probabilidad |
|---|---|
| Con un técnico | |
| Con dos técnicos | |

En la clase 4, el segundo técnico se evaluó por su costo promedio de largo plazo. Ahora interesa lo que pasa en una semana concreta.
:::
??? **Minuto 0.** Cada estudiante escribe dos probabilidades. Se comparan en la lámina 29.

=== El tiempo medio hasta la crisis || ejemplo=Taller
:::cols 46 54
Con el análisis del primer paso de la clase 5 se calcula cuántas horas pasan, en promedio, hasta la primera crisis. Fuera del destino quedan los estados con 0, 1 y 2 máquinas dañadas.

El promedio desde 0 es de 136 horas, menos que las 168 de la semana.

Ese promedio no dice qué tan probable es una crisis antes de la hora 168. Puede salir de muchas esperas cortas y unas pocas muy largas. Falta calcular la distribución completa del tiempo.
|||
```python
import numpy as np
np.set_printoptions(suppress=True)

Q = np.array([
    [0.90, 0.10, 0.00],     # sin máquinas dañadas
    [0.15, 0.77, 0.08],     # una dañada
    [0.00, 0.15, 0.79],     # dos dañadas
])
m = np.linalg.solve(np.eye(3) - Q, np.ones(3))

print("Horas hasta la crisis desde 0, 1 y 2:")
print(m.round(2))
```

```python oculto
def primera_pasada(P, destino):
    n = len(P)
    fuera = [k for k in range(n) if k not in destino]
    Q = P[np.ix_(fuera, fuera)]
    m = np.zeros(n)
    m[fuera] = np.linalg.solve(np.eye(len(fuera)) - Q, np.ones(len(fuera)))
    for j in destino:
        m[j] = 1 + P[j, fuera] @ m[fuera]
    return m
```
:::

=== Probabilidad de que la impresora dure más de tres días || paso=5 || ejemplo=●○○ Impresora
![La distribución del tiempo hasta el primer daño: la probabilidad de más de tres días es la suma de las barras desde el día 4](../../../diagramas/c03_distribucion.svg)

La impresora funciona hoy y cada día sigue funcionando con probabilidad 0,8. Que $T_D$ sea mayor que $n$ quiere decir que siguió en F los días $1,\dots,n$:

$$P(T_D>n\mid X_0=F)=0{,}8^{\,n}$$

Para que se dañe justo el día 3 tiene que haber durado más de 2 días y no más de 3: $0{,}8^2-0{,}8^3=0{,}64-0{,}512=0{,}128$.
??? **Minuto 6.** Pregunta: ¿por qué se calcula primero $P(T_D>n)$ y después $P(T_D=n)$? Porque «todavía no ha llegado» se actualiza con un solo producto por día.

=== Cálculo día a día || paso=4,5 || ejemplo=●○○ Impresora
:::cols 44 56
{4} El único estado fuera del destino es F, y $Q_D=(0{,}8)$ es lo que queda de $P$ sin la fila ni la columna de D.

{a} Cada día se multiplica por $Q_D$:
$$P(T_D>n)=0{,}8\cdot P(T_D>n-1)$$

{b} La probabilidad de llegar justo el día $n$ es la diferencia:
$$P(T_D=n)=P(T_D>n-1)-P(T_D>n)$$

Se empieza con $P(T_D>0)=1$, porque el tiempo se cuenta desde el día 1.
|||
```python
P = np.array([[0.8, 0.2],              #@4
              [0.6, 0.4]])             #@4
F, D = 0, 1

mayor = 1.0                # P(T > 0)
for n in range(1, 6):
    anterior = mayor
    mayor = P[F, F] * mayor            #@a
    igual = anterior - mayor           #@b
    print("n =", n,
          "| P(T > n) =", round(mayor, 4),
          "| P(T = n) =", round(igual, 4))
```
:::

=== Media y mediana del tiempo de daño || paso=6 || ejemplo=●○○ Impresora
:::cols 50 50
```python oculto alt="Probabilidad de que la impresora siga sin dañarse después de n días, con la mediana en 4 y la media en 5"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.2, 4.3))
dias = np.arange(0, 16)
eje.bar(dias, 0.8 ** dias, color=AZUL, width=0.7)
eje.axhline(0.5, color=VINO, linestyle="--", linewidth=1.3)
eje.text(15.4, 0.52, "0,5", color=VINO, ha="right")
eje.annotate("mediana: día 4", (4, 0.41), (5.6, 0.70), color=VINO, arrowprops=dict(arrowstyle="->", color=VINO))
eje.set_xlabel("Día n"); eje.set_ylabel("P(T > n)"); eje.set_xticks(range(0, 16, 2))
```
|||
{6} La **mediana** es el primer día en que $P(T_D>n)$ es 0,5 o menos. La **media** es la suma de todas las barras:
$$E[T_D]=\sum_{n\ge 0}P(T_D>n)=\frac{1}{1-0{,}8}=5$$

```python
n = 0
while P[F, F] ** n > 0.5:        #@6
    n += 1                       #@6
print("Mediana:", n)

media = 0.0
for n in range(200):
    media += P[F, F] ** n        #@6
print("Media:", round(media, 3))
```

A los 4 días ya se dañó más de la mitad de las veces. La media es mayor porque algunas esperas son muy largas.
:::
??? El código suma 200 términos; los que faltan son menores que $10^{-19}$. $0{,}8^3=0{,}512$ y $0{,}8^4=0{,}4096$. La media de 5 es la misma del sistema lineal de la clase 5.

=== Días de ocupación de la impresora || paso=5 || ejemplo=●○○ Impresora
![El tiempo de ocupación suma, período a período, la probabilidad de estar dañada](../../../diagramas/c03_ocupacion.svg)

La segunda pregunta de la clase es cuántos días pasa dañada. Cada día aporta su probabilidad de estar en D. Para el día 2, $p^{(2)}_{FD}=0{,}8\cdot 0{,}2+0{,}2\cdot 0{,}4=0{,}24$.

El **tiempo de ocupación** es la suma de las potencias de $P$ entre el día 0 y el día $n$:
$$\mathbb M^n=\sum_{t=0}^{n}P^t,\qquad \mathbb M^2_{FD}=0+0{,}2+0{,}24=0{,}44$$
??? **Minuto 16.** Error frecuente: contar $n$ días en lugar de $n+1$. Entre el día 0 y el día 2 hay tres días.

=== Función de ocupación || paso=5 || ejemplo=●○○ Impresora
:::cols 42 58
{a} Se empieza con $\mathbb M=0$ y con $P^0=I$, la identidad.

{b} En cada período se suma la potencia actual.

{c} Se multiplica por $P$ para pasar a la potencia siguiente.

La fila es el estado de hoy y la columna, el estado cuyos días se cuentan. Cada fila suma $n+1$, el número de días.

Si cada día dañada cuesta 40 mil pesos, los tres días cuestan en promedio $0{,}44\cdot 40=17{,}6$ mil.
|||
```python
def ocupacion(P, n):
    M = np.zeros((len(P), len(P)))        #@a
    potencia = np.eye(len(P))             #@a
    for t in range(n + 1):
        M = M + potencia                  #@b
        potencia = potencia @ P           #@c
    return M

M2 = ocupacion(P, 2)
print(M2)
print("Días dañada, si hoy funciona:",
      round(M2[F, D], 2))
print("Costo:", round(M2[F, D] * 40, 1))
```
:::

=== Ocupación en horizontes cortos y largos || paso=6 || ejemplo=●○○ Impresora
:::cols 50 50
{6} En el largo plazo la impresora pasa dañada la fracción $\pi^*_D=0{,}25$ de los días. La cuenta rápida sería $0{,}25\,(n+1)$.

| Días | Exacto desde F | Con $\pi^*_D$ |
|---|---|---|
| 3 | 0,44 | 0,75 |
| 7 | 1,44 | 1,75 |
| 30 | 7,19 | 7,50 |

Al principio la impresora funciona, y eso baja los días dañada. La diferencia no pasa de un tercio de día, de modo que pesa mucho en 3 días y poco en 30.
|||
```python
for dias in [3, 7, 30]:
    M = ocupacion(P, dias - 1)             #@6
    print(dias, "días | exacto:",
          round(M[F, D], 2),
          "| aproximado:", round(0.25 * dias, 2))
```

Las dos cantidades de la clase responden preguntas distintas.

| Pregunta | Cálculo |
|---|---|
| ¿Se daña en los próximos $n$ días? | potencias de $Q$ |
| ¿Cuántos días está dañada? | suma de potencias de $P$ |
:::

=== La ferretería: preguntas sobre el próximo mes || paso=1,2,3,4 || ejemplo=●●○ Ferretería
:::cols 46 54
Es la ferretería de la clase 5. Se abre con 3 unidades y se pide cuando se abre con 0.

{1} Se observa cada día al abrir. {2} $X_n$ es el número de unidades. {3} $\mathcal S=\{0,1,2,3\}$. {4} $P$ sale de la demanda y la regla de pedido.

1. El proveedor no puede entregar antes del día 4. ¿Qué probabilidad hay de que la bodega dure más de 3 días?
2. ¿Cuántos días de los próximos 30 se abre con la bodega vacía?

Respecto a la impresora hay una dificultad nueva. Fuera del destino hay tres estados, y en lugar del número 0,8 se tiene una matriz.
|||
```python
estados = [0, 1, 2, 3]            #@3

P_ferr = np.array([
    [0.0, 0.2, 0.5, 0.3],         #@4
    [0.7, 0.3, 0.0, 0.0],         #@4
    [0.2, 0.5, 0.3, 0.0],         #@4
    [0.0, 0.2, 0.5, 0.3],         #@4
])
costo = np.array([5.1, 1.1, 1.1, 2.1])

print("Sumas:", P_ferr.sum(axis=1))
print("P(vacía mañana | hoy una) =", P_ferr[1, 0])
```

`costo` es el costo esperado de un día según las unidades con que se abre, calculado en la clase 2.
:::
??? **Minuto 27.** Pida una cifra para cada pregunta. La primera se responde en la lámina 14 y la segunda, en la 17.

=== Fila y columna del destino en la distribución || paso=5 || ejemplo=●●○ Ferretería
:::cols 50 50
{a} Se usa la misma $Q_0$ de la clase 5, es decir, $P$ sin la fila ni la columna del 0.

$$\begin{array}{c|cccc} & \textcolor{#9AA1AF}{0}&1&2&3\\ \hline \textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0{,}2}&\textcolor{#9AA1AF}{0{,}5}&\textcolor{#9AA1AF}{0{,}3}\\ 1&\textcolor{#9AA1AF}{0{,}7}&0{,}3&0&0\\ 2&\textcolor{#9AA1AF}{0{,}2}&0{,}5&0{,}3&0\\ 3&\textcolor{#9AA1AF}{0}&0{,}2&0{,}5&0{,}3\end{array}$$

La **columna 0** se quita porque quien pasa a 0 ya llegó y deja de contar en $P(T_0>n)$.

La **fila 0** se quita porque quien ya llegó no vuelve a salir. Si se dejara, se contarían viajes que se vaciaron y siguieron.
|||
```python
fuera = [1, 2, 3]                      #@a
Q = P_ferr[np.ix_(fuera, fuera)]       #@a
print(Q)
print("Suma de cada fila:", Q.sum(axis=1))
```

La suma de una fila de $Q_0$ es la probabilidad de no vaciarse mañana. Desde una unidad es 0,3; desde dos, 0,8, y desde tres, 1.

Esas sumas son el producto $Q_0\,\mathbf 1$, y ese producto es $P(T_0>1)$ desde cada estado.
:::

=== Dos productos a mano || paso=5 || ejemplo=●●○ Ferretería
Los estados van en el orden 1, 2, 3. Cada componente es la probabilidad de que la bodega no se haya vaciado, según el inventario de hoy.

:::cols 42 58
Un día, $P(T_0>1)=Q_0\,\mathbf 1$:
$$\begin{pmatrix}0{,}3&0&0\\0{,}5&0{,}3&0\\0{,}2&0{,}5&0{,}3\end{pmatrix}\begin{pmatrix}1\\1\\1\end{pmatrix}=\begin{pmatrix}0{,}3\\0{,}8\\1\end{pmatrix}$$
|||
Dos días, $P(T_0>2)=Q_0\,(Q_0\,\mathbf 1)$:
$$Q_0\begin{pmatrix}0{,}3\\0{,}8\\1\end{pmatrix}=\begin{pmatrix}0{,}3\cdot 0{,}3\\0{,}5\cdot 0{,}3+0{,}3\cdot 0{,}8\\0{,}2\cdot 0{,}3+0{,}5\cdot 0{,}8+0{,}3\cdot 1\end{pmatrix}=\begin{pmatrix}0{,}09\\0{,}39\\0{,}76\end{pmatrix}$$
:::

La última componente es la de 3 unidades. Mañana se abre con 1, 2 o 3, y desde ahí la bodega tiene que durar más de un día.

```python
v = np.ones(3)
for n in [1, 2]:
    v = Q @ v                                   #@5
    print("P(T > " + str(n) + ") desde 1, 2 y 3:", v.round(4))
```

{5} El vector `v` guarda la probabilidad del día anterior, y en cada vuelta se multiplica una sola vez por $Q_0$.

=== El tercer día y la probabilidad de cada día || paso=5 || ejemplo=●●○ Ferretería
:::cols 50 50
Con la bodega llena, el tercer producto da
$$P(T_0>3)=0{,}2\cdot 0{,}09+0{,}5\cdot 0{,}39+0{,}3\cdot 0{,}76=0{,}441$$

Las diferencias dan la probabilidad de vaciarse justo cada día:

| $n$ | $P(T_0>n)$ | $P(T_0=n)$ |
|---|---|---|
| 0 | 1 | |
| 1 | 1 | $1-1=0$ |
| 2 | 0,76 | $1-0{,}76=0{,}24$ |
| 3 | 0,441 | $0{,}76-0{,}441=0{,}319$ |

El día 1 es imposible, porque se venden como máximo dos unidades.
|||
```python
v = np.ones(3)
anterior = 1.0
for n in range(1, 4):
    v = Q @ v
    mayor = v[2]        # desde 3 unidades      #@5
    igual = anterior - mayor                    #@5
    print("n =", n,
          "| P(T > n) =", round(mayor, 4),
          "| P(T = n) =", round(igual, 4))
    anterior = mayor
```

{5} El inventario de 3 unidades está en la posición 2 de `v`, porque `fuera[2]` es 3. De esa posición se lee la respuesta y se resta la del día anterior.
:::
??? Error frecuente: leer `v[3]`. La matriz $Q_0$ tiene tres filas y sus posiciones van de 0 a 2.

=== Función para $P(T_A>n)$ || paso=5 || ejemplo=●●○ Ferretería
:::cols 40 60
**Datos.** $P$, el destino $A$, el estado de hoy y el último período.

{a} Formar $Q_A$ con los estados fuera de $A$ y buscar la posición del estado de hoy.

{b} Empezar con el vector de unos, $P(T_A>0)=1$.

{c} En cada período, multiplicar por $Q_A$.

{d} Guardar la componente del estado de hoy.

La bodega llena dura más de 3 días con probabilidad 0,441. Con probabilidad 0,559 se necesita un pedido antes del día 4, y el proveedor no alcanza a entregarlo.
|||
```python
def prob_no_llegar(P, destino, inicio, n_max):
    fuera = []
    for k in range(len(P)):
        if k not in destino:                    #@a
            fuera.append(k)                     #@a
    Q = P[np.ix_(fuera, fuera)]                 #@a
    posicion = fuera.index(inicio)              #@a

    v = np.ones(len(fuera))                     #@b
    resultado = [1.0]                           #@b
    for n in range(1, n_max + 1):
        v = Q @ v                               #@c
        resultado.append(v[posicion])           #@d
    return np.array(resultado)

mayor = prob_no_llegar(P_ferr, [0], 3, 30)
print("P(T > n), n = 0 a 5:", mayor[:6].round(4))
print("P(T <= 3) =", round(1 - mayor[3], 3))
```
:::
??? **Minuto 42.** `resultado[n]` es $P(T_A>n)$, porque la lista empieza con $n=0$. Es la función que después se usa en el taller con 168 horas.

=== Comprobación con viajes simulados || paso=6 || ejemplo=●●○ Ferretería
:::cols 52 48
```python oculto alt="Probabilidad exacta de vaciar la bodega cada día y frecuencia en 10 000 viajes simulados"
np.random.seed(2026)
viajes = []
for k in range(10000):
    inventario, n = 3, 0
    while inventario > 0:
        inventario = max(inventario - np.random.choice(3, p=[0.3, 0.5, 0.2]), 0)
        n += 1
    viajes.append(n)
viajes = np.array(viajes)
exacta = mayor[:-1] - mayor[1:]
fig, eje = plt.subplots(figsize=(6.4, 4.4))
dias = np.arange(1, 11)
eje.bar(dias - 0.2, exacta[:10], width=0.4, color=AZUL)
eje.bar(dias + 0.2, [np.mean(viajes == n) for n in dias], width=0.4, color=DORADO)
eje.text(4.7, 0.27, "exacta", color=AZUL); eje.text(4.7, 0.245, "frecuencia en 10 000 viajes", color=DORADO)
eje.set_xticks(dias); eje.set_xlabel("Día n en que se vacía por primera vez"); eje.set_ylabel("Probabilidad")
```
|||
Se repite la simulación de la clase 5 con 10 000 viajes. La frecuencia de cada día se parece a la probabilidad exacta.

```python
igual = mayor[:-1] - mayor[1:]           #@6
dia = np.argmax(igual) + 1               #@6
print("Día más probable:", dia)
print("Media exacta:", round(mayor.sum(), 3))
print("Media simulada:", viajes.mean())
print("P(T > 5) =", round(mayor[5], 3))
```

{6} La media es de 3,586 días, la misma de la clase 5, y el día más probable es el 3. Solo uno de cada diez viajes pasa de cinco días.
:::
??? `np.argmax` devuelve una posición. La posición 0 corresponde al día 1, y por eso se suma 1. `mayor.sum()` es $\sum_n P(T_0>n)$ hasta el día 30; lo que falta es menor que una milésima.

=== Vaciarse por primera vez y estar vacía || paso=6 || ejemplo=●●○ Ferretería
:::cols 52 48
```python oculto alt="Probabilidad de vaciarse por primera vez el día n y probabilidad de abrir vacía el día n"
fig, eje = plt.subplots(figsize=(6.4, 4.4))
dist = np.array([0.0, 0.0, 0.0, 1.0]); vacia = []
for n in range(1, 16):
    dist = dist @ P_ferr
    vacia.append(dist[0])
dias = np.arange(1, 16)
eje.bar(dias, igual[:15], width=0.6, color=AZUL)
eje.plot(dias, vacia, color=VINO, marker="o", markersize=4)
eje.text(8.2, 0.31, "abrir vacía el día n", color=VINO)
eje.text(5.6, 0.085, "vaciarse por primera vez el día n", color=AZUL)
eje.set_xticks(range(1, 16, 2)); eje.set_xlabel("Día n"); eje.set_ylabel("Probabilidad")
```
|||
```python
dist = np.array([0, 0, 0, 1.0])       # hoy hay 3
for n in range(1, 6):
    dist = dist @ P_ferr
    print("día", n,
          "| primera vez:", round(igual[n-1], 3),
          "| vacía:", round(dist[0], 3))
```

Los días 2 y 3 las dos cifras coinciden, porque no se puede abrir vacía dos días seguidos. Desde el día 4 la bodega pudo vaciarse el día 2, llenarse y volver a vaciarse.

La primera cifra baja hacia 0. La segunda se acerca a $\pi^*_0=0{,}279$ y es la que se suma para contar días de ocupación.
:::
??? **Minuto 50.** Pregunta: ¿cuál de las dos curvas usa $Q_0$ y cuál usa $P$? La primera vez usa $Q_0$, que borra los viajes que ya llegaron.

=== Días con la bodega vacía en un mes || paso=6 || ejemplo=●●○ Ferretería
:::cols 50 50
{6} Los próximos 30 días van del día 0 al día 29. La fila 3 de $\mathbb M^{29}$ da los días esperados en cada inventario.

| Unidades al abrir | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Desde bodega llena | 7,81 | 9,13 | 8,46 | 4,60 |
| $30\,\pi^*_j$ | 8,37 | 9,51 | 8,54 | 3,59 |

Se espera abrir vacía 7,8 días del mes, es decir, hacer unos 7,8 pedidos. La cifra de largo plazo, 8,4, es mayor porque no tiene en cuenta que hoy la bodega está llena.

Cada día en el inventario $j$ cuesta $c(j)$, y el costo esperado del mes es $\sum_j \mathbb M^{29}_{3j}\,c(j)=68{,}83$.
|||
```python
M = ocupacion(P_ferr, 29)                    #@6
pi = np.array([343, 390, 350, 147]) / 1230

print("Desde 3:", M[3].round(3))             #@6
print("30 pi:  ", (30 * pi).round(3))
print("Suma de días:", round(M[3].sum(), 3))
costo_mes = M[3] @ costo                     #@6
print("Costo del mes:", round(costo_mes, 2))
print("Costo con 30 pi:",
      round(30 * pi @ costo, 2))
```
:::
??? **Minuto 55.** Error frecuente: usar `ocupacion(P_ferr, 30)`, que cuenta 31 días.

=== Ejercicio: hoy quedan dos unidades || ejemplo=●●○ Ferretería
:::cols 46 54
La ferretería abre hoy con 2 unidades. El proveedor sigue sin poder entregar antes del día 4.

$$Q_0=\begin{pmatrix}0{,}3&0&0\\0{,}5&0{,}3&0\\0{,}2&0{,}5&0{,}3\end{pmatrix}\qquad Q_0^2\,\mathbf 1=\begin{pmatrix}0{,}09\\0{,}39\\0{,}76\end{pmatrix}$$

1. Calcule a mano $P(T_0>3)$ desde 2 unidades.
2. ¿Qué probabilidad hay de vaciarse justo el día 3?
3. Escriba la llamada a `prob_no_llegar` y la línea que da los días con la bodega vacía en los próximos 30.
|||
<details>
<summary>Respuesta (tecla R)</summary>

Se usa la segunda fila de $Q_0$, que es la del estado 2.
$$P(T_0>3)=0{,}5\cdot 0{,}09+0{,}3\cdot 0{,}39=0{,}162$$
$$P(T_0=3)=0{,}39-0{,}162=0{,}228$$

```python
desde_2 = prob_no_llegar(P_ferr, [0], 2, 3)
print("P(T > n):", desde_2.round(3))
print("P(T = 3) =", round(desde_2[2] - desde_2[3], 3))
print("Días vacía:", round(M[2, 0], 2))
```

Con dos unidades la bodega llega vacía antes del día 4 con probabilidad 0,838, frente a 0,559 si estuviera llena.

</details>
:::
??? **Minuto 58.** Cinco minutos en parejas. Los días con bodega vacía salen de la misma matriz `M`, en la fila del estado 2.

=== El taller: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●● Taller
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «en una hora» | se observa cada hora; la semana tiene 168 |
| {2} | «máquinas dañadas» | $X_n$, número de máquinas dañadas al empezar la hora $n$ |
| {3} | «5 máquinas» | $\mathcal S=\{0,1,2,3,4,5\}$ |
| {4} | «cada máquina que funciona falla… con probabilidad 0,02» | $p_{i,i+1}=(5-i)\cdot 0{,}02$ |
| {4} | «el técnico termina una reparación… con probabilidad 0,15» | $p_{i,i-1}=0{,}15$ si $i\ge 1$ |
| {5} | «tres o más máquinas dañadas» | destino $A=\{3,4,5\}$ |

Como en la clase 4, se supone que en una hora ocurre a lo sumo un evento, una falla o una reparación.

Hay dos dificultades nuevas. El destino es un conjunto de tres estados y el horizonte es de 168 períodos, demasiados para hacerlos a mano.
??? **Minuto 64.** Muestre primero la columna de frases. Pregunta: ¿por qué con 2 máquinas dañadas la probabilidad de otra falla es 0,06? Porque quedan 3 funcionando.

=== Transiciones del taller || paso=4 || ejemplo=●●● Taller
:::cols 42 58
{4} La fila $i$ tiene tres entradas. Sube con una falla, baja con una reparación y se queda con la probabilidad que falta para sumar uno.

Con una máquina dañada, por ejemplo,
$$p_{12}=4\cdot 0{,}02=0{,}08,\quad p_{10}=0{,}15$$
$$p_{11}=1-0{,}08-0{,}15=0{,}77$$

`min(i, tecnicos)` es el número de máquinas que se atienden a la vez. Con un técnico vale 1; con dos, puede valer 2.
|||
```python
def matriz_taller(tecnicos):
    P = np.zeros((6, 6))
    for i in range(6):
        if i < 5:
            P[i, i + 1] = (5 - i) * 0.02             #@4
        if i > 0:
            P[i, i - 1] = 0.15 * min(i, tecnicos)    #@4
        P[i, i] = 1 - P[i].sum()                     #@4
    return P

P_1 = matriz_taller(1)
print(P_1.round(2))
print("Sumas:", P_1.sum(axis=1))
```
:::

=== Tres filas y tres columnas que se quitan || paso=5 || ejemplo=●●● Taller
:::cols 52 48
{a} El destino es $\{3,4,5\}$. Se quitan sus tres columnas, porque al entrar en crisis termina la espera, y sus tres filas, porque lo que pasa después ya no cuenta.

$$\begin{array}{c|cccccc} & 0&1&2&\textcolor{#9AA1AF}{3}&\textcolor{#9AA1AF}{4}&\textcolor{#9AA1AF}{5}\\ \hline 0&0{,}90&0{,}10&0&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}\\ 1&0{,}15&0{,}77&0{,}08&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}\\ 2&0&0{,}15&0{,}79&\textcolor{#9AA1AF}{0{,}06}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}\\ \textcolor{#9AA1AF}{3}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0{,}15}&\textcolor{#9AA1AF}{0{,}81}&\textcolor{#9AA1AF}{0{,}04}&\textcolor{#9AA1AF}{0}\\ \textcolor{#9AA1AF}{4}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0{,}15}&\textcolor{#9AA1AF}{0{,}83}&\textcolor{#9AA1AF}{0{,}02}\\ \textcolor{#9AA1AF}{5}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0{,}15}&\textcolor{#9AA1AF}{0{,}85}\end{array}$$

Queda la matriz de 3 × 3 de la lámina 3.
|||
```python
crisis = [3, 4, 5]                      #@a

fuera = []
for k in range(6):
    if k not in crisis:                 #@a
        fuera.append(k)                 #@a

Q = P_1[np.ix_(fuera, fuera)]           #@a
print("fuera =", fuera)
print(Q.round(2))
print("Llega a la crisis en una hora:",
      (1 - Q.sum(axis=1)).round(2))
```

Solo se entra en crisis desde el estado 2, con probabilidad 0,06. A las filas 0 y 1 no les falta nada para sumar uno.
:::

=== Tiempo medio hasta la crisis a mano || paso=5 || ejemplo=●●● Taller
:::cols 50 50
Cada fila de $Q_A$ da una ecuación del primer paso:
$$\begin{aligned}m_0&=1+0{,}90\,m_0+0{,}10\,m_1\\ m_1&=1+0{,}15\,m_0+0{,}77\,m_1+0{,}08\,m_2\\ m_2&=1+0{,}15\,m_1+0{,}79\,m_2\end{aligned}$$

{5} De la primera, $m_0=10+m_1$. De la tercera, $m_2=(1+0{,}15\,m_1)/0{,}21$. Al llevarlas a la segunda queda
$$0{,}23\,m_1=2{,}880952+0{,}207143\,m_1$$

Entonces $m_1=126{,}04$, $m_0=136{,}04$ y $m_2=94{,}79$ horas.
|||
```python
fijo = 1 + 0.15 * 10 + 0.08 / 0.21           #@5
con_m1 = 0.15 + 0.08 * 0.15 / 0.21           #@5
m1 = fijo / (0.23 - con_m1)                  #@5
m0 = 10 + m1                                 #@5
m2 = (1 + 0.15 * m1) / 0.21                  #@5

print("fijo:", round(fijo, 6),
      "| con m1:", round(con_m1, 6))
print("A mano: ", round(m0, 2),
      round(m1, 2), round(m2, 2))
m = primera_pasada(P_1, crisis)     # clase 5
print("Función:", m[:3].round(2))
```

La primera crisis llega en promedio a los 5,7 días. Empezar con dos máquinas dañadas adelanta ese promedio en unas 41 horas.
:::
??? **Minuto 70.** $136{,}04/24=5{,}67$ días y $136{,}04-94{,}79=41{,}25$ horas. Si falta tiempo, muestre solo las ecuaciones y la salida.

=== Las tres primeras horas a mano || paso=5 || ejemplo=●●● Taller
:::cols 54 46
{b} Se empieza con el vector de unos. {c} En cada hora se multiplica por $Q_A$.

Después de una hora, desde 0, 1 y 2, $Q_A\mathbf 1=(1;\ 1;\ 0{,}94)$. Después de dos:
$$Q_A^2\mathbf 1=\begin{pmatrix}1\\0{,}15+0{,}77+0{,}08\cdot 0{,}94\\0{,}15\cdot 1+0{,}79\cdot 0{,}94\end{pmatrix}=\begin{pmatrix}1\\0{,}9952\\0{,}8926\end{pmatrix}$$

{d} Después de tres horas, desde 0:
$$0{,}90\cdot 1+0{,}10\cdot 0{,}9952=0{,}99952$$

En tres horas solo se llega a la crisis con tres fallas seguidas, de probabilidad $0{,}10\cdot 0{,}08\cdot 0{,}06=0{,}00048$. Es lo que falta para 1.
|||
```python
v = np.ones(3)                         #@b
for n in range(1, 4):
    v = Q @ v                          #@c
    print("hora", n, v.round(5))
print("Desde 0:", round(v[0], 5))      #@d
```

En tres horas la crisis es casi imposible desde 0. La semana necesita 168 productos como estos, y para eso se usa la función.
:::

=== Probabilidad de una crisis en 168 horas || paso=6 || ejemplo=●●● Taller
:::cols 46 54
{6} Se llama la misma función de la ferretería con otra matriz, otro destino y otro horizonte.

La probabilidad de al menos una crisis en la semana es
$$P(T_A\le 168)=1-P(T_A>168)=0{,}715$$

En siete de cada diez semanas que empiezan con todas las máquinas funcionando hay por lo menos una crisis. En el primer día la probabilidad es 0,11 y en los tres primeros, 0,39.

La primera crisis cuenta aunque dure una sola hora. Cuánto dura se calcula aparte.
|||
```python
sin_crisis = prob_no_llegar(P_1, crisis, 0, 2000)  #@6

for horas in [24, 72, 168]:
    prob = 1 - sin_crisis[horas]                   #@6
    print(horas, "horas:", round(prob, 4))

print("En la semana, según las máquinas dañadas hoy:")
for inicio in [0, 1, 2]:
    s = prob_no_llegar(P_1, crisis, inicio, 168)
    print("desde", inicio, "->", round(1 - s[168], 4))
```
:::
??? **Minuto 75.** Pregunta: ¿por qué importa poco empezar con 0 o con 1 máquina dañada? La semana es larga frente a las 10 horas que tarda en promedio la primera falla.

=== Media y mediana del tiempo hasta la crisis || paso=6 || ejemplo=●●● Taller
:::cols 54 46
```python oculto alt="Probabilidad de haber tenido una crisis antes de la hora n con un técnico, con la mediana, la media y la semana marcadas"
fig, eje = plt.subplots(figsize=(6.6, 4.4))
h = np.arange(0, 601)
eje.plot(h, 1 - sin_crisis[:601], color=AZUL)
for x, rot, col, dy in [(97, "mediana: 97 h", VINO, -0.10), (136, "media: 136 h", VERDE, -0.10), (168, "semana: 168 h", GRIS, -0.10)]:
    y = 1 - sin_crisis[x]
    eje.plot([x, x], [0, y], color=col, linestyle="--", linewidth=1.3)
    eje.plot([x], [y], "o", color=col)
    eje.text(184, y - 0.05, f"{rot}, {y:.3f}".replace(".", ","), color=col)
eje.set_xlim(0, 600); eje.set_ylim(0, 1.02)
eje.set_xlabel("Hora n"); eje.set_ylabel("P(primera crisis hasta la hora n)")
```
|||
```python
n = 0
while sin_crisis[n] > 0.5:          #@6
    n += 1                          #@6
print("Mediana:", n, "horas")
print("Media:", round(m0, 2), "horas")
print("P(T <= 136) =",
      round(1 - sin_crisis[136], 3))
```

{6} La mitad de las veces la crisis llega a más tardar en la hora 97, aunque el promedio es de 136. Unas pocas esperas muy largas suben el promedio.

Si la gerencia promete 136 horas sin crisis, igual al promedio, incumple el 63&nbsp;% de las veces. Para fijar un plazo se lee la curva.
:::

=== El segundo técnico en la matriz || paso=4,6 || ejemplo=●●● Taller
:::cols 48 52
{4} Con dos técnicos y dos o más máquinas dañadas, la probabilidad de reparar una sube de 0,15 a 0,30. En $Q_A$ solo cambia la fila del estado 2:

| Fila 2 de $Q_A$ | a 0 | a 1 | a 2 | a la crisis |
|---|---|---|---|---|
| Un técnico | 0 | 0,15 | 0,79 | 0,06 |
| Dos técnicos | 0 | 0,30 | 0,64 | 0,06 |

La probabilidad de entrar en crisis desde 2 sigue en 0,06, porque depende de las fallas. El segundo técnico ayuda a salir antes del estado 2.

{6} La probabilidad de crisis en la semana baja de 0,715 a 0,541.
|||
```python
P_2 = matriz_taller(2)                       #@4
Q_2 = P_2[np.ix_(fuera, fuera)]
print(Q_2.round(2))

sin_crisis_2 = prob_no_llegar(P_2, crisis, 0, 2000)  #@6
prob = 1 - sin_crisis_2[168]                         #@6
print("P(crisis en la semana) =", round(prob, 4))

n = 0
while sin_crisis_2[n] > 0.5:
    n += 1
m = primera_pasada(P_2, crisis)
print("Media:", round(m[0], 2), "| mediana:", n)
```
:::
??? **Minuto 80.** Pregunta antes de mostrar la salida: si el técnico nuevo duplica la capacidad, ¿la probabilidad baja a la mitad?

=== Duración de una crisis || paso=5,6 || ejemplo=●●● Taller
:::cols 48 52
La crisis empieza en el estado 3 y termina al volver a $\{0,1,2\}$. {a} Ese es ahora el destino. Se quitan las filas y las columnas 0, 1 y 2, y queda

$$Q=\begin{pmatrix}0{,}81&0{,}04&0\\0{,}15&0{,}83&0{,}02\\0&0{,}15&0{,}85\end{pmatrix}$$

{c} Al resolver $(I-Q)\,\mathbf m=\mathbf 1$, la primera componente es la duración media $d$ de una crisis.

{6} El taller alterna crisis de $d$ horas con tramos sin crisis de $m_2$ horas, así que pasa en crisis la fracción $d/(d+m_2)$ del tiempo.

El segundo técnico acorta la crisis de 8,68 a 3,81 horas y alarga el tramo sin crisis de 94,79 a 172,92.
|||
```python
normal = [0, 1, 2]                          #@a

Q = P_1[np.ix_(crisis, crisis)]             #@a
m = np.linalg.solve(np.eye(3) - Q, np.ones(3))  #@c
print("Desde 3, 4 y 5:", m.round(2))

for P_t in [P_1, P_2]:
    d = primera_pasada(P_t, normal)[3]      #@6
    m2 = primera_pasada(P_t, crisis)[2]     #@6
    fraccion = d / (d + m2)                 #@6
    print("d =", round(d, 2),
          "| m2 =", round(m2, 2),
          "| fracción:", round(fraccion, 4))
```

La fracción del tiempo en crisis es la misma suma $\pi^*_3+\pi^*_4+\pi^*_5$ de la distribución estacionaria.
:::

=== Horas de crisis en la semana || paso=6 || ejemplo=●●● Taller
:::cols 46 54
{6} La semana va de la hora 0 a la 167. Se toma la fila 0 de $\mathbb M^{167}$ y se suman las columnas 3, 4 y 5:
$$\sum_{j=3}^{5}\mathbb M^{167}_{0j}=9{,}48+2{,}40+0{,}30=12{,}18$$

| Horas en crisis | Desde 0 | $168\,\pi^*(A)$ |
|---|---|---|
| Un técnico | 12,18 | 14,10 |
| Dos técnicos | 3,35 | 3,62 |

La aproximación de largo plazo da más horas, porque el taller empieza la semana con todas las máquinas funcionando.
|||
```python
horas = []
for P_t in [P_1, P_2]:
    M = ocupacion(P_t, 167)                   #@6
    total = M[0, 3:].sum()                    #@6
    horas.append(total)
    print("Horas en 3, 4 y 5:", M[0, 3:].round(2),
          "| total:", round(total, 2))

    d = primera_pasada(P_t, normal)[3]
    m2 = primera_pasada(P_t, crisis)[2]
    print("  Largo plazo:", round(168*d/(d + m2), 2))
```

Se usa $P$ completa porque se cuentan todas las horas en crisis, también las de la segunda o la tercera crisis de la semana.
:::
??? Con un técnico, el 7 % de la semana se pasa en crisis ($12{,}18/168$). La ocupación cuenta las 168 horas que empiezan en $0,1,\dots,167$. La lámina 24 mira hasta el comienzo de la hora 168.

=== Respuesta al problema del taller || paso=6 || ejemplo=●●● Taller
:::cols 48 52
```python oculto alt="Probabilidad de haber tenido una crisis hasta la hora n con uno y con dos técnicos"
fig, eje = plt.subplots(figsize=(6.2, 4.6))
h = np.arange(0, 601)
eje.plot(h, 1 - sin_crisis[:601], color=AZUL)
eje.plot(h, 1 - sin_crisis_2[:601], color=VINO)
eje.axvline(168, color=GRIS, linestyle="--", linewidth=1.2)
eje.text(176, 0.05, "una semana", color=GRIS)
for s, col, rot in [(sin_crisis, AZUL, "0,715"), (sin_crisis_2, VINO, "0,541")]:
    eje.plot([168], [1 - s[168]], "o", color=col)
eje.text(160, 0.745, "0,715", color=AZUL, ha="right"); eje.text(178, 0.51, "0,541", color=VINO)
eje.text(300, 0.93, "un técnico", color=AZUL, ha="right"); eje.text(345, 0.72, "dos técnicos", color=VINO)
eje.set_xlim(0, 600); eje.set_ylim(0, 1.02)
eje.set_xlabel("Hora n"); eje.set_ylabel("P(primera crisis hasta la hora n)")
```
|||
| En la semana, desde 0 | 1 técnico | 2 técnicos | Cambio |
|---|---|---|---|
| P(al menos una crisis) | 0,715 | 0,541 | −24&nbsp;% |
| Horas en crisis | 12,18 | 3,35 | −72&nbsp;% |

El técnico no evita las fallas, pero con dos la crisis se acaba más pronto.

{6} Si la gerencia mide las horas en crisis, el segundo técnico elimina casi tres cuartas partes. Si promete semanas sin ninguna crisis, todavía incumple más de la mitad de las veces.

Compare 0,715 y 0,541 con lo que escribió.

```python
p1 = 1 - sin_crisis[168]
p2 = 1 - sin_crisis_2[168]
print(round(p2 / p1 - 1, 3),             #@6
      round(horas[1] / horas[0] - 1, 3)) #@6
```
:::
??? **Minuto 86.** Pida que cada estudiante diga con qué medida evaluaría al técnico y por qué.

=== Distribución y ocupación en los tres ejemplos || paso=1,2,3,4,5,6
| | | Impresora | Ferretería | Taller |
|---|---|---|---|---|
| {1} | Período | un día | un día, al abrir | una hora |
| {2} | Variable | condición | unidades al abrir | máquinas dañadas |
| {4} | Transiciones | tabla fija | demanda y pedido | fallas y reparaciones |
| {5} | Destino $A$ | D | bodega vacía, 0 | crisis, $\{3,4,5\}$ |
| {5} | Matriz $Q_A$ | $0{,}8$ | 3 × 3, sin fila ni columna 0 | 3 × 3, sin filas ni columnas 3, 4 y 5 |
| {6} | $P(T_A>n)$, con $Q_A$ | 0,512 en 3 días | 0,441 en 3 días | 0,285 en 168 horas |
| {6} | Ocupación, con $P$ | 0,44 días en 3 | 7,81 días en 30 | 12,18 horas en 168 |

Los dos cálculos necesitan $P$, el estado de hoy y un horizonte. `prob_no_llegar` entrega la probabilidad de no haber llegado y `ocupacion`, los períodos esperados en cada estado. Los dos suponen que las probabilidades no cambian con el tiempo. Un desgaste que aumente las fallas exigiría agregarlo al estado o usar una matriz por período.

En el taller se sale de la crisis. En la próxima clase hay estados de los que no se sale, como una cuenta cobrada o una cuenta perdida, y se calcula la probabilidad de terminar en cada uno.
