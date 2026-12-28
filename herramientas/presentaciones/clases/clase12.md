numero: 12
titulo: Iteración de política
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 12. Iteración de política || tipo=portada
Modelos de decisión en el tiempo · Semana 6, segunda clase

Al terminar, usted escribe el sistema de ecuaciones de una política fila por fila, lo resuelve en Python y mejora la política hasta que ninguna decisión cambia.

=== El problema: la regla de pedido de la ferretería || ejemplo=Ferretería
:::cols 54 46
La ferretería tiene espacio para 3 taladros. Al abrir se mira el inventario y se decide cuántas unidades pedir. El pedido llega antes de atender al primer cliente.

Desde la primera clase se usa la misma regla: con la bodega vacía se piden 3 unidades y en los demás casos no se pide nada.

El futuro se descuenta con $\gamma=0{,}9$ por día. ¿Usted cambiaría la regla? Escriba cuántas unidades pediría con cada inventario.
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

=== Costo de la regla actual, sumado día por día || ejemplo=Ferretería
:::cols 44 56
El costo esperado de cada día sale de la distribución del inventario, como en la clase 2, y se multiplica por $0{,}9^t$.

Si hoy la bodega está vacía, se piden 3 unidades. El pedido cuesta 3 y en promedio sobran $0{,}3\cdot 3+0{,}5\cdot 2+0{,}2\cdot 1=2{,}1$ unidades, así que el primer día cuesta 5,1.

La suma descontada da 25,22. A la larga la regla cuesta 2,335 por día, el promedio que se calculó en la clase 4.

Aquí se sumaron 300 días para un solo estado inicial. En esta clase el valor exacto de todos los estados sale de un sistema de ecuaciones.
|||
```python
import numpy as np
np.set_printoptions(suppress=True)

P_regla = np.array([[0.0, 0.2, 0.5, 0.3],
                    [0.7, 0.3, 0.0, 0.0],
                    [0.2, 0.5, 0.3, 0.0],
                    [0.0, 0.2, 0.5, 0.3]])
costo = np.array([5.1, 1.1, 1.1, 2.1])

pi = np.array([1.0, 0.0, 0.0, 0.0])   # bodega vacía
total = 0.0
for t in range(300):
    total += 0.9 ** t * (pi @ costo)
    pi = pi @ P_regla

print("Costo descontado:", round(total, 3))
print("Costo de un día lejano:", round(pi @ costo, 3))
```
:::

=== Dos pasos que se repiten: evaluar y mejorar || paso=7
![La iteración de política en la bicicleta: evaluar, mejorar, volver a evaluar y parar](../../../diagramas/c06_iteracion_politica.svg)

El diagrama resuelve la bicicleta de la clase 11, con $\gamma=0{,}5$, a partir de la política «usar siempre».

- **Evaluar** es calcular cuánto vale la política escogida. En M, $V(M)=1+0{,}5\,V(M)$, de donde $V(M)=2$. En B, $V(B)=22+0{,}25\,V(B)+0{,}25\cdot 2$, de donde $V(B)=30$.
- **Mejorar** es comparar las decisiones con esos valores. En M, usar vale $1+0{,}5\cdot 2=2$ y reparar vale $-8+0{,}5\cdot 30=7$. Se cambia a reparar.

Al evaluar la política nueva se obtiene $(32;\ 8)$ y ninguna decisión cambia. La política es óptima.
??? **Minuto 6.** En la clase 11 los valores se acercaban a (32; 8) sin llegar. Aquí se obtienen exactos en la segunda evaluación.

=== La cafetería y una política escrita como vector || paso=2,3,4,5,6 || ejemplo=●○○ Cafetería
:::cols 44 56
El modelo es el de la clase 11, con ventas altas (A) o bajas (B), sin publicidad (N) o con ella (P).

La iteración de valor necesitó 88 iteraciones para resolverlo, y el valor final fue aproximado.

{3} Una política se escribe como un vector que tiene la decisión de cada estado. Se empieza con no hacer publicidad nunca:
$$\pi_0=(\text N,\ \text N)$$

`politica[ALTAS]` es la decisión con ventas altas y `politica[BAJAS]`, la decisión con ventas bajas.
|||
```python
ventas = ["A", "B"]                      #@2
ALTAS, BAJAS = 0, 1                      #@2
opciones = ["N", "P"]                    #@3
NO, PUB = 0, 1                           #@3

r_cafe = np.array([[8.0, 5.0],           #@4
                   [3.0, 0.0]])          #@4
P_no = np.array([[0.6, 0.4],             #@5
                 [0.2, 0.8]])            #@5
P_pub = np.array([[0.9, 0.1],            #@5
                  [0.7, 0.3]])           #@5
P_cafe = [P_no, P_pub]
gamma = 0.9                              #@6

politica = [NO, NO]                      #@3
for s in range(2):
    print("Ventas", ventas[s], "->",
          opciones[politica[s]])
```
:::

=== La política escoge una fila de cada matriz || paso=7 || ejemplo=●○○ Cafetería
:::cols 44 56
Fijada la decisión de cada estado, queda una cadena de Markov con matriz $P^\pi$ y un retorno por estado $r^\pi$.

{a} Para cada estado se lee su decisión, $a=\pi(s)$.

{b} La fila $s$ de $P^\pi$ es la fila $s$ de la matriz $P^{a}$.

{c} La posición $s$ de $r^\pi$ es $r(s,a)$.

| $s$ | $\pi_0(s)$ | Fila de $P^{\pi_0}$ | $r^{\pi_0}(s)$ |
|---|---|---|---|
| A | N | fila A de $P^{\text N}$: $(0{,}6;\ 0{,}4)$ | 8 |
| B | N | fila B de $P^{\text N}$: $(0{,}2;\ 0{,}8)$ | 3 |
|||
```python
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
??? **Minuto 14.** Pregunta: ¿qué fila se copiaría para B si la política fuera (N, P)? La fila B de $P^{\text P}$, (0,7; 0,3).

=== De las ecuaciones a la matriz del sistema || paso=7 || ejemplo=●○○ Cafetería
:::cols 46 54
Cada estado da una ecuación, con el valor de la política en los dos lados.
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

En la clase 11 se sumaron 300 meses para llegar a 51,875. Aquí basta un sistema de dos ecuaciones, que da a la vez el valor de los dos estados.

La última línea comprueba la solución. Al multiplicar la matriz por $V$ se recuperan los retornos 8 y 3.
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
{f} Se calcula el valor de cada decisión con $V=(51{,}875;\ 44{,}0625)$, como en la clase 11, y se escoge la mayor.

| $s$ | $a$ | Cuenta | $Q$ |
|---|---|---|---|
| A | N | $8+0{,}9\cdot 48{,}75$ | **51,875** |
| A | P | $5+0{,}9\cdot 51{,}0938$ | 50,9844 |
| B | N | $3+0{,}9\cdot 45{,}625$ | 44,0625 |
| B | P | $0+0{,}9\cdot 49{,}5313$ | **44,5781** |

El primer futuro es $0{,}6\cdot 51{,}875+0{,}4\cdot 44{,}0625=48{,}75$.

Con ventas bajas, la publicidad gana 0,5156 millones. La política nueva es $\pi_1=(\text N,\ \text P)$.
|||
```python
def valor_decision(P, r, gamma, V, s, a):
    futuro = 0.0
    for s2 in range(len(V)):
        futuro += P[a][s, s2] * V[s2]
    return r[s, a] + gamma * futuro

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

{g} La política que resulta es otra vez $(\text N,\ \text P)$. El método se detiene, porque la siguiente evaluación daría los mismos valores.
|||
```python
for s in range(2):
    for a in range(2):
        q = valor_decision(P_cafe, r_cafe,    #@f
                           gamma, V, s, a)    #@f
        print("Q(", ventas[s], ",", opciones[a],
              ") =", round(q, 4))
```

| Método | Trabajo | $V(A)$ |
|---|---|---|
| Iteración de valor | 88 iteraciones | 53,5733 |
| Iteración de política | 2 sistemas | 53,5780 |

La política óptima hace publicidad solo cuando las ventas están bajas.
:::
??? **Minuto 34.** Pregunta: ¿cuántas políticas quedaron sin evaluar? Dos de las cuatro.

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

{3} `range(4 - s)` recorre los pedidos factibles, de 0 a $3-s$, y las otras casillas quedan en `np.nan`.

{6} `gamma` sigue valiendo 0,9.
|||
```python
prob_demanda = [0.3, 0.5, 0.2]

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

Las filas no factibles llevan un 1 en la diagonal.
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

Las cuatro filas forman la matriz de la ferretería de la primera semana.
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
??? **Minuto 46.** Pida que un estudiante dicte las filas de la política (2, 1, 0, 0) mirando `P_fer`.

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

El 25,22 de la bodega vacía es el costo que se sumó día por día en la lámina 3.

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
??? El 0,1 del corchete es $0{,}2\cdot(-1)+0{,}3\cdot(+1)$. **Minuto 66.**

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
??? **Minuto 70.** Cinco minutos en parejas. Error frecuente: olvidar el 1 de la diagonal y escribir $-0{,}9\,V(0)=-3{,}6$.

=== El transformador como función del costo de mantenimiento || paso=2,3,4,5 || ejemplo=●●● Transformador
:::cols 42 58
El transformador de la clase 11 puede estar nuevo (0), con desgaste leve (1), con desgaste alto (2) o fallado (3). Se puede operar (O) o hacer mantenimiento (M). En el estado 3, M es la reparación.

Se quiere saber cómo cambia la política cuando cambian los datos. Esa es la dificultad nueva, porque hay que resolver el problema muchas veces.

{4} El costo del mantenimiento entra a la función como un argumento. `modelo_transformador(4.0)` devuelve los datos de la clase 11.

{5} Las matrices no dependen del costo.
|||
```python
decisiones = ["O", "M"]                       #@3

def modelo_transformador(costo_mant):
    r = np.array([
        [10.0,   -costo_mant],                #@4
        [ 8.0,   -costo_mant],                #@4
        [ 5.0,   -costo_mant],                #@4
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
??? **Minuto 75.** La función se llama con otro costo sin tocar las matrices.

=== El sistema de operar hasta que falle || paso=7 || ejemplo=●●● Transformador
:::cols 48 52
La política inicial es $\pi_0=(\text O,\text O,\text O,\text M)$. Las tres primeras filas vienen de $P^{\text O}$, que es `P_tra[0]`, y la última, de $P^{\text M}$, que es `P_tra[1]`.

| $s$ | $\pi_0$ | Ecuación con las incógnitas a la izquierda |
|---|---|---|
| 0 | O | $0{,}28\,V(0)-0{,}18\,V(1)=10$ |
| 1 | O | $0{,}46\,V(1)-0{,}27\,V(2)-0{,}09\,V(3)=8$ |
| 2 | O | $0{,}55\,V(2)-0{,}45\,V(3)=5$ |
| 3 | M | $-0{,}90\,V(0)+V(3)=-15$ |

{d} Los coeficientes de cada ecuación son una fila de $I-\gamma P^{\pi_0}$, y el lado derecho es $r^{\pi_0}$.

{e} Un transformador nuevo vale 71,94 millones con esta política.
|||
```python
OPERAR, MANT = 0, 1
pol_0 = [OPERAR, OPERAR, OPERAR, MANT]

P_pi, r_pi = cadena_de_politica(P_tra, r_tra, pol_0)
sistema = np.eye(4) - gamma * P_pi                #@d
for s in range(4):
    print("fila", s, "de P_tra[" + str(pol_0[s]) + "]",
          np.round(sistema[s], 2), "=", r_pi[s])

V = np.linalg.solve(sistema, r_pi)                #@e
print("V =", np.round(V, 4))
```
:::

=== Las tres políticas que recorre el transformador || paso=7,8 || ejemplo=●●● Transformador
| Iteración | Política | $V(0)$ | Con desgaste leve | Con desgaste alto |
|---|---|---|---|---|
| 1 | (O, O, O, M) | 71,94 | operar 56,35; mantenimiento 60,75: cambia a M | cambia a M |
| 2 | (O, M, M, M) | 78,64 | operar 67,11; mantenimiento 66,78: vuelve a O | sigue en M |
| 3 | (O, O, M, M) | 79,49 | operar 68,10; mantenimiento 67,54: sigue en O | sigue en M |

:::cols 54 46
```python chico
def letras(politica):
    texto = ""
    for a in politica:
        texto += decisiones[a]
    return texto

pol_tra, V_tra, pasos_tra = iteracion_politica(
    P_tra, r_tra, gamma, pol_0)
for politica_k, V_k in pasos_tra:
    Q = tabla_Q(P_tra, r_tra, gamma, V_k)         #@f
    print(letras(politica_k), "V =", np.round(V_k, 2),
          "leve: O", round(Q[1, OPERAR], 2),
          "M", round(Q[1, MANT], 2))
```
|||
{f} La primera mejora compara con los valores bajos de operar hasta que falle, y por eso cambia las dos decisiones. Al evaluar de nuevo, el desgaste leve vale más y conviene seguir operando.

{8} El óptimo gana 7,55 millones frente a operar hasta que falle. Es la política de la clase 11, obtenida con tres sistemas en lugar de 92 iteraciones.
:::
??? El valor sube siempre, 71,94, 78,64 y 79,49, aunque la decisión con desgaste leve cambie y vuelva. **Minuto 79.**

=== Cambio de la política con el costo del mantenimiento || paso=4,8 || ejemplo=●●● Transformador
:::cols 50 50
```python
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

{8} Con un costo menor que 2,99 conviene el mantenimiento desde el desgaste leve. Entre 2,99 y 14,95 conviene solo con desgaste alto. Con un costo mayor se opera hasta que falle.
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
```python oculto
# iteracion_valor de la clase 11, para contar sus iteraciones
def iteracion_valor(P, r, gamma, epsilon):
    V = np.zeros(len(r))
    umbral = epsilon * (1 - gamma) / (2 * gamma)
    cambio, n = np.inf, 0
    while cambio >= umbral:
        V_nuevo = np.nanmax(tabla_Q(P, r, gamma, V), axis=1)
        cambio = np.max(np.abs(V_nuevo - V))
        V, n = V_nuevo, n + 1
    return n
```

:::cols 54 46
```python
for g in [0.5, 0.7, 0.8, 0.9, 0.95, 0.99]:
    pol, V, pasos = iteracion_politica(           #@8
        P_tra, r_tra, g, pol_0)                   #@6
    n_valor = iteracion_valor(P_tra, r_tra, g, 0.01)
    print("gamma", str(g).ljust(4), letras(pol),
          "| sistemas:", len(pasos),
          "| iteraciones de valor:", n_valor)
```
|||
{6} El costo del mantenimiento vuelve a ser 4.

{8} Con $\gamma=0{,}95$ o más, el mantenimiento conviene desde el desgaste leve. Se renuncia a la utilidad de un mes para reducir las fallas de los meses siguientes, que ahora pesan más.

La iteración de política resuelve 2 o 3 sistemas en todos los casos. La iteración de valor pasa de 12 a 1188 iteraciones, porque su error baja más despacio cuando $\gamma$ se acerca a 1.

`iteracion_valor` es la función de la clase 11, que aquí devuelve solo el número de iteraciones.
:::
??? Cada sistema cuesta más que una iteración de valor. Con miles de estados, resolverlo puede ser lo más lento. **Minuto 84.**

=== Mapa de políticas según el costo y el descuento || paso=4,6,8 || ejemplo=●●● Transformador
:::cols 48 52
Se resuelve el problema con cada combinación de costo y factor de descuento. Los dos ciclos anteriores quedan uno dentro del otro.

```python chico
lista_gamma = np.arange(0.50, 0.995, 0.01)
lista_costo = np.arange(0, 20.05, 0.1)
mapa = np.zeros((len(lista_gamma), len(lista_costo)))

for i in range(len(lista_gamma)):                 #@6
    for j in range(len(lista_costo)):             #@4
        P_m, r_m = modelo_transformador(          #@4
            lista_costo[j])                       #@4
        pol, V, pasos = iteracion_politica(       #@8
            P_m, r_m, lista_gamma[i], pol_0)      #@8
        mapa[i, j] = pol[1] + pol[2]
```

`mapa` guarda en cuántos estados con desgaste se hace mantenimiento, 0, 1 o 2.

{4} Hacia la derecha el mantenimiento cuesta más y se espera a un desgaste mayor. {6} Hacia arriba el futuro pesa más y se acepta pagar más por evitar una falla.
|||
```python oculto alt="Mapa con el costo del mantenimiento en el eje horizontal y el factor de descuento en el vertical, dividido en tres regiones según la política óptima"
from matplotlib.colors import ListedColormap
fig, eje = plt.subplots(figsize=(6.4, 5.0))
eje.pcolormesh(lista_costo, lista_gamma, mapa, cmap=ListedColormap(["#ead3d9", "#dde3ee", "#d5e6d9"]), shading="nearest", rasterized=True)
eje.text(15.0, 0.65, "operar hasta\nque falle", ha="center", color=VINO); eje.text(5.4, 0.72, "mantenimiento solo\ncon desgaste alto", ha="center", color=AZUL)
eje.text(0.3, 0.955, "desde el leve", color=VERDE, va="center")
eje.plot([4], [0.9], "o", color=AZUL); eje.text(4.5, 0.9, "caso del enunciado", color=AZUL, va="center")
eje.set_xlim(0, 20); eje.set_ylim(0.5, 0.99); eje.grid(False); eje.set_yticks([0.5, 0.6, 0.7, 0.8, 0.9, 0.99]); eje.set_yticklabels(["0,5", "0,6", "0,7", "0,8", "0,9", "0,99"])
eje.set_xticks([0, 5, 10, 15, 20]); eje.set_xlabel("Costo del mantenimiento (millones)"); eje.set_ylabel("Factor de descuento"); eje.set_title("Política óptima", loc="left", fontsize=12)
```

{8} El caso del enunciado queda cerca de la frontera con «desde el leve». Si la empresa no está segura de $\gamma$, debe revisar la decisión con desgaste leve.
:::

=== Las tres reglas de pedido de la ferretería || paso=8 || ejemplo=Ferretería
:::cols 44 56
| Regla | Costo desde 0 | Costo por día | Días con venta perdida |
|---|---|---|---|
| $(3,0,0,0)$ | 25,22 | 2,335 | 6,3 % |
| $(2,1,0,0)$ | 21,10 | 2,000 | 0 % |
| $(1,0,0,0)$ | **18,30** | **1,800** | 20 % |

{8} La regla de la primera clase no es óptima. Pedir una sola unidad con la bodega vacía cuesta 27 % menos en valor descontado y 23 % menos por día.

Con la regla óptima se pierde una venta cuando llegan dos clientes, el 20 % de los días. Sale más barato que guardar siempre una unidad más, porque el modelo no incluye el precio de venta.

Compare estos pedidos con los que escribió al comienzo de la clase.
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
