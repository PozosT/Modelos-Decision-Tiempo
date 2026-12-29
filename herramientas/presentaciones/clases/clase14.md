numero: 14
titulo: Frecuencias de visita y restricciones
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 14. Frecuencias de visita y restricciones || tipo=portada
Modelos de decisión en el tiempo · Semana 7, segunda clase

Al terminar, usted cuenta las visitas descontadas de un sistema a cada decisión, escribe con ellas un programa lineal en `PuLP` y le agrega un límite de operación que cambia la política óptima.

=== El problema: un tope a las fallas del transformador || ejemplo=Transformador
:::cols 52 48
Cada mes, una empresa de energía revisa un transformador, que puede estar nuevo (0), con desgaste leve (1), con desgaste alto (2) o fallado (3).

Si lo opera (O), gana 10, 8 o 5 millones según el desgaste, y el transformador se puede deteriorar. El mantenimiento (M) cuesta 4 millones, ocupa el mes y lo deja nuevo. Si falló, solo se puede reparar, lo que cuesta 15 y también lo deja nuevo.

Un millón del próximo mes vale hoy 0,9, $\gamma=0{,}9$.

Una falla en el mes $t$ cuenta $0{,}9^t$. El regulador exige que un transformador nuevo acumule en promedio a lo sumo 0,1 meses de falla descontados. ¿Qué haría usted en cada estado?
|||
| Si opera en | Gana | Pasa a (probabilidad) |
|---|---|---|
| 0, nuevo | 10 | 0 (0,8), 1 (0,2) |
| 1, leve | 8 | 1 (0,6), 2 (0,3), 3 (0,1) |
| 2, alto | 5 | 2 (0,5), 3 (0,5) |

| Estado | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Su decisión (O o M) | | | | M |
:::
??? **Minuto 0.** Pida que escriban una política para los cuatro estados. Se retoma en la lámina 29. El modelo es el de la clase 12.

=== Fallas si se opera hasta el desgaste alto || ejemplo=Transformador
:::cols 44 56
Una **política** fija la decisión de cada estado. Se prueba (O, O, M, M), que opera en 0 y 1, hace mantenimiento en 2 y repara en 3.

Con ella, la fila de la decisión de cada estado forma una matriz $P$. Si $\pi(t)$ tiene la probabilidad de cada estado en el mes $t$, entonces $\pi(t+1)=\pi(t)P$:
$$\pi(1)=(0{,}8;\ 0{,}2;\ 0;\ 0)$$
$$P(s_2=3)=0{,}2\cdot 0{,}1=0{,}02$$

Una falla en el mes $t$ cuenta $\gamma^t$. En total se acumulan
$$\sum_{t}\gamma^{t}P(s_t=3)=0{,}2299$$

Es más del doble del tope de 0,1.
|||
```python chico
import numpy as np

P_pol = np.array([[0.8, 0.2, 0.0, 0.0],   # opera
                  [0.0, 0.6, 0.3, 0.1],   # opera
                  [1.0, 0.0, 0.0, 0.0],   # mantenimiento
                  [1.0, 0.0, 0.0, 0.0]])  # reparación
r_pol = np.array([10.0, 8.0, -4.0, -15.0])

pi = np.array([1.0, 0.0, 0.0, 0.0])       # nuevo
fallas, valor = 0.0, 0.0
for t in range(200):
    fallas += 0.9**t * pi[3]
    valor += 0.9**t * (pi @ r_pol)
    pi = pi @ P_pol
    if t < 2:
        print("pi(" + str(t + 1) + ") =", np.round(pi, 4))

print("Valor descontado:", round(valor, 4))
print("Meses de falla descontados:", round(fallas, 4))
```
:::
??? Se suman 200 meses porque $0{,}9^{200}$ es despreciable. Pregunta: ¿por qué una falla dentro de un año pesa menos que una de este mes?

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala, las transiciones de usar y reparar y la tabla de retornos](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta y decide cada semana qué hacer con ella, sin fecha final. Si está buena, usarla deja 22 mil pesos y la semana siguiente amanece mala con probabilidad 0,5. Si está mala, usarla deja mil pesos y sigue mala. Repararla cuesta 8 mil, toma la semana completa y la deja buena.

Mil pesos de la próxima semana valen 500 de hoy, $\gamma=0{,}5$. ¿Conviene reparar la bicicleta mala?
??? **Minuto 7.** Pida una respuesta con la mano levantada. Es el ejemplo de la clase 13, con el mismo descuento.

=== El modelo de la bicicleta || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 44 56
{1} Las semanas, sin final. {2} $\mathcal S=\{B,M\}$.

{3} La buena solo se usa. La mala se usa o se repara. {6} El descuento es $\gamma=0{,}5$. La bicicleta empieza buena.

{4} Un costo entra con signo menos. La casilla que no es factible se marca con `np.nan`.

$$r=\ \begin{array}{c|cc} & \text{usar} & \text{reparar}\\ \hline B&22&-\\ M&1&-8\end{array}$$

{5} La fila es el estado de hoy y la columna, el de la próxima semana.

$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}\quad P^{\text{reparar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&-&-\\ M&1&0\end{array}$$
|||
```python chico
estados = ["B", "M"]                         #@2
acciones = ["usar", "reparar"]               #@3
gamma_bici = 0.5                             #@6
inicio = np.array([1.0, 0.0])        # empieza buena

r = np.array([
    [22.0, np.nan],                          #@4
    [ 1.0,   -8.0],                          #@4
])
P_usar = np.array([[0.5, 0.5],               #@5
                   [0.0, 1.0]])              #@5
P_reparar = np.array([[0.0, 0.0],    # no factible
                      [1.0, 0.0]])           #@5
P_bici = [P_usar, P_reparar]

for s in range(2):
    for a in range(2):
        if not np.isnan(r[s, a]):            #@3
            print(acciones[a], "en", estados[s],
                  "| retorno", r[s, a],
                  "| pasa a", P_bici[a][s])
```
:::
??? Hay tres pares y no cuatro, porque reparar la buena no es factible. Error frecuente: poner 0 en esa casilla.

=== Visitas descontadas de la bicicleta || paso=7 || ejemplo=●○○ Bicicleta
:::cols 50 50
Se sigue la política de usar la buena y reparar la mala. La matriz toma la fila de «usar» en B y la de «reparar» en M.

| $t$ | $\gamma^t$ | $P(s_t=B)$ | $P(s_t=M)$ |
|---|---|---|---|
| 0 | 1 | 1 | 0 |
| 1 | 0,5 | 0,5 | 0,5 |
| 2 | 0,25 | $0{,}5\cdot 0{,}5+0{,}5\cdot 1=0{,}75$ | 0,25 |

Las visitas descontadas a B son
$$1+0{,}5\cdot 0{,}5+0{,}25\cdot 0{,}75+\cdots$$

Se llama $x(s,a)$ al número esperado de veces, con descuento, que el sistema pasa por el estado $s$ y toma la decisión $a$. La suma anterior es $x(B,\text{usar})$.
|||
```python
P_pol = np.array([P_usar[0],         # B, usar
                  P_reparar[1]])     # M, reparar
pi = inicio
visitas = np.zeros(2)

for t in range(40):
    visitas += gamma_bici**t * pi            #@7
    if t < 3 or t == 39:
        print("hasta t =", t, "| visitas a B y M:",
              np.round(visitas, 4))
    pi = pi @ P_pol

print("Suma:", round(visitas.sum(), 4))
```
:::

La suma de todas las visitas es $1+0{,}5+0{,}25+\cdots=1/(1-0{,}5)=2$, porque en cada semana la bicicleta está en algún estado.
??? **Minuto 13.** Haga en el tablero la fila $t=2$ y la segunda línea de la salida, $1+0{,}5\cdot 0{,}5=1{,}25$.

=== El balance de las visitas || paso=7 || ejemplo=●○○ Bicicleta
![Las visitas a cada estado son lo que empieza ahí más lo que llega por las flechas](../../../diagramas/c07_dual.svg)

Las visitas se obtienen también sin sumar semana por semana. {c} En cada estado, las visitas son iguales a lo que empieza ahí más lo que llega, con descuento:

$$x(B,\text{usar})=1+0{,}25\,x(B,\text{usar})+0{,}5\,x(M,\text{reparar}),\qquad x(M,\text{reparar})=0{,}25\,x(B,\text{usar})$$

Al reemplazar la segunda en la primera, $x(B,\text{usar})\,(1-0{,}25-0{,}125)=1$. De ahí $x(B,\text{usar})=1{,}6$ y $x(M,\text{reparar})=0{,}4$, los números a los que llegó el ciclo.
??? Error frecuente: olvidar el descuento y escribir 0,5 en lugar de $0{,}5\cdot 0{,}5=0{,}25$ en la flecha de B a M.

=== El programa de las visitas en PuLP || paso=7 || ejemplo=●○○ Bicicleta
:::cols 42 58
Ahora el programa escoge qué hacer en M. `PuLP` es un paquete de Python para programas lineales, los de objetivo y restricciones lineales. Con `+=` se le agregan el objetivo y las restricciones.

{a} Una variable $x(s,a)\ge 0$ por par.

{b} En el objetivo, cada visita deja el retorno de su par:
$$\max\ 22\,x(B,\text{us})+x(M,\text{us})-8\,x(M,\text{rep})$$

{c} Una ecuación de balance por estado, con el inicio y las llegadas a la derecha:
$$x(B,\text{us})=1+0{,}5\,[0{,}5\,x(B,\text{us})+x(M,\text{rep})]$$
$$x(M,\text{us})+x(M,\text{rep})=0{,}5\,[0{,}5\,x(B,\text{us})+x(M,\text{us})]$$
|||
```python
import pulp

bici = pulp.LpProblem("bicicleta", pulp.LpMaximize)   #@b
x_Bu = pulp.LpVariable("x_B_usar", lowBound=0)     #@a
x_Mu = pulp.LpVariable("x_M_usar", lowBound=0)     #@a
x_Mr = pulp.LpVariable("x_M_reparar", lowBound=0)  #@a

bici += 22 * x_Bu + 1 * x_Mu - 8 * x_Mr            #@b

llega_B = 0.5 * (0.5 * x_Bu + 1.0 * x_Mr)          #@c
llega_M = 0.5 * (0.5 * x_Bu + 1.0 * x_Mu)          #@c
bici += x_Bu == 1 + llega_B, "balance_B"           #@c
bici += x_Mu + x_Mr == 0 + llega_M, "balance_M"    #@c

for nombre, fila in bici.constraints.items():
    print(nombre, ":", fila)
```
:::
??? Los números 1 y 0 del inicio son $c=(1;\ 0)$, la distribución del estado inicial. `PuLP` pasa las variables a la izquierda por su cuenta. **Minuto 20.**

=== Visitas óptimas y política de la bicicleta || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 44 56
{d} `solve` llama al optimizador. Resulta $x(B,\text{us})=1{,}6$, $x(M,\text{us})=0$ y $x(M,\text{rep})=0{,}4$. El valor es
$$22\cdot 1{,}6-8\cdot 0{,}4=32$$

{e} La política es la fracción de las visitas a cada estado que toma cada decisión,
$$\pi(a\mid s)=\frac{x(s,a)}{\sum_{a'}x(s,a')}$$

En M, $\pi(\text{reparar}\mid M)=0{,}4/(0+0{,}4)=1$.

Conviene reparar siempre la bicicleta mala. Con esa política se ganan 32 mil pesos descontados desde una bicicleta buena.
|||
```python
bici.solve(pulp.PULP_CBC_CMD(msg=0))         #@d
print("Estado:", pulp.LpStatus[bici.status])
print("Valor:", round(pulp.value(bici.objective), 4))

for v in bici.variables():
    print(v.name, "=", round(v.value(), 4))  #@d

visitas_M = x_Mu.value() + x_Mr.value()      #@e
prob_reparar = x_Mr.value() / visitas_M      #@e
print("P(reparar | M) =", round(prob_reparar, 4))
```
:::
??? Pregunta: ¿qué significa $x(M,\text{us})=0$? Que con la política óptima nunca se usa la bicicleta mala.

=== El programa de los valores y su dual || paso=7 || ejemplo=●○○ Bicicleta
:::cols 50 50
El mismo problema tiene otro programa lineal. Sus variables son $V(B)$ y $V(M)$, lo máximo que se puede ganar desde cada estado. Ese valor es mayor o igual que lo que da cada decisión:

| Restricción | Multiplica |
|---|---|
| $0{,}75\,V(B)-0{,}25\,V(M)\ge 22$ | $x(B,\text{us})$ |
| $0{,}5\,V(M)\ge 1$ | $x(M,\text{us})$ |
| $-0{,}5\,V(B)+V(M)\ge -8$ | $x(M,\text{rep})$ |

Se busca el menor valor que cumple, $\min\ V(B)$. Este es el programa **primal** y el de las visitas es su **dual**. Al multiplicar cada fila por su $x$ y sumar, la columna de $V(B)$ da el balance de B y la de $V(M)$, el de M.
|||
```python
primal = pulp.LpProblem("primal", pulp.LpMinimize)
V_B = pulp.LpVariable("V_B")
V_M = pulp.LpVariable("V_M")
primal += V_B

primal += (V_B >= 22 + 0.5 * (0.5 * V_B + 0.5 * V_M),
           "B_usar")
primal += V_M >= 1 + 0.5 * V_M, "M_usar"
primal += V_M >= -8 + 0.5 * V_B, "M_reparar"
primal.solve(pulp.PULP_CBC_CMD(msg=0))

print("V(B) =", V_B.value(), "| V(M) =", V_M.value())
for nombre, fila in primal.constraints.items():
    print("precio de", nombre, "=", round(fila.pi, 4))
```

Los dos programas dan 32. El atributo `pi`, el precio dual de cada restricción, es la variable $x$ que le corresponde.
:::
??? **Minuto 28.** La primera fila es $V(B)\ge 22+0{,}5\,[0{,}5V(B)+0{,}5V(M)]$ con las variables a la izquierda. La primera columna da $0{,}75\,x(B,\text{us})-0{,}5\,x(M,\text{rep})=1$.

=== Un tope a las reparaciones || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 46 54
El taller solo atiende la bicicleta de vez en cuando y exige $x(M,\text{rep})\le 0{,}1$. {f} El tope es una línea más del programa.

A mano, se fija $x(M,\text{rep})=0{,}1$ y se usan los balances:

$$0{,}75\,x(B,\text{us})=1+0{,}05\ \Rightarrow\ x(B,\text{us})=1{,}4$$
$$0{,}5\,x(M,\text{us})=0{,}35-0{,}1\ \Rightarrow\ x(M,\text{us})=0{,}5$$

El valor es $22\cdot 1{,}4+0{,}5-8\cdot 0{,}1=30{,}5$.

{e} Se repara en $0{,}1/(0{,}5+0{,}1)=1/6$ de las visitas a M. La política óptima es **aleatorizada**, porque sortea la decisión en un estado. Vale más que usar siempre la mala, que da $V(M)=1/0{,}5=2$ y $V(B)=(22+0{,}25\cdot 2)/0{,}75=30$.
|||
```python
bici += x_Mr <= 0.1, "tope"                  #@f
bici.solve(pulp.PULP_CBC_CMD(msg=0))         #@d

print("Estado:", pulp.LpStatus[bici.status])
print("Valor:", round(pulp.value(bici.objective), 4))
for v in bici.variables():
    print(v.name, "=", round(v.value(), 4))

visitas_M = x_Mu.value() + x_Mr.value()      #@e
prob_reparar = x_Mr.value() / visitas_M      #@e
print("P(reparar | M) =", round(prob_reparar, 4))
```
:::
??? Las dos cuentas del final salen de las restricciones primales de «usar», con igualdad. El programa ya existía. `bici += ...` le agrega una fila y `solve` lo resuelve otra vez.

=== La ferretería: estados y decisiones || paso=1,2,3,6 || ejemplo=●●○ Ferretería
:::cols 50 50
Una ferretería guarda hasta 3 taladros. Cada día, al abrir, mira cuántos tiene y decide cuántos pedir. El pedido llega antes del primer cliente.

La demanda del día es de 0, 1 o 2 taladros con probabilidades 0,3, 0,5 y 0,2. Cada unidad pedida cuesta 1, cada unidad que queda al cierre cuesta 1 y cada venta perdida, 4. ¿Cuántos conviene pedir?

{1} Se decide cada día, sin final. {6} $\gamma=0{,}9$.

{2} $\mathcal S=\{0,1,2,3\}$, los taladros al abrir.

{3} $\mathcal A(s)=\{0,1,\dots,3-s\}$, porque no caben más de 3.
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
print("Pares de estado y decisión:", pares)
```
:::

Respecto a la bicicleta hay una dificultad nueva. El programa tendrá diez variables, a cada inventario se llega desde varios pares, y las llegadas se suman con ciclos.
??? **Minuto 36.** Pregunta: ¿por qué son diez pares? $4+3+2+1=10$.

=== Retornos de la ferretería || paso=4 || ejemplo=●●○ Ferretería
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

=== Transiciones de la ferretería || paso=5 || ejemplo=●●○ Ferretería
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
??? La fila $s=3$ de «pedir 1» queda en cero porque no hay espacio. La variable de ese par no se crea.

=== Visitas de una regla de pedido, a mano || paso=7 || ejemplo=●●○ Ferretería
:::cols 54 46
Se propone pedir 1 con la bodega vacía y nada en los demás casos. Se siguen cuatro tiendas, una que empieza en cada inventario, $c=(1;\ 1;\ 1;\ 1)$, y $x_s$ son las visitas a $s$.

{c} A 3 solo se llega desde 3, sin demanda. A 2 se llega desde 2 y desde 3:
$$x_3=1+0{,}9\cdot 0{,}3\,x_3\ \Rightarrow\ x_3=1/0{,}73=1{,}3699$$
$$0{,}73\,x_2=1+0{,}45\cdot 1{,}3699\ \Rightarrow\ x_2=2{,}2143$$

{c} A 1 se llega desde los cuatro. A 0, desde 0, 1 y 2:
$$x_1=1+0{,}9\,(0{,}3x_0+0{,}3x_1+0{,}5x_2+0{,}2x_3)$$
$$x_0=1+0{,}9\,(0{,}7x_0+0{,}7x_1+0{,}2x_2)$$

Con $x_2$ y $x_3$ conocidos son dos ecuaciones:
$$\begin{aligned}-0{,}27\,x_0+0{,}73\,x_1&=2{,}2430\\ 0{,}37\,x_0-0{,}63\,x_1&=1{,}3986\end{aligned}$$
|||
```python
x3 = 1 / (1 - 0.9 * 0.3)                     #@c
x2 = (1 + 0.9 * 0.5 * x3) / (1 - 0.9 * 0.3)  #@c
lado_1 = 1 + 0.9 * (0.5 * x2 + 0.2 * x3)     #@c
lado_0 = 1 + 0.9 * 0.2 * x2                  #@c

M_dos = np.array([[-0.27,  0.73],            #@c
                  [ 0.37, -0.63]])           #@c
lados = [lado_1, lado_0]
x0, x1 = np.linalg.solve(M_dos, lados)
for v in [x0, x1, x2, x3]:
    print(round(v, 4))
print("Suma:", round(x0 + x1 + x2 + x3, 4))
```

El determinante es $0{,}1$ y resultan $x_0=24{,}34$ y $x_1=12{,}08$. Las cuatro suman $40=4/(1-0{,}9)$, 10 por cada tienda.
:::
??? **Minuto 46.** Las probabilidades son las filas de $y=1$, 2 y 3 unidades después de pedir: $(0{,}7;0{,}3;0;0)$, $(0{,}2;0{,}5;0{,}3;0)$ y $(0;0{,}2;0{,}5;0{,}3)$. A mano, $x_0=(1{,}3986\cdot 0{,}73+0{,}63\cdot 2{,}2430)/0{,}1$.

=== El programa dual en una función || paso=7 || ejemplo=●●○ Ferretería
:::cols 38 62
El programa no recibe la regla de pedido. Incluye todos los pares y escoge.

{a} Una variable $x(s,a)\ge 0$ por par factible, guardada en el diccionario `x`.

{b} $\max\ \sum_{s,a}r(s,a)\,x(s,a)$. `lpSum` se lee igual que la sumatoria.

{c} Una ecuación de balance por estado,
$$\sum_a x(s',a)-\gamma\sum_{s,a}P(s'\mid s,a)x(s,a)=c(s')$$

Entrega el programa sin resolver, y así se le pueden agregar restricciones.
|||
```python
def crear_dual(P, r, gamma, c):
    S, A = r.shape
    dual = pulp.LpProblem("dual", pulp.LpMaximize)       #@b
    x = {}
    for s in range(S):                                   #@a
        for a in range(A):                               #@a
            if not np.isnan(r[s, a]):                    #@a
                nombre = "x_" + str(s) + "_" + str(a)
                x[s, a] = pulp.LpVariable(nombre, lowBound=0)  #@a

    dual += pulp.lpSum(r[s, a] * x[s, a] for (s, a) in x)   #@b

    for s2 in range(S):                                  #@c
        visitas = pulp.lpSum(x[s, a] for (s, a) in x     #@c
                             if s == s2)                 #@c
        llegan = pulp.lpSum(P[a][s, s2] * x[s, a]        #@c
                            for (s, a) in x)             #@c
        dual += (visitas - gamma * llegan == c[s2],      #@c
                 "balance_" + str(s2))                   #@c
    return dual, x
```
:::
??? El `if s == s2` deja solo los pares del estado que se está balanceando. Error frecuente: crear las casillas con `np.nan`, y el programa falla al resolver.

=== Las ecuaciones que arma la función || paso=7 || ejemplo=●●○ Ferretería
:::cols 48 52
{c} En la ecuación del inventario 3 aparecen los pares que dejan 3 unidades después de pedir. Desde ellos se amanece en 3 si no hay demanda:

| Par | Visita a 3 | Llegan a 3 | Coeficiente |
|---|---|---|---|
| (3, 0) | 1 | $0{,}9\cdot 0{,}3$ | 0,73 |
| (0, 3) | 0 | $0{,}9\cdot 0{,}3$ | −0,27 |
| (1, 2) | 0 | $0{,}9\cdot 0{,}3$ | −0,27 |
| (2, 1) | 0 | $0{,}9\cdot 0{,}3$ | −0,27 |

En el código, `P[a][s, s2]` con `s2 = 3` recorre la columna 3 de cada matriz, es decir, quién llega a 3.
|||
```python
fer, x_fer = crear_dual(P_fer, r_fer, gamma,
                        [1, 1, 1, 1])

print(len(x_fer), "variables y",
      len(fer.constraints), "ecuaciones")

fila = fer.constraints["balance_3"]          #@c
print("Ecuación del inventario 3:")
for v in fila.keys():
    print("  ", v, round(fila[v], 2))
```
:::
??? **Minuto 54.** Pida la ecuación del inventario 2 a una mitad del salón. Llegan a 2 los pares con $y=2$, con 0,3, y con $y=3$, con 0,5.

=== Visitas óptimas de la ferretería || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 44 56
{d} {e} De los diez pares, cuatro tienen visitas y son los de la regla propuesta. En la salida, la fila es el inventario y la columna, el pedido.

| Al abrir | Pedido | Visitas | % |
|---|---|---|---|
| 0 | 1 | 24,3406 | 60,9 |
| 1 | 0 | 12,0753 | 30,2 |
| 2 | 0 | 2,2143 | 5,5 |
| 3 | 0 | 1,3699 | 3,4 |

El 91 % del tiempo descontado la tienda abre con 0 o 1 unidad. Los inventarios 2 y 3 aparecen solo al comienzo, cuando se empieza en ellos.

La regla es entonces la óptima, y las cuatro tiendas cuestan en total 69,7104.
|||
```python chico
fer.solve(pulp.PULP_CBC_CMD(msg=0))          #@d
print("Estado:", pulp.LpStatus[fer.status])
print("Valor:", round(pulp.value(fer.objective), 4))

def leer(x, S, A):
    X = np.zeros((S, A))
    for (s, a) in x:
        X[s, a] = x[s, a].value()            #@d
    return X

X = leer(x_fer, 4, 4)
print(np.round(X, 4))
print("Suma:", round(X.sum(), 4))
print("Pedido con 0, 1, 2 y 3:",
      np.argmax(X, axis=1))                  #@e
```
:::
??? `leer` pasa las variables a una tabla con la forma de `r_fer`. Las casillas de pares que no existen quedan en 0.

=== Visitas de una política fija || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 44 56
Si la política ya está dada, hay una incógnita $y(s)$ por estado, las visitas a $s$, y el balance es un sistema lineal,
$$y=c+\gamma\,(P^{\pi})^{\mathsf T}y$$

La función arma $P^\pi$ con la fila de la decisión de cada estado y resuelve $(I-\gamma (P^{\pi})^{\mathsf T})\,y=c$.

Estos son los costos si empieza con la bodega llena, $c=(0;\ 0;\ 0;\ 1)$.

| Política | Costo |
|---|---|
| (1, 0, 0, 0), óptima | 17,4269 |
| (3, 0, 0, 0), llenar la vacía | 22,2220 |

La segunda pasa cerca de la mitad del tiempo con 2 o 3 unidades y paga más bodega.
|||
```python
def ocupacion(P, politica, gamma, c):
    n = len(politica)
    P_pol = np.zeros((n, n))
    for s in range(n):
        P_pol[s] = P[politica[s]][s]         #@c
    return np.linalg.solve(                  #@c
        np.eye(n) - gamma * P_pol.T, c)      #@c

llena = [0, 0, 0, 1]
for politica in [[1, 0, 0, 0], [3, 0, 0, 0]]:
    y = ocupacion(P_fer, politica, gamma, llena)
    costo = 0.0
    for s in range(4):
        costo += -r_fer[s, politica[s]] * y[s]
    print(politica, "| fracción del tiempo",
          np.round(0.1 * y, 3))
    print("   costo descontado", round(costo, 4))
```
:::
??? `0.1 * y` es $(1-\gamma)\,y$, que suma uno. La función `ocupacion` se usa otra vez con el transformador.

=== Ejercicio: una tienda que abre vacía || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 50 50
La tienda abre por primera vez con la bodega vacía, $c=(1;\ 0;\ 0;\ 0)$, y usa la política óptima (1, 0, 0, 0).

1. ¿Cuánto valen $x_2$ y $x_3$? Explique sin hacer cuentas.
2. Escriba las dos ecuaciones que quedan y calcule $x_0$ y $x_1$. El determinante sigue siendo 0,1.
3. Calcule el costo descontado. Con 0 y pedido de 1, el día cuesta 2,1. Con 1 y sin pedido, cuesta 1,1.
|||
<details>
<summary>Respuesta (tecla R)</summary>

$x_2=x_3=0$, porque desde 0 y 1 nunca se llega a 2 ni a 3.

$$0{,}37\,x_0-0{,}63\,x_1=1,\qquad -0{,}27\,x_0+0{,}73\,x_1=0$$
$$x_0=0{,}73/0{,}1=7{,}3,\qquad x_1=0{,}27/0{,}1=2{,}7$$

El costo es $2{,}1\cdot 7{,}3+1{,}1\cdot 2{,}7=18{,}3$. El programa da lo mismo:

```python
vacia, x_vacia = crear_dual(P_fer, r_fer, gamma,
                            [1, 0, 0, 0])
vacia.solve(pulp.PULP_CBC_CMD(msg=0))
X = leer(x_vacia, 4, 4)
print("Visitas:", abs(np.round(X.sum(axis=1), 4)))
costo = -pulp.value(vacia.objective)
print("Costo:", round(costo, 4))
```

</details>
:::
??? **Minuto 60.** Cinco minutos en parejas. La respuesta se abre con la tecla R o con un clic.

=== El modelo del transformador || paso=1,2,3,4,5,6 || ejemplo=●●● Transformador
:::cols 44 56
{1} Los meses, sin final. {2} $\mathcal S=\{0,1,2,3\}$.

{3} $\mathcal A(s)=\{\text O,\text M\}$ en 0, 1 y 2, y $\mathcal A(3)=\{\text M\}$. {6} El descuento es $\gamma=0{,}9$.

{4} Operar deja 10, 8 o 5. El mantenimiento cuesta 4 y la reparación, 15.

{5} Al operar con desgaste leve, sigue igual con 0,6, pasa a desgaste alto con 0,3 y falla con 0,1. Esa es la fila 1 de $P^{\text O}$. Con M, la fila lleva todo a la columna 0.

Hay una dificultad nueva. El tope de fallas depende de todo el recorrido desde un transformador nuevo, y por eso $c=(1;\ 0;\ 0;\ 0)$.
|||
```python chico
estados = ["nuevo", "leve", "alto", "fallado"]   #@2
acciones = ["O", "M"]                        #@3
O, M = 0, 1                                  #@3
gamma = 0.9                                  #@6
nuevo = [1, 0, 0, 0]

r_tra = np.array([[10.0,    -4.0],           #@4
                  [ 8.0,    -4.0],           #@4
                  [ 5.0,    -4.0],           #@4
                  [np.nan, -15.0]])          #@4

P_O = np.array([[0.8, 0.2, 0.0, 0.0],        #@5
                [0.0, 0.6, 0.3, 0.1],        #@5
                [0.0, 0.0, 0.5, 0.5],        #@5
                [0.0, 0.0, 0.0, 0.0]])   # no factible
P_M = np.zeros((4, 4))
P_M[:, 0] = 1.0                              #@5
P_tra = [P_O, P_M]

print("Pares factibles:", np.sum(~np.isnan(r_tra)))
print("P(falla | leve, operar) =", P_tra[O][1, 3])
```
:::
??? **Minuto 66.** Son siete pares, porque un transformador fallado no puede operar. Sin tope, $c$ no cambia la política óptima. Con tope sí puede cambiarla.

=== Valor y fallas de las ocho políticas || paso=8 || ejemplo=●●● Transformador
:::cols 46 54
```python oculto alt="Meses de falla y valor de las políticas que operan el transformador nuevo; solo B queda a la izquierda del tope de 0,1"
import matplotlib.pyplot as plt
TOPE = 0.1
v_de = {}
for nom, pol in [("A", [O, O, M, M]), ("B", [O, M, M, M]), ("C", [O, O, O, M])]:
    yy = ocupacion(P_tra, pol, gamma, nuevo)
    v_de[nom] = (yy[3], sum(r_tra[s, pol[s]] * yy[s] for s in range(4)))
fig, eje = plt.subplots(figsize=(6.0, 4.4))
fA, vA = v_de["A"]; fB, vB = v_de["B"]; fC, vC = v_de["C"]
eje.plot([fB, fA, fC], [vB, vA, vC], "o", color=AZUL, markersize=8)
eje.axvline(TOPE, color=GRIS, linestyle="--", linewidth=1.2)
eje.text(TOPE + 0.012, 71.3, "tope 0,1", color=GRIS)
eje.text(-0.02, 77.5, "B = (O, M, M, M)", color=AZUL, bbox=dict(facecolor="white", edgecolor="none", pad=2)); eje.text(fA + 0.02, vA + 0.3, "A = (O, O, M, M)", color=AZUL)
eje.text(fC, vC - 0.9, "(O, O, O, M)", color=AZUL, ha="right")
eje.set_xticks([0, 0.2, 0.4, 0.6], ["0", "0,2", "0,4", "0,6"]); eje.set_xlim(-0.03, 0.76); eje.set_ylim(70.5, 81); eje.set_xlabel("Meses de falla descontados"); eje.set_ylabel("Valor (millones)")
```
|||
```python chico
print("política        valor   fallas")
for a0 in range(2):
    for a1 in range(2):
        for a2 in range(2):
            pol = [a0, a1, a2, M]
            y = ocupacion(P_tra, pol, gamma, nuevo)
            valor = 0.0
            for s in range(4):
                valor += r_tra[s, pol[s]] * y[s]
            texto = ""
            for a in pol:
                texto += acciones[a]
            print(texto, f"{valor:12.4f}{abs(y[3]):9.4f}")
```
:::

Sin el tope, la mejor es A, que vale 79,4921 y no cumple. Entre las que cumplen, la mejor es B, con 78,6441. Las cuatro que empiezan con M nunca operan, valen −40 y quedan fuera de la gráfica.
??? **Minuto 70.** Son ocho porque hay dos decisiones en tres estados. (O, M, O, M) y (O, M, M, M) valen lo mismo: con mantenimiento en 1 nunca se llega a 2.

=== Visitas de la política A, a mano || paso=7 || ejemplo=●●● Transformador
:::cols 52 48
La política A es (O, O, M, M) y $y(s)$ son las visitas descontadas al estado $s$.

{c} A 3 y a 2 solo se llega desde 1:
$$y(3)=0{,}9\cdot 0{,}1\,y(1),\qquad y(2)=0{,}9\cdot 0{,}3\,y(1)$$

{c} A 1 se llega desde 0 y desde 1:
$$0{,}46\,y(1)=0{,}18\,y(0)\ \Rightarrow\ y(1)=0{,}3913\,y(0)$$

{c} A 0 se vuelve desde 0, 2 y 3:
$$y(0)=1+0{,}72\,y(0)+0{,}9\,[y(2)+y(3)]$$
$$y(0)=\frac{1}{1-0{,}72-0{,}126783}=6{,}5267$$
|||
| $y(0)$ | $y(1)$ | $y(2)$ | $y(3)$ |
|---|---|---|---|
| 6,5267 | 2,5539 | 0,6896 | 0,2299 |

El valor es
$$10\cdot 6{,}5267+8\cdot 2{,}5539-4\cdot 0{,}6896-15\cdot 0{,}2299=79{,}49$$

```python
y_A = ocupacion(P_tra, [O, O, M, M], gamma, nuevo)
v_A = (10 * y_A[0] + 8 * y_A[1]
       - 4 * y_A[2] - 15 * y_A[3])
print("y_A =", np.round(y_A, 4))
print("Valor:", round(v_A, 4))
```
:::
??? $y(2)+y(3)=0{,}36\,y(1)=0{,}1409\,y(0)$, y al multiplicar por 0,9 da $0{,}126783\,y(0)$. El 0,2299 es la cifra que dio el ciclo de la lámina 3.

=== Visitas de la política B, a mano || paso=7 || ejemplo=●●● Transformador
:::cols 52 48
La política B es (O, M, M, M). Al hacer mantenimiento en 1 nunca se llega a 2 ni a 3, de modo que $y(2)=y(3)=0$.

{c} A 1 solo se llega desde 0:
$$y(1)=0{,}9\cdot 0{,}2\,y(0)=0{,}18\,y(0)$$

{c} A 0 se vuelve desde 0 y desde 1:
$$y(0)=1+0{,}72\,y(0)+0{,}9\cdot 0{,}18\,y(0)$$
$$y(0)=\frac{1}{0{,}118}=8{,}4746,\qquad y(1)=1{,}5254$$

El valor es $10\cdot 8{,}4746-4\cdot 1{,}5254=78{,}64$.
|||
```python
y_B = ocupacion(P_tra, [O, M, M, M], gamma, nuevo)
v_B = 10 * y_B[0] - 4 * y_B[1]
print("y_B =", abs(np.round(y_B, 4)))
print("Valor:", round(v_B, 4))
```

| Política | Valor | Fallas | ¿Cumple? |
|---|---|---|---|
| A | 79,4921 | 0,2299 | no |
| B | 78,6441 | 0 | sí |

B cumple, pero vale 0,848 menos que A y deja sin usar los 0,1 meses de falla que permite el regulador.
:::
??? Pregunta: ¿por qué B tiene más visitas al estado 0? Porque el transformador vuelve a nuevo más seguido.

=== Mezcla de las dos políticas || paso=7,8 || ejemplo=●●● Transformador
:::cols 50 50
Las ecuaciones de balance son lineales, así que $\alpha\,x^{A}+(1-\alpha)\,x^{B}$ también las cumple. Se escoge $\alpha$ para llegar justo al tope:
$$\alpha\cdot 0{,}22985+(1-\alpha)\cdot 0=0{,}1\ \Rightarrow\ \alpha=0{,}43506$$

El valor es la misma mezcla:
$$0{,}43506\cdot 79{,}4921+0{,}56494\cdot 78{,}6441=79{,}013$$

{e} Las dos políticas difieren solo en el estado 1. Ahí,
$$x(1,\text O)=0{,}43506\cdot 2{,}5539=1{,}1111$$
$$x(1,\text M)=0{,}56494\cdot 1{,}5254=0{,}8618$$
|||
```python
TOPE = 0.1
alfa = TOPE / y_A[3]
valor_mezcla = alfa * v_A + (1 - alfa) * v_B
print("alfa =", round(alfa, 5))
print("Valor de la mezcla:", round(valor_mezcla, 4))

operar = alfa * y_A[1]                       #@e
mantener = (1 - alfa) * y_B[1]               #@e
print("x(1, O) =", round(operar, 4),
      "| x(1, M) =", round(mantener, 4))
```

La mezcla corresponde a una política que en el estado 1 unas veces opera y otras hace mantenimiento. Falta comprobar que ninguna otra política que cumpla el tope vale más, y eso lo hace el programa lineal.
:::
??? En general, con $K$ restricciones adicionales basta sortear en a lo sumo $K$ estados (Altman, 1999).

=== El tope como una restricción más || paso=7,8 || ejemplo=●●● Transformador
:::cols 44 56
{f} Los meses de falla son las visitas al estado 3, y ahí solo se puede reparar. El tope es
$$\sum_{t}\gamma^t P(s_t=3)=x(3,\text M)\le 0{,}1$$

{d} El óptimo es la mezcla que se calculó a mano:

| Estado | $x(s,\text O)$ | $x(s,\text M)$ |
|---|---|---|
| nuevo | 7,6271 | 0 |
| leve | **1,1111** | **0,8618** |
| alto | 0 | 0,3 |
| fallado | – | 0,1 |

El valor es 79,013, y ninguna política que cumpla el tope vale más. Con una restricción adicional basta sortear la decisión en un estado, el 1.
|||
```python
limitado, x_lim = crear_dual(P_tra, r_tra, gamma, nuevo)
limitado += x_lim[3, M] <= TOPE, "tope"      #@f

limitado.solve(pulp.PULP_CBC_CMD(msg=0))     #@d
X_lim = leer(x_lim, 4, 2)                    #@d
v_lim = pulp.value(limitado.objective)

print("Estado:", pulp.LpStatus[limitado.status])
print("Valor:", round(v_lim, 4))
print(np.round(X_lim, 4))
print("Meses de falla:", round(X_lim[3, M], 4))
```
:::
??? **Minuto 78.** La ecuación de Bellman decide en cada estado por separado y no puede revisar un tope que suma visitas de toda la trayectoria. Otros topes se escriben igual. Si el límite fuera al gasto en mantenimiento, la línea sería una suma de $4\,x(s,\text M)$ con `lpSum`.

=== Política aleatorizada del transformador || paso=8 || ejemplo=●●● Transformador
:::cols 44 56
{e} La probabilidad de cada decisión es su parte de las visitas al estado,
$$\pi(a\mid s)=\frac{x(s,a)}{\sum_{a'}x(s,a')}$$

Con desgaste leve,
$$\pi(\text M\mid 1)=\frac{0{,}8618}{1{,}1111+0{,}8618}=0{,}4368$$

| Estado | Operar | Mantenimiento |
|---|---|---|
| nuevo | 1 | 0 |
| leve | 0,5632 | 0,4368 |
| alto | 0 | 1 |
| fallado | – | 1 |

El peso $\alpha=0{,}43506$ mezcla trayectorias completas. La probabilidad 0,4368 se usa cada mes en que hay desgaste leve.
|||
```python
politica = np.zeros((4, 2))
for s in range(4):
    visitas = X_lim[s].sum()                 #@e
    for a in range(2):
        politica[s, a] = X_lim[s, a] / visitas   #@e

print("              O       M")
for s in range(4):
    print(estados[s].ljust(8),
          f"{politica[s, O]:8.4f}{politica[s, M]:8.4f}")
```
:::
??? En la práctica, la empresa sortea cada mes. Con una flota grande, hace mantenimiento al 43,7 % de los transformadores con desgaste leve.

=== Lo que cuesta el tope || paso=8 || ejemplo=●●● Transformador
:::cols 46 54
```python oculto alt="Valor óptimo según el tope: crece en línea recta desde 78,6441 hasta 79,4921 en 0,2299 y luego es constante"
fig, eje = plt.subplots(figsize=(6.0, 4.2))
eje.plot([0, y_A[3], 0.32], [v_B, v_A, v_A], color=AZUL)
eje.plot([0, y_A[3]], [v_B, v_A], "o", color=AZUL)
eje.plot([TOPE], [v_lim], "o", color=VINO, markersize=8, zorder=5)
eje.text(TOPE + 0.012, v_lim - 0.05, "79,013", color=VINO, va="center")
eje.text(0.008, v_B - 0.05, "78,6441", color=AZUL, va="center"); eje.text(y_A[3], v_A + 0.05, "79,4921", color=AZUL, ha="center")
eje.set_xlim(-0.01, 0.32); eje.set_ylim(78.5, 79.65); eje.set_xticks([0, 0.1, 0.2299, 0.3], ["0", "0,1", "0,2299", "0,3"])
eje.set_yticks([78.6, 78.8, 79.0, 79.2, 79.4, 79.6], ["78,6", "78,8", "79,0", "79,2", "79,4", "79,6"])
eje.set_xlabel("Tope de meses de falla descontados"); eje.set_ylabel("Valor óptimo (millones)")
```

Desde 0,2299 el tope no limita y la política óptima es A.
|||
```python
print("Precio dual:",
      round(limitado.constraints["tope"].pi, 4))

print("tope    valor   P(M | leve)")
for D in [0, 0.05, 0.1, 0.2, 0.2299, 0.3]:
    limitado.constraints["tope"].changeRHS(D)   #@f
    limitado.solve(pulp.PULP_CBC_CMD(msg=0))    #@d
    X = leer(x_lim, 4, 2)
    valor = pulp.value(limitado.objective)
    prob_M = X[1, M] / X[1].sum()               #@e
    print(f"{D:<6}{valor:9.4f}{abs(prob_M):9.4f}")
```
:::

El precio dual del tope, 3,6893, es la pendiente de la recta, $0{,}8480/0{,}22985$. Permitir una décima más de mes de falla vale 0,369 millones, y el regulador puede leer en la tabla cuánto le cuesta a la empresa cada tope.
??? **Minuto 84.** `changeRHS` cambia el lado derecho de una restricción que ya existe.

=== Simulación y respuesta al problema inicial || paso=8 || ejemplo=●●● Transformador
:::cols 42 58
{e} Cada mes con desgaste leve se sortea la decisión con probabilidad 0,4368 de mantenimiento.

| | Valor | Fallas |
|---|---|---|
| A = (O, O, M, M), no cumple | 79,4921 | 0,2299 |
| B = (O, M, M, M) | 78,6441 | 0 |
| Con sorteo en el estado 1 | 79,013 | 0,1 |

La simulación da 79,218 y 0,0971. Las diferencias con el programa son de cerca de un error estándar en el valor y menos de uno en las fallas.

La respuesta al regulador es operar cuando está nuevo, hacer mantenimiento con desgaste alto y sortear con desgaste leve. Compárela con la política que escribió al comienzo.
|||
```python chico
rng = np.random.default_rng(2026)
N = 2000                              # transformadores
retornos = np.zeros(N)
fallas = np.zeros(N)

for k in range(N):
    s = 0                             # nuevo
    for t in range(100):
        a = O
        if rng.random() < politica[s, M]:     #@e
            a = M                             #@e
        retornos[k] += gamma**t * r_tra[s, a]
        if s == 3:
            fallas[k] += gamma**t
        s = rng.choice(4, p=P_tra[a][s])

print("Valor medio: ", round(retornos.mean(), 3),
      "| error estándar", round(retornos.std() / N**0.5, 3))
print("Fallas medias:", round(fallas.mean(), 4),
      "| error estándar", round(fallas.std() / N**0.5, 4))
```
:::
??? El tope se cumple en promedio. Un transformador particular puede fallar más o menos. Con 100 meses basta, porque $0{,}9^{100}=0{,}00003$.

=== Del balance a la política en los tres ejemplos || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Ferretería | Transformador |
|---|---|---|---|---|
| {a} | Variables $x(s,a)$ | 3, una por una | 10, en `crear_dual` | 7, en `crear_dual` |
| {b} | Objetivo | $\sum r\,x$ | $\sum r\,x$ | $\sum r\,x$ |
| {c} | Balances | 2 | 4 | 4 |
| {f} | Tope | reparaciones $\le 0{,}1$ | ninguno | fallas $\le 0{,}1$ |
| {d} | Valor | 30,5 con tope, 32 sin él | −69,7104 | 79,013 con tope, 79,4921 sin él |
| {e} | Política | repara 1 de cada 6 veces | pide 1 con la bodega vacía | sortea con desgaste leve |

El método necesita el modelo completo, el estado inicial y un límite que se pueda escribir como una suma de visitas. Entrega la mejor política que cumple, tal vez con sorteo en un estado, y el precio del límite. Se vuelve pesado cuando hay muchos pares, y no sirve si se desconocen las probabilidades.

En la próxima clase se deja de recorrer todo el espacio de estados. Con el horizonte rodante se decide mirando unas pocas épocas adelante, en el problema de una batería en la bolsa de energía.
