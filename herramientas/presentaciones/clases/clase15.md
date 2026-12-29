numero: 15
titulo: Horizonte rodante
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 15. Horizonte rodante || tipo=portada
Modelos de decisión en el tiempo · Semana 8, primera clase

Al terminar, usted decide con una ventana de pocas épocas, escribe el procedimiento en Python y mide cuánto se pierde frente a la política óptima.

=== El problema: cuándo cargar y cuándo vender || ejemplo=Batería
:::cols 54 46
Una empresa opera una batería que guarda hasta 2 unidades de energía. Cada hora ve el precio de la bolsa y decide si carga una unidad, si espera o si descarga una unidad.

Cargar cuesta el precio de la hora. Al descargar se recibe el 90&nbsp;% del precio, por las pérdidas de conversión. El dinero de la hora siguiente vale 0,9 del de hoy.

¿Qué haría usted en cada una de las seis situaciones?
|||
| Precio hoy | Valor | Bajo en una hora | Alto en una hora |
|---|---|---|---|
| Bajo (B) | 20 | 0,7 | 0,3 |
| Alto (A) | 50 | 0,4 | 0,6 |

| Su decisión | Vacía | Una unidad | Llena |
|---|---|---|---|
| Precio bajo | | | |
| Precio alto | | | |
:::
??? **Minuto 0.** Cada estudiante llena las seis casillas con cargar, esperar o descargar y guarda la hoja. Se retoma en la lámina 29.

=== Ganancia del operador que solo mira la hora actual || ejemplo=Batería
:::cols 46 54
Este operador compara lo que entra y lo que sale en la hora. Como cargar siempre es un gasto, nunca carga. Si tiene energía, la vende al precio que haya.

Con la batería vacía gana 0 para siempre. Con la batería llena y precio bajo vende hoy una unidad y otra en la hora siguiente:

$$\underbrace{0{,}9\cdot 20}_{18}+0{,}9\,\big[0{,}7\cdot 18+0{,}3\cdot 45\big]=41{,}49$$

Falta saber cuánto deja de ganar por no mirar las horas que siguen.
|||
```python
venta_baja = 0.9 * 20
venta_alta = 0.9 * 50
print("Ventas:", venta_baja, "y", venta_alta)

segunda = 0.7 * venta_baja + 0.3 * venta_alta
llena = venta_baja + 0.9 * segunda

print("Segunda venta, en promedio:",
      round(segunda, 2))
print("Batería vacía: 0")
print("Batería llena, precio bajo:",
      round(llena, 2))
```
:::
??? El corchete es el promedio de la segunda venta, 26,1. Va multiplicado por 0,9 porque se recibe una hora después. Los dos 0,9 son distintos, uno es la eficiencia de la batería y el otro es el factor de descuento.

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala y las transiciones de usar y reparar](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta. Al empezar cada semana mira si está buena o mala y decide qué hacer. Usar la buena deja 22 mil pesos, y la semana siguiente amanece buena o mala con probabilidad 0,5. Usar la mala deja mil pesos y sigue mala. Repararla cuesta 8 mil, toma la semana completa y la deja buena.

El negocio no tiene fecha final, y el dinero de la semana siguiente vale la mitad del de hoy. ¿Conviene reparar la bicicleta mala?
??? **Minuto 6.** Los valores van siempre en el orden buena, mala. Pregunta: si el dueño solo mira esta semana, ¿repara la bicicleta mala? Es el ejemplo de la clase 11, y aquí se desarrolla completo otra vez.

=== Épocas, estados, decisiones y retornos de la bicicleta || paso=1,2,3,4 || ejemplo=●○○ Bicicleta
:::cols 46 54
{1} Las épocas son las semanas $t=0,1,2,\dots$, sin final.

{2} Para decidir basta mirar la condición de la bicicleta, $\mathcal S=\{B,M\}$.

{3} En $B$ solo se usa. En $M$ se usa o se repara.

{4} El retorno $r(s,a)$ es lo que se gana en la semana. Un costo entra con signo menos.

| $r(s,a)$ | usar | reparar |
|---|---|---|
| buena | 22 | no factible |
| mala | 1 | −8 |

La casilla no factible se marca con `np.nan`, y después el algoritmo la salta.
|||
```python
import numpy as np
np.set_printoptions(suppress=True)

B, M = 0, 1                            #@2

acciones = ["usar", "reparar"]         #@3
USAR, REPARAR = 0, 1                   #@3

r_bici = np.array([
    [22.0, np.nan],                    #@4
    [ 1.0,   -8.0],                    #@4
])

print("r(mala, reparar) =", r_bici[M, REPARAR])
print("¿Reparar la buena es factible?",
      not np.isnan(r_bici[B, REPARAR]))
```
:::

=== Transiciones y descuento de la bicicleta || paso=5,6 || ejemplo=●○○ Bicicleta
:::cols 46 54
{5} Hay una matriz por decisión. La fila es el estado de hoy y la columna, el de la semana siguiente.

La fila $B$ de usar lleva 0,5 y 0,5, porque la buena sigue buena o se daña con la misma probabilidad. La fila $M$ de reparar lleva un 1 en $B$.

$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}\qquad P^{\text{reparar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&-&-\\ M&1&0\end{array}$$

{6} El factor de descuento es $\gamma=0{,}5$. Un peso que se recibe en $k$ semanas vale hoy $0{,}5^k$.
|||
```python
P_usar = np.array([
    [0.5, 0.5],     #@5
    [0.0, 1.0],     #@5
])
P_reparar = np.array([
    [1.0, 0.0],     # no factible, nunca se usa
    [1.0, 0.0],     #@5
])
P_bici = [P_usar, P_reparar]

gamma_bici = 0.5    #@6

print("Sumas:", P_usar.sum(axis=1),
      P_reparar.sum(axis=1))
print("P(buena | mala, reparar) =",
      P_bici[REPARAR][M, B])
```
:::

=== Horizonte rodante: planear H épocas y aplicar la primera || paso=7
![En cada época se planea una ventana, se aplica solo la primera decisión y la ventana avanza](../../../diagramas/c08_rodante.svg)

{a} Con el estado de hoy se planean $H$ épocas, y la cuenta se hace de la última a la primera (**inducción hacia atrás**). Al final de la ventana se cobra $\hat g(s)$, la **función terminal**, que aproxima el valor de seguir operando.

{b} Se aplica solo la decisión de hoy. {c} Se observa el estado siguiente y se vuelve a planear.

El método sirve cuando hay demasiados estados para resolver el problema completo. Una bodega con 10 productos y hasta 3 unidades de cada uno tiene $4^{10}\approx 10^6$ estados, y aquí solo se planea desde el que se observa.
??? **Minuto 14.** Señale en el dibujo la época 1. La decisión que se había planeado para ella en la época 0 se vuelve a calcular con el estado que de verdad se observó.

=== Ventanas de una y de dos semanas a mano || paso=7 || ejemplo=●○○ Bicicleta
![La bicicleta mala con ventana de una y de dos semanas](../../../diagramas/c08_ventana.svg)

$W(s)$ es lo que vale empezar la semana siguiente en $s$. Con $H=1$ y $\hat g=0$ es $W=(0;\ 0)$ en el orden buena, mala, y reparar solo se ve como un gasto.

Con $H=2$ se resuelve primero la segunda semana. La buena deja 22 y la mala, $\max\{1,-8\}=1$, así que $W=(22;\ 1)$. Con ese futuro, reparar vale 3 y usar vale 1,5, y conviene reparar.

=== Comparar las decisiones con un valor futuro W || paso=7 || ejemplo=●○○ Bicicleta
:::cols 40 60
La misma cuenta se repite en todas las ventanas, así que se escribe una función para cualquier modelo.

{a} Recorre los estados y las decisiones, y salta las no factibles.

{b} Calcula
$$Q(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)\,W(s')$$
`P[a][s] @ W` multiplica la fila por $W$ y suma.

{c} Guarda la decisión con el mayor $Q$. Esa regla se llama **política codiciosa** respecto a $W$.

{d} Los máximos forman el $W$ de la ventana que tiene una semana más. `np.nanmax` pasa por alto las casillas `np.nan`.
|||
```python chico
def codiciosa(P, r, gamma, W):
    S, A = r.shape
    Q = np.full((S, A), np.nan)
    politica = np.zeros(S, dtype=int)
    for s in range(S):                               #@a
        for a in range(A):                           #@a
            if not np.isnan(r[s, a]):                #@a
                Q[s, a] = r[s, a] + gamma * P[a][s] @ W  #@b
        politica[s] = np.nanargmax(Q[s])             #@c
    return politica, Q

W = np.zeros(2)
for H in [1, 2]:
    politica, Q = codiciosa(P_bici, r_bici, gamma_bici, W)
    print("H =", H, "| W =", W, "| mala: usar", Q[M, USAR],
          "reparar", Q[M, REPARAR],
          "->", acciones[politica[M]])
    W = np.nanmax(Q, axis=1)                         #@d
```
:::

=== Valor de una política con un sistema de ecuaciones || paso=8 || ejemplo=●○○ Bicicleta
:::cols 46 54
Una **política** $\pi$ dice qué hacer en cada estado. Su valor $V(s)$ es la ganancia descontada que se espera al seguirla siempre, es decir, lo de hoy más lo que vale el estado siguiente.

Si la mala siempre se usa (ventana $H=1$):
$$V(M)=1+0{,}5\,V(M)\ \Rightarrow\ V(M)=2$$
$$V(B)=22+0{,}5\,[0{,}5\,V(B)+0{,}5\cdot 2]\ \Rightarrow\ V(B)=30$$

{a} En el código se toma, de cada estado, la fila y el retorno de su decisión.

{b} El sistema $V=r^\pi+\gamma P^\pi V$ se escribe $(I-\gamma P^\pi)V=r^\pi$ y se resuelve.
|||
```python
def evaluar_politica(P, r, gamma, politica):
    S = len(politica)
    P_pi = np.zeros((S, S))
    r_pi = np.zeros(S)
    for s in range(S):
        P_pi[s] = P[politica[s]][s]               #@a
        r_pi[s] = r[s, politica[s]]               #@a
    I = np.eye(S)
    return np.linalg.solve(I - gamma * P_pi, r_pi)  #@b

V_1 = evaluar_politica(P_bici, r_bici, gamma_bici,
                       [USAR, USAR])
V_2 = evaluar_politica(P_bici, r_bici, gamma_bici,
                       [USAR, REPARAR])
print("H = 1, usar la mala:   ", V_1)
print("H = 2, reparar la mala:", V_2)
```
:::
??? **Minuto 26.** Pida que comprueben el segundo resultado: $-8+0{,}5\cdot 32=8$ y $22+0{,}5\,[0{,}5\cdot 32+0{,}5\cdot 8]=32$.

=== Valor óptimo y pérdida de cada ventana || paso=8 || ejemplo=●○○ Bicicleta
:::cols 46 54
{a} El **valor óptimo** $V^*(s)$ se calcula con la **iteración de valor**. Se empieza en $W=0$ y se reemplaza $W(s)$ por $\max_a Q(s,a)$, una y otra vez.

{b} Se para cuando $W$ ya no cambia. Entonces ninguna decisión lo mejora.

A mano, $(0;0)\to(22;1)\to(27{,}75;3)\to\cdots\to(32;8)$.

La ventana $H=1$ pierde $8-2=6$ en la mala y $H=2$ no pierde. En general la pérdida no pasa de
$$\frac{2\gamma^H}{1-\gamma}\,\max_s|\hat g(s)-V^*(s)|$$

Aquí la cota vale $\frac{2\cdot 0{,}5}{0{,}5}\cdot 32=64$ con $H=1$. Baja si la ventana es más larga o si $\hat g$ se parece más a $V^*$.
|||
```python
def iteracion_valor(P, r, gamma):
    W = np.zeros(r.shape[0])                      #@a
    cambio = 1.0
    while cambio > 1e-9:                          #@b
        politica, Q = codiciosa(P, r, gamma, W)   #@a
        nuevo = np.nanmax(Q, axis=1)              #@a
        cambio = np.max(np.abs(nuevo - W))        #@b
        W = nuevo
    return politica, W

politica, V_opt = iteracion_valor(P_bici, r_bici,
                                  gamma_bici)
print("V* =", np.round(V_opt, 2))
print("Pérdida con H = 1:", np.round(V_opt - V_1, 2))
print("Pérdida con H = 2:",
      np.round(abs(V_opt - V_2), 2))
```
:::
??? El 32 de la cota es la mayor diferencia entre $\hat g=(0;0)$ y $V^*=(32;8)$. La pérdida real es mucho menor que la cota, y eso es lo usual.

=== La batería: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●○ Batería
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «cada hora», sin final | $t=0,1,2,\dots$ |
| {2} | «guarda hasta 2 unidades»; «ve el precio de la bolsa» | $s=(c,p)$, con $c\in\{0,1,2\}$ y $p\in\{B,A\}$ |
| {3} | «carga, espera o descarga una unidad» | desc, esp, carg, siempre que $0\le c'\le 2$ |
| {4} | «cargar cuesta el precio»; «se recibe el 90&nbsp;%» | $-p$ al cargar, 0 al esperar, $0{,}9\,p$ al descargar |
| {5} | «bajo en una hora», «alto en una hora» | $c'$ depende de la decisión y $p'$, solo del precio de hoy |
| {6} | «vale 0,9 del de hoy» | $\gamma=0{,}9$ |

Frente a la bicicleta hay una dificultad nueva. El estado tiene dos componentes, la carga que se controla y el precio que no se controla, y la misma decisión conviene o no según las dos.
??? **Minuto 32.** Muestre la columna de frases y pida el elemento. Error frecuente: dejar el precio por fuera del estado, y entonces no se puede saber cuánto cuesta cargar hoy.

=== Épocas, estados y decisiones de la batería || paso=1,2,3 || ejemplo=●●○ Batería
:::cols 44 56
{1} Las horas no tienen final, así que no hay una `T` en el código.

{2} Los seis estados se guardan como parejas, en el orden
$$(0,B),(0,A),(1,B),(1,A),(2,B),(2,A)$$

La pareja $(c,p)$ queda en la posición $2c+p$, con $B=0$ y $A=1$.

{3} Cada decisión mueve la carga en −1, 0 o 1. Con esa lista se comprueba después si la decisión es factible.
|||
```python
precios = [20.0, 50.0]                 # B = 0, A = 1

estados_bat = []
nombres = []
for c in range(3):                     #@2
    for p in range(2):                 #@2
        estados_bat.append((c, p))     #@2
        nombres.append("(" + str(c) + "," + "BA"[p] + ")")

acciones_bat = ["desc", "esp", "carg"]     #@3
DESC, ESP, CARG = 0, 1, 2                  #@3
movimiento = [-1, 0, 1]                    #@3

print(nombres)
c, p = 1, 0
print("Posición de (1,B):", 2 * c + p)
```
:::

=== Retornos de la batería || paso=3,4 || ejemplo=●●○ Batería
:::cols 42 58
{4} Cargar cuesta el precio, descargar deja el 90&nbsp;% y esperar no mueve dinero.

| $r(s,a)$ | desc | esp | carg |
|---|---|---|---|
| (0,B) | – | 0 | −20 |
| (0,A) | – | 0 | −50 |
| (1,B) | 18 | 0 | −20 |
| (1,A) | 45 | 0 | −50 |
| (2,B) | 18 | 0 | – |
| (2,A) | 45 | 0 | – |

{3} La condición `0 <= c2 <= 2` deja por fuera descargar la batería vacía y cargar la llena.
|||
```python
r_bat = np.full((6, 3), np.nan)

for s in range(6):
    c, p = estados_bat[s]
    for a in range(3):
        c2 = c + movimiento[a]
        if 0 <= c2 <= 2:                      #@3
            if a == DESC:
                r_bat[s, a] = 0.9 * precios[p]    #@4
            elif a == ESP:
                r_bat[s, a] = 0.0             #@4
            else:
                r_bat[s, a] = -precios[p]     #@4

print(r_bat)
```
:::

=== Transiciones de la batería a mano || paso=5 || ejemplo=●●○ Batería
:::cols 44 56
{5} Desde $(1,B)$, la decisión fija la carga siguiente. El precio siguiente depende solo del precio de hoy, con las probabilidades del enunciado.

| Decisión | $c'$ | Precio B | Precio A |
|---|---|---|---|
| desc | 0 | (0,B) con 0,7 | (0,A) con 0,3 |
| esp | 1 | (1,B) con 0,7 | (1,A) con 0,3 |
| carg | 2 | (2,B) con 0,7 | (2,A) con 0,3 |

Con precio alto las probabilidades son 0,4 y 0,6. La decisión de la empresa no cambia el precio de la bolsa.
|||
La matriz de cargar completa, con guiones en las filas que no son factibles:

$$P^{\text{carg}}=\ \begin{array}{c|cccccc} & (0,B)&(0,A)&(1,B)&(1,A)&(2,B)&(2,A)\\ \hline (0,B)&0&0&0{,}7&0{,}3&0&0\\ (0,A)&0&0&0{,}4&0{,}6&0&0\\ (1,B)&0&0&0&0&0{,}7&0{,}3\\ (1,A)&0&0&0&0&0{,}4&0{,}6\\ (2,B)&-&-&-&-&-&-\\ (2,A)&-&-&-&-&-&-\end{array}$$
:::

=== Transiciones y descuento en Python || paso=5,6 || ejemplo=●●○ Batería
:::cols 42 58
{5} `P_precio` tiene las probabilidades del enunciado, con el precio de hoy en la fila. La probabilidad va a la columna `2 * c2 + p2`, que es la posición del estado $(c',p')$.

Las filas no factibles se quedan con el 1 de `np.eye(6)` y nunca se usan.

La fila `(1,B)` de la salida es la que se escribió a mano, con 0,7 y 0,3 en las dos últimas columnas.

{6} El factor de descuento de la batería es 0,9.
|||
```python chico
GAMMA = 0.9                                    #@6
P_precio = np.array([[0.7, 0.3],
                     [0.4, 0.6]])

P_bat = []
for a in range(3):
    P_a = np.eye(6)
    for s in range(6):
        c, p = estados_bat[s]
        c2 = c + movimiento[a]
        if 0 <= c2 <= 2:
            P_a[s] = 0.0
            for p2 in range(2):                          #@5
                P_a[s, 2 * c2 + p2] = P_precio[p, p2]    #@5
    P_bat.append(P_a)

print("Cargar:")
for s in range(4):
    print(nombres[s], P_bat[CARG][s])
```
:::

=== Ventana de una hora || paso=7 || ejemplo=●●○ Batería
:::cols 50 50
Con $\hat g=0$ el futuro vale 0 y cada decisión vale su retorno.

| $s$ | desc | esp | carg | Máximo | Decisión |
|---|---|---|---|---|---|
| (0,B) | – | **0** | −20 | 0 | esp |
| (0,A) | – | **0** | −50 | 0 | esp |
| (1,B) | **18** | 0 | −20 | 18 | desc |
| (1,A) | **45** | 0 | −50 | 45 | desc |
| (2,B) | **18** | 0 | – | 18 | desc |
| (2,A) | **45** | 0 | – | 45 | desc |

Es la regla del operador de la lámina 3. La columna de máximos es el $W$ con el que decide la ventana de dos horas. `mostrar` imprime $Q$ y la decisión de cada estado.
|||
```python chico
def mostrar(Q, politica):
    print("         desc     esp    carg")
    for s in range(6):
        fila = nombres[s]
        for a in range(3):
            fila += f"{Q[s, a]:8.2f}"
        print(fila, "", acciones_bat[politica[s]])

W = np.zeros(6)                                  #@7
pol_1, Q = codiciosa(P_bat, r_bat, GAMMA, W)     #@7
mostrar(Q, pol_1)

W = np.nanmax(Q, axis=1)                         #@7
print("W para 2 horas:", W)
```
:::

=== Ventana de dos horas || paso=7 || ejemplo=●●○ Batería
:::cols 62 38
Tener una unidad en la hora siguiente vale 26,1 en promedio si hoy el precio es bajo y 34,2 si es alto. Hoy equivale a
$$0{,}9\,[0{,}7\cdot 18+0{,}3\cdot 45]=23{,}49$$
$$0{,}9\,[0{,}4\cdot 18+0{,}6\cdot 45]=30{,}78$$

| $s$ | desc | esp | carg | Decisión |
|---|---|---|---|---|
| (0,B) | – | 0 | $-20+23{,}49=\mathbf{3{,}49}$ | carg |
| (0,A) | – | **0** | $-50+30{,}78=-19{,}22$ | esp |
| (1,B) | 18 | **23,49** | $-20+23{,}49=3{,}49$ | esp |
| (1,A) | **45** | 30,78 | $-50+30{,}78=-19{,}22$ | desc |
| (2,B) | $18+23{,}49=\mathbf{41{,}49}$ | 23,49 | – | desc |
| (2,A) | $45+30{,}78=\mathbf{75{,}78}$ | 30,78 | – | desc |
|||
```python
pol_2, Q = codiciosa(P_bat, r_bat,  #@7
                     GAMMA, W)         #@7
mostrar(Q, pol_2)
W = np.nanmax(Q, axis=1)               #@7
```

La batería vacía ya carga con precio bajo, porque la venta posible entra en la ventana. Con una unidad y precio bajo conviene esperar un precio alto.
:::

=== Ventana de tres horas || paso=7 || ejemplo=●●○ Batería
:::cols 52 48
El $W$ de la ventana anterior es $(3{,}49;\ 0;\ 23{,}49;\ 45;\ 41{,}49;\ 75{,}78)$. Cambia una sola decisión, la de la batería llena con precio bajo:

$$\text{desc: } 18+0{,}9\,[0{,}7\cdot 23{,}49+0{,}3\cdot 45]=44{,}95$$
$$\text{esp: } 0{,}9\,[0{,}7\cdot 41{,}49+0{,}3\cdot 75{,}78]=46{,}60$$

Con tres horas alcanza el tiempo para vender las dos unidades más adelante, así que se dejan de vender a 18.

En $(1,B)$, esperar vale 26,95 y cargar vale 26,60. Todavía gana esperar, por 0,35.
|||
```python
pol_3, Q = codiciosa(P_bat, r_bat,  #@7
                     GAMMA, W)         #@7
mostrar(Q, pol_3)
W = np.nanmax(Q, axis=1)               #@7
```
:::
??? Pida a los estudiantes que calculen cargar en $(1,B)$ antes de mirar la salida: $-20+0{,}9\,[0{,}7\cdot 41{,}49+0{,}3\cdot 75{,}78]=26{,}60$.

=== Ventana de cuatro horas || paso=7 || ejemplo=●●○ Batería
:::cols 52 48
Ahora $W=(6{,}95;\ 1{,}26;\ 26{,}95;\ 46{,}26;\ 46{,}60;\ 77{,}76)$. Cambia la decisión con una unidad y precio bajo:

$$\text{esp: } 0{,}9\,[0{,}7\cdot 26{,}95+0{,}3\cdot 46{,}26]=29{,}47$$
$$\text{carg: }{-20}+0{,}9\,[0{,}7\cdot 46{,}60+0{,}3\cdot 77{,}76]=30{,}35$$

Conviene llenar la batería mientras el precio esté bajo. La regla queda completa, con precio bajo se carga hasta llenar y con precio alto se vende.

| | Vacía | Una unidad | Llena |
|---|---|---|---|
| Bajo | carg | carg | esp |
| Alto | esp | desc | desc |
|||
```python
pol_4, Q = codiciosa(P_bat, r_bat,  #@7
                     GAMMA, W)         #@7
mostrar(Q, pol_4)
```
:::

=== Horizonte rodante: del algoritmo a la función || paso=7 || ejemplo=●●○ Batería
:::cols 40 60
**Datos.** $P$, $r$, $\gamma$, la función terminal $\hat g$ y la ventana $H$.

{a} Fijar $W=\hat g$ al final de la ventana.

{b} Repetir $H-1$ veces la inducción hacia atrás, $W(s)\leftarrow\max_a Q(s,a)$.

{c} Con el último $W$, escoger la decisión de hoy.

El modelo no cambia de una hora a otra. Por eso la ventana da la misma decisión cada vez que se visita un estado, y la función devuelve una política completa.

Con $H=4$ y $H=5$ la política es igual.
|||
```python
def horizonte_rodante(P, r, gamma, terminal, H):
    W = np.array(terminal, dtype=float)              #@a
    for k in range(H - 1):                           #@b
        politica, Q = codiciosa(P, r, gamma, W)      #@b
        W = np.nanmax(Q, axis=1)                     #@b
    politica, Q = codiciosa(P, r, gamma, W)          #@c
    return politica, Q

print("      ", *nombres)
for H in range(1, 6):
    pol, Q = horizonte_rodante(P_bat, r_bat, GAMMA,
                               np.zeros(6), H)
    print("H =", H, end="  ")
    for a in pol:
        print(acciones_bat[a].ljust(5), end=" ")
    print()
```
:::
??? **Minuto 60.** Error frecuente: poner `range(H)` en el ciclo. Eso da la política de la ventana $H+1$, porque la última comparación se hace fuera del ciclo.

=== Ocho horas de operación con la ventana rodante || paso=7 || ejemplo=●●○ Batería
:::cols 40 60
{a} En cada hora se planea desde cero una ventana de 4 horas.

{b} Se aplica solo la decisión del estado observado.

{c} Se sortea el precio de la hora siguiente, se observa el nuevo estado y la ventana avanza.

En estas ocho horas la batería carga pagando 20 y recibe 45 por cada venta. El operador que solo mira la hora actual empieza con la batería vacía, nunca carga y gana 0.

Con otra semilla cambian los precios y la ganancia. El valor esperado se calcula en la lámina siguiente.
|||
```python chico
rng = np.random.default_rng(1)
c, p = 0, 0                  # vacía, precio bajo
ganancia = 0.0
for hora in range(8):
    pol, Q = horizonte_rodante(P_bat, r_bat, GAMMA,  #@a
                               np.zeros(6), 4)       #@a
    s = 2 * c + p
    a = pol[s]                                       #@b
    ganancia += r_bat[s, a]                          #@b
    print("hora", hora, nombres[s], acciones_bat[a].ljust(4),
          "lleva", ganancia)
    c = c + movimiento[a]                            #@c
    if rng.random() < P_precio[p, 0]:                #@c
        p = 0                                        #@c
    else:
        p = 1                                        #@c
```
:::
??? La ganancia de esta lámina está sin descontar. Pregunta: ¿por qué se vuelve a planear si la tabla sale igual? Porque así se opera cuando el problema es grande y solo se calcula lo que hace falta desde el estado observado.

=== Pérdida de cada ventana frente a la óptima || paso=8 || ejemplo=●●● Función terminal
:::cols 42 58
La dificultad nueva es medir la calidad de cada ventana y mejorar $\hat g$ sin alargarla.

{a} La política óptima se calcula con la iteración de valor.

{b} El valor de cada ventana sale del sistema de ecuaciones.

{c} La pérdida es la mayor diferencia $V^*(s)-V(s)$ entre los seis estados.

| $H$ | $V(0,B)$ | Pérdida máxima |
|---|---|---|
| 1 | 0 | 38,01 |
| 2 | 29,93 | 8,08 |
| 3 | 29,93 | 6,08 |
| 4 | 34,79 | 0 |

Desde cuatro horas la política es la óptima.
|||
```python
pol_opt, W = iteracion_valor(P_bat, r_bat, GAMMA)  #@a
V_opt = evaluar_politica(P_bat, r_bat, GAMMA, pol_opt)

print("Óptima:", np.round(V_opt, 2))
for H in [1, 2, 3, 4]:
    pol, Q = horizonte_rodante(P_bat, r_bat, GAMMA,
                               np.zeros(6), H)
    V = evaluar_politica(P_bat, r_bat, GAMMA, pol)   #@b
    perdida = np.max(V_opt - V)                      #@c
    print("H =", H, np.round(V, 2), "pierde",
          round(abs(perdida), 2))
```

Las funciones `iteracion_valor` y `evaluar_politica` son las que se escribieron para la bicicleta. Solo cambian los datos que reciben.
:::
??? `abs` evita que se imprima un cero con signo menos por el redondeo. La mayor pérdida con $H=1$ ocurre en $(1,B)$, donde se vende a 18 una unidad que vale 56,01. Los valores 0, 18, 45, 41,49 y 75,78 de $H=1$ se pueden comprobar a mano con la cuenta de la lámina 3.

=== Función terminal a partir del precio de largo plazo || paso=7 || ejemplo=●●● Función terminal
:::cols 48 52
Con $\hat g=0$, la energía que queda al final de la ventana se cuenta como perdida. En realidad se venderá más adelante, a un precio que hoy no se conoce.

A largo plazo el precio está bajo una fracción $\mu_B$ del tiempo y alto una fracción $\mu_A$ (la **distribución estacionaria** del precio). Los cambios de bajo a alto y de alto a bajo se equilibran:
$$0{,}3\,\mu_B=0{,}4\,\mu_A,\quad \mu_B+\mu_A=1$$
$$\mu_B=\tfrac47,\qquad \mu_A=\tfrac37$$

Una venta deja en promedio
$$0{,}9\,\big(\tfrac47\cdot 20+\tfrac37\cdot 50\big)=29{,}57$$

Se redondea a 30 por unidad, $\hat g(c,p)=30\,c$.
|||
```python
# Una ecuación de equilibrio y la suma igual a 1
A = np.array([[0.3, -0.4],
              [1.0,  1.0]])
b = np.array([0.0, 1.0])
mu = np.linalg.solve(A, b)

venta = 0.9 * (mu[0] * 20 + mu[1] * 50)
print("Fracciones:", np.round(mu, 4))
print("Venta media:", round(venta, 2))

g_30 = np.zeros(6)
for s in range(6):
    c, p = estados_bat[s]
    g_30[s] = 30.0 * c                       #@7
print("g =", g_30)
```
:::
??? La distribución estacionaria es la de la clase 3. **Minuto 72.**

=== Ventana de una hora con función terminal $30\,c$ || paso=7 || ejemplo=●●● Función terminal
:::cols 56 44
Cada unidad guardada vale $0{,}9\cdot 30=27$ hoy, y dos valen 54.

| $s$ | desc | esp | carg | Decisión |
|---|---|---|---|---|
| (0,B) | – | 0 | $-20+27=\mathbf{7}$ | carg |
| (0,A) | – | **0** | $-50+27=-23$ | esp |
| (1,B) | 18 | 27 | $-20+54=\mathbf{34}$ | carg |
| (1,A) | **45** | 27 | $-50+54=4$ | desc |
| (2,B) | $18+27=45$ | **54** | – | esp |
| (2,A) | $45+27=\mathbf{72}$ | 54 | – | desc |

Con una sola hora se obtiene la política óptima, la misma que con $\hat g=0$ necesitó cuatro horas.
|||
```python
pol, Q = horizonte_rodante(            #@7
    P_bat, r_bat, GAMMA, g_30, 1)      #@7
mostrar(Q, pol)
print("¿Es la óptima?",
      np.array_equal(pol, pol_opt))
```

El cálculo se simplifica porque cada decisión compara el precio de hoy con 27. Se compra a 20, que es menos, y se vende a 45, que es más.
:::

=== Ventana de dos horas con la misma función terminal || paso=7,8 || ejemplo=●●● Función terminal
:::cols 48 52
El $W$ que resulta de la lámina anterior es $(7;\ 0;\ 34;\ 45;\ 54;\ 72)$. En $(1,B)$ se compara

$$\text{esp: } 0{,}9\,[0{,}7\cdot 34+0{,}3\cdot 45]=33{,}57$$
$$\text{carg: }{-20}+0{,}9\,[0{,}7\cdot 54+0{,}3\cdot 72]=33{,}46$$

Gana esperar por 0,11 y la política deja de ser óptima. La diferencia dentro de la ventana es pequeña, pero la decisión se repite cada vez que se llega a ese estado y la pérdida máxima es 6,08.

Alargar la ventana no garantiza una mejora. Lo que baja siempre es la cota de la lámina 11.
|||
```python
for H in [1, 2, 3, 4]:
    pol, Q = horizonte_rodante(P_bat, r_bat, GAMMA,
                               g_30, H)
    V = evaluar_politica(P_bat, r_bat, GAMMA, pol)
    perdida = abs(np.max(V_opt - V))             #@8
    print("H =", H, "| en (1,B):",
          acciones_bat[pol[2]].ljust(4),
          "| pérdida máxima", round(perdida, 2))

pol, Q = horizonte_rodante(P_bat, r_bat, GAMMA,
                           g_30, 2)
print("Q en (1,B) con H = 2:", np.round(Q[2], 2))
```
:::
??? La cota de la lámina 11 con $\hat g=30\,c$ y $H=1$ da cerca de 795, y la pérdida real es 0. La cota sirve para saber qué conviene mejorar y suele ser mucho mayor que la pérdida real.

=== Pérdida según la ventana y la función terminal || paso=8 || ejemplo=●●● Función terminal
:::cols 56 44
```python oculto alt="Pérdida máxima frente a la óptima para ventanas de 1 a 6 horas con función terminal 0, 30c y 40c"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.2))
curvas = {}
for kappa in [0, 30, 40]:
    g = np.array([kappa * est[0] for est in estados_bat], dtype=float)
    curvas[kappa] = [abs(np.max(V_opt - evaluar_politica(P_bat, r_bat, GAMMA, horizonte_rodante(P_bat, r_bat, GAMMA, g, H)[0]))) for H in range(1, 7)]
x = list(range(1, 7))
eje.plot(x, curvas[0], color=VINO, marker="o")
eje.plot(x, curvas[30], color=AZUL, marker="s")
eje.plot(x, curvas[40], color=DORADO, marker="^", linestyle="--")
eje.text(1.15, 38, "función terminal 0: 38,01", color=VINO, va="center")
eje.text(1.42, 3.9, "30 c", color=AZUL, ha="right")
eje.annotate("40 c", (4.5, 0), (4.1, 7), color=DORADO, arrowprops=dict(arrowstyle="-", color=DORADO, lw=0.8))
for h in [1, 2]:
    eje.text(x[h] + 0.12, curvas[0][h] + 1.5, f"{curvas[0][h]:.2f}".replace(".", ","), color=VINO)
eje.set_xlabel("Ventana H (horas)"); eje.set_ylabel("Pérdida máxima frente a la óptima"); eje.set_ylim(-2, 42); eje.set_xticks(x)
```
|||
Con $\hat g=0$ hacen falta cuatro horas para llegar a la pérdida cero.

Con $\hat g=30\,c$, la ventana de una hora ya es óptima. La de dos horas pierde 6,08 y desde tres vuelve a ser óptima.

Con $\hat g=40\,c$, todas las ventanas son óptimas en este problema.

Una función terminal cercana a $V^*$ permite usar una ventana corta, que cuesta menos calcular. Cada hora adicional agrega estados que se pueden alcanzar y que hay que recorrer.
:::

=== Ejercicio: función terminal $60\,c$ || paso=7,8 || ejemplo=●●● Función terminal
:::cols 46 54
La empresa propone $\hat g(c,p)=60\,c$ y una ventana de una hora.

1. ¿Cuánto vale hoy guardar una unidad? ¿Y guardar dos?
2. Calcule a mano las tres decisiones en $(1,A)$ y escoja la mejor.
3. ¿Qué hace esta política cuando la batería se llena?
4. Compare los 60 con lo máximo que puede dejar una venta.

|||
<details>
<summary>Respuesta (tecla R)</summary>

Guardar una vale $0{,}9\cdot 60=54$ y guardar dos, 108. En $(1,A)$, descargar vale 45, esperar 54 y cargar $-50+108=58$.

```python
g_60 = 2 * g_30
pol, Q = horizonte_rodante(
    P_bat, r_bat, GAMMA, g_60, 1)
mostrar(Q, pol)
V = evaluar_politica(P_bat, r_bat, GAMMA, pol)
print("Valor:", np.round(V, 2))
```

La batería se llena aun con precio alto y nunca vende. Ninguna venta deja más de 45, así que 60 exagera el valor de la energía.

</details>
:::
??? **Minuto 80.** Cinco minutos en parejas. Con una ventana de tres horas, la misma función terminal ya da la política óptima.

=== Regla de operación de la batería || paso=8 || ejemplo=●●● Batería
:::cols 48 52
Con precio bajo se carga hasta llenar y con precio alto se vende. Se espera cuando la batería está llena y el precio es bajo, o cuando está vacía y el precio es alto.

| Regla | $V(0,B)$ | $V(2,B)$ |
|---|---|---|
| Solo la hora actual | 0 | 41,49 |
| $H=2$, $\hat g=0$ | 29,93 | 67,93 |
| $H=1$, $\hat g=30\,c$ | 34,79 | 76,01 |

Con la batería vacía y precio bajo, la ganancia esperada sube de 0 a 34,79.

Escriba en `mi_regla` las seis decisiones que anotó al comienzo de la clase y compare. La del ejemplo carga solo cuando la batería está vacía y pierde 4,86 desde $(0,B)$.
|||
```python
# Vacía, una unidad y llena; en cada par, precio B y A
mi_regla = ["carg", "esp", "esp", "desc",
            "esp", "desc"]

pol = []
for nombre in mi_regla:
    pol.append(acciones_bat.index(nombre))
V = evaluar_politica(P_bat, r_bat, GAMMA, pol)       #@8

print("estado  mi regla  óptima")
for s in range(6):
    print(nombres[s], str(round(V[s], 2)).rjust(9),
          str(round(V_opt[s], 2)).rjust(8))
```
:::
??? **Minuto 86.** Pida dos o tres reglas distintas y evalúelas en vivo cambiando la lista. Si alguien vende siempre que tiene energía, compare con la regla de la hora actual.

=== Del enunciado a la solución con horizonte rodante || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Batería, $\hat g=0$ | Batería, $\hat g=30\,c$ |
|---|---|---|---|---|
| {2} | Estado | condición | carga y precio | carga y precio |
| {3} | Decisión | usar, reparar | desc, esp, carg | desc, esp, carg |
| {4} | Retorno | tabla fija | $0{,}9\,p$, 0 o $-p$ | $0{,}9\,p$, 0 o $-p$ |
| {5} | Transición | tabla fija | $c'$ por la decisión, $p'$ por el precio de hoy | la misma |
| {6} | Descuento | 0,5 | 0,9 | 0,9 |
| {7} | Ventana que basta | 2 semanas | 4 horas | 1 hora |
| {8} | Solución | reparar la mala | cargar en B, vender en A | la misma |

El método necesita las probabilidades, los retornos y una función terminal, y entrega la decisión de hoy desde el estado observado. Funciona mal cuando la ventana es corta y la función terminal está lejos de $V^*$, y se vuelve lento cuando hay muchas decisiones o cuando la ventana es larga.

En la próxima clase se parte de una regla que ya se usa, «llenar siempre la bodega», y se mejora probando cada decisión de hoy. Es el método de *rollout*.
