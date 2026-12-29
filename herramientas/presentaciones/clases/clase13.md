numero: 13
titulo: El programa primal y el dual
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 13. El programa primal y el dual || tipo=portada
Modelos de decisión en el tiempo · Semana 7, primera clase

Al terminar, usted escribe un proceso de decisión como un programa lineal, pasa cada variable, el objetivo y cada restricción a una línea de `PuLP`, y lee la política óptima en las restricciones que se cumplen con igualdad.

=== El problema: cuándo hacer publicidad en una cafetería || ejemplo=Cafetería
:::cols 50 50
Al comienzo de cada mes, una cafetería mira si las ventas están altas (A) o bajas (B) y decide si hace publicidad (P) o no (N).

Sin publicidad, el mes deja 8 millones con ventas altas y 3 con ventas bajas. La publicidad cuesta 3 millones y cambia la probabilidad de tener ventas altas el mes siguiente.

El negocio no tiene fecha de cierre. Un millón del próximo mes vale hoy 0,9 millones, es decir, el factor de descuento es $\gamma=0{,}9$.

¿Haría usted publicidad con ventas altas, con ventas bajas, en los dos casos o nunca?
|||
| Ventas de este mes | Utilidad sin publicidad | Utilidad con publicidad |
|---|---|---|
| altas (A) | 8 | $8-3=5$ |
| bajas (B) | 3 | $3-3=0$ |

| Ventas de este mes | Pasa a A sin publicidad | Pasa a A con publicidad |
|---|---|---|
| altas (A) | 0,6 | 0,9 |
| bajas (B) | 0,2 | 0,7 |

Hoy este problema se escribe como un programa lineal y se resuelve sin iterar.
:::
??? **Minuto 0.** Un minuto para escribir la respuesta. Se compara en la lámina 18. El enunciado es el de las clases 11 y 12.

=== El modelo de la cafetería || paso=1,2,3,4,5,6 || ejemplo=Cafetería
:::cols 44 56
{1} Se decide cada mes, $t=0,1,2,\dots$, sin final.

{2} $\mathcal S=\{A,B\}$, el nivel de ventas. {6} $\gamma=0{,}9$.

{3} $\mathcal A(s)=\{\text N,\text P\}$ en los dos estados.

{4} El retorno $r(s,a)$ es la utilidad del mes, menos 3 si hay publicidad.

{5} Con ventas altas y sin publicidad, se sigue en A con 0,6 y se pasa a B con $1-0{,}6=0{,}4$. Esa es la primera fila de $P^{\text N}$.

$$P^{\text N}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}6&0{,}4\\ B&0{,}2&0{,}8\end{array}\qquad P^{\text P}=\ \begin{array}{c|cc} & A & B\\ \hline A&0{,}9&0{,}1\\ B&0{,}7&0{,}3\end{array}$$
|||
```python chico
import numpy as np

estados_cafe = ["A", "B"]                    #@2
acciones_cafe = ["N", "P"]                   #@3
gamma = 0.9                                  #@6

utilidad = [8.0, 3.0]
r_cafe = np.zeros((2, 2))
for s in range(2):
    r_cafe[s, 0] = utilidad[s]               #@4
    r_cafe[s, 1] = utilidad[s] - 3           #@4

pasa_a_A = np.array([[0.6, 0.9], [0.2, 0.7]])
P_cafe = []
for a in range(2):
    P_a = np.zeros((2, 2))
    P_a[:, 0] = pasa_a_A[:, a]               #@5
    P_a[:, 1] = 1 - pasa_a_A[:, a]           #@5
    P_cafe.append(P_a)

print("Sin publicidad:", P_cafe[0].tolist())
print("Con publicidad:", np.round(P_cafe[1], 2).tolist())
```
:::
??? `P_a[:, 0]` es la columna de A completa. `P_cafe[a][s, s2]` es la probabilidad de pasar de `s` a `s2` cuando se toma la decisión `a`. La posición 0 es A y la 1 es B.

=== La ecuación de Bellman de la cafetería || paso=7 || ejemplo=Cafetería
El **valor óptimo** $V^*(s)$ es la mayor utilidad descontada que se puede esperar si hoy se está en $s$. Cada decisión vale el retorno de este mes más $\gamma$ por el valor promedio del mes siguiente, y $V^*(s)$ es el mayor de esos números:

$$\begin{aligned}V(A)&=\max\{\,\underbrace{8+0{,}9\,[0{,}6\,V(A)+0{,}4\,V(B)]}_{\text{N}},\ \underbrace{5+0{,}9\,[0{,}9\,V(A)+0{,}1\,V(B)]}_{\text{P}}\,\}\\ V(B)&=\max\{\,\underbrace{3+0{,}9\,[0{,}2\,V(A)+0{,}8\,V(B)]}_{\text{N}},\ \underbrace{0+0{,}9\,[0{,}7\,V(A)+0{,}3\,V(B)]}_{\text{P}}\,\}\end{aligned}$$

Las incógnitas están a los dos lados y dentro de un máximo. La **iteración de valor** empieza en $V_0=(0;\ 0)$, calcula el lado derecho, toma el resultado como nuevo $V$ y repite.

| | A sin publicidad | A con publicidad | B sin publicidad | B con publicidad | $V_k$ |
|---|---|---|---|---|---|
| $k=1$ | 8 | 5 | 3 | 0 | $(8;\ 3)$ |
| $k=2$ | $8+0{,}9\cdot 6=13{,}4$ | $5+0{,}9\cdot 7{,}5=11{,}75$ | $3+0{,}9\cdot 4=6{,}6$ | $0{,}9\cdot 6{,}5=5{,}85$ | $(13{,}4;\ 6{,}6)$ |

¿Cuántas iteraciones cree usted que faltan para quedar a menos de 0,005 millones de $V^*$? Escriba una cifra.
??? **Minuto 6.** Haga en el tablero la casilla de A sin publicidad en $k=2$: $0{,}6\cdot 8+0{,}4\cdot 3=6$.

=== Iteraciones que necesita la iteración de valor || paso=7 || ejemplo=Cafetería
:::cols 40 60
{g} En cada vuelta se calcula, para cada estado, lo que valen las dos decisiones con el $V$ anterior y se guarda el mayor.

{h} Se para cuando el mayor cambio entre dos vueltas es menor que
$$\frac{0{,}01\,(1-\gamma)}{2\gamma}=0{,}000556$$
Con ese criterio, el error final es menor que 0,005.

Se necesitan 88 iteraciones, y el resultado sigue siendo aproximado.

Un programa lineal tiene como variables a $V(A)$ y $V(B)$ y entrega la solución de la ecuación de Bellman con una sola llamada a un programa de optimización.
|||
```python
V = np.zeros(2)
cambio, k = 1.0, 0
while cambio >= 0.01 * (1 - gamma) / (2 * gamma):   #@h
    nuevo = np.zeros(2)
    for s in range(2):                       #@g
        sin = r_cafe[s, 0] + gamma * P_cafe[0][s] @ V   #@g
        con = r_cafe[s, 1] + gamma * P_cafe[1][s] @ V   #@g
        nuevo[s] = max(sin, con)             #@g
    cambio = np.max(np.abs(nuevo - V))       #@h
    V, k = nuevo, k + 1
    if k <= 2:
        print("k =", k, "| V =", np.round(V, 4))

V_iteracion = V
print("k =", k, "| V =", np.round(V_iteracion, 4))
```
:::
??? `P_cafe[0][s] @ V` multiplica la fila del estado `s` por el vector `V` y suma. Las dos primeras líneas de la salida son la tabla de la lámina anterior.

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala, las transiciones de usar y reparar y la tabla de retornos](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta y decide cada semana qué hacer con ella, sin fecha final. Si está buena, usarla deja 22 mil pesos y la semana siguiente amanece mala con probabilidad 0,5. Si está mala, usarla deja mil pesos y sigue mala. Repararla cuesta 8 mil, toma la semana completa y la deja buena.

Mil pesos de la próxima semana valen 500 de hoy, $\gamma=0{,}5$. ¿Conviene reparar la bicicleta mala?
??? **Minuto 13.** Pida una respuesta con la mano levantada antes de hacer cuentas.

=== El modelo de la bicicleta || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 44 56
{1} Las semanas, sin final. {2} $\mathcal S=\{B,M\}$.

{3} La buena solo se usa. La mala se usa o se repara. {6} El descuento es $\gamma=0{,}5$.

{4} Un costo entra con signo menos. La casilla que no es factible se marca con `np.nan`.

$$r=\ \begin{array}{c|cc} & \text{usar} & \text{reparar}\\ \hline B&22&-\\ M&1&-8\end{array}$$

{5} La fila es el estado de hoy y la columna, el de la próxima semana.

$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}\quad P^{\text{reparar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&-&-\\ M&1&0\end{array}$$
|||
```python chico
estados = ["B", "M"]                         #@2
acciones = ["usar", "reparar"]               #@3
gamma_bici = 0.5                             #@6

r = np.array([
    [22.0, np.nan],                          #@4
    [ 1.0,   -8.0],                          #@4
])
P_usar = np.array([[0.5, 0.5],               #@5
                   [0.0, 1.0]])              #@5
P_reparar = np.array([[0.0, 0.0],    # no factible
                      [1.0, 0.0]])           #@5
P = [P_usar, P_reparar]

for s in range(2):
    for a in range(2):
        if not np.isnan(r[s, a]):            #@3
            print(acciones[a], "en", estados[s],
                  "| retorno", r[s, a],
                  "| pasa a", P[a][s])
```
:::
??? Hay tres pares y no cuatro, porque reparar la buena no es factible. Error frecuente: poner 0 en esa casilla.

=== Una desigualdad por cada par de estado y decisión || paso=7 || ejemplo=●○○ Bicicleta
En la ecuación de Bellman, $V(s)$ es el máximo de lo que valen las decisiones. Un máximo es mayor o igual que cada uno de los números que compara, y de ahí sale una desigualdad por cada par factible.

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
Si un vector $V$ cumple las tres desigualdades, cada iteración de valor lo baja o lo deja igual, y las iteraciones terminan en $V^*$. Por eso $V^*$ es el menor de los vectores que cumplen, y se encuentra con $\min\ V(B)+V(M)$.

:::cols 8 84 8
|||
![La región factible está por encima de las tres rectas y su esquina más baja es (32; 8)](../../../diagramas/c07_primal.svg)
|||
:::

| Punto $(V(B);\ V(M))$ | $(40;\ 20)$ | $(36;\ 10)$ | $(32;\ 8)$ | $(30;\ 7)$ |
|---|---|---|---|---|
| ¿Cumple las tres? | sí | sí | sí | no, falla usar en B |
| Suma | 60 | 46 | 40 | 37 |

En $(30;\ 7)$, usar la buena vale $22+0{,}25\cdot 30+0{,}25\cdot 7=31{,}25$, más que los 30 que se le asignaron a B.
??? **Minuto 22.** Pida que cada estudiante proponga un punto y lo revise. Los retornos son utilidades y muchos esperan un «maximizar». El máximo ya está en las desigualdades, y el objetivo busca el menor vector que las cumple.

=== Las variables y el objetivo en PuLP || paso=7 || ejemplo=●○○ Bicicleta
:::cols 44 56
`PuLP` es un paquete de Python para escribir programas lineales. Se instala con `pip install pulp` y trae un optimizador.

{a} Cada variable del modelo es una `LpVariable`. Si no se le pone cota, es libre de signo.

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

Con holgura cero, la decisión alcanza el máximo de Bellman y es óptima. La buena se usa y la mala se repara. Usar la mala vale $1+0{,}5\cdot 8=5$, 3 menos que $V^*(M)=8$.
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
??? **Minuto 32.** `msg=0` evita que el optimizador imprima su registro. `fila.value()` da el lado izquierdo menos el derecho, y el atributo `slack` de `PuLP` trae el signo contrario en las restricciones con `>=`.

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
        nombre = estados_cafe[s] + "_" + acciones_cafe[a]
        nombres.append(nombre)
        print(nombre, np.round(coef, 2), ">=", r_cafe[s, a])
```
|||
Hay una dificultad nueva. En cada estado hay dos decisiones factibles, y son cuatro las políticas posibles.

{c} Los dos ciclos recorren los cuatro pares y hacen con cada uno la misma cuenta de la bicicleta.

¿Cuáles dos de las cuatro restricciones cree usted que se cumplen con igualdad en el óptimo? Escriba su respuesta.
:::
??? **Minuto 36.** Deje que hagan a mano la fila (B, P) antes de mostrarla: $1-0{,}9\cdot 0{,}3=0{,}73$ y $-0{,}9\cdot 0{,}7=-0{,}63$.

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

El código prueba las seis parejas de rectas. Solo este corte cumple las cuatro restricciones.

Un corte de estados distintos es el valor de una **política**, es decir, de una regla que fija una decisión por estado. El de (A, N) y (B, N) es el de nunca hacer publicidad. Es infactible porque otra decisión lo mejora.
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
??? **Minuto 44.** `G[[i, k]]` toma las filas `i` y `k` de la matriz. Pregunta: ¿por qué el corte de (A, N) con (A, P) no corresponde a ninguna política? Porque son dos decisiones del mismo estado y falta la de B.

=== El programa primal en una función || paso=7 || ejemplo=●●○ Cafetería
:::cols 40 60
{a} Una variable $V(s)$ por estado. El ciclo las guarda en la lista `V`, y `V[s]` ocupa el lugar de $V(s)$.

{b} El objetivo es $\min\ \sum_s c(s)\,V(s)$. `lpSum` se lee igual que la sumatoria. Los pesos $c(s)$ pueden ser números positivos cualesquiera.

{c} Para cada $s$ y cada $a$ factible,
$$V(s)-\gamma\sum_{s'}P(s'\mid s,a)\,V(s')\ge r(s,a)$$

Los pares con `np.nan` se saltan.

Los tamaños salen de la tabla $r$. La función entrega el programa armado y la lista de variables.
|||
```python
def crear_primal(P, r, gamma, c, estados, acciones):
    S, A = r.shape
    primal = pulp.LpProblem("primal", pulp.LpMinimize)   #@b
    V = []
    for s in range(S):                                   #@a
        V.append(pulp.LpVariable("V_" + estados[s]))     #@a

    primal += pulp.lpSum(c[s] * V[s] for s in range(S))  #@b

    for s in range(S):                                   #@c
        for a in range(A):                               #@c
            if np.isnan(r[s, a]):                        #@c
                continue                                 #@c
            futuro = pulp.lpSum(P[a][s, s2] * V[s2]      #@c
                                for s2 in range(S))      #@c
            nombre = estados[s] + "_" + acciones[a]
            primal += (V[s] - gamma * futuro             #@c
                       >= r[s, a], nombre)               #@c
    return primal, V
```
:::
??? **Minuto 50.** Pida que señalen dónde quedó cada símbolo de la desigualdad. Error frecuente: escribir `P[a][s2, s]`. La fila de la matriz es el estado de hoy.

=== Las restricciones que arma la función || paso=7 || ejemplo=●●○ Cafetería
:::cols 50 50
| Matemática | Código |
|---|---|
| $\sum_s c(s)V(s)$ | `lpSum(c[s] * V[s] ...)` |
| para cada $s$ y cada $a$ | los dos `for` |
| $\sum_{s'}P(s'\mid s,a)V(s')$ | `futuro` |
| $V(s)-\gamma\,(\cdot)\ge r(s,a)$ | `primal += ... >= ...` |

Con los datos de la cafetería y pesos $c=(1;\ 1)$, el objetivo es $V(A)+V(B)$ y salen las cuatro restricciones de la tabla hecha a mano.

El nombre de cada restricción guarda el par al que pertenece, por ejemplo `A_N`. Con ese nombre se la busca después de resolver.
|||
```python
cafe, V = crear_primal(P_cafe, r_cafe, gamma, [1, 1],
                       estados_cafe, acciones_cafe)

print("Variables:", V)
print("Objetivo:", cafe.objective)
mostrar(cafe)
```
:::
??? En la bicicleta se escribió una línea por restricción. Con 4 estados o con 400, las líneas de la función son las mismas.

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

La cafetería hace publicidad solo con ventas bajas. Compare con lo que usted respondió al comienzo.
|||
```python chico
cafe.solve(pulp.PULP_CBC_CMD(msg=0))         #@d
print("Estado:", pulp.LpStatus[cafe.status])
V_cafe = np.array([V[0].value(), V[1].value()])  #@d
print("V* =", np.round(V_cafe, 4))
print("Error de las 88 iteraciones:",
      np.round(np.max(V_cafe - V_iteracion), 4))

for s in range(2):
    for a in range(2):
        nombre = estados_cafe[s] + "_" + acciones_cafe[a]
        holgura = cafe.constraints[nombre].value()   #@e
        if abs(holgura) < 1e-6:              #@e
            print("Con ventas", estados_cafe[s],
                  "se escoge", acciones_cafe[a])
        else:
            print(nombre, "holgura", round(holgura, 4))
```
:::
??? La holgura de (B, N) dice cuánto se pierde si en un mes de ventas bajas no se hace publicidad y después se sigue la política óptima, 0,3028 millones.

=== Del primal al dual || paso=7 || ejemplo=●●○ Cafetería
:::cols 44 56
Se multiplica cada restricción del primal por un número $x(s,a)\ge 0$ y se suman las cuatro.

| Por | $V(A)$ | $V(B)$ | $\ge r$ |
|---|---|---|---|
| $x(A,\text N)$ | 0,46 | −0,36 | 8 |
| $x(A,\text P)$ | 0,19 | −0,09 | 5 |
| $x(B,\text N)$ | −0,18 | 0,28 | 3 |
| $x(B,\text P)$ | −0,63 | 0,73 | 0 |
| **Suma pedida** | 1 | 1 | |

Si las columnas de $V(A)$ y $V(B)$ suman 1, la suma dice que $V(A)+V(B)$ es mayor o igual que la columna de $r$.
|||
Cada elección de $x$ da entonces una cota inferior del objetivo. El **programa dual** busca la mayor de esas cotas:
$$\max\ 8\,x(A,\text N)+5\,x(A,\text P)+3\,x(B,\text N)+0\,x(B,\text P)$$

La columna de $V(A)$ da la primera ecuación,
$$0{,}46\,x(A,\text N)+0{,}19\,x(A,\text P)-0{,}18\,x(B,\text N)-0{,}63\,x(B,\text P)=1$$

y la de $V(B)$, la segunda,
$$-0{,}36\,x(A,\text N)-0{,}09\,x(A,\text P)+0{,}28\,x(B,\text N)+0{,}73\,x(B,\text P)=1$$

El dual tiene una variable por cada restricción del primal y una ecuación por cada variable del primal.
:::
??? **Minuto 58.** El primal se lee por filas y el dual, por columnas. En la clase 14 se ve que $x(s,a)$ cuenta las veces que el sistema pasa por el par $(s,a)$, con descuento.

=== El dual resuelto a mano || paso=7 || ejemplo=●●○ Cafetería
En el óptimo, si una restricción del primal tiene holgura, su variable del dual vale cero. Esta propiedad se llama holgura complementaria. Aquí $x(A,\text P)=0$ y $x(B,\text N)=0$, y quedan dos ecuaciones con dos incógnitas.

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
            "x_" + estados_cafe[s] + acciones_cafe[a],   #@a
            lowBound=0)   #@a

dual += pulp.lpSum(r_cafe[s, a] * x[s, a]             #@b
                   for (s, a) in x)                   #@b

c = [1, 1]
for s2 in range(2):                                   #@c
    propias = pulp.lpSum(x[s2, a] for a in range(2))  #@c
    llegan = pulp.lpSum(P_cafe[a][s, s2] * x[s, a]    #@c
                        for (s, a) in x)              #@c
    dual += propias - gamma * llegan == c[s2], estados_cafe[s2]   #@c

mostrar(dual)
```
:::
??? Recorrer `for (s, a) in x` recorre las llaves del diccionario, es decir, los pares. Compare las dos filas de la salida con las columnas de la tabla de la lámina 19.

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
    nombre = estados_cafe[s] + "_" + acciones_cafe[a]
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

Con `changeRHS` cambia el lado derecho de (B, P), de 0 a −1. El corte ahora es factible:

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
??? **Minuto 68.** Cinco minutos en parejas. La respuesta se abre con la tecla R o con un clic.

=== La ferretería: tamaño del programa || paso=2,3,6 || ejemplo=●●● Ferretería
:::cols 50 50
Una ferretería guarda hasta 3 taladros. Cada día, al abrir con $s$ unidades, pide $a$ y el pedido llega antes del primer cliente. La demanda es de 0, 1 o 2 unidades con probabilidades 0,3, 0,5 y 0,2.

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
??? **Minuto 74.** Antes de mostrar la lámina, pregunte cuántas variables y restricciones tendrá el primal. Error frecuente: contestar 16 restricciones, sin quitar los pedidos que no caben.

=== Retornos de la ferretería || paso=4 || ejemplo=●●● Ferretería
:::cols 44 56
{4} Con $y=s+a$ unidades después de pedir, el costo esperado de bodega y ventas perdidas es
$$L(y)=E\big[(y-D)^{+}+4\,(D-y)^{+}\big]$$

Aquí $z^+=\max(z,0)$. Para $y=1$ sobra una unidad si no hay demanda y falta una si la demanda es 2:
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
??? La fila $s=3$ de «pedir 1» queda en cero porque no hay espacio. La restricción de ese par no se escribe.

=== Las diez restricciones de la ferretería || paso=7 || ejemplo=●●● Ferretería
:::cols 44 56
La función `crear_primal` sirve sin cambios. {c} A mano, con $s=0$ y $a=1$, la transición es $(0{,}7;\ 0{,}3;\ 0;\ 0)$:
$$V(0)-0{,}9\,[0{,}7V(0)+0{,}3V(1)]\ge -2{,}1$$
$$0{,}37\,V(0)-0{,}27\,V(1)\ge -2{,}1$$

{c} Con $s=1$ y $a=1$ hay 2 unidades para vender y la transición es $(0{,}2;\ 0{,}5;\ 0{,}3;\ 0)$:
$$V(1)-0{,}9\,[0{,}2V(0)+0{,}5V(1)+0{,}3V(2)]\ge -2{,}1$$
$$-0{,}18\,V(0)+0{,}55\,V(1)-0{,}27\,V(2)\ge -2{,}1$$

Son las filas `s0_a1` y `s1_a1` de la salida.
|||
```python
estados_fer = ["s0", "s1", "s2", "s3"]
acciones_fer = ["a0", "a1", "a2", "a3"]
primal_fer, V_var = crear_primal(
    P_fer, r_fer, gamma, [1, 1, 1, 1],
    estados_fer, acciones_fer)

mostrar(primal_fer)
```
:::
??? **Minuto 82.** Pida que cada fila del salón calcule una restricción distinta y la compare con la salida.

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
        nombre = estados_fer[s] + "_" + acciones_fer[a]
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

Pedir 2 con la bodega vacía vale
$$-3{,}1+0{,}9\,[0{,}2V(0)+0{,}5V(1)+0{,}3V(2)]$$
$$=-18{,}6836=V^*(0)-0{,}3836$$
:::
??? Pregunta: si el proveedor solo vende paquetes de 2, ¿cuánto pierde la tienda en un día en que abre vacía? 0,3836, si después vuelve a la política óptima.

=== Del modelo al programa lineal en los tres ejemplos || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Cafetería | Ferretería |
|---|---|---|---|---|
| {a} | Variables $V(s)$ | 2, una por una | 2, en `crear_primal` | 4, en `crear_primal` |
| {b} | Objetivo | $V(B)+V(M)$ | $V(A)+V(B)$ | suma de los cuatro |
| {c} | Restricciones | 3 | 4 | 10 |
| {d} | Valor óptimo $V^*$ | $(32;\ 8)$ | $(53{,}578;\ 46{,}2385)$ | $(-18{,}3;\ -17{,}3;\ -16{,}6836;\ -17{,}4269)$ |
| {e} | Holgura cero | usar en B, reparar en M | (A, N) y (B, P) | pedidos 1, 0, 0, 0 |

La cafetería se resolvió sin iterar. Cuatro restricciones y una llamada a `solve` dan $V^*$, al que la iteración de valor llegó después de 88 vueltas con un error de 0,0046. La respuesta es hacer publicidad solo con ventas bajas.

El método necesita el modelo completo, con probabilidades, retornos y $\gamma<1$. Entrega $V^*$, la política y la pérdida por desviarse de ella. Con muchos estados el programa crece, porque lleva una restricción por cada par, y la iteración de valor suele ser más rápida.

En la próxima clase se trabaja con el dual. Sus variables $x(s,a)$ cuentan las visitas a cada par, y con ellas se le puede poner un tope a las fallas del transformador.
