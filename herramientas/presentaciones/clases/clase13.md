numero: 13
titulo: El programa primal y el dual
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 13. El programa primal y el dual || tipo=portada
Modelos de decisión en el tiempo · Semana 7, primera clase

Al terminar, usted escribe un proceso de decisión como un programa lineal, pasa cada variable, el objetivo y cada restricción a una línea de `PuLP`, y lee la política óptima en las restricciones que se cumplen con igualdad.

=== El problema: resolver la cafetería sin iterar || ejemplo=Cafetería
:::cols 50 50
Cada mes, una cafetería con ventas altas (A) o bajas (B) decide si hace publicidad (P) o no (N). La publicidad cuesta 3 millones y aumenta la probabilidad de tener ventas altas el mes siguiente. El descuento es $\gamma=0{,}9$.

En la semana 6 se resolvió con iteración de valor, que empieza en $V_0=(0;\ 0)$ y mejora la aproximación en cada vuelta.

¿Cuántas iteraciones cree usted que hicieron falta para quedar a menos de 0,005 millones de $V^*$? Escriba una cifra.
|||
| | $r(s,\text{N})$ | $r(s,\text{P})$ |
|---|---|---|
| A | 8 | 5 |
| B | 3 | 0 |

| | Pasa a A con N | Pasa a A con P |
|---|---|---|
| A | 0,6 | 0,9 |
| B | 0,2 | 0,7 |

Hoy se busca una forma de obtener $V^*(A)$ y $V^*(B)$ de una sola vez.
:::
??? **Minuto 0.** Un minuto para escribir la cifra. Se revisa en la lámina siguiente y el problema se cierra en la lámina 29.

=== Iteraciones que necesita la iteración de valor || paso=7 || ejemplo=Cafetería
:::cols 40 60
Es el ciclo de la clase 11. En cada vuelta se calcula

$$V_{k}(s)=\max_a\Big\{r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)V_{k-1}(s')\Big\}$$

y se para cuando el cambio es menor que $\varepsilon\,(1-\gamma)/(2\gamma)$, con $\varepsilon=0{,}01$.

Se necesitan 88 iteraciones, y el resultado sigue siendo aproximado.

Un programa lineal tiene como variables a $V(A)$ y $V(B)$ y entrega su valor exacto con una sola llamada a un programa de optimización.
|||
```python
import numpy as np

gamma = 0.9
r_cafe = np.array([[8.0, 5.0], [3.0, 0.0]])
P_cafe = [np.array([[0.6, 0.4], [0.2, 0.8]]),
          np.array([[0.9, 0.1], [0.7, 0.3]])]

V = np.zeros(2)
cambio, k = 1.0, 0
while cambio >= 0.01 * (1 - gamma) / (2 * gamma):
    nuevo = np.zeros(2)
    for s in range(2):
        sin = r_cafe[s, 0] + gamma * P_cafe[0][s] @ V
        con = r_cafe[s, 1] + gamma * P_cafe[1][s] @ V
        nuevo[s] = max(sin, con)
    cambio = np.max(np.abs(nuevo - V))
    V, k = nuevo, k + 1

print("Iteraciones:", k, "| V =", np.round(V, 4))
```
:::

=== La bicicleta sin final de temporada || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 44 56
{1} Se decide cada semana, $t=0,1,2,\dots$, sin final.

{2} $\mathcal S=\{B,M\}$. {3} La buena se usa; la mala se usa o se repara.

{4} Los retornos, en miles, y {5} las transiciones son los de la clase 9. La buena amanece mala con probabilidad 0,5 y la reparada queda buena.

{6} El descuento es $\gamma=0{,}5$.

$$r=\ \begin{array}{c|cc} & \text{usar} & \text{reparar}\\ \hline B&22&-\\ M&1&-8\end{array}$$

Con dos estados y tres pares factibles, el programa lineal tendrá dos variables y tres restricciones.
|||
```python
estados = ["B", "M"]                         #@2
acciones = ["usar", "reparar"]               #@3

r = np.array([
    [22.0, np.nan],                          #@4
    [ 1.0,   -8.0],                          #@4
])
P = [np.array([[0.5, 0.5], [0.0, 1.0]]),     # usar  #@5
     np.array([[1.0, 0.0], [1.0, 0.0]])]     # reparar  #@5
gamma_bici = 0.5                             #@6

pares = 0
for s in range(2):
    for a in range(2):
        if not np.isnan(r[s, a]):
            pares = pares + 1
print("Variables:", len(estados))
print("Restricciones:", pares)
```
:::
??? **Minuto 5.** Pregunta: ¿por qué hay tres pares y no cuatro? Porque reparar la buena no es factible, y la casilla lleva `np.nan`.

=== Una desigualdad por cada par de estado y decisión || paso=7 || ejemplo=●○○ Bicicleta
En la ecuación de Bellman, $V(s)$ es el máximo de lo que valen las decisiones. Un máximo es mayor o igual que cada uno de los números que compara, y de ahí sale una desigualdad por decisión.

| Par | $V(s)\ge r(s,a)+0{,}5\sum_{s'}P(s'\mid s,a)V(s')$ | Con las variables a la izquierda |
|---|---|---|
| usar en B | $V(B)\ge 22+0{,}5\,[0{,}5\,V(B)+0{,}5\,V(M)]$ | $0{,}75\,V(B)-0{,}25\,V(M)\ge 22$ |
| usar en M | $V(M)\ge 1+0{,}5\,V(M)$ | $0{,}5\,V(M)\ge 1$ |
| reparar en M | $V(M)\ge -8+0{,}5\,V(B)$ | $-0{,}5\,V(B)+V(M)\ge -8$ |

La variable del propio estado empieza con coeficiente 1 y a cada variable $V(s')$ se le resta $\gamma P(s'\mid s,a)$.

```python
for s, a in [(0, 0), (1, 0), (1, 1)]:
    coef = np.zeros(2)
    coef[s] = 1                              #@c
    coef = coef - gamma_bici * P[a][s]       #@c
    print(acciones[a].rjust(7), "en", estados[s], coef, ">=", r[s, a])
```
??? Error frecuente: olvidar el 1 del propio estado cuando la decisión puede dejar el sistema donde está. En usar en B, $1-0{,}5\cdot 0{,}5=0{,}75$.

=== Por qué se minimiza || paso=7 || ejemplo=●○○ Bicicleta
Muchos vectores cumplen las tres desigualdades. Todos son mayores o iguales que $V^*$ en cada estado, así que $V^*$ es el más pequeño y se encuentra al minimizar la suma, $\min\ V(B)+V(M)$, con las variables libres de signo.

:::cols 14 72 14
|||
![La región factible está por encima de las tres rectas y su esquina más baja es (32; 8)](../../../diagramas/c07_primal.svg)
|||
:::

| Punto $(V(B);\ V(M))$ | $(40;\ 20)$ | $(36;\ 10)$ | $(32;\ 8)$ | $(30;\ 7)$ |
|---|---|---|---|---|
| ¿Cumple las tres? | sí | sí | sí | no, falla usar en B |
| Suma | 60 | 46 | 40 | 37 |

En $(30;\ 7)$, usar la buena vale $22+0{,}25\cdot 30+0{,}25\cdot 7=31{,}25$, más que los 30 que se le asignaron a B.
??? **Minuto 14.** Pida que cada estudiante proponga un punto y lo revise. Los retornos son utilidades y muchos esperan un «maximizar». El máximo ya está en las desigualdades, y el objetivo busca el menor vector que las cumple.

=== Las variables y el objetivo en PuLP || paso=7 || ejemplo=●○○ Bicicleta
:::cols 44 56
Un programa de `PuLP` se arma en el mismo orden en que se escribe en el tablero.

{a} Cada variable del modelo es una `LpVariable`. Sin más datos es libre de signo, como $V(B)$ y $V(M)$.

{b} El objetivo es $\min\ V(B)+V(M)$. `LpMinimize` fija el sentido, y la expresión se agrega al programa con `+=`.

La expresión no lleva `>=`, `<=` ni `==`. Por eso `PuLP` la toma como objetivo.
|||
```python
import pulp

bici = pulp.LpProblem("bicicleta", pulp.LpMinimize)   #@b

V_B = pulp.LpVariable("V_B")                 #@a
V_M = pulp.LpVariable("V_M")                 #@a

bici += V_B + V_M                            #@b

print("Objetivo:", bici.objective)
print("Cota inferior de V_B:", V_B.lowBound)
```
:::
??? `None` significa que la variable no tiene cota. Error frecuente: poner `lowBound=0` por costumbre. En la ferretería los valores son negativos y, con esa cota, el programa respondería $V=0$ en todos los estados.

=== Las restricciones en PuLP || paso=7 || ejemplo=●○○ Bicicleta
:::cols 42 58
{c} Cada desigualdad es una línea con `>=`. Se escribe tal como sale de Bellman, y el texto después de la coma es el nombre de la restricción.

$$V(B)-0{,}5\,[0{,}5V(B)+0{,}5V(M)]\ge 22$$
$$V(M)-0{,}5\,V(M)\ge 1$$
$$V(M)-0{,}5\,V(B)\ge -8$$

`PuLP` agrupa los términos. La función `mostrar` imprime cada fila con coeficientes de dos decimales, y las tres coinciden con las que se obtuvieron a mano.
|||
```python
bici += (V_B - 0.5 * (0.5 * V_B + 0.5 * V_M) >= 22,   #@c
         "usar_B")                           #@c
bici += V_M - 0.5 * V_M >= 1, "usar_M"       #@c
bici += V_M - 0.5 * V_B >= -8, "reparar_M"   #@c

def mostrar(programa):
    signo = {1: ">=", 0: "=", -1: "<="}
    for nombre, fila in programa.constraints.items():
        texto = nombre + ":"
        for v in programa.variables():
            coef = fila.get(v, 0)
            if coef != 0:
                texto += f" {coef:+.2f} {v}"
        print(texto, signo[fila.sense],
              round(0 - fila.constant, 2))

mostrar(bici)
```
:::
??? La misma instrucción `+=` agrega el objetivo o una restricción. `PuLP` distingue los dos casos por el signo de comparación. No se detenga en `mostrar`, que solo da formato a la salida.

=== Solución y holguras de la bicicleta || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 44 56
{d} `solve` llama al programa de optimización. Hay que revisar que el estado sea `Optimal` antes de usar los números.

{e} La holgura es el lado izquierdo menos el derecho.

| Par | Lado izquierdo | Holgura |
|---|---|---|
| usar en B | $0{,}75\cdot 32-0{,}25\cdot 8=22$ | 0 |
| usar en M | $0{,}5\cdot 8=4$ | 3 |
| reparar en M | $-0{,}5\cdot 32+8=-8$ | 0 |

La política óptima usa la buena y repara la mala, que son las decisiones con holgura cero. Usar la mala vale $1+4=5$, 3 menos que $V^*(M)=8$.
|||
```python
bici.solve(pulp.PULP_CBC_CMD(msg=0))         #@d
print("Estado:", pulp.LpStatus[bici.status])
print("V(B) =", V_B.value())                 #@d
print("V(M) =", V_M.value())                 #@d

for nombre, fila in bici.constraints.items():
    holgura = fila.value()                   #@e
    if abs(holgura) < 1e-6:                  #@e
        print(nombre, "activa")
    else:
        print(nombre, "holgura", holgura)
```
:::
??? **Minuto 26.** `msg=0` evita que el optimizador imprima su registro. `fila.value()` da el lado izquierdo menos el derecho, y el atributo `slack` de `PuLP` trae el signo contrario en las restricciones con `>=`.

=== El modelo de la cafetería como datos || paso=1,2,3,4,5,6 || ejemplo=●●○ Cafetería
:::cols 46 54
{1} Se decide cada mes, sin final.

{2} $\mathcal S=\{A,B\}$.

{3} $\mathcal A(s)=\{\text N,\text P\}$ en los dos estados.

{4} {5} Los retornos y las matrices se escribieron en la lámina 3.

$$P^{\text N}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}6&0{,}4\\ B&0{,}2&0{,}8\end{array}\qquad P^{\text P}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}9&0{,}1\\ B&0{,}7&0{,}3\end{array}$$

{6} $\gamma=0{,}9$.

Respecto a la bicicleta hay una dificultad nueva. Cada estado tiene dos decisiones factibles, y las cuatro restricciones se van a escribir con ciclos en lugar de una por una.
|||
```python
estados = ["A", "B"]                         #@2
acciones = ["N", "P"]                        #@3
gamma = 0.9                                  #@6

for a in range(2):
    print("Decisión", acciones[a])
    for s in range(2):
        print("  desde", estados[s],
              "| retorno", r_cafe[s, a],     #@4
              "| pasa a", P_cafe[a][s])      #@5
```
:::

=== Las cuatro restricciones de la cafetería || paso=7 || ejemplo=●●○ Cafetería
| Par | Desigualdad de Bellman | Con las variables a la izquierda |
|---|---|---|
| (A, N) | $V(A)\ge 8+0{,}9\,[0{,}6\,V(A)+0{,}4\,V(B)]$ | $0{,}46\,V(A)-0{,}36\,V(B)\ge 8$ |
| (A, P) | $V(A)\ge 5+0{,}9\,[0{,}9\,V(A)+0{,}1\,V(B)]$ | $0{,}19\,V(A)-0{,}09\,V(B)\ge 5$ |
| (B, N) | $V(B)\ge 3+0{,}9\,[0{,}2\,V(A)+0{,}8\,V(B)]$ | $-0{,}18\,V(A)+0{,}28\,V(B)\ge 3$ |
| (B, P) | $V(B)\ge 0+0{,}9\,[0{,}7\,V(A)+0{,}3\,V(B)]$ | $-0{,}63\,V(A)+0{,}73\,V(B)\ge 0$ |

:::cols 62 38
```python chico
filas, lado, nombres = [], [], []
for s in range(2):
    for a in range(2):
        coef = np.zeros(2)
        coef[s] = 1                          #@c
        coef = coef - gamma * P_cafe[a][s]   #@c
        filas.append(coef)
        lado.append(r_cafe[s, a])            #@c
        nombres.append(estados[s] + "_" + acciones[a])
        print(nombres[-1], np.round(coef, 2), ">=", r_cafe[s, a])
```
|||
{c} Los dos ciclos recorren los cuatro pares y hacen con cada uno la misma cuenta de la bicicleta.

¿Cuáles dos de las cuatro restricciones cree usted que se cumplen con igualdad en el óptimo? Escriba su respuesta.
:::
??? **Minuto 32.** Deje que hagan a mano la fila (B, P) antes de mostrarla: $1-0{,}9\cdot 0{,}3=0{,}73$ y $-0{,}9\cdot 0{,}7=-0{,}63$.

=== El programa primal en el plano || paso=7 || ejemplo=●●○ Cafetería
:::cols 58 42
```python oculto alt="Región factible del primal de la cafetería, limitada por (A,N) y (B,P), con el vértice (53,578; 46,2385)"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.5))
x = np.linspace(44, 68, 400)
rectas = []
for i in range(4):
    rectas.append((lado[i] - filas[i][0] * x) / filas[i][1])
abajo = np.maximum(rectas[2], rectas[3]); arriba = np.minimum(np.minimum(rectas[0], rectas[1]), 64)
eje.fill_between(x, abajo, arriba, where=arriba >= abajo, color=VERDE, alpha=0.13, linewidth=0)
for i, col in enumerate([AZUL, DORADO, GRIS, VINO]):
    eje.plot(x, rectas[i], color=col)
eje.text(67.4, 64.6, "(A, N)", color=AZUL, ha="center"); eje.text(56.6, 64.6, "(A, P)", color=DORADO, ha="center")
eje.text(68.3, rectas[2][-1], "(B, N)", color=GRIS, va="center"); eje.text(68.3, rectas[3][-1], "(B, P)", color=VINO, va="center")
eje.plot(x, 99.8165 - x, color="black", linestyle=":", linewidth=1.5)
eje.text(50.2, 39.4, "V(A) + V(B) = 99,82", fontsize=10)
eje.plot([53.578], [46.2385], "o", color="black"); eje.text(57.2, 45.0, "(53,578; 46,2385)", va="center", fontweight="bold")
eje.text(64.5, 57.8, "factible", color=VERDE, ha="center", va="center")
eje.set_xlim(44, 68); eje.set_ylim(37, 64); eje.set_xlabel("V(A)"); eje.set_ylabel("V(B)"); eje.grid(False)
```
|||
$$\begin{aligned}\min\ & V(A)+V(B)\\ \text{s. a. }& 0{,}46\,V(A)-0{,}36\,V(B)\ge 8\\ & 0{,}19\,V(A)-0{,}09\,V(B)\ge 5\\ & {-0{,}18}\,V(A)+0{,}28\,V(B)\ge 3\\ & {-0{,}63}\,V(A)+0{,}73\,V(B)\ge 0\end{aligned}$$

Cada restricción deja un lado de su recta. La zona verde cumple las cuatro.

La recta punteada reúne los puntos con la misma suma. Al bajarla, el último punto que toca de la zona verde es una esquina, donde se cortan las rectas de (A, N) y (B, P).
:::

=== Los seis cortes de las rectas || paso=7 || ejemplo=●●○ Cafetería
:::cols 42 58
El óptimo está en una esquina, es decir, en el corte de dos rectas. En el corte de (A,&nbsp;N) y (B,&nbsp;P),

$$V(B)=\frac{0{,}63}{0{,}73}\,V(A)$$
$$\Big(0{,}46-0{,}36\cdot\frac{0{,}63}{0{,}73}\Big)V(A)=0{,}149315\,V(A)=8$$

y resulta $V(A)=53{,}578$ y $V(B)=46{,}2385$.

El código repite la cuenta con las seis parejas de rectas y revisa las cuatro restricciones. Solo este corte es factible.

Un corte de estados distintos es el valor de una política. El de (A, N) y (B, N) es el valor de nunca hacer publicidad, que resulta infactible porque alguna decisión lo mejora.
|||
```python chico
G = np.array(filas)
b = np.array(lado)

print("rectas        V(A)     V(B)     suma   ¿factible?")
for i in range(4):
    for k in range(i + 1, 4):
        punto = np.linalg.solve(G[[i, k]], b[[i, k]])
        cumple = np.all(G @ punto >= b - 1e-9)
        if cumple:
            texto = "sí"
        else:
            texto = "no"
        print(nombres[i], nombres[k],
              f"{punto[0]:9.4f}{punto[1]:9.4f}",
              f"{punto.sum():8.4f}  ", texto)
```
:::
??? **Minuto 42.** `G[[i, k]]` toma las filas `i` y `k` de la matriz. Pregunta: ¿por qué el corte de (A, N) con (A, P) no corresponde a ninguna política? Porque son dos decisiones del mismo estado y falta la de B.

=== Las variables y el objetivo escritos con ciclos || paso=7 || ejemplo=●●○ Cafetería
:::cols 44 56
{a} Una variable por estado. El ciclo las guarda en la lista `V`, y `V[s]` ocupa en el código el lugar de $V(s)$.

{b} El objetivo es
$$\min\ \sum_{s}c(s)\,V(s)$$

`lpSum` se lee igual que la sumatoria, «la suma de $c(s)V(s)$ para $s$ en los estados».

Los pesos $c(s)$ pueden ser cualquier par de números positivos, porque $V^*$ es la misma solución para todos. Se usa $c=(1;\ 1)$.
|||
```python
cafe = pulp.LpProblem("cafeteria", pulp.LpMinimize)   #@b
c = [1, 1]                                   #@b

V = []
for s in range(2):                           #@a
    V.append(pulp.LpVariable("V_" + estados[s]))   #@a

cafe += pulp.lpSum(c[s] * V[s] for s in range(2))  #@b

print("Variables:", V)
print("Objetivo:", cafe.objective)
```
:::
??? En la bicicleta se escribió `V_B + V_M`. Con 4 estados o con 400, la línea de `lpSum` es la misma.

=== Las restricciones escritas con dos ciclos || paso=7 || ejemplo=●●○ Cafetería
:::cols 42 58
{c} Para cada $s$ y cada $a$,
$$V(s)-\gamma\sum_{s'}P(s'\mid s,a)\,V(s')\ge r(s,a)$$

| Matemática | Código |
|---|---|
| para cada $s$, para cada $a$ | los dos `for` |
| $\sum_{s'}P(s'\mid s,a)V(s')$ | `futuro` |
| $V(s)-\gamma\,(\cdot)\ge r(s,a)$ | `cafe += ... >= ...` |

El nombre de la restricción guarda el par al que pertenece, por ejemplo `A_N`. Las filas que se imprimen son las cuatro de la tabla hecha a mano.
|||
```python
for s in range(2):                           #@c
    for a in range(2):                       #@c
        futuro = pulp.lpSum(P_cafe[a][s, s2] * V[s2]   #@c
                            for s2 in range(2))  #@c
        nombre = estados[s] + "_" + acciones[a]
        cafe += (V[s] - gamma * futuro       #@c
                 >= r_cafe[s, a], nombre)    #@c

mostrar(cafe)
```
:::
??? Error frecuente: escribir `P_cafe[a][s2, s]`. La fila de la matriz es el estado de hoy. En el dual sí se recorre una columna, y conviene anunciarlo.

=== Solución del primal y política de la cafetería || paso=7,8 || ejemplo=●●○ Cafetería
:::cols 44 56
{d} El programa da $V^*(A)=53{,}578$ y $V^*(B)=46{,}2385$, el vértice que se calculó a mano.

{e} En cada estado se escoge la decisión con holgura cero.

| Par | Holgura | Restricción |
|---|---|---|
| (A, N) | 0 | activa |
| (A, P) | $6{,}0183-5=1{,}0183$ | inactiva |
| (B, N) | $3{,}3028-3=0{,}3028$ | inactiva |
| (B, P) | 0 | activa |

La cafetería hace publicidad solo con ventas bajas. Las dos restricciones activas son (A, N) y (B, P). Compárelas con las que usted escribió.
|||
```python
cafe.solve(pulp.PULP_CBC_CMD(msg=0))         #@d
print("Estado:", pulp.LpStatus[cafe.status])
V_cafe = [V[0].value(), V[1].value()]        #@d
print("V* =", np.round(V_cafe, 4))

for s in range(2):
    for a in range(2):
        nombre = estados[s] + "_" + acciones[a]
        holgura = cafe.constraints[nombre].value()   #@e
        if abs(holgura) < 1e-6:              #@e
            print("Con ventas", estados[s],
                  "se escoge", acciones[a])
        else:
            print(nombre, "holgura", round(holgura, 4))
```
:::
??? La holgura de (B, N) dice cuánto se pierde si en un mes de ventas bajas no se hace publicidad y después se sigue la política óptima, 0,3028 millones.

=== Del primal al dual || paso=7 || ejemplo=●●○ Cafetería
:::cols 46 54
A cada restricción del primal le corresponde una variable $x(s,a)\ge 0$ y a cada variable $V(s)$, una ecuación.

| | $V(A)$ | $V(B)$ | $r$ |
|---|---|---|---|
| $x(A,\text N)$ | 0,46 | −0,36 | 8 |
| $x(A,\text P)$ | 0,19 | −0,09 | 5 |
| $x(B,\text N)$ | −0,18 | 0,28 | 3 |
| $x(B,\text P)$ | −0,63 | 0,73 | 0 |
| **Peso $c$** | 1 | 1 | |

El primal se lee por filas y el dual, por columnas.
|||
La columna de $r$ es el objetivo,
$$\max\ 8\,x(A,\text N)+5\,x(A,\text P)+3\,x(B,\text N)+0\,x(B,\text P)$$

La columna de $V(A)$ es la primera ecuación,
$$0{,}46\,x(A,\text N)+0{,}19\,x(A,\text P)-0{,}18\,x(B,\text N)-0{,}63\,x(B,\text P)=1$$

y la de $V(B)$, la segunda,
$$-0{,}36\,x(A,\text N)-0{,}09\,x(A,\text P)+0{,}28\,x(B,\text N)+0{,}73\,x(B,\text P)=1$$

En la próxima clase se verá que $x(s,a)$ cuenta las veces que el sistema pasa por el par $(s,a)$, con descuento.
:::
??? **Minuto 56.** Las ecuaciones llevan `=` porque las variables $V(s)$ son libres de signo.

=== El dual resuelto a mano || paso=7 || ejemplo=●●○ Cafetería
Si una restricción del primal tiene holgura, su variable del dual vale cero. Esta propiedad se llama holgura complementaria. Aquí $x(A,\text P)=0$ y $x(B,\text N)=0$, y quedan dos ecuaciones con dos incógnitas.

:::cols 50 50
$$\begin{aligned}0{,}46\,x(A,\text N)-0{,}63\,x(B,\text P)&=1\\ -0{,}36\,x(A,\text N)+0{,}73\,x(B,\text P)&=1\end{aligned}$$

El determinante es $0{,}46\cdot 0{,}73-0{,}63\cdot 0{,}36=0{,}109$.

$$x(A,\text N)=\frac{0{,}73+0{,}63}{0{,}109}=12{,}4771$$
$$x(B,\text P)=\frac{0{,}46+0{,}36}{0{,}109}=7{,}5229$$
|||
```python
activas = [0, 3]                 # (A, N) y (B, P)
columnas = G[activas].T
x_mano = np.linalg.solve(columnas, [1, 1])

print("Determinante:",
      round(np.linalg.det(columnas), 4))
print("x(A,N) y x(B,P):", np.round(x_mano, 4))
print("Objetivo:", round(8 * x_mano[0]
                         + 0 * x_mano[1], 4))
```
:::

El objetivo del dual vale $8\cdot 12{,}47706+0\cdot 7{,}52294=99{,}8165$, igual que $V^*(A)+V^*(B)$. Los dos programas tienen siempre el mismo valor óptimo, y esa igualdad sirve para comprobar una solución.
??? `.T` cambia filas por columnas. Es la misma lectura por columnas de la lámina anterior.

=== El dual en PuLP || paso=7 || ejemplo=●●○ Cafetería
:::cols 42 58
{a} Una variable por par, con `lowBound=0` porque $x(s,a)\ge 0$. Se guardan en un diccionario, y `x[s, a]` ocupa el lugar de $x(s,a)$.

{b} El objetivo es $\max\ \sum_{s,a}r(s,a)\,x(s,a)$.

{c} Hay una ecuación por estado $s'$,
$$\sum_a x(s',a)-\gamma\sum_{s,a}P(s'\mid s,a)\,x(s,a)=c(s')$$

La igualdad se escribe con `==`. En `P_cafe[a][s, s2]` queda fija la columna `s2` y se recorren las filas.
|||
```python chico
dual = pulp.LpProblem("dual", pulp.LpMaximize)        #@b
x = {}
for s in range(2):                                    #@a
    for a in range(2):                                #@a
        x[s, a] = pulp.LpVariable(                    #@a
            "x_" + estados[s] + acciones[a], lowBound=0)   #@a

dual += pulp.lpSum(r_cafe[s, a] * x[s, a]             #@b
                   for (s, a) in x)                   #@b

for s2 in range(2):                                   #@c
    propias = pulp.lpSum(x[s2, a] for a in range(2))  #@c
    llegan = pulp.lpSum(P_cafe[a][s, s2] * x[s, a]    #@c
                        for (s, a) in x)              #@c
    dual += propias - gamma * llegan == c[s2], estados[s2]   #@c

mostrar(dual)
```
:::
??? Recorrer `for (s, a) in x` recorre las llaves del diccionario, es decir, los pares. Compare las dos filas de la salida con las columnas de la tabla de la lámina 17.

=== Solución del dual y precios del primal || paso=7,8 || ejemplo=●●○ Cafetería
:::cols 44 56
{d} El dual se resuelve con la misma instrucción.

{e} Las variables positivas señalan las decisiones óptimas, N con ventas altas y P con ventas bajas.

| | $x(s,\text N)$ | $x(s,\text P)$ |
|---|---|---|
| A | 12,4771 | 0 |
| B | 0 | 7,5229 |

Al resolver el primal, `PuLP` ya había calculado estos números. Los guarda en el atributo `pi` de cada restricción, que es su precio dual.

Si $r(A,\text N)$ sube de 8 a 8,1, el valor óptimo sube $0{,}1\cdot 12{,}4771=1{,}2477$.
|||
```python
dual.solve(pulp.PULP_CBC_CMD(msg=0))         #@d
print("Estado:", pulp.LpStatus[dual.status])
print("Objetivo del dual: ",
      round(pulp.value(dual.objective), 4))
print("Objetivo del primal:",
      round(pulp.value(cafe.objective), 4))

for (s, a) in x:
    nombre = estados[s] + "_" + acciones[a]
    precio = cafe.constraints[nombre].pi
    print(nombre, "| x =", round(x[s, a].value(), 4),   #@e
          "| precio en el primal =", round(precio, 4))
```
:::

=== Ejercicio: una publicidad más cara con ventas bajas || paso=4,7,8 || ejemplo=●●○ Cafetería
:::cols 48 52
Con ventas bajas, la publicidad deja ahora un retorno de −1 en lugar de 0.

1. ¿Qué restricción cambia y en qué parte?
2. El corte de (A, N) y (B, N) es $(51{,}875;\ 44{,}0625)$ y antes violaba (B, P). Revise a mano si ahora la cumple.
3. ¿Cuál es la nueva política óptima?
|||
<details>
<summary>Respuesta (tecla R)</summary>

Cambia el lado derecho de (B, P), de 0 a −1. El corte ahora es factible:

$$-0{,}63\cdot 51{,}875+0{,}73\cdot 44{,}0625=-0{,}5156\ge -1$$

Es el valor de no hacer nunca publicidad.

```python
cafe.constraints["B_P"].changeRHS(-1)        #@4
cafe.solve(pulp.PULP_CBC_CMD(msg=0))         #@7

print("V* =", V[0].value(), V[1].value())    #@8
for nombre, fila in cafe.constraints.items():
    holgura = abs(round(fila.value(), 4))
    print(nombre, "holgura", holgura)
```

Las activas son (A, N) y (B, N). La publicidad deja de convenir cuando su retorno en B baja de −0,5156.

</details>
:::
??? **Minuto 66.** Cinco minutos en parejas. La respuesta se abre con la tecla R o con un clic.

=== La ferretería: tamaño del programa || paso=2,3,6 || ejemplo=●●● Ferretería
:::cols 50 50
La tienda guarda hasta 3 taladros. Cada día, al abrir con $s$ unidades, pide $a$ y el pedido llega antes del primer cliente. La demanda es de 0, 1 o 2 unidades con probabilidades 0,3, 0,5 y 0,2.

Cada unidad pedida cuesta 1, cada unidad que queda al cierre cuesta 1 y cada venta perdida, 4. {6} El descuento es $\gamma=0{,}9$.

{2} Hay cuatro estados, $\mathcal S=\{0,1,2,3\}$, y por tanto cuatro variables.

{3} $\mathcal A(s)=\{0,1,\dots,3-s\}$. Los pares factibles son $4+3+2+1=10$, y habrá diez restricciones.

¿Cuánto pediría usted con 0, 1, 2 y 3 unidades al abrir? Escriba los cuatro pedidos.
|||
```python
CAPACIDAD = 3
S = CAPACIDAD + 1                            #@2
prob = [0.3, 0.5, 0.2]    # demanda 0, 1, 2
gamma = 0.9                                  #@6

pares = 0
for s in range(S):
    factibles = list(range(CAPACIDAD - s + 1))   #@3
    pares = pares + len(factibles)
    print("Con", s, "se puede pedir", factibles)
print("Variables:", S, "| restricciones:", pares)
```
:::

Hay dos dificultades nuevas. El número de decisiones cambia con el estado, y los retornos y las transiciones se calculan a partir de la demanda.
??? **Minuto 71.** Antes de mostrar la lámina, pregunte cuántas variables y restricciones tendrá el primal. Error frecuente: contestar 16 restricciones, sin quitar los pedidos que no caben.

=== Retornos de la ferretería || paso=4 || ejemplo=●●● Ferretería
:::cols 44 56
{4} Con $y=s+a$ unidades después de pedir, el costo esperado de bodega y ventas perdidas es
$$L(y)=E\big[(y-D)^{+}+4\,(D-y)^{+}\big]$$

Para $y=1$ sobra una unidad si no hay demanda y falta una si la demanda es 2:
$$L(1)=0{,}3\cdot 1+0{,}2\cdot 4=1{,}1$$

El retorno es el costo del día con signo menos, $r(s,a)=-(a+L(s+a))$. Por ejemplo, $r(0,1)=-(1+1{,}1)=-2{,}1$.

Los pedidos que no caben quedan en `np.nan`.
|||
```python
L = np.zeros(S)
for y in range(S):
    for d in range(3):
        sobra = max(y - d, 0)
        falta = max(d - y, 0)
        L[y] += prob[d] * (1 * sobra + 4 * falta)   #@4

r_fer = np.full((S, S), np.nan)
for s in range(S):
    for a in range(CAPACIDAD - s + 1):
        r_fer[s, a] = -(a + L[s + a])        #@4

print("L =", L)
print(r_fer)
```
:::

=== Transiciones de la ferretería || paso=5 || ejemplo=●●● Ferretería
:::cols 42 58
{5} El inventario de mañana es $s'=\max(s+a-D,\ 0)$.

Con $s=0$ y $a=1$ hay una unidad para vender.

| $D$ | Probabilidad | $s'$ |
|---|---|---|
| 0 | 0,3 | 1 |
| 1 | 0,5 | 0 |
| 2 | 0,2 | 0 |

La fila es $(0{,}7;\ 0{,}3;\ 0;\ 0)$. Dos demandas llevan al mismo inventario y sus probabilidades se suman con `+=`.

Las filas de pedidos que no caben se quedan en cero. El programa no las usa.
|||
```python
P_fer = []
for a in range(S):
    P_a = np.zeros((S, S))
    for s in range(CAPACIDAD - a + 1):
        for d in range(3):
            siguiente = max(s + a - d, 0)    #@5
            P_a[s, siguiente] += prob[d]     #@5
    P_fer.append(P_a)

print("Pedir 1:")
print(P_fer[1])
```
:::
??? La fila $s=3$ de «pedir 1» queda en cero porque no hay espacio. En la clase 9 se puso un 1 en la diagonal; aquí no hace falta, porque la restricción de ese par no se escribe.

=== El programa primal en una función || paso=7 || ejemplo=●●● Ferretería
:::cols 40 60
Son las mismas líneas de la cafetería. Los tamaños se toman de la tabla $r$, y así la función sirve para cualquier modelo.

{a} Una variable $V(s)$ libre por estado.

{b} Objetivo $\min\ \sum_s c(s)V(s)$.

{c} Una restricción por par factible,
$$V(s)-\gamma\sum_{s'}P(s'\mid s,a)V(s')\ge r(s,a)$$

Los pares con `np.nan` se saltan y no generan restricción.

La función entrega el programa armado y la lista de variables. Falta resolverlo.
|||
```python
def crear_primal(P, r, gamma, c):
    S, A = r.shape
    primal = pulp.LpProblem("primal", pulp.LpMinimize)   #@b
    V = []
    for s in range(S):                                   #@a
        V.append(pulp.LpVariable("V_" + str(s)))         #@a

    primal += pulp.lpSum(c[s] * V[s] for s in range(S))  #@b

    for s in range(S):                                   #@c
        for a in range(A):                               #@c
            if np.isnan(r[s, a]):                        #@c
                continue                                 #@c
            futuro = pulp.lpSum(P[a][s, s2] * V[s2]      #@c
                                for s2 in range(S))      #@c
            nombre = "s" + str(s) + "_a" + str(a)
            primal += (V[s] - gamma * futuro             #@c
                       >= r[s, a], nombre)               #@c
    return primal, V
```
:::
??? **Minuto 78.** Pida que señalen las tres líneas que cambiaron respecto a la cafetería: `S, A = r.shape`, el `if` de los pares no factibles y los nombres.

=== Las diez restricciones de la ferretería || paso=7 || ejemplo=●●● Ferretería
:::cols 44 56
Dos filas a mano. {c} Con $s=0$ y $a=1$, la transición es $(0{,}7;\ 0{,}3;\ 0;\ 0)$:
$$V(0)-0{,}9\,[0{,}7V(0)+0{,}3V(1)]\ge -2{,}1$$
$$0{,}37\,V(0)-0{,}27\,V(1)\ge -2{,}1$$

{c} Con $s=1$ y $a=1$ hay 2 unidades para vender y la transición es $(0{,}2;\ 0{,}5;\ 0{,}3;\ 0)$:
$$V(1)-0{,}9\,[0{,}2V(0)+0{,}5V(1)+0{,}3V(2)]\ge -2{,}1$$
$$-0{,}18\,V(0)+0{,}55\,V(1)-0{,}27\,V(2)\ge -2{,}1$$

Son las filas `s0_a1` y `s1_a1` de la salida.
|||
```python
primal_fer, V_var = crear_primal(P_fer, r_fer, gamma,
                                 [1, 1, 1, 1])

mostrar(primal_fer)
```
:::
??? Pida que cada fila del salón calcule una restricción distinta y la compare con la salida.

=== Solución y política de la ferretería || paso=7,8 || ejemplo=●●● Ferretería
:::cols 42 58
{d} Las diez restricciones se resuelven con la misma instrucción.

{e} En cada estado se recorren los pedidos factibles y se guarda el de menor holgura.

| Unidades al abrir | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Pedido óptimo | 1 | 0 | 0 | 0 |
| Costo descontado | 18,3 | 17,3 | 16,6836 | 17,4269 |

Se pide una unidad solo cuando la bodega amanece vacía. El valor es negativo porque los retornos son costos. Por eso las variables $V(s)$ tenían que ser libres de signo. Compare con los pedidos que escribió.
|||
```python
primal_fer.solve(pulp.PULP_CBC_CMD(msg=0))   #@d
print("Estado:", pulp.LpStatus[primal_fer.status])

V_fer = np.zeros(S)
politica = np.zeros(S, dtype=int)
for s in range(S):
    V_fer[s] = V_var[s].value()              #@d
    menor = np.inf
    for a in range(CAPACIDAD - s + 1):
        nombre = "s" + str(s) + "_a" + str(a)
        holgura = primal_fer.constraints[nombre].value()   #@e
        if holgura < menor:                  #@e
            menor = holgura                  #@e
            politica[s] = a                  #@e

print("V* =", np.round(V_fer, 4))
print("Pedido óptimo:", politica)
```
:::

=== Restricciones activas y pérdida por desviarse || paso=8 || ejemplo=●●● Ferretería
:::cols 54 46
```python oculto alt="Holgura de las diez restricciones de la ferretería, con las cuatro activas en cero"
fig, eje = plt.subplots(figsize=(6.4, 4.5))
rot, hol = [], []
for s in range(S):
    for a in range(CAPACIDAD - s + 1):
        rot.append(f"abre con {s}, pide {a}")
        hol.append(abs(primal_fer.constraints[f"s{s}_a{a}"].value()))
for i, h in enumerate(hol):
    if h < 1e-6:
        eje.plot([0], [i], "o", color=VINO, clip_on=False, zorder=5)
        eje.text(0.06, i, "activa", va="center", color=VINO)
    else:
        eje.barh(i, h, color=AZUL, height=0.55)
        eje.text(h + 0.04, i, f"{h:.4f}".replace(".", ","), va="center")
eje.set_yticks(range(len(rot)), rot); eje.invert_yaxis(); eje.set_xlim(0, 2.5); eje.set_xticks([0, 1, 2]); eje.grid(False)
eje.set_xlabel("Holgura (costo adicional descontado)")
```
|||
Hay una restricción activa por estado, y en ella se lee la política.

La holgura de $(s,a)$ es $V^*(s)$ menos lo que vale tomar $a$ hoy y seguir después con la política óptima. Es decir, mide lo que se pierde por desviarse un solo día.

Con la bodega vacía, pedir 2 cuesta 0,3836 más que pedir 1. Llenarla con 3 cuesta 2,1269 más.

$$Q(0,2)=-3{,}1+0{,}9\,[0{,}2V(0)+0{,}5V(1)+0{,}3V(2)]$$
$$=-18{,}6836=V^*(0)-0{,}3836$$
:::
??? Pregunta: si el proveedor solo vende paquetes de 2, ¿cuánto pierde la tienda en un día en que abre vacía? 0,3836, si después vuelve a la política óptima.

=== La cafetería y la ferretería sin iterar || paso=7,8 || ejemplo=Cafetería y ferretería
```python oculto
def contar_iteraciones(P, r):
    V = np.zeros(len(r)); cambio = 1.0; k = 0
    while cambio >= 0.01 * 0.1 / 1.8:
        nuevo = np.array([max(r[s, a] + 0.9 * P[a][s] @ V for a in range(r.shape[1]) if not np.isnan(r[s, a])) for s in range(len(r))])
        cambio = np.max(np.abs(nuevo - V)); V = nuevo; k += 1
    return k, V
k_cafe, V_ite_cafe = contar_iteraciones(P_cafe, r_cafe)
k_fer, V_ite_fer = contar_iteraciones(P_fer, r_fer)
assert k_cafe == 88 and k_fer == 78
```
| | Cafetería | Ferretería |
|---|---|---|
| Iteraciones de valor con $\varepsilon=0{,}01$ | 88 | 78 |
| Variables del primal | 2 | 4 |
| Restricciones del primal | 4 | 10 |
| Restricciones activas | 2, una por estado | 4, una por estado |
| Política óptima | publicidad solo con ventas bajas | pedir 1 solo con la bodega vacía |

El programa lineal de la cafetería da $V^*=(53{,}578;\ 46{,}2385)$, sin el error de $0{,}0046$ que tenía la iteración de valor al parar. Basta escribir una restricción por par y llamar a `solve` una vez.

```python
print("Programa lineal:       ", np.round(V_cafe, 4))
print("Tras las 88 iteraciones:", np.round(V_ite_cafe, 4))
```

El optimizador también da pasos por dentro, pero ese trabajo lo hace el paquete. Compare las 88 iteraciones con la cifra que escribió al comienzo.
??? **Minuto 86.** `V_ite_cafe` guarda el resultado del ciclo de la lámina 3.

=== Del modelo al programa lineal en los tres ejemplos || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Cafetería | Ferretería |
|---|---|---|---|---|
| {a} | Variables $V(s)$ | 2, una por una | 2, con un ciclo | 4, en `crear_primal` |
| {b} | Objetivo | `V_B + V_M` | `lpSum` | `lpSum` |
| {c} | Restricciones | 3 | 4 | 10 |
| {d} | Solución $V^*$ | $(32;\ 8)$ | $(53{,}578;\ 46{,}2385)$ | $(-18{,}3;\ -17{,}3;\ -16{,}6836;\ -17{,}4269)$ |
| {e} | Holgura cero | usar en B, reparar en M | (A, N) y (B, P) | pedidos 1, 0, 0, 0 |

El método necesita el modelo completo, con probabilidades, retornos y $\gamma<1$. Entrega $V^*$, la política y la pérdida por desviarse de ella. Con muchos estados el programa crece, porque lleva una restricción por cada par, y las iteraciones de la semana 6 suelen ser más rápidas.

En la próxima clase se trabaja con el dual. Sus variables $x(s,a)$ cuentan las visitas a cada par, y con ellas se le puede poner un tope a las fallas del transformador.
