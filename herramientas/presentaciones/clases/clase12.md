numero: 12
titulo: Iteración de política
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 12. Iteración de política || tipo=portada
Modelos de decisión en el tiempo · Semana 6, segunda clase

Al terminar, usted escribe el sistema de ecuaciones de una política fila por fila, lo resuelve en Python y mejora la política hasta que ninguna decisión cambia.

=== El problema: la regla de pedido de la ferretería || ejemplo=Ferretería
:::cols 54 46
Una ferretería vende taladros y tiene espacio para 3. Al abrir se mira el inventario y se decide cuántas unidades pedir. El pedido llega antes de atender al primer cliente.

La regla actual pide 3 unidades cuando la bodega está vacía y no pide nada en los demás casos.

Se busca el menor costo de todos los días que siguen, sin fecha final. Un peso que se paga mañana cuenta hoy como 0,9 pesos, es decir, $\gamma=0{,}9$ por día.

¿Usted cambiaría la regla? Escriba cuántas unidades pediría con cada inventario.
|||
| Demanda del día | 0 | 1 | 2 |
|---|---|---|---|
| Probabilidad | 0,3 | 0,5 | 0,2 |

| Costo | Valor |
|---|---|
| cada unidad pedida | 1 |
| cada unidad que queda al cierre | 1 |
| cada venta perdida | 4 |

| Inventario al abrir | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Regla actual | 3 | 0 | 0 | 0 |
| Su pedido | | | | |
:::
??? **Minuto 0.** Cada estudiante escribe cuatro números. Se retoman en la lámina 29.

=== Matriz de transición y costo diario de la regla actual || ejemplo=Ferretería
:::cols 46 54
Con la bodega vacía se piden 3 unidades y el día empieza con 3.

| Demanda | Probabilidad | Sobran y amanecen |
|---|---|---|
| 0 | 0,3 | 3 |
| 1 | 0,5 | 2 |
| 2 | 0,2 | 1 |

La fila 0 de la matriz es $(0;\ 0{,}2;\ 0{,}5;\ 0{,}3)$. El costo esperado de ese día es el del pedido más el de las unidades que sobran:
$$3+(0{,}3\cdot 3+0{,}5\cdot 2+0{,}2\cdot 1)=5{,}1$$

Con 1 unidad no se pide nada. Sobra una con probabilidad 0,3 y se pierde una venta con probabilidad 0,2, así que el costo es $0{,}3\cdot 1+0{,}2\cdot 4=1{,}1$.
|||
```python chico
import numpy as np
np.set_printoptions(suppress=True)

prob_demanda = [0.3, 0.5, 0.2]
regla = [3, 0, 0, 0]
P_regla = np.zeros((4, 4))
costo = np.zeros(4)

for s in range(4):
    y = s + regla[s]           # unidades al empezar
    costo[s] = regla[s]
    for d in range(3):
        sobran = max(y - d, 0)
        faltan = max(d - y, 0)
        P_regla[s, sobran] += prob_demanda[d]
        costo[s] += prob_demanda[d] * (sobran + 4 * faltan)

print(P_regla)
print("Costo de cada día:", np.round(costo, 2))
```
:::

=== Costo de la regla actual, sumado día por día || ejemplo=Ferretería
:::cols 46 54
El vector $\pi(t)$ tiene la probabilidad de abrir el día $t$ con 0, 1, 2 o 3 unidades. Hoy la bodega está vacía, $\pi(0)=(1;0;0;0)$, y cada día $\pi(t+1)=\pi(t)\,P$.

El costo esperado del día $t$ se multiplica por $0{,}9^t$:
$$t=0:\quad 5{,}1$$
$$t=1:\quad 0{,}9\,(0{,}2\cdot 1{,}1+0{,}5\cdot 1{,}1+0{,}3\cdot 2{,}1)=1{,}26$$

La suma de todos los días da 25,22. Después de muchos días $\pi(t)$ deja de cambiar, y cada día cuesta en promedio 2,335.

Aquí se sumaron 300 días para un solo inventario inicial. El método que sigue da el valor exacto de los cuatro estados con un sistema de ecuaciones, y además mejora la regla.
|||
```python
pi = np.array([1.0, 0.0, 0.0, 0.0])   # bodega vacía
total = 0.0
for t in range(300):
    aporte = 0.9 ** t * (pi @ costo)
    total += aporte
    if t < 2:
        print("Día", t, "aporta", round(aporte, 3))
    pi = pi @ P_regla

print("Costo descontado:", round(total, 3))
print("Costo de un día lejano:", round(pi @ costo, 3))
```

`pi @ costo` multiplica cada probabilidad por el costo de su estado y suma. `pi @ P_regla` da las probabilidades del día siguiente.
:::
??? **Minuto 7.** La fila 0 y la fila 3 de la matriz son iguales, porque en los dos casos el día empieza con 3 unidades.

=== La cafetería: enunciado y modelo || paso=1,2,3,4,5,6 || ejemplo=●○○ Cafetería
Una cafetería clasifica cada mes sus ventas como altas (A) o bajas (B). Al comienzo del mes decide si hace publicidad (P) o no (N). La publicidad cuesta 3 millones y aumenta la probabilidad de tener ventas altas el mes siguiente. El negocio no tiene fecha de cierre y descuenta el futuro con 0,9 por mes. ¿En qué meses conviene la publicidad?

:::cols 44 56
| Ventas | Decisión | Utilidad | Altas el mes siguiente |
|---|---|---|---|
| A | N | 8 | 0,6 |
| A | P | $8-3=5$ | 0,9 |
| B | N | 3 | 0,2 |
| B | P | $3-3=0$ | 0,7 |
|||
| | Elemento | En la cafetería |
|---|---|---|
| {1} | Épocas | los meses $t=0,1,2,\dots$ |
| {2} | Estados | $\mathcal S=\{A,B\}$ |
| {3} | Decisiones | $\mathcal A(s)=\{\text N,\text P\}$ en los dos estados |
| {4} | Retornos $r(s,a)$ | la utilidad del mes, en millones |
| {5} | Transiciones | $P(A\mid s,a)$ de la tabla y $P(B\mid s,a)=1-P(A\mid s,a)$ |
| {6} | Descuento | $\gamma=0{,}9$ |
:::

La cafetería tiene dos estados y dos decisiones, y sirve para hacer a mano todo el procedimiento. En la ferretería el mismo procedimiento se aplica con cuatro estados.
??? **Minuto 10.** Pida una respuesta rápida: ¿publicidad con ventas altas, con ventas bajas, siempre o nunca?

=== Retornos, transiciones y descuento de la cafetería || paso=2,3,4,5,6 || ejemplo=●○○ Cafetería
:::cols 44 56
{2} {3} Cada estado y cada decisión es una posición.

{4} La segunda columna de la tabla de retornos es la primera menos 3.
$$r=\ \begin{array}{c|cc} & \text N & \text P\\ \hline A&8&5\\ B&3&0\end{array}$$

{5} Hay una matriz por decisión. La fila es el mes actual y la columna, el siguiente. Con publicidad y ventas bajas, la casilla de B es $1-0{,}7=0{,}3$.
$$P^{\text N}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}6&0{,}4\\ B&0{,}2&0{,}8\end{array}\quad P^{\text P}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}9&0{,}1\\ B&0{,}7&0{,}3\end{array}$$

{6} $\gamma=0{,}9$.
|||
```python chico
ventas = ["A", "B"]                                 #@2
ALTAS, BAJAS = 0, 1                                 #@2
opciones = ["N", "P"]                               #@3
NO, PUB = 0, 1                                      #@3

r_cafe = np.array([[8.0, 8.0 - 3.0],                #@4
                   [3.0, 3.0 - 3.0]])               #@4
pasa_a_altas = np.array([[0.6, 0.9],    # desde A: N, P
                         [0.2, 0.7]])   # desde B: N, P
P_cafe = []
for a in range(2):
    matriz = np.zeros((2, 2))
    for s in range(2):
        matriz[s, ALTAS] = pasa_a_altas[s, a]       #@5
        matriz[s, BAJAS] = 1 - pasa_a_altas[s, a]   #@5
    P_cafe.append(matriz)

gamma = 0.9                                         #@6

print("Con publicidad:")
print(P_cafe[PUB])
```
:::

=== La política escoge una fila de cada matriz || paso=7 || ejemplo=●○○ Cafetería
:::cols 44 56
Una política es un vector con la decisión de cada estado. El método la evalúa, es decir, calcula cuánto vale, y después la mejora. Se empieza con no hacer publicidad nunca, $\pi_0=(\text N,\ \text N)$.

Con la política fija queda una cadena de Markov con matriz $P^\pi$ y un retorno por estado $r^\pi$.

{a} Para cada estado se lee su decisión, $a=\pi(s)$.

{b} La fila $s$ de $P^\pi$ es la fila $s$ de la matriz $P^{a}$.

{c} La posición $s$ de $r^\pi$ es $r(s,a)$.

| $s$ | $\pi_0(s)$ | Fila de $P^{\pi_0}$ | $r^{\pi_0}(s)$ |
|---|---|---|---|
| A | N | fila A de $P^{\text N}$: $(0{,}6;\ 0{,}4)$ | 8 |
| B | N | fila B de $P^{\text N}$: $(0{,}2;\ 0{,}8)$ | 3 |
|||
```python
politica = [NO, NO]
P_pi = np.zeros((2, 2))
r_pi = np.zeros(2)

for s in range(2):
    a = politica[s]              #@a
    P_pi[s] = P_cafe[a][s]       #@b
    r_pi[s] = r_cafe[s, a]       #@c
    print("fila", ventas[s], "| decisión", opciones[a],
          "| P_pi =", P_pi[s], "| r_pi =", r_pi[s])
```

`P_cafe[a]` es la matriz de la decisión y `P_cafe[a][s]`, su fila `s`. Asignarla a `P_pi[s]` copia los dos números de una vez.
:::
??? **Minuto 16.** Pregunta: ¿qué fila se copiaría para B si la política fuera (N, P)? La fila B de $P^{\text P}$, (0,7; 0,3).

=== De las ecuaciones a la matriz del sistema || paso=7 || ejemplo=●○○ Cafetería
:::cols 46 54
El valor $V(s)$ de una política es el retorno de este mes más 0,9 por el valor promedio del mes siguiente. Hay una ecuación por estado.
$$V(A)=8+0{,}9\,[0{,}6\,V(A)+0{,}4\,V(B)]$$
$$V(B)=3+0{,}9\,[0{,}2\,V(A)+0{,}8\,V(B)]$$

{d} Se pasan las incógnitas a la izquierda. En la primera, $V(A)$ queda con $1-0{,}54$ y $V(B)$, con $-0{,}36$.
$$\begin{aligned}0{,}46\,V(A)-0{,}36\,V(B)&=8\\ -0{,}18\,V(A)+0{,}28\,V(B)&=3\end{aligned}$$

El coeficiente de la fila $s$ y la columna $s'$ es $-\gamma P^\pi(s,s')$, más 1 en la diagonal. Con matrices, es
$$(I-\gamma P^\pi)\,V=r^\pi$$
|||
```python
sistema = np.eye(2)                               #@d
for s in range(2):
    for s2 in range(2):
        sistema[s, s2] -= gamma * P_pi[s, s2]     #@d

print("Con ciclos:")
print(sistema)

print("En una línea:")
print(np.eye(2) - gamma * P_pi)                   #@d
```

`np.eye(2)` es la matriz identidad $I$, con unos en la diagonal. A cada casilla se le resta $\gamma P^\pi(s,s')$. Las dos formas dan los mismos coeficientes.
:::
??? Haga en el tablero el paso $V(A)-0{,}54\,V(A)=0{,}46\,V(A)$. Error frecuente: escribir $1-0{,}36$ fuera de la diagonal.

=== Solución del sistema de dos ecuaciones || paso=7 || ejemplo=●○○ Cafetería
:::cols 46 54
{e} El determinante es $0{,}46\cdot 0{,}28-0{,}36\cdot 0{,}18=0{,}064$, y

$$V(A)=\frac{8\cdot 0{,}28+0{,}36\cdot 3}{0{,}064}=\frac{3{,}32}{0{,}064}=51{,}875$$
$$V(B)=\frac{0{,}46\cdot 3+0{,}18\cdot 8}{0{,}064}=\frac{2{,}82}{0{,}064}=44{,}0625$$

Si nunca se hace publicidad y hoy las ventas están altas, todos los meses que siguen valen hoy 51,875 millones.

Los valores cumplen la ecuación de A:
$$8+0{,}9\,[0{,}6\cdot 51{,}875+0{,}4\cdot 44{,}0625]=51{,}875$$

La última línea del código comprueba las dos ecuaciones. Al multiplicar la matriz por $V$ se recuperan los retornos 8 y 3.
|||
```python
V = np.linalg.solve(sistema, r_pi)       #@e

for s in range(2):
    print("V(", ventas[s], ") =", round(V[s], 4))

print("Comprobación:", np.round(sistema @ V, 4))
```

`np.linalg.solve(M, b)` devuelve el vector $x$ que cumple $Mx=b$. Recibe primero la matriz y después el lado derecho.
:::

=== Mejora de la política con los valores calculados || paso=7 || ejemplo=●○○ Cafetería
:::cols 50 50
{f} Se calcula cuánto vale tomar hoy la decisión $a$ y seguir después con la política evaluada:
$$Q(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)\,V(s')$$

La suma es el futuro promedio. Para A y N es $0{,}6\cdot 51{,}875+0{,}4\cdot 44{,}0625=48{,}75$.

| $s$ | $a$ | $r+0{,}9\cdot\text{futuro}$ | $Q$ |
|---|---|---|---|
| A | N | $8+0{,}9\cdot 48{,}75$ | **51,875** |
| A | P | $5+0{,}9\cdot 51{,}0938$ | 50,9844 |
| B | N | $3+0{,}9\cdot 45{,}625$ | 44,0625 |
| B | P | $0+0{,}9\cdot 49{,}5313$ | **44,5781** |

Con ventas bajas, la publicidad gana 0,5156 millones. La política nueva es $\pi_1=(\text N,\ \text P)$.
|||
```python
def valor_decision(P, r, gamma, V, s, a):
    futuro = 0.0
    for s2 in range(len(V)):             #@f
        futuro += P[a][s, s2] * V[s2]    #@f
    return r[s, a] + gamma * futuro      #@f

for s in range(2):
    for a in range(2):
        q = valor_decision(P_cafe, r_cafe,    #@f
                           gamma, V, s, a)    #@f
        print("Q(", ventas[s], ",", opciones[a],
              ") =", round(q, 4))
```
:::

=== Segunda evaluación: cambia una fila del sistema || paso=7 || ejemplo=●○○ Cafetería
:::cols 46 54
{a} {b} {c} La política es $\pi_1=(\text N,\ \text P)$. La fila A no cambia. La fila B viene ahora de $P^{\text P}$ y su retorno es 0.

| $s$ | $\pi_1(s)$ | Fila de $P^{\pi_1}$ | $r^{\pi_1}(s)$ |
|---|---|---|---|
| A | N | $(0{,}6;\ 0{,}4)$, de $P^{\text N}$ | 8 |
| B | P | $(0{,}7;\ 0{,}3)$, de $P^{\text P}$ | 0 |

{d} El sistema que resulta es
$$\begin{aligned}0{,}46\,V(A)-0{,}36\,V(B)&=8\\ -0{,}63\,V(A)+0{,}73\,V(B)&=0\end{aligned}$$

{e} El determinante es 0,109, y
$$V(A)=\frac{5{,}84}{0{,}109}=53{,}5780,\quad V(B)=\frac{5{,}04}{0{,}109}=46{,}2385$$
|||
```python
politica = [NO, PUB]

for s in range(2):
    a = politica[s]                          #@a
    P_pi[s] = P_cafe[a][s]                   #@b
    r_pi[s] = r_cafe[s, a]                   #@c

sistema = np.eye(2) - gamma * P_pi           #@d
V = np.linalg.solve(sistema, r_pi)           #@e

print(sistema)
print("V =", np.round(V, 4))
```

El valor sube 1,70 millones en A y 2,18 en B.
:::

=== Segunda mejora: ninguna decisión cambia || paso=7,8 || ejemplo=●○○ Cafetería
:::cols 50 50
{f} Se repite la comparación con $V=(53{,}5780;\ 46{,}2385)$.

| $s$ | $a$ | Cuenta | $Q$ |
|---|---|---|---|
| A | N | $8+0{,}9\cdot 50{,}6422$ | **53,5780** |
| A | P | $5+0{,}9\cdot 52{,}8440$ | 52,5596 |
| B | N | $3+0{,}9\cdot 47{,}7064$ | 45,9358 |
| B | P | $0+0{,}9\cdot 51{,}3761$ | **46,2385** |

{g} La política que resulta es otra vez $(\text N,\ \text P)$. El método se detiene. Como ninguna decisión mejora con estos valores, no hay una política mejor.
|||
```python
for s in range(2):
    for a in range(2):
        q = valor_decision(P_cafe, r_cafe,    #@f
                           gamma, V, s, a)    #@f
        print("Q(", ventas[s], ",", opciones[a],
              ") =", round(q, 4))
```

{8} La política óptima hace publicidad solo cuando las ventas están bajas. Con ventas altas ya hay 0,6 de seguir así y la publicidad agrega 0,3. Con ventas bajas agrega 0,5 y alcanza a pagar los 3 millones.

Se resolvieron dos sistemas de dos ecuaciones y el valor obtenido es exacto.
:::
??? **Minuto 36.** Pregunta: ¿cuántas políticas quedaron sin evaluar? Dos de las cuatro.

=== La ferretería: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●○ Ferretería
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «al abrir», todos los días | $t=0,1,2,\dots$ |
| {2} | «se mira el inventario»; «espacio para 3» | $\mathcal S=\{0,1,2,3\}$ |
| {3} | «cuántas unidades pedir», sin pasar de la capacidad | $\mathcal A(s)=\{0,1,\dots,3-s\}$ |
| {4} | 1 por unidad pedida, 1 por sobrante, 4 por venta perdida | $r(s,a)=-\big(a+L(s+a)\big)$ |
| {5} | «el pedido llega antes de atender» y se vende lo que haya | $s'=\max(s+a-D,\ 0)$ |
| {6} | «se descuenta con 0,9 por día» | $\gamma=0{,}9$ |

$L(y)$ es el costo esperado de sobrantes y ventas perdidas cuando el día empieza con $y=s+a$ unidades.

Respecto a la cafetería hay dos dificultades nuevas. El número de decisiones factibles depende del estado, y los retornos y las transiciones se calculan a partir de la demanda.

=== Costo esperado del día y retornos de la ferretería || paso=2,3,4,6 || ejemplo=●●○ Ferretería
:::cols 44 56
{4} Para cada $y$ se promedia sobre la demanda:

| $y$ | $L(y)$ |
|---|---|
| 0 | $4\,(0{,}5\cdot 1+0{,}2\cdot 2)=3{,}6$ |
| 1 | $0{,}3\cdot 1+4\cdot 0{,}2\cdot 1=1{,}1$ |
| 2 | $0{,}3\cdot 2+0{,}5\cdot 1=1{,}1$ |
| 3 | $0{,}3\cdot 3+0{,}5\cdot 2+0{,}2\cdot 1=2{,}1$ |

Por ejemplo, $r(0,3)=-(3+2{,}1)=-5{,}1$.

{3} `range(4 - s)` recorre los pedidos factibles, de 0 a $3-s$, y las otras casillas quedan en `np.nan` («no es un número»).

{6} $\gamma=0{,}9$ por día.
|||
```python
gamma = 0.9                                          #@6

def costo_dia(y):
    total = 0.0
    for d in range(3):
        sobran = max(y - d, 0)                       #@4
        faltan = max(d - y, 0)                       #@4
        total += prob_demanda[d] * (sobran           #@4
                                    + 4 * faltan)    #@4
    return total

r_fer = np.full((4, 4), np.nan)
for s in range(4):                                   #@2
    for a in range(4 - s):                           #@3
        r_fer[s, a] = -(a + costo_dia(s + a))        #@4

print(np.round(r_fer, 2))
```
:::
??? Error frecuente: olvidar el signo. Los costos entran negativos y el algoritmo maximiza.

=== Transiciones de la ferretería || paso=5 || ejemplo=●●○ Ferretería
:::cols 44 56
{5} El inventario siguiente depende solo de $y=s+a$, las unidades con las que empieza el día.

| $y$ | $s'=0$ | $1$ | $2$ | $3$ |
|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 |
| 1 | $0{,}5+0{,}2$ | 0,3 | 0 | 0 |
| 2 | 0,2 | 0,5 | 0,3 | 0 |
| 3 | 0 | 0,2 | 0,5 | 0,3 |

La fila $s$ de $P^a$ es la fila $y=s+a$ de esta tabla. Pedir 2 con 0 unidades y pedir 1 con 1 unidad llevan a la misma fila.

Las filas no factibles llevan un 1 en la diagonal para que sumen uno. El método nunca las usa.
|||
```python chico
P_fer = []
for a in range(4):
    matriz = np.eye(4)
    for s in range(4 - a):               # s + a <= 3
        matriz[s] = 0.0
        for d in range(3):
            siguiente = max(s + a - d, 0)            #@5
            matriz[s, siguiente] += prob_demanda[d]  #@5
    P_fer.append(matriz)

print("Pedir 0:")
print(P_fer[0])
print("Pedir 1:")
print(P_fer[1])
```
:::

=== La regla actual como cadena de Markov, fila por fila || paso=7 || ejemplo=●●○ Ferretería
:::cols 44 56
La regla actual es $\pi_0=(3,0,0,0)$.

{a} En cada estado se lee el pedido. {b} El pedido dice de qué matriz se copia la fila. {c} También dice qué casilla de la tabla de retornos se toma.

| $s$ | $\pi_0(s)$ | Se copia | Fila de $P^{\pi_0}$ | $r^{\pi_0}$ |
|---|---|---|---|---|
| 0 | 3 | $P^{3}$, fila 0 | 0; 0,2; 0,5; 0,3 | −5,1 |
| 1 | 0 | $P^{0}$, fila 1 | 0,7; 0,3; 0; 0 | −1,1 |
| 2 | 0 | $P^{0}$, fila 2 | 0,2; 0,5; 0,3; 0 | −1,1 |
| 3 | 0 | $P^{0}$, fila 3 | 0; 0,2; 0,5; 0,3 | −2,1 |

Las cuatro filas forman la misma matriz que se armó en la lámina 3 con la regla fija.
|||
```python
politica = [3, 0, 0, 0]
P_pi = np.zeros((4, 4))
r_pi = np.zeros(4)

for s in range(4):
    a = politica[s]                               #@a
    P_pi[s] = P_fer[a][s]                         #@b
    r_pi[s] = r_fer[s, a]                         #@c
    print("fila", s, "<- P_fer[" + str(a) + "]["
          + str(s) + "] =", P_pi[s],
          "| r =", round(r_pi[s], 2))
```

La forma es la misma de la cafetería. Solo cambian el número de estados y los datos.
:::
??? **Minuto 47.** Pida que un estudiante dicte las filas de la política (2, 1, 0, 0) mirando `P_fer`.

=== El sistema de cuatro ecuaciones de la regla actual || paso=7 || ejemplo=●●○ Ferretería
:::cols 50 50
La ecuación del estado 1 es $V(1)=-1{,}1+0{,}9\,[0{,}7\,V(0)+0{,}3\,V(1)]$.

{d} Al pasar las incógnitas a la izquierda, $V(0)$ queda con $-0{,}9\cdot 0{,}7=-0{,}63$ y $V(1)$, con $1-0{,}9\cdot 0{,}3=0{,}73$. Con las cuatro ecuaciones resulta

$$\begin{bmatrix}1&{-}0{,}18&{-}0{,}45&{-}0{,}27\\ {-}0{,}63&0{,}73&0&0\\ {-}0{,}18&{-}0{,}45&0{,}73&0\\ 0&{-}0{,}18&{-}0{,}45&0{,}73\end{bmatrix}\begin{bmatrix}V(0)\\V(1)\\V(2)\\V(3)\end{bmatrix}=\begin{bmatrix}{-}5{,}1\\{-}1{,}1\\{-}1{,}1\\{-}2{,}1\end{bmatrix}$$

Cada fila de la matriz suma $1-0{,}9=0{,}1$, porque las probabilidades de la fila suman uno. Sirve para revisar el sistema antes de resolverlo.
|||
```python
sistema = np.eye(4)                               #@d
for s in range(4):
    for s2 in range(4):
        sistema[s, s2] -= gamma * P_pi[s, s2]     #@d
    print("fila", s, np.round(sistema[s], 2),
          "| lado derecho", round(r_pi[s], 2))

print("Suma de cada fila:",
      np.round(sistema.sum(axis=1), 2))

iguales = np.allclose(sistema,
                      np.eye(4) - gamma * P_pi)   #@d
print("¿Igual a I - gamma P_pi?", iguales)
```
:::
??? En la fila 0 la diagonal es 1, porque con 3 unidades nunca se amanece con la bodega vacía. **Minuto 52.**

=== Evaluación de una política en una función || paso=7 || ejemplo=●●○ Ferretería
:::cols 42 58
{a} {b} {c} La primera función arma $P^\pi$ y $r^\pi$ fila por fila.

{d} {e} La segunda arma $I-\gamma P^\pi$ y resuelve el sistema.

Para la regla actual,
$$V^{\pi_0}=(-25{,}22;\ {-}23{,}27;\ {-}22{,}07;\ {-}22{,}22)$$

El 25,22 de la bodega vacía es el costo que se sumó día por día en la lámina 4.

La ecuación del estado 0 se cumple:
$$0{,}2\,({-}23{,}27)+0{,}5\,({-}22{,}07)+0{,}3\,({-}22{,}22)=-22{,}36$$
$$-5{,}1+0{,}9\,({-}22{,}36)=-25{,}22$$
|||
```python
def cadena_de_politica(P, r, politica):
    n = len(politica)
    P_pi = np.zeros((n, n))
    r_pi = np.zeros(n)
    for s in range(n):
        a = politica[s]                          #@a
        P_pi[s] = P[a][s]                        #@b
        r_pi[s] = r[s, a]                        #@c
    return P_pi, r_pi

def evaluar_politica(P, r, gamma, politica):
    P_pi, r_pi = cadena_de_politica(P, r, politica)
    sistema = np.eye(len(r_pi)) - gamma * P_pi   #@d
    return np.linalg.solve(sistema, r_pi)        #@e

V_0 = evaluar_politica(P_fer, r_fer, gamma,
                       [3, 0, 0, 0])
print("V =", np.round(V_0, 4))
```
:::

=== Primera mejora de la regla de pedido || paso=7 || ejemplo=●●○ Ferretería
:::cols 48 52
{f} Con esos valores se prueban los 10 pedidos factibles. Por ejemplo, pedir 2 con la bodega vacía:
$$0{,}2\,({-}25{,}222)+0{,}5\,({-}23{,}274)+0{,}3\,({-}22{,}073)=-23{,}303$$
$$-3{,}1+0{,}9\,({-}23{,}303)=-24{,}073$$

| $s$ | $a=0$ | $a=1$ | $a=2$ | $a=3$ |
|---|---|---|---|---|
| 0 | −26,300 | −24,274 | **−24,073** | −25,222 |
| 1 | −23,274 | **−23,073** | −24,222 | – |
| 2 | **−22,073** | −23,222 | – | – |
| 3 | **−22,222** | – | – | – |

La política nueva es $\pi_1=(2,1,0,0)$, es decir, pedir hasta tener 2. La demanda nunca pasa de 2, así que la tercera unidad siempre sobraba el primer día.
|||
```python chico
def tabla_Q(P, r, gamma, V):
    S, A = r.shape
    Q = np.full((S, A), np.nan)
    for s in range(S):                              #@f
        for a in range(A):                          #@f
            if not np.isnan(r[s, a]):               #@f
                Q[s, a] = valor_decision(P, r,      #@f
                                         gamma,     #@f
                                         V, s, a)   #@f
    return Q

Q = tabla_Q(P_fer, r_fer, gamma, V_0)
print(np.round(Q, 3))
for s in range(4):
    print("Con", s, "unidades pedir",
          np.nanargmax(Q[s]))
```
:::

=== Iteración de política: del algoritmo a la función || paso=7
:::cols 40 60
**Datos.** $P$, $r$, $\gamma$ y una política inicial.

{e} Evaluar la política, es decir, resolver $(I-\gamma P^\pi)V=r^\pi$.

{f} Calcular $Q(s,a)$ con ese $V$ y escoger la mejor decisión de cada estado. Si la decisión actual empata con la mejor, se conserva.

{g} Si ninguna decisión cambió, entregar la política y su valor. Si alguna cambió, volver a {e}.

La tolerancia `1e-10` evita que un error de redondeo del computador se tome como una mejora.

El método siempre termina, porque hay un número finito de políticas y ninguna se repite.
|||
```python
def iteracion_politica(P, r, gamma, inicial):
    politica = np.array(inicial)
    pasos = []

    while True:
        V = evaluar_politica(P, r, gamma, politica)  #@e
        pasos.append((politica, V))

        Q = tabla_Q(P, r, gamma, V)                  #@f
        nueva = politica.copy()
        for s in range(len(V)):                      #@f
            mejor = np.nanargmax(Q[s])               #@f
            actual = politica[s]                     #@f
            if Q[s, mejor] > Q[s, actual] + 1e-10:   #@f
                nueva[s] = mejor                     #@f

        if np.array_equal(nueva, politica):          #@g
            return politica, V, pasos                #@g
        politica = nueva                             #@g
```
:::
??? `pasos` guarda cada política con su valor para compararla con las cuentas a mano. Sin `.copy()`, `nueva` y `politica` serían el mismo vector.

=== Segunda iteración: pedir hasta tener 2 || paso=7 || ejemplo=●●○ Ferretería
:::cols 50 50
{e} Con $\pi_1=(2,1,0,0)$ los estados 0, 1 y 2 empiezan el día con 2 unidades. Sus filas son iguales, $(0{,}2;\ 0{,}5;\ 0{,}3;\ 0)$, y solo se diferencian en lo que piden:
$$V(0)=V(1)-1\qquad V(2)=V(1)+1$$
$$V(1)=-2{,}1+0{,}9\,[V(1)+0{,}1]=-2{,}01+0{,}9\,V(1)$$
de donde $V(1)=-2{,}01/0{,}1=-20{,}1$.

{f} La mejora vuelve a cambiar dos decisiones.

| $s$ | $a=0$ | $a=1$ | $a=2$ | $a=3$ |
|---|---|---|---|---|
| 0 | −22,590 | **−20,820** | −21,100 | −22,607 |
| 1 | **−19,820** | −20,100 | −21,607 | – |
| 2 | **−19,100** | −20,607 | – | – |
| 3 | **−19,607** | – | – | – |
|||
```python chico
pol_1 = [2, 1, 0, 0]
P_pi, r_pi = cadena_de_politica(P_fer, r_fer, pol_1)
print(P_pi)

V_1 = evaluar_politica(P_fer, r_fer, gamma, pol_1)   #@e
print("V =", np.round(V_1, 4))

print(np.round(tabla_Q(P_fer, r_fer, gamma,          #@f
                       V_1), 3))                     #@f
```

El valor subió en los cuatro estados. La política nueva es $\pi_2=(1,0,0,0)$, pedir una sola unidad cuando la bodega está vacía.
:::
??? El 0,1 del corchete es $0{,}2\cdot(-1)+0{,}3\cdot(+1)$. **Minuto 63.**

=== Tercera iteración: la política se repite || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 50 50
{e} Los estados 0 y 1 empiezan el día con 1 unidad, y $V(0)=V(1)-1$:
$$V(1)=-1{,}1+0{,}9\,[V(1)-0{,}7]=-1{,}73+0{,}9\,V(1)$$
de donde $V(1)=-1{,}73/0{,}1=-17{,}3$.

{f} En las cuatro filas gana la decisión que ya se tenía.

| $s$ | $a=0$ | $a=1$ | $a=2$ | $a=3$ |
|---|---|---|---|---|
| 0 | −20,070 | **−18,300** | −18,684 | −20,427 |
| 1 | **−17,300** | −17,684 | −19,427 | – |
| 2 | **−16,684** | −18,427 | – | – |
| 3 | **−17,427** | – | – | – |

{g} {8} El método termina con $\pi^*=(1,0,0,0)$.
|||
```python chico
pol_fer, V_fer, pasos = iteracion_politica(
    P_fer, r_fer, gamma, [3, 0, 0, 0])

for k in range(len(pasos)):
    politica_k, V_k = pasos[k]
    print(politica_k, "V =", np.round(V_k, 3))

print("Óptima:", pol_fer)                    #@8
print("Q:")
print(np.round(tabla_Q(P_fer, r_fer, gamma,  #@f
                       V_fer), 3))           #@f
```

La función recorre las tres políticas que se calcularon a mano y se detiene en la tercera.
:::

=== Ejercicio: empezar con la política de no pedir nunca || ejemplo=●●○ Ferretería
:::cols 44 56
Se parte de $\pi_0=(0,0,0,0)$. La bodega se vacía y después se pierden todas las ventas.

1. Escriba las filas 0 y 1 de $P^{\pi_0}$ y los valores $r^{\pi_0}(0)$ y $r^{\pi_0}(1)$. Use las tablas de $L(y)$ y de transiciones.
2. Escriba las ecuaciones de $V(0)$ y $V(1)$ con las incógnitas a la izquierda.
3. Calcule $V(0)$ y después $V(1)$.
4. ¿Llegará el método a la misma política óptima?

|||
<details>
<summary>Respuesta (tecla R)</summary>

Filas $(1;0;0;0)$ y $(0{,}7;0{,}3;0;0)$; retornos $-3{,}6$ y $-1{,}1$.
$$0{,}1\,V(0)=-3{,}6,\quad V(0)=-36$$
$$0{,}73\,V(1)=-1{,}1+0{,}63\,({-}36),\quad V(1)=-32{,}575$$

```python chico
P_pi, r_pi = cadena_de_politica(
    P_fer, r_fer, [0, 0, 0, 0])
sistema = np.eye(4) - gamma * P_pi                #@d
print(np.round(sistema[0], 2), round(r_pi[0], 2))
print(np.round(sistema[1], 2), round(r_pi[1], 2))

pol, V, pasos = iteracion_politica(
    P_fer, r_fer, gamma, [0, 0, 0, 0])
for politica_k, V_k in pasos:
    print(politica_k, np.round(V_k, 3))
```

Llega a la misma, después de pasar por $(2,1,0,0)$.

</details>
:::
??? **Minuto 67.** Cinco minutos en parejas. Error frecuente: olvidar el 1 de la diagonal y escribir $-0{,}9\,V(0)=-3{,}6$.

=== Un transformador que se desgasta || ejemplo=●●● Transformador
:::cols 54 46
Una empresa de energía revisa cada mes un transformador, que puede estar nuevo (0), con desgaste leve (1), con desgaste alto (2) o fallado (3).

Si opera (O), deja 10, 8 o 5 millones según el desgaste, y puede empeorar. El mantenimiento preventivo (M) cuesta 4 millones, lo saca de servicio ese mes y lo devuelve al estado nuevo.

Si falla, la única opción es repararlo. La reparación cuesta 15 millones, toma el mes y también lo deja nuevo. Se descuenta con $\gamma=0{,}9$ por mes.

¿En qué estados conviene el mantenimiento? ¿Cambia la respuesta si cambian su costo o el descuento?
|||
| Hoy | Probabilidades si opera |
|---|---|
| 0 | sigue en 0 con 0,8; pasa a 1 con 0,2 |
| 1 | sigue en 1 con 0,6; pasa a 2 con 0,3; falla con 0,1 |
| 2 | sigue en 2 con 0,5; falla con 0,5 |

| Estado | nuevo | leve | alto |
|---|---|---|---|
| Su decisión | | | |
:::

La dificultad nueva es que el problema se resuelve muchas veces con datos distintos. Por eso el modelo se escribe como una función que recibe el costo del mantenimiento.
??? **Minuto 72.** Pida la decisión en cada estado y el costo desde el que dejarían de hacer mantenimiento.

=== El modelo del transformador como función del costo || paso=1,2,3,4,5,6 || ejemplo=●●● Transformador
:::cols 44 56
{1} {2} Cada mes se observa $s\in\{0,1,2,3\}$.

{3} $\mathcal A(s)=\{\text O,\text M\}$ si $s\le 2$, y $\mathcal A(3)=\{\text M\}$, que ahí es la reparación.

{4} Si el mantenimiento cuesta $c$,
$$r=\ \begin{array}{c|cc} & \text O&\text M\\ \hline 0&10&{-}c\\ 1&8&{-}c\\ 2&5&{-}c\\ 3&-&{-}15\end{array}\qquad P^{\text O}=\ \begin{array}{c|cccc} & 0&1&2&3\\ \hline 0&0{,}8&0{,}2&0&0\\ 1&0&0{,}6&0{,}3&0{,}1\\ 2&0&0&0{,}5&0{,}5\\ 3&-&-&-&-\end{array}$$

{5} La fila de cada estado sale de la tabla del enunciado. Con desgaste leve es $(0;\ 0{,}6;\ 0{,}3;\ 0{,}1)$. Con M siempre se vuelve al estado 0, y la primera columna de $P^{\text M}$ es de unos.

{6} $\gamma=0{,}9$. La última línea arma el modelo con $c=4$.
|||
```python
decisiones = ["O", "M"]                       #@3
OPERAR, MANT = 0, 1                           #@3
gamma = 0.9                                   #@6

def modelo_transformador(c):
    r = np.array([
        [10.0,     -c],                       #@4
        [ 8.0,     -c],                       #@4
        [ 5.0,     -c],                       #@4
        [np.nan, -15.0],                      #@4
    ])
    P_operar = np.array([
        [0.8, 0.2, 0.0, 0.0],                 #@5
        [0.0, 0.6, 0.3, 0.1],                 #@5
        [0.0, 0.0, 0.5, 0.5],                 #@5
        [0.0, 0.0, 0.0, 1.0],    # no factible
    ])
    P_mant = np.zeros((4, 4))
    P_mant[:, 0] = 1.0                        #@5
    return [P_operar, P_mant], r

P_tra, r_tra = modelo_transformador(4.0)
```
:::

=== Iteración de política en el transformador || paso=7,8 || ejemplo=●●● Transformador
:::cols 46 54
Se empieza con operar hasta que falle, $\pi_0=(\text O,\text O,\text O,\text M)$. Las filas 0, 1 y 2 vienen de $P^{\text O}$ y la 3, de $P^{\text M}$.

| $s$ | {d} Ecuación con las incógnitas a la izquierda |
|---|---|
| 0 | $0{,}28\,V(0)-0{,}18\,V(1)=10$ |
| 1 | $0{,}46\,V(1)-0{,}27\,V(2)-0{,}09\,V(3)=8$ |
| 2 | $0{,}55\,V(2)-0{,}45\,V(3)=5$ |
| 3 | $-0{,}90\,V(0)+V(3)=-15$ |

{f} La primera mejora pasa a mantenimiento en 1 y en 2. Al evaluar de nuevo, con desgaste leve operar vale 67,11 y el mantenimiento 66,78, y se vuelve a operar. La tercera evaluación ya no cambia nada.

{8} Conviene el mantenimiento solo con desgaste alto. Un transformador nuevo vale 79,49 millones, 7,55 más que si se opera hasta que falle.
|||
```python chico
pol_0 = [OPERAR, OPERAR, OPERAR, MANT]
P_pi, r_pi = cadena_de_politica(P_tra, r_tra, pol_0)
print(np.round(np.eye(4) - gamma * P_pi, 2))      #@d

pol_tra, V_tra, pasos = iteracion_politica(       #@f
    P_tra, r_tra, gamma, pol_0)                   #@f

for politica_k, V_k in pasos:
    Q = tabla_Q(P_tra, r_tra, gamma, V_k)
    print(politica_k, "V =", np.round(V_k, 2))
    print("   desgaste leve: O", round(Q[1, OPERAR], 2),
          "M", round(Q[1, MANT], 2))
```

En la salida, 0 es operar y 1 es mantenimiento.
:::
??? **Minuto 78.** El valor de un transformador nuevo sube siempre, 71,94, 78,64 y 79,49, aunque la decisión con desgaste leve cambie y vuelva.

=== Cambio de la política con el costo del mantenimiento || paso=4,8 || ejemplo=●●● Transformador
:::cols 50 50
```python chico
def letras(politica):
    texto = ""
    for a in politica:
        texto += decisiones[a]
    return texto

anterior = ""
costos = np.arange(0, 20.01, 0.01)
valor_nuevo = []
for costo_m in costos:
    P_m, r_m = modelo_transformador(costo_m)   #@4
    pol, V, pasos = iteracion_politica(        #@8
        P_m, r_m, gamma, pol_0)                #@8
    valor_nuevo.append(V[0])
    if letras(pol) != anterior:
        anterior = letras(pol)
        print("Desde", round(costo_m, 2), anterior)
```

{8} El mantenimiento conviene desde el desgaste leve si cuesta menos de 2,99, y solo con desgaste alto hasta 14,95. Si cuesta más, no conviene.
|||
```python oculto alt="Valor de un transformador nuevo según el costo del mantenimiento, con los dos costos en los que cambia la política"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.2, 4.4))
eje.plot(costos, valor_nuevo, color=AZUL)
for c in (2.99, 14.96):
    eje.axvline(c, color=GRIS, linewidth=1, linestyle="--")
eje.plot([4], [V_tra[0]], "o", color=VINO)
eje.text(4.4, V_tra[0] + 0.25, "costo de 4: 79,49", color=VINO)
eje.text(1.5, 70.3, "desde\nleve", ha="center", color=GRIS); eje.text(9, 70.3, "solo con\ndesgaste alto", ha="center", color=GRIS); eje.text(17.6, 70.3, "nunca", ha="center", color=GRIS)
eje.text(17.6, 72.4, "71,94", ha="center", color=AZUL)
eje.set_xlim(0, 20); eje.set_ylim(70, 90); eje.set_xticks([0, 5, 10, 15, 20]); eje.set_yticks([70, 75, 80, 85, 90])
eje.set_xlabel("Costo del mantenimiento (millones)"); eje.set_ylabel("Millones"); eje.set_title("Valor de un transformador nuevo", loc="left", fontsize=12)
```

Con el costo actual de 4, la empresa puede aceptar un aumento hasta cerca de 15 sin cambiar de política. En cambio, una rebaja de poco más de 1 millón ya la cambia.
:::

=== Cambio de la política con el factor de descuento || paso=6,8 || ejemplo=●●● Transformador
:::cols 50 50
La iteración de valor es otro método para el mismo problema. {a} Empieza con $V=0$. {b} Reemplaza cada $V(s)$ por el mayor $Q(s,a)$. {c} Repite hasta que el cambio sea muy pequeño. El umbral garantiza que la política pierda menos de $\varepsilon=0{,}01$ millones.

```python chico
def iteracion_valor(P, r, gamma, epsilon):
    V = np.zeros(len(r))                          #@a
    umbral = epsilon * (1 - gamma) / (2 * gamma)
    cambio = np.inf
    n = 0
    while cambio >= umbral:                       #@c
        Q = tabla_Q(P, r, gamma, V)               #@b
        V_nuevo = np.nanmax(Q, axis=1)            #@b
        cambio = np.max(np.abs(V_nuevo - V))      #@c
        V = V_nuevo
        n += 1
    return n
```

Aquí la función devuelve solo el número de iteraciones, que es lo que se va a comparar.
|||
```python chico
for g in [0.5, 0.7, 0.8, 0.9, 0.95, 0.99]:
    pol, V, pasos = iteracion_politica(           #@8
        P_tra, r_tra, g, pol_0)                   #@6
    n = iteracion_valor(P_tra, r_tra, g, 0.01)
    print("gamma", str(g).ljust(4), letras(pol),
          "| sistemas", len(pasos),
          "| iteraciones de valor", n)
```

{6} {8} Con $\gamma=0{,}95$ o más, el mantenimiento conviene desde el desgaste leve. Se renuncia a la utilidad de un mes para reducir las fallas de los meses siguientes, que ahora pesan más.

La iteración de política siempre resuelve 2 o 3 sistemas. La de valor pasa de 12 a 1188 iteraciones, porque su error baja más despacio con $\gamma$ cercano a 1.
:::

=== Las tres reglas de pedido de la ferretería || paso=8 || ejemplo=Ferretería
:::cols 44 56
| Regla | Costo desde 0 | Costo por día | Días con venta perdida |
|---|---|---|---|
| $(3,0,0,0)$ | 25,22 | 2,335 | 6,3 % |
| $(2,1,0,0)$ | 21,10 | 2,000 | 0 % |
| $(1,0,0,0)$ | **18,30** | **1,800** | 20 % |

{8} La regla actual no es óptima. Pedir una sola unidad con la bodega vacía cuesta 27 % menos en valor descontado y 23 % menos por día.

Con la regla óptima se pierde una venta el 20 % de los días, cuando llegan dos clientes. Sale más barato que guardar una unidad más, porque el modelo no incluye el precio de venta.

El costo por día es el de un día lejano, cuando $\pi(t)$ ya no cambia. Compare estos pedidos con los que escribió al comienzo.
|||
```python
for regla in [[3, 0, 0, 0], [2, 1, 0, 0], [1, 0, 0, 0]]:
    V = evaluar_politica(P_fer, r_fer, gamma, regla)

    P_pi, r_pi = cadena_de_politica(P_fer, r_fer, regla)
    pi = np.ones(4) / 4
    for t in range(300):         # días hasta estabilizar
        pi = pi @ P_pi
    por_dia = -(pi @ r_pi)                            #@8

    perdida = 0.0
    for s in range(4):
        for d in range(3):
            if d > s + regla[s]:
                perdida += pi[s] * prob_demanda[d]

    print(regla, "V(0) =", round(V[0], 3),            #@8
          "| por día", round(por_dia, 3),
          "| pierde", round(perdida, 4))
```
:::
??? **Minuto 87.** Pregunta: ¿qué pasaría si cada venta perdida costara más de 4? La unidad adicional puede convenir. Se cambia el 4 de `costo_dia` y se vuelve a resolver.

=== Del enunciado a la solución en los tres ejemplos || paso=1,2,3,4,5,6,7,8
| | | Cafetería | Ferretería | Transformador |
|---|---|---|---|---|
| {2} | Estado | nivel de ventas | inventario al abrir | desgaste o falla |
| {3} | Decisión | N, P | unidades, hasta $3-s$ | O, M; en falla solo M |
| {4} | Retorno | tabla fija | $-(a+L(s+a))$ | depende del costo de M |
| {5} | Transición | tabla fija | $\max(s+a-D,0)$ | empeora, o vuelve a 0 |
| {6} | Descuento | 0,9 | 0,9 | de 0,5 a 0,99 |
| {7} | Algoritmo | 2 sistemas de 2 ecuaciones | 3 sistemas de 4 | 2 o 3 sistemas de 4 |
| {8} | Solución | publicidad con ventas bajas | pedir 1 con bodega vacía | mantenimiento con desgaste alto |

El método necesita las probabilidades, los retornos, $\gamma<1$ y una política inicial cualquiera. Entrega la política óptima con su valor exacto. Se vuelve costoso con decenas de miles de estados, porque cada evaluación resuelve un sistema con una ecuación por estado.

En la próxima clase se escribe el mismo problema como un programa lineal cuyas variables son los valores $V(s)$, y la cafetería se resuelve sin iterar.
