numero: 6
titulo: Distribución del tiempo y días de ocupación
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 6. Distribución del tiempo y días de ocupación || tipo=portada
Modelos de decisión en el tiempo · Semana 3, segunda clase

Al terminar, usted calcula la probabilidad de llegar a un estado antes de una fecha y el número esperado de períodos que la cadena pasa en cada estado, a mano y en Python.

=== El problema: probabilidad de una crisis en la semana || ejemplo=Taller
:::cols 56 44
Un taller tiene 5 máquinas iguales y un técnico, y se revisa cada hora. Cada máquina que funciona falla en una hora con probabilidad 0,02. El técnico atiende una máquina a la vez y la termina de reparar en una hora con probabilidad 0,15. En una hora ocurre a lo sumo un evento, una falla o una reparación.

La gerencia llama **crisis** a toda hora que empieza con tres o más máquinas dañadas.

Hoy funcionan las cinco máquinas. ¿Qué probabilidad hay de tener al menos una crisis en la semana, que tiene 168 horas? ¿Cuánto bajaría con un segundo técnico?
|||
| Su respuesta | Probabilidad |
|---|---|
| Con un técnico | |
| Con dos técnicos | |

Con dos técnicos y dos o más máquinas dañadas se atienden dos a la vez, y la probabilidad de terminar una reparación en la hora sube a $2\cdot 0{,}15=0{,}30$.
:::
??? **Minuto 0.** Cada estudiante escribe dos probabilidades. Se comparan en la lámina 29.

=== Estimación con diez semanas simuladas || ejemplo=Taller
:::cols 42 58
Se imitan diez semanas con las reglas del enunciado. En cada hora se sortea un número entre 0 y 1.

- Si es menor que la probabilidad de falla, se daña una máquina.
- Si cae en el tramo siguiente, de ancho 0,15, se repara una, siempre que haya alguna dañada.
- En otro caso todo sigue igual.

Se anota la hora de la primera crisis. Hubo crisis en 5 de las 10 semanas, y la estimación es 0,5.

Diez semanas dan una estimación gruesa, y con otra semilla cambia. Falta el valor exacto.
|||
```python chico
import numpy as np
np.set_printoptions(suppress=True)
np.random.seed(2026)

primeras = []
for semana in range(10):
    danadas = 0
    for hora in range(1, 169):
        falla = (5 - danadas) * 0.02
        u = np.random.random()
        if u < falla:
            danadas += 1
        elif u < falla + 0.15 and danadas > 0:
            danadas -= 1
        if danadas >= 3:
            primeras.append(hora)
            break

print("Semanas con crisis:", len(primeras), "de 10")
print("Hora de la primera crisis:", primeras)
```
:::
??? Pregunta: ¿cuántas semanas habría que simular para confiar en la segunda cifra decimal? Unas diez mil. El método de hoy da el valor exacto con 168 productos de una matriz pequeña.

=== La impresora y su modelo || paso=1,2,3,4 || ejemplo=●○○ Impresora
:::cols 52 48
Una oficina revisa su impresora cada mañana. Si hoy funciona, mañana amanece dañada con probabilidad 0,2. Si hoy está dañada, amanece reparada con probabilidad 0,6. Cada día dañada cuesta 40 mil pesos. Hoy funciona. ¿Qué tan probable es que dure más de tres días? ¿Cuántos días estará dañada?

{1} Se observa cada día, $n=0,1,2,\dots$ {2} $X_n$ es la condición el día $n$. {3} $\mathcal S=\{F,D\}$, funciona o dañada.

{4} La fila es el estado de hoy y la columna, el de mañana. Sigue en F con $1-0{,}2$ y en D con $1-0{,}6$.

$$P=\ \begin{array}{c|cc} & F & D\\ \hline F&0{,}8&0{,}2\\ D&0{,}6&0{,}4\end{array}$$
|||
```python
F, D = 0, 1                 #@3

P = np.array([
    [0.8, 0.2],             #@4
    [0.6, 0.4],             #@4
])

print("P(D mañana | F hoy) =", P[F, D])
print("Suma de cada fila:", P.sum(axis=1))
```

Las probabilidades de mañana dependen solo del estado de hoy. Un modelo con esa propiedad es una **cadena de Markov**, y $P$ es su matriz de transición.
:::
??? **Minuto 7.** Deje que el curso arriesgue las dos respuestas. Las dos preguntas de la impresora son las dos preguntas de la clase.

=== Probabilidad de que la impresora dure más de tres días || paso=5 || ejemplo=●○○ Impresora
![La distribución del tiempo hasta el primer daño: la probabilidad de más de tres días es la suma de las barras desde el día 4](../../../diagramas/c03_distribucion.svg)

El **tiempo de primera pasada** $T_D$ es el primer día, contado desde el día 1, en que la impresora está dañada. Que $T_D$ sea mayor que $n$ quiere decir que siguió en F los días $1,\dots,n$, cada uno con probabilidad 0,8:

$$P(T_D>n\mid X_0=F)=0{,}8^{\,n}$$

Para que se dañe justo el día 3 tiene que haber durado más de 2 días y no más de 3: $0{,}8^2-0{,}8^3=0{,}64-0{,}512=0{,}128$.
??? **Minuto 12.** Pregunta: ¿por qué se calcula primero $P(T_D>n)$ y después $P(T_D=n)$? Porque «todavía no ha llegado» se actualiza con un solo producto por día.

=== Cálculo día a día || paso=5 || ejemplo=●○○ Impresora
:::cols 44 56
{a} El destino es D. Se quitan de $P$ su columna, porque quien pasa a D ya llegó, y su fila, porque lo que pase después no cuenta. Queda $Q_D$:
$$\begin{array}{c|cc} & F & \textcolor{#9AA1AF}{D}\\ \hline F&\mathbf{0{,}8}&\textcolor{#9AA1AF}{0{,}2}\\ \textcolor{#9AA1AF}{D}&\textcolor{#9AA1AF}{0{,}6}&\textcolor{#9AA1AF}{0{,}4}\end{array}\ \longrightarrow\ Q_D=(0{,}8)$$

{b} Cada día se multiplica por $Q_D$:
$$P(T_D>n)=0{,}8\cdot P(T_D>n-1)$$

{c} La probabilidad de llegar justo el día $n$ es la diferencia:
$$P(T_D=n)=P(T_D>n-1)-P(T_D>n)$$
|||
```python
Q_D = P[F, F]                          #@a

mayor = 1.0                # P(T > 0)
for n in range(1, 6):
    anterior = mayor
    mayor = Q_D * mayor                #@b
    igual = anterior - mayor           #@c
    print("n =", n,
          "| P(T > n) =", round(mayor, 4),
          "| P(T = n) =", round(igual, 4))
```

Se empieza con $P(T_D>0)=1$, porque el tiempo se cuenta desde el día 1. La impresora dura más de tres días con probabilidad 0,512.
:::

=== Media y mediana del tiempo de daño || paso=6 || ejemplo=●○○ Impresora
:::cols 48 52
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
{a} La **mediana** es el primer día en que $P(T_D>n)$ es 0,5 o menos.

{b} La **media** $m$ sale del primer paso. Con 0,2 se daña mañana y se cuenta 1 día. Con 0,8 pasa un día y falta otra vez $m$:
$$m=0{,}2\cdot 1+0{,}8\,(1+m)=1+0{,}8\,m\ \Rightarrow\ m=5$$

```python
n = 0
while Q_D ** n > 0.5:         #@a
    n += 1                    #@a
print("Mediana:", n)

m = 1 / (1 - Q_D)             #@b
print("Media:", round(m, 3))
```

La media es mayor que la mediana porque algunas esperas son muy largas.
:::
??? $0{,}8^3=0{,}512$ y $0{,}8^4=0{,}4096$. El mismo razonamiento del primer paso se usa en el taller, en la lámina 25, con tres ecuaciones.

=== Días de ocupación de la impresora || paso=5 || ejemplo=●○○ Impresora
![El tiempo de ocupación suma, período a período, la probabilidad de estar dañada](../../../diagramas/c03_ocupacion.svg)

La segunda pregunta es cuántos días estará dañada. Cada día aporta su probabilidad de estar en D. El día 2 está dañada si siguió en F y se dañó, o si se dañó el día 1 y no la repararon, $p^{(2)}_{FD}=0{,}8\cdot 0{,}2+0{,}2\cdot 0{,}4=0{,}24$. Esa cuenta es la casilla $(F,D)$ de $P^2$.

El **tiempo de ocupación** suma las potencias de $P$ entre el día 0 y el día $n$:
$$\mathbb M^n=\sum_{t=0}^{n}P^t,\qquad \mathbb M^2_{FD}=0+0{,}2+0{,}24=0{,}44$$
??? **Minuto 24.** Error frecuente: contar $n$ días en lugar de $n+1$. Entre el día 0 y el día 2 hay tres días.

=== Función de ocupación || paso=5 || ejemplo=●○○ Impresora
:::cols 42 58
{a} Se empieza con $\mathbb M=0$ y con $P^0=I$, la identidad.

{b} En cada período se suma la potencia actual.

{c} Se multiplica por $P$ para pasar a la potencia siguiente. En Python, `@` es el producto de matrices.

La fila es el estado de hoy y la columna, el estado cuyos días se cuentan. Cada fila suma $n+1$, el número de días.

En los tres días se espera que esté dañada 0,44 días, con un costo de $0{,}44\cdot 40=17{,}6$ mil pesos.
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

=== Ocupación y distribución estacionaria || paso=5,6 || ejemplo=●○○ Impresora
:::cols 47 53
A largo plazo la fracción de los días en cada estado es la **distribución estacionaria** $\boldsymbol\pi^*$, que cumple $\boldsymbol\pi^*P=\boldsymbol\pi^*$ y suma uno.

A mano, $\pi_F=0{,}8\,\pi_F+0{,}6\,\pi_D$ da $\pi_F=3\,\pi_D$, y quedan $\pi^*_F=0{,}75$ y $\pi^*_D=0{,}25$.

{a} El código pasa las incógnitas a un lado, $(P^\top-I)\boldsymbol\pi=\mathbf 0$. {b} Cambia una ecuación, que sobra, por la suma igual a uno. {c} Resuelve el sistema.

{6} La cuenta rápida es $\pi^*_D$ por el número de días. Da más que la exacta porque no tiene en cuenta que hoy la impresora funciona. La diferencia pesa mucho en 3 días y poco en 30.
|||
```python
def estacionaria(P):
    n = len(P)
    A = P.T - np.eye(n)              #@a
    b = np.zeros(n)                  #@a
    A[n - 1, :] = 1.0                #@b
    b[n - 1] = 1.0                   #@b
    return np.linalg.solve(A, b)     #@c

pi = estacionaria(P)
print("pi =", pi.round(4))
for dias in [3, 7, 30]:
    exacto = ocupacion(P, dias - 1)[F, D]   #@6
    rapido = dias * pi[D]                   #@6
    print(dias, "días | exacto:", round(exacto, 2),
          "| rápido:", round(rapido, 2))
```
:::
??? **Minuto 32.** `P.T` cambia filas por columnas, porque cada ecuación de $\boldsymbol\pi^*$ usa una columna de $P$.

=== Una ferretería con pedidos cuando se vacía || ejemplo=●●○ Ferretería
:::cols 56 44
Una ferretería vende un taladro y guarda hasta 3 unidades. Cada día, al abrir, el dueño cuenta las que hay. Si no queda ninguna, pide 3 y llegan antes del primer cliente. Si queda alguna, no pide. La demanda que no se puede atender se pierde. Hoy se abre con la bodega llena.

1. El proveedor avisa que no puede entregar antes del día 4. ¿Qué probabilidad hay de que la bodega no se vacíe en los próximos 3 días?
2. ¿Cuántos de los próximos 30 días se abre con la bodega vacía? Es también el número de pedidos del mes.
|||
| Demanda del día | Probabilidad |
|---|---|
| 0 | 0,3 |
| 1 | 0,5 |
| 2 | 0,2 |

| Su respuesta | |
|---|---|
| Probabilidad de durar más de 3 días | |
| Días con la bodega vacía | |
:::

Respecto a la impresora hay una dificultad nueva. Fuera del destino, que es la bodega vacía, hay tres estados, y en lugar del número 0,8 se tiene una matriz.
??? **Minuto 36.** Pida una cifra para cada pregunta. La primera se responde en la lámina 16 y la segunda, en la 18.

=== Modelo y transiciones de la ferretería || paso=1,2,3,4 || ejemplo=●●○ Ferretería
:::cols 48 52
{1} Se observa cada día, al abrir y antes de pedir.

{2} $X_n$ es el número de unidades en ese momento.

{3} $\mathcal S=\{0,1,2,3\}$.

{4} Si se atiende con $\ell$ unidades y se demandan $d$, mañana se abre con $\max(\ell-d,\,0)$. Con la bodega vacía se atiende con $\ell=3$; si no, con las que hay.

Con 2 unidades, las demandas 0, 1 y 2 dejan 2, 1 y 0. La fila es $(0{,}2;\ 0{,}5;\ 0{,}3;\ 0)$.

Con una unidad, las demandas 1 y 2 dejan 0, y sus probabilidades se suman, $0{,}5+0{,}2=0{,}7$.

Las filas 0 y 3 son iguales, porque en los dos casos se empieza a vender con 3 unidades.
|||
```python
prob_demanda = [0.3, 0.5, 0.2]
P_ferr = np.zeros((4, 4))

for i in range(4):                         #@3
    if i == 0:                             #@4
        nivel = 3                          #@4
    else:                                  #@4
        nivel = i                          #@4
    for d in range(3):                     #@4
        j = max(nivel - d, 0)              #@4
        P_ferr[i, j] += prob_demanda[d]    #@4

print(P_ferr)
print("Sumas:", P_ferr.sum(axis=1))
```
:::

=== Fila y columna del destino en la distribución || paso=5 || ejemplo=●●○ Ferretería
:::cols 50 50
{a} El destino es abrir con la bodega vacía, y $T_0$ es el primer día en que ocurre. La matriz $Q_0$ es $P$ sin la fila ni la columna del 0.

$$\begin{array}{c|cccc} & \textcolor{#9AA1AF}{0}&1&2&3\\ \hline \textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0{,}2}&\textcolor{#9AA1AF}{0{,}5}&\textcolor{#9AA1AF}{0{,}3}\\ 1&\textcolor{#9AA1AF}{0{,}7}&0{,}3&0&0\\ 2&\textcolor{#9AA1AF}{0{,}2}&0{,}5&0{,}3&0\\ 3&\textcolor{#9AA1AF}{0}&0{,}2&0{,}5&0{,}3\end{array}$$

La **columna 0** se quita porque quien pasa a 0 ya llegó y deja de contar en $P(T_0>n)$.

La **fila 0** se quita porque quien ya llegó no vuelve a salir. Si se dejara, se contarían casos en que la bodega se vació y se volvió a llenar.
|||
```python
fuera = [1, 2, 3]                      #@a
Q = P_ferr[np.ix_(fuera, fuera)]       #@a
print(Q)
print("Suma de cada fila:", Q.sum(axis=1))
```

`np.ix_(fuera, fuera)` toma de $P$ las filas y las columnas 1, 2 y 3.

La suma de una fila de $Q_0$ es la probabilidad de no vaciarse mañana. Desde una unidad es 0,3; desde dos, 0,8, y desde tres, 1.

Esas sumas son el producto $Q_0\,\mathbf 1$, donde $\mathbf 1$ es un vector de unos. Dan $P(T_0>1)$ desde cada estado.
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
??? **Minuto 48.** `resultado[n]` es $P(T_A>n)$, porque la lista empieza con $n=0$. Es la función que después se usa en el taller con 168 horas.

=== Vaciarse por primera vez y estar vacía || paso=6 || ejemplo=●●○ Ferretería
:::cols 52 48
```python oculto alt="Probabilidad de vaciarse por primera vez el día n y probabilidad de abrir vacía el día n"
fig, eje = plt.subplots(figsize=(6.4, 4.4))
dist = np.array([0.0, 0.0, 0.0, 1.0]); vacia = []
for n in range(1, 16):
    dist = dist @ P_ferr
    vacia.append(dist[0])
dias = np.arange(1, 16)
eje.bar(dias, mayor[0:15] - mayor[1:16], width=0.6, color=AZUL)
eje.plot(dias, vacia, color=VINO, marker="o", markersize=4)
eje.text(8.2, 0.31, "abrir vacía el día n", color=VINO)
eje.text(5.6, 0.085, "vaciarse por primera vez el día n", color=AZUL)
eje.set_xticks(range(1, 16, 2)); eje.set_xlabel("Día n"); eje.set_ylabel("Probabilidad")
```
|||
```python
dist = np.array([0, 0, 0, 1.0])     # hoy hay 3
for n in range(1, 6):
    dist = dist @ P_ferr                    #@6
    primera = mayor[n - 1] - mayor[n]       #@6
    print("día", n,
          "| primera vez:", round(primera, 3),
          "| vacía:", round(dist[0], 3))
```

{6} `dist` guarda la probabilidad de cada inventario, y cada día se multiplica por $P$. Las dos cifras coinciden hasta el día 3. Desde el 4, la bodega pudo vaciarse antes y volver a llenarse.

La primera baja hacia 0. La segunda se acerca a 0,279 y es la que se suma para contar días de ocupación.
:::
??? **Minuto 53.** Pregunta: ¿cuál de las dos curvas usa $Q_0$ y cuál usa $P$? La primera vez usa $Q_0$, que deja por fuera los casos que ya llegaron.

=== Días con la bodega vacía en un mes || paso=6 || ejemplo=●●○ Ferretería
:::cols 50 50
{6} Los próximos 30 días van del día 0 al día 29. La fila 3 de $\mathbb M^{29}$ da los días esperados en cada inventario, si hoy hay 3 unidades. La cuenta rápida multiplica por 30 la distribución estacionaria.

| Unidades al abrir | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Exacto | 7,81 | 9,13 | 8,46 | 4,60 |
| $30\,\pi^*_j$ | 8,37 | 9,51 | 8,54 | 3,59 |

Se espera abrir vacía 7,8 días del mes, es decir, hacer unos 7,8 pedidos. La cuenta rápida, 8,4, es mayor porque no tiene en cuenta que hoy la bodega está llena.

A largo plazo se abre vacía la fracción $\pi^*_0=0{,}279$ de los días, es decir, hay un pedido cada 3,6 días.
|||
```python
M = ocupacion(P_ferr, 29)                    #@6
pi = estacionaria(P_ferr)                    #@6

print("pi =", pi.round(3))
print("Exacto desde 3:", M[3].round(3))
print("30 pi:         ", (30 * pi).round(3))
print("Suma de días:", round(M[3].sum(), 3))
print("Días entre pedidos, a largo plazo:",
      round(1 / pi[0], 2))
```
:::
??? **Minuto 57.** Error frecuente: usar `ocupacion(P_ferr, 30)`, que cuenta 31 días.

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
??? **Minuto 60.** Cinco minutos en parejas. Los días con bodega vacía salen de la misma matriz `M`, en la fila del estado 2.

=== El taller: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●● Taller
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «se revisa cada hora» | se observa cada hora; la semana tiene 168 |
| {2} | «máquinas dañadas» | $X_n$, número de máquinas dañadas al empezar la hora $n$ |
| {3} | «5 máquinas» | $\mathcal S=\{0,1,2,3,4,5\}$ |
| {4} | «cada máquina que funciona falla… con probabilidad 0,02» | $p_{i,i+1}=(5-i)\cdot 0{,}02$ |
| {4} | «la termina de reparar en una hora con probabilidad 0,15» | $p_{i,i-1}=0{,}15$ si $i\ge 1$ |
| {5} | «tres o más máquinas dañadas» | destino $A=\{3,4,5\}$ |

Como en una hora ocurre a lo sumo un evento, el número de máquinas dañadas sube uno, baja uno o queda igual.

Hay dos dificultades nuevas. El destino es un conjunto de tres estados y el horizonte es de 168 períodos, demasiados para hacerlos a mano.
??? **Minuto 66.** Muestre primero la columna de frases. Pregunta: ¿por qué con 2 máquinas dañadas la probabilidad de otra falla es 0,06? Porque quedan 3 funcionando.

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

Queda una matriz $Q_A$ de 3 × 3, la parte en negro.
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

=== Las tres primeras horas a mano || paso=5 || ejemplo=●●● Taller
:::cols 54 46
{b} Se empieza con el vector de unos. {c} En cada hora se multiplica por $Q_A$. {d} Se lee la componente del estado de hoy.

Después de una hora, desde 0, 1 y 2, $Q_A\mathbf 1=(1;\ 1;\ 0{,}94)$. Después de dos:
$$Q_A^2\mathbf 1=\begin{pmatrix}1\\0{,}15+0{,}77+0{,}08\cdot 0{,}94\\0{,}15\cdot 1+0{,}79\cdot 0{,}94\end{pmatrix}=\begin{pmatrix}1\\0{,}9952\\0{,}8926\end{pmatrix}$$

Después de tres horas, desde 0:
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

La mediana es de 97 horas. La mitad de las veces la primera crisis llega a más tardar el quinto día.
|||
```python
sin_crisis = prob_no_llegar(P_1, crisis, 0, 2000)  #@6

for horas in [24, 72, 168]:
    prob = 1 - sin_crisis[horas]                   #@6
    print(horas, "horas:", round(prob, 4))

n = 0
while sin_crisis[n] > 0.5:                         #@6
    n += 1
print("Mediana:", n, "horas")
```

La primera crisis cuenta aunque dure una sola hora. Cuánto dura se calcula aparte.
:::
??? **Minuto 73.** `sin_crisis[n]` es $P(T_A>n)$ desde cero máquinas dañadas. Compare 0,715 con las semanas simuladas de la lámina 3.

=== Tiempo medio hasta la crisis || paso=5 || ejemplo=●●● Taller
:::cols 48 52
Con $m_i$, las horas medias hasta la crisis desde $i$, se repite el razonamiento del primer paso. Pasa una hora y falta el promedio del estado al que se llegue, sin contar la crisis:
$$\begin{aligned}m_0&=1+0{,}90\,m_0+0{,}10\,m_1\\ m_1&=1+0{,}15\,m_0+0{,}77\,m_1+0{,}08\,m_2\\ m_2&=1+0{,}15\,m_1+0{,}79\,m_2\end{aligned}$$

{b} Los coeficientes son las filas de $Q_A$. Las tres ecuaciones son $\mathbf m=\mathbf 1+Q_A\mathbf m$, es decir, $(I-Q_A)\,\mathbf m=\mathbf 1$.

De la primera, $m_0=10+m_1$, y de la tercera, $m_2=(1+0{,}15\,m_1)/0{,}21$. En la segunda queda $0{,}23\,m_1=2{,}880952+0{,}207143\,m_1$, y $m_1=126{,}04$.
|||
```python
def tiempo_medio(P, destino):
    fuera = []
    for k in range(len(P)):
        if k not in destino:                 #@a
            fuera.append(k)                  #@a
    Q = P[np.ix_(fuera, fuera)]              #@a
    A = np.eye(len(fuera)) - Q               #@b
    unos = np.ones(len(fuera))               #@b
    m = np.zeros(len(P))
    m[fuera] = np.linalg.solve(A, unos)      #@b
    return m

m = tiempo_medio(P_1, crisis)
print("Desde 0, 1 y 2:", m[:3].round(2))
```

{a} Se separan los estados fuera del destino. La media desde 0 es de 136 horas, más que la mediana de 97, porque unas pocas esperas muy largas la suben.
:::
??? **Minuto 77.** $m_0=136{,}04$ y $m_2=94{,}79$ salen de reemplazar $m_1$. En las posiciones del destino la función deja 0, porque esas filas se quitaron.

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
m = tiempo_medio(P_2, crisis)
print("Media:", round(m[0], 2), "| mediana:", n)
```
:::
??? **Minuto 81.** Pregunta antes de mostrar la salida: si el técnico nuevo duplica la capacidad, ¿la probabilidad baja a la mitad?

=== Duración de una crisis || paso=5,6 || ejemplo=●●● Taller
:::cols 48 52
La crisis empieza en el estado 3 y termina al volver a $\{0,1,2\}$. {a} Ese es ahora el destino. Se quitan las filas y las columnas 0, 1 y 2, y queda

$$Q=\begin{pmatrix}0{,}81&0{,}04&0\\0{,}15&0{,}83&0{,}02\\0&0{,}15&0{,}85\end{pmatrix}$$

{b} Al resolver $(I-Q)\,\mathbf m=\mathbf 1$, el tiempo desde 3 es la duración media $d$ de una crisis.

{6} El taller alterna crisis de $d$ horas con tramos sin crisis de $m_2$ horas, así que pasa en crisis la fracción $d/(d+m_2)$ del tiempo.

El segundo técnico acorta la crisis de 8,68 a 3,81 horas y alarga el tramo sin crisis de 94,79 a 172,92.
|||
```python
normal = [0, 1, 2]                          #@a
m = tiempo_medio(P_1, normal)               #@b
print("Desde 3, 4 y 5:", m[3:].round(2))

for P_t in [P_1, P_2]:
    d = tiempo_medio(P_t, normal)[3]        #@6
    m2 = tiempo_medio(P_t, crisis)[2]       #@6
    print("d =", round(d, 2), "| m2 =", round(m2, 2),
          "| fracción:", round(d / (d + m2), 4))
    print("  con pi:",
          round(estacionaria(P_t)[3:].sum(), 4))
```

La distribución estacionaria da la misma fracción, $\pi^*_3+\pi^*_4+\pi^*_5$.
:::

=== Horas de crisis en la semana || paso=6 || ejemplo=●●● Taller
:::cols 46 54
{6} La semana va de la hora 0 a la 167. Se toma la fila 0 de $\mathbb M^{167}$ y se suman las columnas 3, 4 y 5:
$$\sum_{j=3}^{5}\mathbb M^{167}_{0j}=9{,}48+2{,}40+0{,}30=12{,}18$$

| Horas en crisis | Desde 0 | $168\,\pi^*(A)$ |
|---|---|---|
| Un técnico | 12,18 | 14,10 |
| Dos técnicos | 3,35 | 3,62 |

La cuenta rápida multiplica 168 por la fracción de largo plazo. Da más horas, porque el taller empieza la semana con todas las máquinas funcionando.
|||
```python
horas = []
for P_t in [P_1, P_2]:
    M = ocupacion(P_t, 167)                   #@6
    total = M[0, 3:].sum()                    #@6
    horas.append(total)
    print("Horas en 3, 4 y 5:", M[0, 3:].round(2),
          "| total:", round(total, 2))

    fraccion = estacionaria(P_t)[3:].sum()
    print("  Cuenta rápida:", round(168 * fraccion, 2))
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
