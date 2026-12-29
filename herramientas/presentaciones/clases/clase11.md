numero: 11
titulo: Iteración de valor
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 11. Iteración de valor || tipo=portada
Modelos de decisión en el tiempo · Semana 6, primera clase

Al terminar, usted modela un problema que no tiene última época, lo resuelve con la iteración de valor en Python y sabe cuándo detener el cálculo.

=== El problema: cuándo hacer publicidad en una cafetería || ejemplo=Cafetería
:::cols 46 54
Una cafetería clasifica cada mes sus ventas como altas (A) o bajas (B). Al comienzo del mes decide si hace publicidad, que cuesta 3 millones.

El negocio no tiene fecha de cierre. Un millón que se recibe el próximo mes vale hoy 0,9 millones. Ese número es el factor de descuento, $\gamma=0{,}9$.

La publicidad cuesta lo mismo en los dos estados. ¿La haría cuando las ventas están altas, cuando están bajas, en los dos casos o nunca?
|||
| Ventas del mes | Publicidad | Utilidad | $P(\text{altas el mes siguiente})$ |
|---|---|---|---|
| altas | no | 8 | 0,6 |
| altas | sí | 5 | 0,9 |
| bajas | no | 3 | 0,2 |
| bajas | sí | 0 | 0,7 |

| Ventas | altas | bajas |
|---|---|---|
| Su decisión | | |
:::
??? **Minuto 0.** Cada estudiante escribe una de las cuatro políticas y la razón. Se retoma en la lámina 29.

=== Valor de no hacer publicidad nunca || ejemplo=Cafetería
:::cols 46 54
El vector $\pi(t)$ tiene la probabilidad de que el mes $t$ sea de ventas altas y la de que sea de ventas bajas. Si hoy están altas, $\pi(0)=(1;\ 0)$, y cada mes $\pi(t+1)=\pi(t)\,P$. En el mes 2 la primera es $0{,}6\cdot 0{,}6+0{,}4\cdot 0{,}2=0{,}44$.

La utilidad esperada de cada mes se multiplica por $0{,}9^t$:

$$t=0:\quad 8$$
$$t=1:\quad 0{,}9\,(0{,}6\cdot 8+0{,}4\cdot 3)=5{,}4$$
$$t=2:\quad 0{,}81\,(0{,}44\cdot 8+0{,}56\cdot 3)=4{,}212$$

Los meses lejanos pesan cada vez menos y la suma se estabiliza en 51,875 millones. Es la cifra que hay que superar.

Aquí hay cuatro políticas. Con 10 estados y 2 decisiones habría $2^{10}=1024$, y por eso se necesita un método.
|||
```python
import numpy as np
np.set_printoptions(suppress=True)

P_nunca = np.array([[0.6, 0.4],     # desde altas
                    [0.2, 0.8]])    # desde bajas
r_nunca = np.array([8.0, 3.0])

pi = np.array([1.0, 0.0])      # hoy, ventas altas
total = 0.0
for t in range(300):
    aporte = 0.9 ** t * (pi @ r_nunca)
    total += aporte
    if t < 3:
        print("Mes", t, "aporta", round(aporte, 3))
    pi = pi @ P_nunca

print("Total:", round(total, 3))
```
:::
??? **Minuto 4.** Pregunta: ¿cuánto valdría la suma sin descuento? Crece sin límite.

=== Los elementos de un modelo sin última época y su lugar en el código
| | Elemento | Pregunta que responde | En Python |
|---|---|---|---|
| {1} | Épocas $t=0,1,2,\dots$ | ¿Cuándo se decide? No hay una última vez | no se escribe un número de épocas |
| {2} | Estados $s\in\mathcal S$ | ¿Qué hay que mirar antes de decidir? | lista de nombres; cada estado es un índice |
| {3} | Decisiones $a\in\mathcal A(s)$ | ¿Qué se puede hacer en ese estado? | lista de nombres; cada decisión es un índice |
| {4} | Retornos $r(s,a)$ | ¿Cuánto se gana en esta época? | `r[s, a]`, una fila por estado |
| {5} | Transiciones $P(s'\mid s,a)$ | ¿Dónde se amanece en la época siguiente? | `P[a][s, s2]`, una matriz por decisión |
| {6} | Descuento $\gamma<1$ | ¿Cuánto vale hoy lo que se gana en la próxima época? | `gamma = 0.9` |

Los retornos y las probabilidades son iguales en todas las épocas y siempre queda el mismo futuro por delante. Por eso la mejor decisión depende del estado y no de la fecha. La solución es una política $\pi(s)$, un vector con una decisión por estado.

En toda la clase, el número en círculo que acompaña una línea de código indica qué elemento del modelo se escribe en ella.

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala y las transiciones de usar y reparar](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta y al empezar cada semana mira si está buena (B) o mala (M). Si está buena, usarla deja 22 mil pesos; si está mala, deja mil. La buena que se usa amanece mala la semana siguiente con probabilidad 0,5. La mala que se usa sigue mala.

La bicicleta mala también se puede reparar. Cuesta 8 mil pesos, toma la semana completa y la deja buena. La tienda no tiene fecha de cierre y descuenta el futuro con $\gamma=0{,}5$ por semana. ¿Conviene reparar la bicicleta mala o seguir usándola?
??? **Minuto 9.** El descuento de 0,5 se escoge para que las cuentas salgan a mano. Pida una respuesta antes de seguir.

=== El factor de descuento en una suma sin fin || paso=6 || ejemplo=●○○ Bicicleta
![Un retorno de 22 en cada semana vale hoy 22, 11, 5,5 y así sucesivamente; la suma es 44](../../../diagramas/c06_descuento.svg)

:::cols 46 54
{6} Lo que se gana dentro de $t$ semanas se multiplica por $\gamma^t$. Si la bicicleta dejara 22 mil pesos todas las semanas, hoy valdría
$$22+11+5{,}5+\cdots=\frac{22}{1-0{,}5}=44$$

Con seis semanas ya se suman 43,31. Todas las demás aportan menos de 1. Con $\gamma=0{,}9$ el total sería 220.
|||
```python
gamma = 0.5                           #@6
suma = 0.0
for t in range(6):
    suma += gamma ** t * 22           #@6
print("Seis semanas:", suma)
print("Sin final:", 22 / (1 - gamma))
```
:::

=== Modelo de la bicicleta en matemática y en Python || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 46 54
{1} Se decide cada semana, $t=0,1,2,\dots$

{2} {3} $\mathcal S=\{B,M\}$. Con la buena solo se usa; con la mala se puede usar o reparar.

{4} El costo de reparar entra con signo menos. La casilla que no es factible lleva `np.nan`, que significa «no es un número».

{5} Una matriz por decisión; la fila es la semana actual y la columna, la siguiente.

$$r=\ \begin{array}{c|cc} & \text{usar} & \text{rep.}\\ \hline B&22&-\\ M&1&{-}8\end{array}$$
$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}\quad P^{\text{rep.}}=\ \begin{array}{c|cc} & B & M\\ \hline B&-&-\\ M&1&0\end{array}$$

{6} $\gamma=0{,}5$.
|||
```python
B, M = 0, 1                             #@2
acciones = ["usar", "reparar"]          #@3
USAR, REPARAR = 0, 1                    #@3

r = np.array([
    [22.0, np.nan],                     #@4
    [ 1.0,   -8.0],                     #@4
])
P_usar = np.array([
    [0.5, 0.5],                         #@5
    [0.0, 1.0],                         #@5
])
P_reparar = np.array([
    [1.0, 0.0],     # no factible
    [1.0, 0.0],                         #@5
])
P = [P_usar, P_reparar]
gamma = 0.5                             #@6
```
:::

=== Iteración 1: se parte de valores iguales a cero || paso=7 || ejemplo=●○○ Bicicleta
:::cols 46 54
{7} $V(s)$ es lo que vale hoy todo lo que se ganará a partir del estado $s$. Todavía no se conoce. Se empieza con $V_0=(0;\ 0)$ y se corrige. Cada decisión vale su retorno más el futuro descontado.

$$V_1(B)=22+0{,}5\,(0{,}5\cdot 0+0{,}5\cdot 0)=22$$

$$V_1(M)=\max\{\underbrace{1+0{,}5\cdot 0}_{\text{usar}},\ \underbrace{-8+0{,}5\cdot 0}_{\text{reparar}}\}=1$$

Con un futuro que vale cero, cada decisión vale su retorno de esta semana, y la bicicleta mala se usa.
|||
```python
V0 = np.array([0.0, 0.0])                    #@7

V1 = np.zeros(2)
V1[B] = r[B, USAR] + gamma * (               #@7
    P_usar[B, B] * V0[B] + P_usar[B, M] * V0[M])   #@7

usar = r[M, USAR] + gamma * (                #@7
    P_usar[M, B] * V0[B] + P_usar[M, M] * V0[M])   #@7
reparar = r[M, REPARAR] + gamma * (          #@7
    P_reparar[M, B] * V0[B]                  #@7
    + P_reparar[M, M] * V0[M])               #@7
V1[M] = max(usar, reparar)                   #@7

print("Mala: usar", usar, "| reparar", reparar)
print("V1 =", V1)
```
:::

=== Iteración 2: los valores anteriores entran en la cuenta || paso=7 || ejemplo=●○○ Bicicleta
:::cols 46 54
{7} El futuro se calcula ahora con $V_1=(22;\ 1)$.

$$V_2(B)=22+0{,}5\,(0{,}5\cdot 22+0{,}5\cdot 1)=27{,}75$$

$$V_2(M)=\max\{\underbrace{1+0{,}5\cdot 1}_{\text{usar}\,=\,1{,}5},\ \underbrace{-8+0{,}5\cdot 22}_{\text{reparar}\,=\,3}\}=3$$

La decisión en M cambia a reparar. La bicicleta buena de la próxima semana vale 11 después de descontarla, y alcanza para pagar los 8 de la reparación.

En el código solo cambia `V0` por `V1`.
|||
```python
V2 = np.zeros(2)
V2[B] = r[B, USAR] + gamma * (               #@7
    P_usar[B, B] * V1[B] + P_usar[B, M] * V1[M])   #@7

usar = r[M, USAR] + gamma * (                #@7
    P_usar[M, B] * V1[B] + P_usar[M, M] * V1[M])   #@7
reparar = r[M, REPARAR] + gamma * (          #@7
    P_reparar[M, B] * V1[B]                  #@7
    + P_reparar[M, M] * V1[M])               #@7
V2[M] = max(usar, reparar)                   #@7

print("Mala: usar", usar, "| reparar", reparar)
print("V2 =", V2)
```
:::
??? **Minuto 20.** Pida la iteración 3 en B antes de seguir: $22+0{,}5\,(0{,}5\cdot 27{,}75+0{,}5\cdot 3)=29{,}6875$.

=== Las iteraciones escritas con un ciclo || paso=7 || ejemplo=●○○ Bicicleta
:::cols 38 62
{a} Se empieza en cero.

{b} En cada iteración se recorren los estados y las decisiones, y se saltan las casillas `np.nan`.

{c} $Q$ suma el retorno y el futuro descontado. `P[a][s] @ V` multiplica término a término y suma, $\sum_{s'}P(s'\mid s,a)V(s')$.

{d} Se guarda el máximo en un vector aparte. Al terminar los dos estados, `V_nuevo` reemplaza a `V`.

Cada cambio es a lo sumo la mitad del anterior, porque $\gamma=0{,}5$.
|||
```python chico
V = np.zeros(2)                                    #@a
print(" k   V(B)     V(M)     si está mala   cambio")

for k in range(1, 9):
    V_nuevo = np.zeros(2)
    for s in range(2):                             #@b
        Q = np.full(2, np.nan)
        for a in range(2):                         #@b
            if not np.isnan(r[s, a]):              #@b
                Q[a] = r[s, a] + gamma * (P[a][s] @ V)     #@c
        V_nuevo[s] = np.nanmax(Q)                  #@d
        decision = acciones[np.nanargmax(Q)]
    cambio = np.max(np.abs(V_nuevo - V))
    V = V_nuevo                                    #@d
    print(f"{k:2d}  {V[B]:7.4f}  {V[M]:7.4f}   "
          f"{decision:12s} {cambio:8.4f}")
```
:::
??? Error frecuente: escribir en `V` dentro del ciclo de estados. El segundo estado usaría un valor ya corregido y las cuentas a mano dejarían de coincidir. `decision` queda con la del último estado recorrido, que es M.

=== Punto fijo y política de la bicicleta || paso=7,8 || ejemplo=●○○ Bicicleta
![La iteración de valor en el plano de los valores: cada paso reduce al menos a la mitad la distancia a V*](../../../diagramas/c06_iteracion_valor.svg)

{7} Los valores se acercan a $V^*=(32;\ 8)$. Cada iteración multiplica la distancia por $\gamma=0{,}5$ o por menos, y por eso siempre se llega. Si la cuenta se hace con ese vector, sale el mismo vector, que se llama punto fijo:
$$22+0{,}5\,(0{,}5\cdot 32+0{,}5\cdot 8)=32\qquad \max\{1+0{,}5\cdot 8,\ -8+0{,}5\cdot 32\}=\max\{5,\ 8\}=8$$

{8} $V^*$ es el valor óptimo de cada estado. La política óptima repara siempre la bicicleta mala, porque reparar vale 8 y usarla vale 5.
??? Teorema de Banach en una frase: como cada iteración multiplica la distancia por $\gamma$ o por menos, hay un solo punto fijo y se llega a él desde cualquier $V_0$. **Minuto 28.**

=== La cafetería: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●○ Cafetería
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «cada mes»; «no tiene fecha de cierre» | $t=0,1,2,\dots$ |
| {2} | «clasifica sus ventas como altas o bajas» | $\mathcal S=\{A,B\}$ |
| {3} | «decide si hace publicidad» | $\mathcal A(s)=\{\text N,\text P\}$ en los dos estados |
| {4} | «cuesta 3 millones»; utilidad de 8 o de 3 | $r(s,\text N)=8$ o $3$, y $r(s,\text P)=r(s,\text N)-3$ |
| {5} | «altas el mes siguiente» con 0,6; 0,9; 0,2; 0,7 | $P(A\mid s,a)$, y $P(B\mid s,a)=1-P(A\mid s,a)$ |
| {6} | «un millón del próximo mes vale hoy 0,9» | $\gamma=0{,}9$ |

N es no hacer publicidad y P es hacerla. Respecto a la bicicleta hay una dificultad nueva. En los dos estados se puede escoger, y con $\gamma=0{,}9$ el futuro pesa mucho más, así que harán falta muchas iteraciones y una regla para detenerse.

=== Estados, decisiones, retornos y descuento de la cafetería || paso=1,2,3,4,6 || ejemplo=●●○ Cafetería
:::cols 46 54
{2} {3} Cada estado y cada decisión es una posición.

{4} Los retornos forman una tabla con una fila por estado y una columna por decisión:

| $r(s,a)$ | N | P |
|---|---|---|
| A | 8 | 5 |
| B | 3 | 0 |

El código calcula la segunda columna con el costo de la publicidad. Si ese costo cambia, se corrige una sola línea.

{1} {6} No se escribe un número de épocas. El descuento es un dato más del modelo.
|||
```python
ventas = ["altas", "bajas"]             #@2
ALTAS, BAJAS = 0, 1                     #@2

opciones = ["N", "P"]                   #@3
NO, PUB = 0, 1                          #@3

utilidad = np.array([8.0, 3.0])
COSTO = 3.0

r_cafe = np.zeros((2, 2))
for s in range(2):
    r_cafe[s, NO] = utilidad[s]             #@4
    r_cafe[s, PUB] = utilidad[s] - COSTO    #@4

gamma = 0.9                             #@6

print(r_cafe)
```
:::

=== Transiciones de la cafetería || paso=5 || ejemplo=●●○ Cafetería
:::cols 46 54
{5} Una matriz por decisión. La fila es el mes actual y la columna, el siguiente.

$$P^{\text N}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}6&0{,}4\\ B&0{,}2&0{,}8\end{array}\qquad P^{\text P}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}9&0{,}1\\ B&0{,}7&0{,}3\end{array}$$

La publicidad suma 0,3 a la probabilidad de seguir en altas y 0,5 a la de salir de bajas.

El enunciado da la primera columna. La segunda es lo que falta para uno.
|||
```python
pasa_a_altas = np.array([
    [0.6, 0.9],     # desde altas: N, P
    [0.2, 0.7],     # desde bajas: N, P
])

P_cafe = []
for a in range(2):
    matriz = np.zeros((2, 2))
    for s in range(2):
        matriz[s, ALTAS] = pasa_a_altas[s, a]       #@5
        matriz[s, BAJAS] = 1 - pasa_a_altas[s, a]   #@5
    P_cafe.append(matriz)

print("Con publicidad:")
print(P_cafe[PUB])
print("Sumas:", P_cafe[NO].sum(axis=1),
      P_cafe[PUB].sum(axis=1))
```
:::

=== Valor de una decisión en un estado || paso=7 || ejemplo=●●○ Cafetería
:::cols 44 56
{7} Todo el método usa una sola cuenta, lo que vale una decisión:
$$Q(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)\,V(s')$$

Con $V_1=(8;\ 3)$ y ventas altas,

$$Q(A,\text N)=8+0{,}9\,[\,0{,}6\cdot 8+0{,}4\cdot 3\,]=13{,}4$$
$$Q(A,\text P)=5+0{,}9\,[\,0{,}9\cdot 8+0{,}1\cdot 3\,]=11{,}75$$

El corchete es el valor promedio del mes siguiente, que en el código acumula el ciclo de `s2`. El valor óptimo cumple $V^*(s)=\max_a Q(s,a)$ con el mismo $V^*$ dentro de $Q$. Es la ecuación de Bellman.
|||
```python
def valor_decision(P, r, gamma, V, s, a):
    futuro = 0.0
    for s2 in range(len(V)):                #@7
        futuro += P[a][s, s2] * V[s2]       #@7
    return r[s, a] + gamma * futuro         #@7

V = np.array([8.0, 3.0])
for a in range(2):
    q = valor_decision(P_cafe, r_cafe, gamma,
                       V, ALTAS, a)
    print("Q( A,", opciones[a], ") =", round(q, 4))
```
:::
??? Pida que señalen $r$, $\gamma$, la suma y $V$ en la función. **Minuto 40.**

=== Iteración 1 de la cafetería || paso=7 || ejemplo=●●○ Cafetería
:::cols 44 56
Con $V_0=(0;\ 0)$ cada decisión vale su retorno.

| $s$ | $a$ | Cuenta | $Q$ |
|---|---|---|---|
| A | N | $8+0{,}9\,[0{,}6\cdot 0+0{,}4\cdot 0]$ | **8** |
| A | P | $5+0{,}9\,[0{,}9\cdot 0+0{,}1\cdot 0]$ | 5 |
| B | N | $3+0{,}9\,[0{,}2\cdot 0+0{,}8\cdot 0]$ | **3** |
| B | P | $0+0{,}9\,[0{,}7\cdot 0+0{,}3\cdot 0]$ | 0 |

$$V_1=(8;\ 3)$$

Mientras el futuro vale cero, la publicidad solo es un costo y se escoge N en los dos estados.
|||
```python
def una_iteracion(V):
    V_nuevo = np.zeros(2)
    for s in range(2):
        q_no = valor_decision(P_cafe, r_cafe,     #@7
                              gamma, V, s, NO)    #@7
        q_pub = valor_decision(P_cafe, r_cafe,    #@7
                               gamma, V, s, PUB)  #@7
        V_nuevo[s] = max(q_no, q_pub)             #@7
        print(ventas[s], "| N", round(q_no, 3),
              "| P", round(q_pub, 3),
              "| V =", round(V_nuevo[s], 3))
    return V_nuevo

V1 = una_iteracion(np.zeros(2))
```
:::

=== Iteraciones 2 y 3 de la cafetería || paso=7 || ejemplo=●●○ Cafetería
:::cols 50 50
**Iteración 2**, con $V_1=(8;\ 3)$

| $s$ | $a$ | Cuenta | $Q$ |
|---|---|---|---|
| A | N | $8+0{,}9\,[0{,}6\cdot 8+0{,}4\cdot 3]$ | **13,4** |
| A | P | $5+0{,}9\,[0{,}9\cdot 8+0{,}1\cdot 3]$ | 11,75 |
| B | N | $3+0{,}9\,[0{,}2\cdot 8+0{,}8\cdot 3]$ | **6,6** |
| B | P | $0+0{,}9\,[0{,}7\cdot 8+0{,}3\cdot 3]$ | 5,85 |

```python
V2 = una_iteracion(V1)
```
|||
**Iteración 3**, con $V_2=(13{,}4;\ 6{,}6)$

| $s$ | $a$ | Cuenta | $Q$ |
|---|---|---|---|
| A | N | $8+0{,}9\,[0{,}6\cdot 13{,}4+0{,}4\cdot 6{,}6]$ | **17,612** |
| A | P | $5+0{,}9\,[0{,}9\cdot 13{,}4+0{,}1\cdot 6{,}6]$ | 16,448 |
| B | N | $3+0{,}9\,[0{,}2\cdot 13{,}4+0{,}8\cdot 6{,}6]$ | 10,164 |
| B | P | $0+0{,}9\,[0{,}7\cdot 13{,}4+0{,}3\cdot 6{,}6]$ | **10,224** |

```python
V3 = una_iteracion(V2)
```
:::

En la iteración 3 la publicidad gana por primera vez con ventas bajas. La diferencia entre A y B ya es de 6,8 millones, y subir de 0,2 a 0,7 la probabilidad de llegar a A compensa los 3 millones que cuesta.
??? La cuenta de la comparación en B: la publicidad agrega $0{,}9\cdot 0{,}5\cdot(V(A)-V(B))=0{,}45\cdot 6{,}8=3{,}06$, que supera a 3. En A agrega $0{,}27\cdot 6{,}8=1{,}84$.

=== Iteración de valor: del algoritmo a la función || paso=7
:::cols 38 62
**Datos.** $P$, $r$, $\gamma$ y una tolerancia $\varepsilon$.

{a} Fijar $V_0=0$ y el umbral $\varepsilon\,\dfrac{1-\gamma}{2\gamma}$.

{b} Recorrer los estados y las decisiones factibles.

{c} Calcular $Q(s,a)$ con los valores de la iteración anterior.

{d} Guardar $V_{k+1}(s)=\max_a Q(s,a)$ y la decisión que alcanza el máximo.

{e} Repetir mientras el mayor cambio $\max_s|V_{k+1}(s)-V_k(s)|$ sea mayor o igual que el umbral.

La función sirve para cualquier número de estados y salta las casillas `np.nan`.
|||
```python chico
def iteracion_valor(P, r, gamma, epsilon):
    S, A = r.shape
    V = np.zeros(S)                                   #@a
    umbral = epsilon * (1 - gamma) / (2 * gamma)      #@a
    historia = [V]
    cambio = np.inf

    while cambio >= umbral:                           #@e
        V_nuevo = np.zeros(S)
        politica = np.zeros(S, dtype=int)
        for s in range(S):                            #@b
            Q = np.full(A, np.nan)
            for a in range(A):                        #@b
                if not np.isnan(r[s, a]):             #@b
                    Q[a] = valor_decision(P, r, gamma,    #@c
                                          V, s, a)        #@c
            V_nuevo[s] = np.nanmax(Q)                 #@d
            politica[s] = np.nanargmax(Q)             #@d
        cambio = np.max(np.abs(V_nuevo - V))          #@e
        V = V_nuevo
        historia.append(V)
    return V, politica, historia
```
:::
??? `cambio = np.inf` obliga a entrar al ciclo la primera vez. `historia[k]` guarda $V_k$ para revisar las cuentas a mano. **Minuto 52.**

=== Regla de parada con tolerancia de 0,01 || paso=7 || ejemplo=●●○ Cafetería
:::cols 44 56
{a} Se quiere que la política pierda menos de $\varepsilon=0{,}01$ millones frente a la óptima. El umbral es
$$0{,}01\cdot\frac{1-0{,}9}{2\cdot 0{,}9}=0{,}000556$$

{e} El cálculo se detiene en la primera iteración cuyo cambio queda por debajo de ese número.

El umbral es mucho menor que $\varepsilon$ porque un cambio pequeño se repite, multiplicado por 0,9, en todas las iteraciones que faltan. El error del valor puede llegar a
$$0{,}9+0{,}9^2+0{,}9^3+\cdots=\frac{0{,}9}{1-0{,}9}=9$$
veces el último cambio.
|||
```python
umbral = 0.01 * (1 - 0.9) / (2 * 0.9)             #@a
print("Umbral:", round(umbral, 6))

V_cafe, pol_cafe, historia = iteracion_valor(
    P_cafe, r_cafe, gamma, epsilon=0.01)

n = len(historia) - 1
for k in [n - 1, n]:
    cambio = np.max(np.abs(historia[k]            #@e
                           - historia[k - 1]))    #@e
    print("Iteración", k, "cambio", round(cambio, 6))

print("V =", np.round(V_cafe, 4))
for s in range(2):
    print("Ventas", ventas[s], "->",
          opciones[pol_cafe[s]])
```
:::
??? Error frecuente: parar cuando el cambio es menor que 0,01. En ese momento el error todavía puede ser de 0,09. El valor exacto es (53,5780; 46,2385) (lámina 29).

=== Convergencia de los valores y política óptima || paso=7,8 || ejemplo=●●○ Cafetería
:::cols 54 46
```python oculto alt="Valores de ventas altas y bajas en cada iteración, que se estabilizan cerca de 53,6 y 46,2"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.3))
H = np.array(historia)
eje.plot(H[:, 0], color=AZUL); eje.plot(H[:, 1], color=VINO)
eje.axvline(3, color=GRIS, linewidth=1, linestyle="--"); eje.axvline(88, color=GRIS, linewidth=1, linestyle="--")
eje.text(4.5, 1.2, "k = 3: la política\nya es la óptima", color=GRIS, va="bottom")
eje.text(86.5, 1.2, "k = 88: el método\nse detiene", color=GRIS, va="bottom", ha="right")
eje.text(86.5, 55.2, "ventas altas: 53,57", color=AZUL, ha="right"); eje.text(86.5, 41.7, "ventas bajas: 46,23", color=VINO, ha="right")
eje.set_xlim(0, 92); eje.set_ylim(0, 60); eje.set_xlabel("Iteración k"); eje.set_ylabel("Millones"); eje.set_title("Valor de cada estado, $V_k(s)$", loc="left", fontsize=12)
```
|||
| $k$ | $V_k(A)$ | $V_k(B)$ | Política |
|---|---|---|---|
| 1 | 8 | 3 | (N, N) |
| 3 | 17,612 | 10,224 | (N, P) |
| 10 | 36,367 | 29,028 | (N, P) |
| 40 | 52,848 | 45,509 | (N, P) |
| 88 | 53,573 | 46,234 | (N, P) |

```python
for k in [1, 3, 10, 40, 88]:
    print(k, np.round(historia[k], 3))
```

{8} Conviene hacer publicidad solo cuando las ventas están bajas.
:::

La diferencia $V_k(A)-V_k(B)$ se estabiliza mucho antes que los valores, y de esa diferencia depende la decisión.

=== Ejercicio: publicidad más costosa con ventas bajas || ejemplo=●●○ Cafetería
:::cols 46 54
Con ventas bajas, un mes con publicidad deja ahora una pérdida de 1 millón, es decir, $r(B,\text P)=-1$. Todo lo demás sigue igual.

1. ¿Qué elemento del modelo cambia?
2. Las iteraciones 1 y 2 siguen dando $V_2=(13{,}4;\ 6{,}6)$. ¿Por qué?
3. Calcule $Q(B,\text N)$ y $Q(B,\text P)$ en la iteración 3.
4. ¿Cree que la publicidad ganará en una iteración posterior?

|||
<details>
<summary>Respuesta (tecla R)</summary>

Cambian los retornos. En las iteraciones 1 y 2 ya se escogía N, y N no cambió. En la iteración 3, $Q(B,\text N)=10{,}164$ y $Q(B,\text P)=-1+0{,}9\cdot 11{,}36=9{,}224$.

```python chico
r_otro = r_cafe.copy()
r_otro[BAJAS, PUB] = -1.0                       #@4

V_o, pol_o, hist_o = iteracion_valor(
    P_cafe, r_otro, gamma, epsilon=0.01)

for s in range(2):
    print("Ventas", ventas[s], "->",
          opciones[pol_o[s]], round(V_o[s], 2))
for a in range(2):
    q = valor_decision(P_cafe, r_otro, gamma,
                       V_o, BAJAS, a)
    print("Q( B,", opciones[a], ") =", round(q, 2))
```

Al terminar, N sigue por encima de P con ventas bajas.

</details>
:::
??? **Minuto 62.** Cinco minutos en parejas. El umbral de decisión en B es $0{,}45\,(V(A)-V(B))$ contra 4. Con (N, N) la diferencia es 7,8125 y da 3,52.

=== Un transformador que se desgasta || ejemplo=●●● Transformador
:::cols 54 46
Una empresa de energía revisa cada mes un transformador, que puede estar nuevo (0), con desgaste leve (1), con desgaste alto (2) o fallado (3).

Si opera, deja 10, 8 o 5 millones según el desgaste, y puede empeorar. El mantenimiento preventivo cuesta 4 millones, lo saca de servicio ese mes y lo devuelve al estado nuevo.

Si falla, hay que repararlo. La reparación cuesta 15 millones, toma el mes y también lo deja nuevo. Se descuenta con $\gamma=0{,}9$.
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

Las dificultades nuevas son tener cuatro estados y un estado, el de falla, en el que solo hay una decisión posible.
??? **Minuto 68.** Pida la respuesta para los tres estados: operar o hacer mantenimiento.

=== El transformador: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●● Transformador
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «revisa cada mes» | $t=0,1,2,\dots$ |
| {2} | «nuevo, desgaste leve, desgaste alto, fallado» | $\mathcal S=\{0,1,2,3\}$ |
| {3} | «si opera…», «mantenimiento», «si falla, hay que repararlo» | $\mathcal A(s)=\{\text O,\text M\}$ si $s\le 2$, y $\mathcal A(3)=\{\text M\}$ |
| {4} | «deja 10, 8 o 5»; «cuesta 4»; «cuesta 15» | $r(\cdot,\text O)=(10,8,5,-)$ y $r(\cdot,\text M)=(-4,-4,-4,-15)$ |
| {5} | las probabilidades si opera; «lo devuelve al estado nuevo» | matriz $P^{\text O}$, y $P(0\mid s,\text M)=1$ |
| {6} | «se descuenta con 0,9» | $\gamma=0{,}9$ |

O es operar y M, hacer mantenimiento. En el estado 3 la misma columna M representa la reparación. Así la tabla de retornos tiene dos columnas, y solo queda vacía la casilla de operar un transformador fallado.

=== Estados, decisiones y retornos del transformador || paso=2,3,4,6 || ejemplo=●●● Transformador
:::cols 46 54
{4} Una fila por estado y una columna por decisión:

| $r(s,a)$ | O | M |
|---|---|---|
| 0, nuevo | 10 | −4 |
| 1, leve | 8 | −4 |
| 2, alto | 5 | −4 |
| 3, fallado | no factible | −15 |

{3} `np.nan` marca la casilla que el algoritmo salta.

{6} $\gamma=0{,}9$ por mes.
|||
```python
condicion = ["nuevo", "leve", "alto", "fallado"]   #@2
decisiones = ["O", "M"]                            #@3
OPERAR, MANT = 0, 1                                #@3

r_tra = np.array([
    [10.0,    -4.0],      #@4
    [ 8.0,    -4.0],      #@4
    [ 5.0,    -4.0],      #@4
    [np.nan, -15.0],      #@4
])
gamma = 0.9                                        #@6

for s in range(4):
    factibles = []
    for a in range(2):
        if not np.isnan(r_tra[s, a]):              #@3
            factibles.append(decisiones[a])        #@3
    print(condicion[s].ljust(8), factibles)
```
:::

=== Transiciones del transformador || paso=5 || ejemplo=●●● Transformador
:::cols 46 54
{5} Al operar, la condición se mantiene o empeora. Por eso no hay probabilidades por debajo de la diagonal.

$$P^{\text O}=\ \begin{array}{c|cccc} & 0&1&2&3\\ \hline 0&0{,}8&0{,}2&0&0\\ 1&0&0{,}6&0{,}3&0{,}1\\ 2&0&0&0{,}5&0{,}5\\ 3&-&-&-&-\end{array}$$

Con M todas las filas son $(1;\ 0;\ 0;\ 0)$. En el código basta llenar la primera columna con unos.

La fila 3 de $P^{\text O}$ no es factible. Se llena con un 1 en la diagonal para que sume uno, y el algoritmo nunca la usa.
|||
```python
P_operar = np.array([
    [0.8, 0.2, 0.0, 0.0],      #@5
    [0.0, 0.6, 0.3, 0.1],      #@5
    [0.0, 0.0, 0.5, 0.5],      #@5
    [0.0, 0.0, 0.0, 1.0],      # no factible
])
P_mant = np.zeros((4, 4))
P_mant[:, 0] = 1.0             #@5

P_tra = [P_operar, P_mant]

print(P_mant)
print("Sumas:", P_operar.sum(axis=1),
      P_mant.sum(axis=1))
```
:::

=== Dos iteraciones del transformador a mano || paso=7 || ejemplo=●●● Transformador
En la iteración 1 cada decisión vale su retorno, y $V_1=(10;\ 8;\ 5;\ {-}15)$. La iteración 2 usa esos valores.

| $s$ | $Q(s,\text O)$ | $Q(s,\text M)$ | $V_2(s)$ | Decisión |
|---|---|---|---|---|
| 0 | $10+0{,}9\,[0{,}8\cdot 10+0{,}2\cdot 8]=18{,}64$ | $-4+0{,}9\cdot 10=5$ | 18,64 | O |
| 1 | $8+0{,}9\,[0{,}6\cdot 8+0{,}3\cdot 5+0{,}1\cdot(-15)]=12{,}32$ | $-4+0{,}9\cdot 10=5$ | 12,32 | O |
| 2 | $5+0{,}9\,[0{,}5\cdot 5+0{,}5\cdot(-15)]=0{,}5$ | $-4+0{,}9\cdot 10=5$ | 5 | M |
| 3 | no factible | $-15+0{,}9\cdot 10=-6$ | −6 | M |

El mantenimiento vale lo mismo en los estados 0, 1 y 2, porque cuesta igual y siempre lleva al estado nuevo. Lo que cambia de un estado a otro es el valor de operar, que baja con el desgaste.

Con desgaste alto, operar deja 5 millones hoy, pero la mitad de las veces lleva a una reparación de 15. Desde la segunda iteración se prefiere el mantenimiento.
??? **Minuto 76.** Haga la fila 2 en el tablero y deje la fila 1 al curso.

=== Las mismas iteraciones con la función || paso=7,8 || ejemplo=●●● Transformador
:::cols 40 60
{7} `iteracion_valor` recibe los datos del transformador sin ningún cambio. Los vectores `hist_tra[1]` y `hist_tra[2]` coinciden con las cuentas a mano.

{8} El método se detiene en la iteración 92. La política es
$$\pi^*=(\text O,\ \text O,\ \text M,\ \text M)$$

Se opera mientras el desgaste es nulo o leve, se hace mantenimiento con desgaste alto y se repara cuando falla.

Un transformador nuevo vale 79,49 millones y uno fallado, 56,54.

El mantenimiento vale 67,54 en cualquier estado sin falla. Con desgaste leve, operar vale 68,09, cerca de medio millón más. Es la decisión que puede cambiar si cambian los datos.
|||
```python
V_tra, pol_tra, hist_tra = iteracion_valor(        #@7
    P_tra, r_tra, gamma, epsilon=0.01)             #@7

print("V1 =", hist_tra[1])
print("V2 =", np.round(hist_tra[2], 2))
print("Iteraciones:", len(hist_tra) - 1)

for s in range(4):                                 #@8
    print(condicion[s].ljust(8),                   #@8
          decisiones[pol_tra[s]],                  #@8
          round(V_tra[s], 2))                      #@8
```
:::

=== Número de iteraciones según el factor de descuento || paso=6,7 || ejemplo=●●● Transformador
:::cols 50 50
```python chico
gammas = [0.5, 0.7, 0.8, 0.9, 0.95, 0.99]
conteo = []
for g in gammas:
    V_g, pol_g, hist_g = iteracion_valor(         #@7
        P_tra, r_tra, g, epsilon=0.01)            #@6
    conteo.append(len(hist_g) - 1)
    print("gamma", str(g).ljust(4),
          "| iteraciones", str(conteo[-1]).rjust(4),
          "|", decisiones[pol_g[0]],
          decisiones[pol_g[1]], decisiones[pol_g[2]],
          decisiones[pol_g[3]])
```

{6} Con $\gamma=0{,}95$ o más, el mantenimiento conviene desde el desgaste leve. Al pesar más el futuro, se acepta pagar hoy para evitar fallas en los meses siguientes.
|||
```python oculto alt="Iteraciones hasta la parada para cada factor de descuento: 12, 24, 40, 92, 201 y 1188"
fig, eje = plt.subplots(figsize=(6.0, 4.2))
x = np.arange(len(gammas))
eje.bar(x, conteo, color=AZUL, width=0.6)
for i in range(len(gammas)):
    eje.text(x[i], conteo[i] + 18, str(conteo[i]), ha="center", color=AZUL)
eje.set_xticks(x); eje.set_xticklabels([str(g).replace(".", ",") for g in gammas]); eje.set_ylim(0, 1300)
eje.set_xlabel("Factor de descuento"); eje.set_ylabel("Iteraciones"); eje.set_title("Iteraciones hasta la parada, con tolerancia de 0,01", loc="left", fontsize=12)
```

{7} Cada iteración multiplica el error por $\gamma$ en el peor caso. Con $\gamma$ cercano a 1 el error baja despacio y se necesitan más de mil iteraciones.
:::
??? **Minuto 82.** Pregunta: ¿qué cambia si $\varepsilon$ baja a 0,001? Con $\gamma=0{,}9$ se agregan unas 22 iteraciones, porque $0{,}9^{22}\approx 0{,}1$.

=== Las cuatro políticas de la cafetería || paso=8 || ejemplo=Cafetería
:::cols 46 54
La respuesta que escribió al comienzo es una de estas cuatro políticas. Su valor se calcula con la misma iteración, sin el máximo, porque la decisión de cada estado ya está fijada en `pol`.

| En altas | En bajas | $V(A)$ | $V(B)$ |
|---|---|---|---|
| N | N | 51,875 | 44,062 |
| **N** | **P** | **53,578** | **46,239** |
| P | N | 45,135 | 39,730 |
| P | P | 44,512 | 38,415 |

{8} Hacer publicidad solo con ventas bajas gana 1,70 millones frente a no hacerla nunca, desde ventas altas. Hacerla solo con ventas altas pierde 6,74 frente a no hacerla nunca.
|||
```python
for en_altas in range(2):
    for en_bajas in range(2):
        pol = [en_altas, en_bajas]
        V = np.zeros(2)
        for k in range(300):
            V_nuevo = np.zeros(2)
            for s in range(2):
                V_nuevo[s] = valor_decision(      #@8
                    P_cafe, r_cafe, gamma,        #@8
                    V, s, pol[s])                 #@8
            V = V_nuevo
        print(opciones[en_altas], opciones[en_bajas],
              np.round(V, 3))
```

Con ventas altas ya hay una probabilidad de 0,6 de seguir así, y la publicidad agrega 0,3. Con ventas bajas agrega 0,5.
:::
??? **Minuto 86.** Pida que levanten la mano según la política que escribieron. Compare el valor de la suya con 53,578.

=== Del enunciado a la solución en los tres ejemplos || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Cafetería | Transformador |
|---|---|---|---|---|
| {2} | Estado | condición | nivel de ventas | desgaste o falla |
| {3} | Decisión | usar, reparar | N, P | O, M; en falla solo M |
| {4} | Retorno | tabla fija | utilidad menos publicidad | utilidad, −4 o −15 |
| {5} | Transición | tabla fija | tabla fija | empeora, o vuelve a 0 |
| {6} | Descuento | 0,5 | 0,9 | 0,9 |
| {7} | Algoritmo | ciclo | `iteracion_valor`, 88 iteraciones | la misma función, 92 |
| {8} | Solución | reparar siempre | publicidad con ventas bajas | mantenimiento con desgaste alto |

El método necesita retornos y probabilidades que no cambien con el tiempo y un factor de descuento menor que 1. Entrega una decisión por estado y un valor aproximado, con error controlado por $\varepsilon$. Se vuelve lento cuando $\gamma$ se acerca a 1.

En la próxima clase se evalúa cada política con un sistema de ecuaciones, que da el valor exacto, y se buscan los pedidos óptimos de una ferretería.
