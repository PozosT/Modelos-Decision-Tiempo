numero: 5
titulo: Análisis del primer paso
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 5. Análisis del primer paso || tipo=portada
Modelos de decisión en el tiempo · Semana 3, primera clase

Al terminar, usted convierte la pregunta «¿cuánto falta para llegar a un estado?» en un sistema de ecuaciones lineales, lo escribe como matriz y vector en Python y lo resuelve.

=== El problema: cuántos días pasan hasta vaciar la bodega || ejemplo=Ferretería
:::cols 56 44
La ferretería guarda hasta 3 taladros. Al abrir, si no queda ninguno, pide 3 y llegan antes del primer cliente. Si queda alguno, no pide. La demanda que no se puede atender se pierde.

Hoy se abre con la bodega llena. ¿Cuántos días pasan, en promedio, hasta abrir con la bodega vacía?

El proveedor necesita esa cifra para programar las entregas, porque cada vez que se abre sin unidades hay un pedido.
|||
| Demanda del día | Probabilidad |
|---|---|
| 0 | 0,3 |
| 1 | 0,5 |
| 2 | 0,2 |

| Su respuesta | días |
|---|---|
| De bodega llena a bodega vacía | |
:::
??? **Minuto 0.** Pida que cada estudiante escriba su cifra antes de avanzar. Se retoma en la lámina 29.

=== Estimación con la demanda media || ejemplo=Ferretería
:::cols 44 56
La demanda media es de $0{,}5\cdot 1+0{,}2\cdot 2=0{,}9$ unidades por día. Con 3 unidades en bodega, la primera estimación, en días, es

$$\frac{3}{0{,}9}=3{,}33$$

El código sigue además cuatro viajes. Cada viaje empieza con 3 unidades y termina el primer día en que se abre con 0. `np.random.choice` sortea la demanda de cada día con sus probabilidades, y el número de días cambia de un viaje a otro.

Falta calcular el promedio exacto de esos días y saber si coincide con 3,33.
|||
```python
import numpy as np
np.set_printoptions(suppress=True)
np.random.seed(5)

prob_demanda = [0.3, 0.5, 0.2]
media = 0 * 0.3 + 1 * 0.5 + 2 * 0.2
print("Estimación:", round(3 / media, 2), "días")

for viaje in range(4):
    inventario = 3
    dias = 0
    while inventario > 0:
        d = np.random.choice([0, 1, 2], p=prob_demanda)
        inventario = max(inventario - d, 0)
        dias += 1
    print("Viaje", viaje + 1, "->", dias, "días")
```
:::
??? Pregunta: ¿qué supone la división $3/0{,}9$ sobre la última venta? Supone que la demanda agota exactamente las 3 unidades. Deje la pregunta abierta hasta la lámina 29.

=== Tiempo de primera pasada de la impresora || ejemplo=●○○ Impresora
![Una trayectoria que empieza en F y llega a D por primera vez en el día 3](../../../diagramas/c03_pasada.svg)

Una oficina revisa su impresora cada mañana. Funciona (F) o está dañada (D). Si hoy funciona, mañana amanece dañada con probabilidad 0,2; si hoy está dañada, amanece reparada con probabilidad 0,6. ¿Cuántos días pasan, en promedio, hasta que se daña una impresora que hoy funciona?

El **tiempo de primera pasada** a D es el primer día, contado desde el día 1, en que está dañada, $T_D=\min\{n\ge 1: X_n=D\}$. Su valor esperado al salir del estado $i$ se escribe $m_{iD}=E[T_D\mid X_0=i]$.
??? **Minuto 7.** Pregunta: en esta trayectoria, ¿cuánto vale $T_F$? Vale 1, porque se cuenta desde el día 1 y ese día está en F. Error frecuente: contestar 0.

=== Modelo de la impresora || paso=1,2,3,4 || ejemplo=●○○ Impresora
:::cols 46 54
{1} Se observa cada día, $n=0,1,2,\dots$

{2} $X_n$ es la condición de la impresora el día $n$.

{3} $\mathcal S=\{F,D\}$.

{4} La fila es el estado de hoy y la columna, el de mañana. Lo que falta para uno es la probabilidad de seguir igual, $1-0{,}2$ y $1-0{,}6$.

$$P=\ \begin{array}{c|cc} & F & D\\ \hline F&0{,}8&0{,}2\\ D&0{,}6&0{,}4\end{array}$$

Las probabilidades de mañana dependen solo del estado de hoy. Un modelo con esa propiedad es una **cadena de Markov**.
|||
```python
estados = ["F", "D"]        #@3
F, D = 0, 1                 #@3

P = np.array([
    [0.8, 0.2],             #@4
    [0.6, 0.4],             #@4
])

print("P(D mañana | F hoy) =", P[F, D])
print("Suma de cada fila:", P.sum(axis=1))
```
:::

=== El primer paso desde F || paso=5 || ejemplo=●○○ Impresora
![El análisis del primer paso desde F: se llega a D con probabilidad 0,2 o se vuelve a empezar con probabilidad 0,8](../../../diagramas/c03_primer_paso.svg)

Se escribe qué puede pasar mañana y cuántos días se cuentan en cada caso.

$$m_{FD}=\underbrace{0{,}2\cdot 1}_{\text{llega a D}}+\underbrace{0{,}8\cdot(1+m_{FD})}_{\text{sigue en F}}=1+0{,}8\,m_{FD}\quad\Longrightarrow\quad m_{FD}=\frac{1}{0{,}2}=5$$

La espera media es de 5 días. Si mañana sigue en F, ya pasó un día y falta lo mismo que hoy, porque la probabilidad de lo que sigue depende solo del estado en que se amanece.
??? **Minuto 12.** Pregunta: ¿por qué el 1 aparece solo al final? Porque $0{,}2\cdot 1+0{,}8\cdot 1=1$: en los dos casos pasa un día.

=== Una ecuación por estado || paso=5 || ejemplo=●○○ Impresora
:::cols 52 48
| Hoy | Mañana | Probabilidad | Días que se cuentan |
|---|---|---|---|
| F | D | 0,2 | 1 |
| F | F | 0,8 | $1+m_{FD}$ |
| D | D | 0,4 | 1 |
| D | F | 0,6 | $1+m_{FD}$ |

$$m_{FD}=1+0{,}8\,m_{FD}$$
$$m_{DD}=1+0{,}6\,m_{FD}$$

En general, para llegar a $j$ desde $i$,
$$m_{ij}=1+\sum_{k\ne j}p_{ik}\,m_{kj}$$
|||
{5} La primera ecuación se resuelve sola. La segunda usa ese resultado.

```python
m_FD = 1 / (1 - P[F, F])      #@5
m_DD = 1 + P[D, F] * m_FD     #@5

print("m_FD =", round(m_FD, 3), "días")
print("m_DD =", round(m_DD, 3), "días")
```

Una impresora que funciona tarda en promedio 5 días en dañarse. Entre un día dañado y el siguiente día dañado pasan en promedio 4.
:::
??? Error frecuente: escribir $m_{FD}=0{,}2+0{,}8\,m_{FD}$ y olvidar el día que ya pasó cuando sigue en F.

=== Fila y columna que se quitan de $P$ || paso=5 || ejemplo=●○○ Impresora
:::cols 48 52
{a} El destino es D. Fuera del destino queda F.

{b} Se quitan la **columna** y la **fila** de D, en gris:

$$\begin{array}{c|cc} & F & \textcolor{#9AA1AF}{D}\\ \hline F&\mathbf{0{,}8}&\textcolor{#9AA1AF}{0{,}2}\\ \textcolor{#9AA1AF}{D}&\textcolor{#9AA1AF}{0{,}6}&\textcolor{#9AA1AF}{0{,}4}\end{array}\ \longrightarrow\ Q_D=(0{,}8)$$

La columna D multiplicaría a $m_{DD}$, que no aparece en las ecuaciones porque al llegar a D termina la cuenta. La fila D es la ecuación de $m_{DD}$, que se deja para el final.

{c} Queda $m=1+Q_D\,m$, es decir, $(I-Q_D)\,m=1$.

{d} Con $m_{FD}$ conocido se calcula $m_{DD}$.
|||
```python
fuera = [F]                         #@a

Q = np.zeros((1, 1))
Q[0, 0] = P[F, F]                   #@b

I = np.eye(1)                       #@c
unos = np.ones(1)                   #@c
m = np.linalg.solve(I - Q, unos)    #@c

regreso = 1 + P[D, F] * m[0]        #@d

print("I - Q =", I - Q)
print("m =", m)
print("Regreso a D:", round(regreso, 3))
```

`np.linalg.solve(A, b)` resuelve $A\,m=b$. Aquí $A=I-Q_D$ y $b$ es el vector de unos.
:::
??? **Minuto 20.** Con un solo estado fuera del destino, la matriz tiene un número. Los mismos cuatro pasos, con las mismas letras, se usan en la urna y en la ferretería. La respuesta queda en días porque hay un período por día.

=== Distribución estacionaria de la impresora || paso=5 || ejemplo=●○○ Impresora
:::cols 46 54
La **distribución estacionaria** $\boldsymbol\pi^*$ da la fracción de los días que la cadena pasa en cada estado a largo plazo. Cumple $\boldsymbol\pi^*P=\boldsymbol\pi^*$ y suma uno.

A mano, la ecuación de F es
$$\pi_F=0{,}8\,\pi_F+0{,}6\,\pi_D\ \Rightarrow\ \pi_F=3\,\pi_D$$
y con $\pi_F+\pi_D=1$ quedan $\pi^*_F=0{,}75$ y $\pi^*_D=0{,}25$.

En el código, {a} las ecuaciones se escriben con las incógnitas a un solo lado, $(P^\top-I)\,\boldsymbol\pi=\mathbf 0$. {b} Una de ellas sobra y se cambia por la suma igual a uno. {c} Se resuelve el sistema.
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
print("pi P =", (pi @ P).round(4))
```

`P.T` cambia filas por columnas, porque cada ecuación de $\boldsymbol\pi^*$ usa una columna de $P$. `pi @ P` multiplica y suma, y devuelve el mismo vector.
:::
??? **Minuto 24.** Esta función calcula por otro camino los tiempos de regreso de los tres ejemplos. Error frecuente: olvidar la suma igual a uno; el sistema queda sin solución única.

=== Tiempo de regreso a un estado || paso=6 || ejemplo=●○○ Impresora
![Veinte días de la impresora con cinco días dañada: las visitas a D ocurren en promedio cada cuatro días](../../../diagramas/c03_recurrencia.svg)

Si la impresora pasa dañada la cuarta parte de los días, las visitas a D ocurren en promedio cada cuatro días. Cuando desde cualquier estado se puede llegar a cualquier otro, el tiempo medio de regreso, llamado **tiempo medio de recurrencia**, es siempre $m_{jj}=1/\pi^*_j$.

```python
print("Regreso a D con 1 / pi:", round(1 / pi[D], 3))
print("Regreso a D con el primer paso:", round(m_DD, 3))
```

=== Comprobación con viajes simulados || paso=6 || ejemplo=●○○ Impresora
:::cols 54 46
```python chico
def tiempo_hasta(P, inicio, destino):
    estados = np.arange(len(P))
    x = np.random.choice(estados, p=P[inicio])   #@a
    n = 1                                        #@a
    while x not in destino:                      #@b
        x = np.random.choice(estados, p=P[x])    #@b
        n += 1                                   #@b
    return n                                     #@c

np.random.seed(2026)
viajes = []
for k in range(5000):
    viajes.append(tiempo_hasta(P, F, [D]))

print("Primeros viajes:", viajes[:8])
print("Promedio:", round(np.mean(viajes), 3))
```

{a} Se da el primer paso y se cuenta un día. {b} Mientras no se llegue al destino, se da otro paso. {c} Al llegar se devuelve el número de pasos.
|||
```python oculto alt="Promedio acumulado de los viajes simulados, que se acerca a 5 días"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.0, 4.3))
k = np.arange(1, 5001)
eje.plot(k, np.cumsum(viajes) / k, color=AZUL)
eje.axhline(5, color=VINO, linestyle="--", linewidth=1.3)
eje.text(4950, 5.12, "exacto: 5 días", color=VINO, ha="right")
eje.set_ylim(3, 7); eje.set_xlim(0, 5000)
eje.set_xlabel("Viajes simulados"); eje.set_ylabel("Promedio de días hasta D")
```

El promedio de 5000 viajes desde F difiere de 5 en menos de una décima.
:::
??? **Minuto 29.** Pregunta: ¿qué pasa si se borra la línea que da el primer paso y se empieza en `x = inicio`, `n = 0`? Desde D daría 0 en lugar del tiempo de regreso.

=== Una urna con cuatro bolas || ejemplo=●●○ Urna
:::cols 58 42
Hay 4 bolas numeradas repartidas entre dos urnas, $A$ y $B$. En cada paso se sortea un número del 1 al 4 y la bola con ese número cambia de urna.

Los Ehrenfest propusieron este modelo para explicar por qué el aire de una habitación no se concentra en un rincón. Las bolas son moléculas y las urnas, las dos mitades de la habitación.

La urna $A$ está vacía. ¿Cuántos pasos pasan, en promedio, hasta que vuelve a estar vacía? ¿Y si hubiera 100 bolas y se diera un paso por segundo?
|||
| Bolas | Su respuesta |
|---|---|
| 4 | pasos: |
| 100 | horas, años o más: |
:::

Respecto a la impresora hay una dificultad nueva. Fuera del destino quedan cuatro estados, y la ecuación de cada uno contiene los tiempos de sus vecinos. Hay que resolver las cuatro ecuaciones a la vez.
??? **Minuto 33.** Un minuto para escribir las dos respuestas. Se comparan en la lámina 19.

=== Modelo y matriz de transición de la urna || paso=1,2,3,4 || ejemplo=●●○ Urna
:::cols 48 52
{1} Un período es un sorteo.

{2} $X_n$ es el número de bolas en $A$ después de $n$ sorteos.

{3} $\mathcal S=\{0,1,2,3,4\}$.

{4} Con $i$ bolas en $A$, el sorteo escoge una de ellas con probabilidad $i/4$ y $A$ pierde una bola. Con probabilidad $(4-i)/4$ escoge una de $B$ y $A$ gana una. Con $i=1$, baja a 0 con $1/4$ y sube a 2 con $3/4$.

$$P=\ \begin{array}{c|ccccc} & 0&1&2&3&4\\ \hline 0&0&1&0&0&0\\ 1&\tfrac14&0&\tfrac34&0&0\\ 2&0&\tfrac12&0&\tfrac12&0\\ 3&0&0&\tfrac34&0&\tfrac14\\ 4&0&0&0&1&0\end{array}$$
|||
```python
def matriz_urna(N):
    P = np.zeros((N + 1, N + 1))           #@3
    for i in range(N + 1):
        if i > 0:
            P[i, i - 1] = i / N            #@4
        if i < N:
            P[i, i + 1] = (N - i) / N      #@4
    return P

P_urna = matriz_urna(4)
print(P_urna)
print("Sumas:", P_urna.sum(axis=1))
```

Las condiciones `if` evitan salir de la matriz. Desde 0 no se puede bajar y desde $N$ no se puede subir.
:::

=== Ecuaciones del primer paso hacia la urna vacía || paso=5 || ejemplo=●●○ Urna
El destino es el estado 0 y $m_{i0}$ es el número medio de pasos hasta llegar a 0 desde $i$. Se escribe una ecuación por cada estado distinto del destino.

| Desde | Primer paso | Casos | Ecuación |
|---|---|---|---|
| 1 | a 0 con 1/4, a 2 con 3/4 | $\tfrac14\cdot 1+\tfrac34(1+m_{20})$ | $m_{10}=1+\tfrac34 m_{20}$ |
| 2 | a 1 con 1/2, a 3 con 1/2 | $\tfrac12(1+m_{10})+\tfrac12(1+m_{30})$ | $m_{20}=1+\tfrac12 m_{10}+\tfrac12 m_{30}$ |
| 3 | a 2 con 3/4, a 4 con 1/4 | $\tfrac34(1+m_{20})+\tfrac14(1+m_{40})$ | $m_{30}=1+\tfrac34 m_{20}+\tfrac14 m_{40}$ |
| 4 | a 3 con 1 | $1\cdot(1+m_{30})$ | $m_{40}=1+m_{30}$ |

Solo desde el estado 1 se puede llegar a 0 en un paso. En ese caso se cuenta 1 y no falta nada más, así que en ninguna ecuación aparece $m_{00}$.

Son cuatro ecuaciones con cuatro incógnitas.
??? **Minuto 40.** Escriba la primera en el tablero y pida la segunda y la tercera al curso. Error frecuente: agregar $\tfrac14 m_{00}$ en la ecuación del estado 1.

=== De las cuatro ecuaciones a la matriz $Q_0$ || paso=5 || ejemplo=●●○ Urna
:::cols 47 53
{b} Los coeficientes de $m_{10},\dots,m_{40}$ ya están en $P$. Se quitan la fila y la columna del 0:

$$\begin{array}{c|ccccc} & \textcolor{#9AA1AF}{0}&1&2&3&4\\ \hline \textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{1}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}\\ 1&\textcolor{#9AA1AF}{\tfrac14}&0&\tfrac34&0&0\\ 2&\textcolor{#9AA1AF}{0}&\tfrac12&0&\tfrac12&0\\ 3&\textcolor{#9AA1AF}{0}&0&\tfrac34&0&\tfrac14\\ 4&\textcolor{#9AA1AF}{0}&0&0&1&0\end{array}$$

La **columna 0** se quita porque multiplicaría a $m_{00}$, que no aparece. La **fila 0** se quita porque es la ecuación de $m_{00}$, que se calcula después.
|||
{c} Las cuatro ecuaciones juntas son $\mathbf m=\mathbf 1+Q_0\,\mathbf m$. Se pasan las incógnitas a la izquierda, $(I-Q_0)\,\mathbf m=\mathbf 1$:

$$\begin{pmatrix}1&-\tfrac34&0&0\\ -\tfrac12&1&-\tfrac12&0\\ 0&-\tfrac34&1&-\tfrac14\\ 0&0&-1&1\end{pmatrix}\begin{pmatrix}m_{10}\\ m_{20}\\ m_{30}\\ m_{40}\end{pmatrix}=\begin{pmatrix}1\\1\\1\\1\end{pmatrix}$$

La primera fila dice $m_{10}-\tfrac34 m_{20}=1$, que es la ecuación del estado 1.

Cada 1 del vector de la derecha es el paso que se da ahora. La probabilidad 1/4 de llegar a 0 está incluida en ese 1.
:::

=== La matriz y el vector en Python || paso=5 || ejemplo=●●○ Urna
:::cols 42 58
{a} `fuera` es la lista de los estados que no son el destino.

{b} `np.ix_(fuera, fuera)` toma de $P$ las filas 1 a 4 y las columnas 1 a 4, en ese orden. Lo que no está en la lista queda por fuera.

{c} `np.eye(4)` es la identidad y `np.ones(4)`, el vector de unos.

La posición 0 de `m` corresponde al estado 1, porque `fuera[0]` es 1. Se lee $m_{10}=15$, $m_{20}=18{,}67$, $m_{30}=20{,}33$ y $m_{40}=21{,}33$.
|||
```python chico
fuera = []
for k in range(5):
    if k != 0:                          #@a
        fuera.append(k)                 #@a

Q = P_urna[np.ix_(fuera, fuera)]        #@b
A = np.eye(4) - Q                       #@c
b = np.ones(4)                          #@c
m = np.linalg.solve(A, b)               #@c

print("fuera =", fuera)
print("I - Q =")
print(A)
print("m =", m.round(4))
```
:::
??? Error frecuente: escribir `P_urna[fuera, fuera]`, que devuelve solo la diagonal. Hágalo en vivo.

=== Solución a mano por sustitución || paso=5 || ejemplo=●●○ Urna
:::cols 54 46
Se reemplaza la cuarta ecuación en la tercera:
$$m_{30}=1+\tfrac34 m_{20}+\tfrac14(1+m_{30})\ \Rightarrow\ m_{30}=\tfrac53+m_{20}$$

Se reemplazan esta y la primera en la segunda:
$$m_{20}=1+\tfrac12\big(1+\tfrac34 m_{20}\big)+\tfrac12\big(\tfrac53+m_{20}\big)=\tfrac73+\tfrac78 m_{20}$$

Entonces $\tfrac18 m_{20}=\tfrac73$ y $m_{20}=\tfrac{56}{3}=18{,}67$. Las demás salen de ahí:
$$m_{10}=1+\tfrac34\cdot\tfrac{56}{3}=15$$
$$m_{30}=\tfrac53+\tfrac{56}{3}=\tfrac{61}{3}=20{,}33,\quad m_{40}=\tfrac{64}{3}=21{,}33$$
|||
Son los mismos números de `np.linalg.solve`. Se comprueba que cumplen las cuatro ecuaciones:

```python
m1, m2, m3, m4 = 15, 56/3, 61/3, 64/3

print(round(1 + 3/4 * m2, 4), "=", m1)
print(round(1 + 1/2 * m1 + 1/2 * m3, 4),
      "=", round(m2, 4))
print(round(1 + 3/4 * m2 + 1/4 * m4, 4),
      "=", round(m3, 4))
print(round(1 + m3, 4), "=", round(m4, 4))
```

{d} Desde la urna vacía el primer paso lleva siempre al estado 1, así que $m_{00}=1+m_{10}=16$ pasos.
:::

=== Función para cualquier destino || paso=5
:::cols 40 60
**Datos.** $P$ y una lista de estados destino.

{a} Separar los estados que están fuera del destino.

{b} Formar $Q$ con $P$ sin las filas ni las columnas del destino.

{c} Resolver $(I-Q)\,\mathbf m=\mathbf 1$ y guardar cada tiempo en la posición de su estado.

{d} Calcular el tiempo de regreso con las filas que se habían quitado,
$$m_{jj}=1+\sum_{k\ne j}p_{jk}\,m_{kj}$$

`P[j, fuera] @ m[fuera]` multiplica término a término y suma. El resultado tiene una posición por cada estado, incluido el destino.
|||
```python
def primera_pasada(P, destino):
    n = len(P)
    fuera = []
    for k in range(n):
        if k not in destino:                        #@a
            fuera.append(k)                         #@a

    Q = P[np.ix_(fuera, fuera)]                     #@b
    I = np.eye(len(fuera))                          #@c
    unos = np.ones(len(fuera))                      #@c
    m = np.zeros(n)
    m[fuera] = np.linalg.solve(I - Q, unos)         #@c

    for j in destino:                               #@d
        m[j] = 1 + P[j, fuera] @ m[fuera]           #@d
    return m

print("Impresora hasta D:", primera_pasada(P, [D]))
print("Urna hasta 0:", primera_pasada(P_urna, [0]).round(4))
```
:::
??? **Minuto 55.** Pida que señalen en el código dónde está cada parte de $(I-Q)\mathbf m=\mathbf 1$. `P[j, fuera]` es la fila que se quitó en {b}, sin la columna del destino.

=== Tiempos de regreso en la urna || paso=6 || ejemplo=●●○ Urna
:::cols 52 48
```python
pi = estacionaria(P_urna)
print("16 pi =", (16 * pi).round(3))

for j in range(5):
    m = primera_pasada(P_urna, [j])       #@6
    print("Regreso a", j, "->", round(m[j], 3),
          "| 1 / pi =", round(1 / pi[j], 3))

m = primera_pasada(matriz_urna(10), [0])
print("Con 10 bolas, regreso a 0:", round(m[0], 1))
```

{6} Con 4 bolas, la urna vuelve al reparto por mitades cada 2,67 pasos y a estar vacía cada 16. Cambiar de destino cambia la fila y la columna que se quitan.
|||
A largo plazo cada bola está en $A$ o en $B$ con probabilidad 1/2. Las $N$ están en $B$ con probabilidad $\pi^*_0=1/2^N$, y el regreso a la urna vacía tarda en promedio $2^N$ pasos. A un paso por segundo:

| $N$ | $2^N$ pasos | Tiempo |
|---|---|---|
| 4 | 16 | 16 segundos |
| 10 | 1024 | 17 minutos |
| 20 | 1 048 576 | 12 días |
| 50 | $1{,}13\cdot 10^{15}$ | 36 millones de años |
| 100 | $1{,}27\cdot 10^{30}$ | $4\cdot 10^{22}$ años |

El modelo permite que el aire se concentre en una mitad, pero con 100 moléculas habría que esperar en promedio $4\cdot 10^{22}$ años. Compare con sus respuestas.
:::
??? **Minuto 60.** Los numeradores 1, 4, 6, 4, 1 son las maneras de escoger qué bolas están en $A$. El código comprueba $2^{10}=1024$ con el sistema lineal.

=== La ferretería: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●● Ferretería
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «al abrir» | se observa cada día, antes de pedir |
| {2} | «si no queda ninguno», «si queda alguno» | $X_n$, unidades en bodega al abrir el día $n$ |
| {3} | «guarda hasta 3 taladros» | $\mathcal S=\{0,1,2,3\}$ |
| {4} | «si no queda ninguno, pide 3» | $\ell_i$, unidades para atender el día: $\ell_0=3$ y $\ell_i=i$ si $i\ge 1$ |
| {4} | «la demanda que no se puede atender se pierde» | $X_{n+1}=\max(\ell_{X_n}-D_n,\ 0)$ |

La pregunta «cuántos días pasan hasta abrir con la bodega vacía» es $m_{30}$, el tiempo medio de primera pasada de 3 a 0.

Hay dos dificultades nuevas. La matriz se arma con la regla de pedido y la demanda, y se quieren los tiempos entre todas las parejas de estados, de modo que el destino cambia.

=== Transiciones de la ferretería || paso=3,4 || ejemplo=●●● Ferretería
:::cols 46 54
{4} Para cada inventario $i$ y cada demanda $d$ se calcula con cuánto se abre mañana y se acumula la probabilidad de $d$ en esa columna.

$$P=\ \begin{array}{c|cccc} & 0&1&2&3\\ \hline 0&0&0{,}2&0{,}5&0{,}3\\ 1&0{,}7&0{,}3&0&0\\ 2&0{,}2&0{,}5&0{,}3&0\\ 3&0&0{,}2&0{,}5&0{,}3\end{array}$$

Desde $i=3$, las demandas 0, 1 y 2 dejan 3, 2 y 1 unidades. Desde $i=1$, las demandas 1 y 2 dejan la bodega vacía, y por eso $p_{10}=0{,}5+0{,}2=0{,}7$.

Las filas 0 y 3 son iguales, porque en los dos casos se empieza a vender con 3 unidades.
|||
```python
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

=== Ecuaciones hacia la bodega vacía || paso=5 || ejemplo=●●● Ferretería
:::cols 53 47
El destino es 0. La segunda columna es la probabilidad de llegar a 0 mañana. En la ecuación se escribe 1 más lo que falta desde los estados 1, 2 y 3.

| Desde | Llega a 0 | Ecuación |
|---|---|---|
| 1 | 0,7 | $m_{10}=1+0{,}3\,m_{10}$ |
| 2 | 0,2 | $m_{20}=1+0{,}5\,m_{10}+0{,}3\,m_{20}$ |
| 3 | 0 | $m_{30}=1+0{,}2\,m_{10}+0{,}5\,m_{20}+0{,}3\,m_{30}$ |

Desde 3 no se llega a 0 en un día, porque se venden como máximo 2 unidades.
|||
El código arma el texto de cada ecuación con la fila de $P$. El ciclo de `k` recorre solo los estados fuera del destino.

```python
fuera = [1, 2, 3]                            #@a

for i in fuera:
    texto = "m" + str(i) + " = 1"
    for k in fuera:                          #@b
        if P_ferr[i, k] > 0:
            texto += " + " + str(P_ferr[i, k])
            texto += " m" + str(k)
    print(texto)
```

{a} Hay una ecuación por cada estado de `fuera`. {b} En cada ecuación hay, a lo sumo, un término por cada estado de `fuera`.
:::

=== Matriz $Q_0$ de la ferretería || paso=5 || ejemplo=●●● Ferretería
:::cols 50 50
{b} Se quitan la columna 0, porque al llegar a 0 no falta nada, y la fila 0, porque su ecuación da el tiempo de regreso.

$$\begin{array}{c|cccc} & \textcolor{#9AA1AF}{0}&1&2&3\\ \hline \textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0{,}2}&\textcolor{#9AA1AF}{0{,}5}&\textcolor{#9AA1AF}{0{,}3}\\ 1&\textcolor{#9AA1AF}{0{,}7}&0{,}3&0&0\\ 2&\textcolor{#9AA1AF}{0{,}2}&0{,}5&0{,}3&0\\ 3&\textcolor{#9AA1AF}{0}&0{,}2&0{,}5&0{,}3\end{array}$$

{c} El sistema $(I-Q_0)\,\mathbf m=\mathbf 1$ queda

$$\begin{pmatrix}0{,}7&0&0\\ -0{,}5&0{,}7&0\\ -0{,}2&-0{,}5&0{,}7\end{pmatrix}\begin{pmatrix}m_{10}\\ m_{20}\\ m_{30}\end{pmatrix}=\begin{pmatrix}1\\1\\1\end{pmatrix}$$
|||
```python chico
Q = P_ferr[np.ix_(fuera, fuera)]       #@b
A = np.eye(3) - Q                      #@c
b = np.ones(3)                         #@c

print("Q =")
print(Q)
print("I - Q =")
print(A)
print("Lo que falta en cada fila de Q:",
      (1 - Q.sum(axis=1)).round(2))
```

A cada fila de $Q_0$ le falta para sumar uno la probabilidad de llegar a 0 mañana, que está en la columna que se quitó.
:::
??? El 0,7 de la diagonal de $I-Q_0$ es $1-0{,}3$, uno menos la probabilidad de no tener demanda. Error frecuente: restar $Q$ solo en la diagonal y olvidar el signo menos de las demás casillas.

=== Solución a mano de arriba hacia abajo || paso=5 || ejemplo=●●● Ferretería
:::cols 52 48
{5} Sin pedido el inventario no sube. Por eso la matriz es triangular y las ecuaciones se resuelven una por una.

$$0{,}7\,m_{10}=1\ \Rightarrow\ m_{10}=\tfrac{10}{7}=1{,}429$$

$$0{,}7\,m_{20}=1+0{,}5\cdot\tfrac{10}{7}=\tfrac{12}{7}\ \Rightarrow\ m_{20}=\tfrac{120}{49}=2{,}449$$

$$0{,}7\,m_{30}=1+0{,}2\cdot\tfrac{10}{7}+0{,}5\cdot\tfrac{120}{49}=\tfrac{123}{49}$$
$$m_{30}=\tfrac{1230}{343}=3{,}586$$

Con la bodega llena pasan en promedio 3,586 días hasta abrir sin unidades. Con dos unidades pasan 2,449 y con una, 1,429.
|||
```python
m1 = 1 / 0.7                             #@5
m2 = (1 + 0.5 * m1) / 0.7                #@5
m3 = (1 + 0.2 * m1 + 0.5 * m2) / 0.7     #@5
print("A mano:", round(m1, 3), round(m2, 3),
      round(m3, 3))

m = np.linalg.solve(A, b)                #@5
print("solve: ", m.round(3))

m = primera_pasada(P_ferr, [0])          #@5
print("Función:", m.round(3))
```

La función devuelve cuatro números, porque agrega en la posición 0 el tiempo de regreso.
:::
??? **Minuto 73.** Pregunta: ¿en qué orden se resolverían las ecuaciones si la lista fuera `fuera = [3, 2, 1]`? Las ecuaciones son las mismas y se empieza por la de $m_{10}$, que quedaría en la última fila.

=== Días entre dos pedidos || paso=6 || ejemplo=●●● Ferretería
:::cols 50 50
Se pide cada vez que se abre con 0. El tiempo medio entre dos pedidos es entonces el tiempo de regreso a 0.

{d} Se usa la fila 0, que se había quitado:
$$m_{00}=1+0{,}2\cdot 1{,}429+0{,}5\cdot 2{,}449+0{,}3\cdot 3{,}586=3{,}586$$

Es igual a $m_{30}$ porque las filas 0 y 3 de $P$ son iguales. Quien abre vacío pide 3 y empieza el día como quien abre lleno.

La distribución estacionaria da lo mismo. La función devuelve $\pi^*_0=343/1230=0{,}279$:
$$m_{00}=\frac{1}{\pi^*_0}=\frac{1230}{343}=3{,}586$$
|||
```python
fila_0 = P_ferr[0, [1, 2, 3]]              #@d
regreso = 1 + fila_0 @ m[1:]               #@d
print("Fila que se había quitado:", fila_0)
print("Regreso a 0:", round(regreso, 3))

pi = estacionaria(P_ferr)
print("1230 pi =", (1230 * pi).round(3))
print("1 / pi_0 =", round(1 / pi[0], 3))
```

En el largo plazo se esperan unos $30/3{,}586=8{,}4$ pedidos cada 30 días.
:::

=== Otro destino, la bodega llena || paso=5,6 || ejemplo=●●● Ferretería
:::cols 50 50
¿Cada cuánto se abre con 3 unidades? {a} El destino es ahora 3. {b} Se quitan **su** fila y **su** columna.

$$\begin{array}{c|cccc} & 0&1&2&\textcolor{#9AA1AF}{3}\\ \hline 0&0&0{,}2&0{,}5&\textcolor{#9AA1AF}{0{,}3}\\ 1&0{,}7&0{,}3&0&\textcolor{#9AA1AF}{0}\\ 2&0{,}2&0{,}5&0{,}3&\textcolor{#9AA1AF}{0}\\ \textcolor{#9AA1AF}{3}&\textcolor{#9AA1AF}{0}&\textcolor{#9AA1AF}{0{,}2}&\textcolor{#9AA1AF}{0{,}5}&\textcolor{#9AA1AF}{0{,}3}\end{array}$$

$$\begin{aligned}m_{03}&=1+0{,}2\,m_{13}+0{,}5\,m_{23}\\ m_{13}&=1+0{,}7\,m_{03}+0{,}3\,m_{13}\\ m_{23}&=1+0{,}2\,m_{03}+0{,}5\,m_{13}+0{,}3\,m_{23}\end{aligned}$$
|||
```python
fuera = [0, 1, 2]                              #@a
Q = P_ferr[np.ix_(fuera, fuera)]               #@b
m = np.linalg.solve(np.eye(3) - Q, np.ones(3)) #@c
regreso = 1 + P_ferr[3, fuera] @ m             #@d

print("I - Q =")
print(np.eye(3) - Q)
print("Desde 0, 1, 2:", m.round(3))
print("Regreso a 3:", round(regreso, 3))
```

{c} La matriz ya no es triangular, y las tres ecuaciones se resuelven juntas. {d} La bodega se abre llena cada 8,37 días. Después de un pedido solo amanece llena si ese día no hubo demanda, con probabilidad 0,3.
:::

=== Todos los tiempos medios || paso=6 || ejemplo=●●● Ferretería
:::cols 48 52
Se repite el cálculo con cada destino. La columna $j$ de $H$ guarda los tiempos hasta $j$.

```python
H = np.zeros((4, 4))
for j in range(4):
    H[:, j] = primera_pasada(P_ferr, [j])   #@6

print(H.round(3))
print("Diagonal:", np.diagonal(H).round(3))
print("1 / pi:  ", (1 / pi).round(3))
```

La diagonal coincide con $1/\boldsymbol\pi^*$. Es una comprobación de los cuatro sistemas a la vez.
|||
| Desde \ hasta | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| 0 | 3,586 | 3,077 | 2,571 | 8,367 |
| 1 | 1,429 | 3,154 | 4,000 | 9,796 |
| 2 | 2,449 | 2,308 | 3,514 | 10,816 |
| 3 | 3,586 | 3,077 | 2,571 | 8,367 |

{6} La fila es el inventario de hoy. Si hoy hay una unidad, faltan 1,4 días para el siguiente pedido y 9,8 para abrir con la bodega llena.

Las filas 0 y 3 son iguales, por la misma razón que en la lámina 25.
:::
??? Pregunta: ¿por qué $m_{12}=4$ es mayor que $m_{10}=1{,}43$? Desde una unidad hay que vaciar la bodega y pedir antes de volver a abrir con dos.

=== Ejercicio: días hasta que quede una unidad o ninguna || ejemplo=●●● Ferretería
:::cols 44 56
El proveedor pide que le avisen el primer día en que se abra con una unidad o con ninguna. El destino es el conjunto $A=\{0,1\}$.

1. ¿Qué filas y columnas de $P$ se quitan?
2. Escriba las ecuaciones de $m_{2A}$ y $m_{3A}$ y resuélvalas a mano.
3. Con la bodega llena, ¿cuántos días pasan en promedio entre el aviso y el pedido?

$$P=\ \begin{array}{c|cccc} & 0&1&2&3\\ \hline 0&0&0{,}2&0{,}5&0{,}3\\ 1&0{,}7&0{,}3&0&0\\ 2&0{,}2&0{,}5&0{,}3&0\\ 3&0&0{,}2&0{,}5&0{,}3\end{array}$$
|||
<details>
<summary>Respuesta (tecla R)</summary>

{b} Se quitan las filas y las columnas 0 y 1. {a} Quedan 2 y 3.

$$m_{2A}=1+0{,}3\,m_{2A}\ \Rightarrow\ m_{2A}=\tfrac{10}{7}=1{,}429$$
$$m_{3A}=1+0{,}5\,m_{2A}+0{,}3\,m_{3A}\ \Rightarrow\ m_{3A}=\tfrac{120}{49}=2{,}449$$

{c} El mismo resultado sale de la función:

```python
fuera = [2, 3]                               #@a
print(P_ferr[np.ix_(fuera, fuera)])          #@b
m_A = primera_pasada(P_ferr, [0, 1])         #@c
print("Desde 2 y 3:", m_A[[2, 3]].round(3))
print("Del aviso al pedido:",
      round(H[3, 0] - m_A[3], 3))
```

Desde la bodega llena, el aviso llega en promedio 1,137 días antes del pedido.

</details>
:::
??? **Minuto 80.** Cinco minutos en parejas. El promedio de 1,137 incluye los viajes en que se pasa de 2 a 0 en un día, en los que el aviso y el pedido son el mismo día.

=== Respuesta al problema de la bodega || paso=6 || ejemplo=●●● Ferretería
:::cols 44 56
{6} El promedio exacto es $m_{30}=3{,}586$ días, más que los 3,33 de la estimación inicial.

La división $3/0{,}9$ supone que la demanda agota exactamente las 3 unidades. Cuando se abre con una unidad y llegan dos clientes, uno se va sin comprar. Entre la bodega llena y la vacía llegan en promedio 3,227 clientes para 3 unidades:
$$\frac{3{,}227}{0{,}9}=3{,}586$$

En el largo plazo, la estimación anuncia $30/3{,}33=9$ pedidos cada 30 días y el modelo, 8,4. El proveedor debe programar entregas cada 3,6 días en promedio.

Compare los 3,586 días con la cifra que escribió.
|||
La simulación usa la dinámica del enunciado, sin la matriz.

```python
np.random.seed(2026)
dias = 0
clientes = 0
for viaje in range(20000):
    inventario = 3
    while inventario > 0:
        d = np.random.choice(3, p=prob_demanda)
        inventario = max(inventario - d, 0)
        clientes += d
        dias += 1

print("Días por viaje:", round(dias / 20000, 3))   #@6
print("Clientes por viaje:",
      round(clientes / 20000, 3))
print("Exacto:", round(H[3, 0], 3))                #@6
```
:::
??? **Minuto 86.** El valor exacto de los clientes por viaje es $0{,}9\cdot 3{,}586=3{,}227$.

=== Del enunciado al sistema en los tres ejemplos || paso=1,2,3,4,5,6
| | | Impresora | Urna | Ferretería |
|---|---|---|---|---|
| {1} | Período | un día | un sorteo | un día, al abrir |
| {2} | Variable | condición | bolas en $A$ | unidades al abrir |
| {4} | Transiciones | tabla fija | $i/N$ y $(N-i)/N$ | $\max(\ell_i-D,0)$ |
| {5} | Destino | D | urna vacía, 0 | bodega vacía, 0 |
| {5} | Se quita de $P$ | fila y columna D | fila y columna 0 | fila y columna 0 |
| {5} | Sistema $(I-Q)\mathbf m=\mathbf 1$ | una ecuación | cuatro, enlazadas | tres, matriz triangular |
| {6} | Solución | $m_{FD}=5$, $m_{DD}=4$ | $m_{00}=16$ | $m_{30}=m_{00}=3{,}586$ |

El método necesita la matriz $P$ y un destino, y entrega el tiempo medio hasta llegar desde cada estado. Requiere que se pueda llegar al destino desde todos los demás estados; si no, algunos tiempos medios son infinitos y el sistema no los da.

El promedio no dice qué tan probable es llegar antes de una fecha. En la próxima clase se calcula la distribución completa del tiempo, los días de ocupación de un mes y la probabilidad de una crisis en el taller.
