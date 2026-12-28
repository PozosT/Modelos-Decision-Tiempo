numero: 14
titulo: Frecuencias de visita y restricciones
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 14. Frecuencias de visita y restricciones || tipo=portada
Modelos de decisión en el tiempo · Semana 7, segunda clase

Al terminar, usted interpreta las variables del dual como visitas descontadas, escribe sus ecuaciones de balance en `PuLP` y agrega un límite de operación que cambia la política óptima.

=== El problema: un tope a las fallas del transformador || ejemplo=Transformador
:::cols 52 48
Cada mes, una empresa de energía revisa un transformador que puede estar nuevo (0), con desgaste leve (1), con desgaste alto (2) o fallado (3). Lo opera (O) o le hace mantenimiento (M), que en el estado 3 es la reparación. El descuento es $\gamma=0{,}9$.

En la semana 6 la política óptima fue operar en 0 y 1 y hacer mantenimiento en 2, es decir, (O, O, M, M).

El regulador exige ahora que un transformador nuevo acumule en promedio a lo sumo 0,1 meses de falla descontados.

¿Qué cambiaría usted en la política y en qué estado?
|||
| Estado | $r(s,\text O)$ | $r(s,\text M)$ | Si opera, pasa a |
|---|---|---|---|
| 0 | 10 | −4 | 0 (0,8), 1 (0,2) |
| 1 | 8 | −4 | 1 (0,6), 2 (0,3), 3 (0,1) |
| 2 | 5 | −4 | 2 (0,5), 3 (0,5) |
| 3 | – | −15 | – |

El mantenimiento y la reparación llevan al estado 0. Los retornos están en millones por mes.
:::
??? **Minuto 0.** Pida que escriban una política para los cuatro estados. Se retoma en la lámina 29.

=== Fallas de la política óptima sin tope || ejemplo=Transformador
:::cols 42 58
Un mes de falla que ocurre en el mes $t$ cuenta $\gamma^t$. El número descontado de meses en falla es
$$\sum_{t=0}^{\infty}\gamma^{t}\,P(s_t=3)$$

Con una política fija el sistema es una cadena de Markov, y $P(s_t=3)$ sale del ciclo $\pi(t+1)=\pi(t)P$ de la clase 2.

La política (O, O, M, M) vale 79,4921 y acumula 0,2299 meses de falla, más del doble del tope de 0,1. No cumple con el regulador.

En esta clase se busca la mejor política entre las que sí cumplen.
|||
```python
import numpy as np

P_pol = np.array([[0.8, 0.2, 0.0, 0.0],      # opera
                  [0.0, 0.6, 0.3, 0.1],      # opera
                  [1.0, 0.0, 0.0, 0.0],      # mantenimiento
                  [1.0, 0.0, 0.0, 0.0]])     # reparación
r_pol = np.array([10.0, 8.0, -4.0, -15.0])

pi = np.array([1.0, 0.0, 0.0, 0.0])          # nuevo
fallas, valor = 0.0, 0.0
for t in range(200):
    fallas += 0.9**t * pi[3]
    valor += 0.9**t * (pi @ r_pol)
    pi = pi @ P_pol

print("Valor descontado:", round(valor, 4))
print("Meses de falla descontados:", round(fallas, 4))
```
:::
??? Se suman 200 meses porque $0{,}9^{200}$ es despreciable. Pregunta: ¿por qué una falla dentro de un año pesa menos que una de este mes?

=== Visitas descontadas de la bicicleta || paso=7 || ejemplo=●○○ Bicicleta
```python oculto
def mostrar(programa):
    signo = {1: ">=", 0: "=", -1: "<="}
    for nombre, fila in programa.constraints.items():
        texto = nombre + ":"
        for v in programa.variables():
            coef = fila.get(v, 0)
            if coef != 0:
                texto += f" {coef:+.2f} {v}"
        print(texto, signo[fila.sense], round(0 - fila.constant, 2))
```
:::cols 50 50
La bicicleta empieza buena, se usa cuando está buena y se repara cuando está mala. El descuento es $\gamma=0{,}5$.

| $t$ | $\gamma^t$ | $P(s_t=B)$ | $P(s_t=M)$ |
|---|---|---|---|
| 0 | 1 | 1 | 0 |
| 1 | 0,5 | 0,5 | 0,5 |
| 2 | 0,25 | 0,75 | 0,25 |
| 3 | 0,125 | 0,625 | 0,375 |

Las visitas descontadas a B son
$$1+0{,}5\cdot 0{,}5+0{,}25\cdot 0{,}75+\cdots$$

Esa suma es la variable $x(B,\text{usar})$ del dual. En general, $x(s,a)$ es el número esperado de veces, con descuento, que el sistema pasa por el par $(s,a)$.
|||
```python
P_bici = np.array([[0.5, 0.5],     # B, usar
                   [1.0, 0.0]])    # M, reparar
pi = np.array([1.0, 0.0])
visitas = np.zeros(2)

for t in range(40):
    visitas += 0.5**t * pi                   #@7
    if t < 4 or t == 39:
        print("hasta t =", t, "| visitas a B y M:",
              np.round(visitas, 4))
    pi = pi @ P_bici

print("Suma:", round(visitas.sum(), 4))
```
:::

La suma de todas las visitas es $1+0{,}5+0{,}25+\cdots=1/(1-0{,}5)=2$, porque en cada semana la bicicleta está en algún estado.
??? **Minuto 6.** Haga en el tablero la fila $t=2$: $0{,}5\cdot 0{,}5+0{,}5\cdot 1=0{,}75$.

=== El balance de las visitas || paso=7 || ejemplo=●○○ Bicicleta
![Las visitas a cada estado son lo que empieza ahí más lo que llega por las flechas](../../../diagramas/c07_dual.svg)

Las visitas se obtienen también sin sumar semana por semana. {c} En cada estado, las visitas son iguales a lo que empieza ahí más lo que llega, con descuento:

$$x(B,\text{usar})=1+0{,}25\,x(B,\text{usar})+0{,}5\,x(M,\text{reparar}),\qquad x(M,\text{reparar})=0{,}25\,x(B,\text{usar})$$

Al reemplazar la segunda en la primera, $x(B,\text{usar})\,(1-0{,}25-0{,}125)=1$. De ahí $x(B,\text{usar})=1{,}6$ y $x(M,\text{reparar})=0{,}4$, los números a los que llegó el ciclo.
??? Error frecuente: olvidar el descuento y escribir 0,5 en lugar de $0{,}5\cdot 0{,}5=0{,}25$ en la flecha de B a M.

=== El dual de la bicicleta en PuLP || paso=7 || ejemplo=●○○ Bicicleta
:::cols 42 58
Ahora la decisión en M queda libre y hay tres pares.

{a} Una variable $x(s,a)\ge 0$ por par.

{b} En el objetivo, cada visita deja el retorno de su par:
$$\max\ 22\,x(B,\text{us})+x(M,\text{us})-8\,x(M,\text{rep})$$

{c} Una ecuación de balance por estado, con el inicio y las llegadas a la derecha:
$$x(B,\text{us})=1+0{,}5\,[0{,}5\,x(B,\text{us})+x(M,\text{rep})]$$
$$x(M,\text{us})+x(M,\text{rep})=0{,}5\,[0{,}5\,x(B,\text{us})+x(M,\text{us})]$$

Los números 1 y 0 del inicio son $c=(1;\ 0)$, la distribución del estado inicial.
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

mostrar(bici)
```
:::
??? `mostrar` es la función de la clase 13 que imprime cada fila con coeficientes de dos decimales. `PuLP` pasa las variables a la izquierda por su cuenta.

=== Solución del dual y política de la bicicleta || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 44 56
{d} Resulta $x(B,\text{us})=1{,}6$, $x(M,\text{us})=0$ y $x(M,\text{rep})=0{,}4$. El valor es
$$22\cdot 1{,}6-8\cdot 0{,}4=32=V^*(B)$$

{e} La política es la fracción de las visitas a cada estado que toma cada decisión,
$$\pi(a\mid s)=\frac{x(s,a)}{\sum_{a'}x(s,a')}$$

En M, $\pi(\text{reparar}\mid M)=0{,}4/(0+0{,}4)=1$.

El valor coincide con el del programa primal de la clase 13, y la bicicleta mala se repara siempre.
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
??? **Minuto 18.** Pregunta: ¿qué significa $x(M,\text{us})=0$? Que con la política óptima nunca se usa la bicicleta mala.

=== Un tope a las reparaciones || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 46 54
El taller solo atiende la bicicleta de vez en cuando y exige $x(M,\text{rep})\le 0{,}1$. {f} El tope es una línea más del programa.

A mano, se fija $x(M,\text{rep})=0{,}1$ y se usan los balances:

$$0{,}75\,x(B,\text{us})=1+0{,}05\ \Rightarrow\ x(B,\text{us})=1{,}4$$
$$0{,}5\,x(M,\text{us})=0{,}35-0{,}1\ \Rightarrow\ x(M,\text{us})=0{,}5$$

El valor es $22\cdot 1{,}4+0{,}5-8\cdot 0{,}1=30{,}5$.

{e} Se repara en $0{,}1/(0{,}5+0{,}1)=1/6$ de las visitas a M. La política óptima es **aleatorizada**, porque sortea la decisión en un estado.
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
??? El programa ya existía. `bici += ...` le agrega una fila y `solve` lo resuelve otra vez.

=== Valor de la bicicleta según el tope || paso=8 || ejemplo=●○○ Bicicleta
![El valor óptimo crece en línea recta con el tope hasta 0,4 y después no cambia](../../../diagramas/c07_tope.svg)

Con tope 0 la bicicleta mala se usa siempre y el valor es 30. Desde 0,4 el tope deja de limitar y el valor es 32. Entre los dos extremos se mezclan esas políticas, y cada décima adicional de reparaciones vale 0,5.

La ecuación de Bellman decide en cada estado por separado. Un tope que suma visitas de toda la trayectoria no se puede revisar estado por estado, y por eso se escribe en el programa dual.
??? **Minuto 25.** Pregunta: ¿cuánto valdría la bicicleta con un tope de 0,2? $30+2\cdot 0{,}5=31$.

=== Los pares de la ferretería || paso=1,2,3,4,5,6 || ejemplo=●●○ Ferretería
```python oculto
CAPACIDAD, S, gamma = 3, 4, 0.9
prob = [0.3, 0.5, 0.2]
L = [sum(prob[d] * (max(y - d, 0) + 4 * max(d - y, 0)) for d in range(3)) for y in range(S)]
r_fer = np.full((S, S), np.nan)
P_fer = [np.zeros((S, S)) for a in range(S)]
for s in range(S):
    for a in range(CAPACIDAD - s + 1):
        r_fer[s, a] = -(a + L[s + a])
        for d in range(3):
            P_fer[a][s, max(s + a - d, 0)] += prob[d]
```
:::cols 50 50
{1} {2} Cada día la tienda abre con $s\in\{0,1,2,3\}$ taladros y {3} pide $a\le 3-s$. {6} El descuento es $\gamma=0{,}9$.

{4} Los retornos $r(s,a)$ son costos con signo menos:

| $s$ | $a=0$ | $a=1$ | $a=2$ | $a=3$ |
|---|---|---|---|---|
| 0 | −3,6 | −2,1 | −3,1 | −5,1 |
| 1 | −1,1 | −2,1 | −4,1 | – |
| 2 | −1,1 | −3,1 | – | – |
| 3 | −2,1 | – | – | – |
|||
{5} La fila de transición depende de $y=s+a$, las unidades después de pedir:

| $y$ | $s'=0$ | $s'=1$ | $s'=2$ | $s'=3$ |
|---|---|---|---|---|
| 0 | 1 | 0 | 0 | 0 |
| 1 | 0,7 | 0,3 | 0 | 0 |
| 2 | 0,2 | 0,5 | 0,3 | 0 |
| 3 | 0 | 0,2 | 0,5 | 0,3 |

El dual tendrá diez variables, una por casilla con número, y cuatro ecuaciones, una por inventario.
:::

Respecto a la bicicleta hay una dificultad nueva. A cada inventario se puede llegar desde varios pares, y las llegadas se suman con ciclos.

La política óptima pide 1 unidad con la bodega vacía y nada en los demás casos. Con ella, ordene los cuatro inventarios del que tendrá más visitas al que tendrá menos.
??? **Minuto 29.** `r_fer` y `P_fer` son los de la clase 13, láminas 23 y 24.

=== Balance de los inventarios 3 y 2 || paso=7 || ejemplo=●●○ Ferretería
:::cols 54 46
Con la política óptima solo hay visitas a cuatro pares, y se escribe $x_0=x(0,1)$, $x_1=x(1,0)$, $x_2=x(2,0)$ y $x_3=x(3,0)$. Se suman los resultados de empezar en cada inventario, $c=(1;\ 1;\ 1;\ 1)$, como en la clase 13.

{c} A 3 solo se llega desde 3, si no hay demanda:
$$x_3=1+0{,}9\cdot 0{,}3\,x_3\ \Rightarrow\ x_3=\frac{1}{0{,}73}=1{,}3699$$

{c} A 2 se llega desde 2 y desde 3:
$$x_2=1+0{,}9\,(0{,}3\,x_2+0{,}5\,x_3)$$
$$0{,}73\,x_2=1+0{,}45\cdot 1{,}3699\ \Rightarrow\ x_2=2{,}2143$$
|||
| Sale de | Unidades $y$ | Llega a 2 | Llega a 3 |
|---|---|---|---|
| 0 | 1 | 0 | 0 |
| 1 | 1 | 0 | 0 |
| 2 | 2 | 0,3 | 0 |
| 3 | 3 | 0,5 | 0,3 |

```python
x3 = 1 / (1 - 0.9 * 0.3)                     #@c
x2 = (1 + 0.9 * 0.5 * x3) / (1 - 0.9 * 0.3)  #@c
print("x3 =", round(x3, 4))
print("x2 =", round(x2, 4))
```

La columna de la tabla dice quién llega al inventario. En el dual se recorren columnas.
:::
??? Pregunta: ¿por qué no se llega a 3 desde 0? Porque con la bodega vacía solo se pide una unidad.

=== Balance de los inventarios 1 y 0 || paso=7 || ejemplo=●●○ Ferretería
:::cols 54 46
{c} A 1 se llega desde los cuatro inventarios. A 0 no se llega desde 3:
$$x_1=1+0{,}9\,(0{,}3x_0+0{,}3x_1+0{,}5x_2+0{,}2x_3)$$
$$x_0=1+0{,}9\,(0{,}7x_0+0{,}7x_1+0{,}2x_2)$$

Con $x_2$ y $x_3$ ya conocidos quedan dos incógnitas:
$$-0{,}27\,x_0+0{,}73\,x_1=2{,}2430$$
$$0{,}37\,x_0-0{,}63\,x_1=1{,}3986$$

El determinante es $0{,}37\cdot 0{,}73-0{,}63\cdot 0{,}27=0{,}1$, y resulta
$$x_0=\frac{1{,}3986\cdot 0{,}73+0{,}63\cdot 2{,}2430}{0{,}1}=24{,}34$$
$$x_1=\frac{0{,}37\cdot 2{,}2430+0{,}27\cdot 1{,}3986}{0{,}1}=12{,}08$$
|||
```python
lado_1 = 1 + 0.9 * (0.5 * x2 + 0.2 * x3)     #@c
lado_0 = 1 + 0.9 * 0.2 * x2                  #@c
print("Lados derechos:", round(lado_1, 4),
      round(lado_0, 4))

A = np.array([[-0.27,  0.73],                #@c
              [ 0.37, -0.63]])               #@c
x0, x1 = np.linalg.solve(A, [lado_1, lado_0])
print("x0 =", round(x0, 4))
print("x1 =", round(x1, 4))
print("Suma:", round(x0 + x1 + x2 + x3, 4))
```

Las cuatro suman $40=4/(1-0{,}9)$, porque hay cuatro inicios y cada uno aporta 10 visitas descontadas.
:::
??? **Minuto 38.** Los lados derechos son $1+0{,}45\cdot 2{,}2143+0{,}18\cdot 1{,}3699$ y $1+0{,}18\cdot 2{,}2143$.

=== Variables y objetivo del dual de la ferretería || paso=7 || ejemplo=●●○ Ferretería
:::cols 44 56
El programa no conoce la política. Incluye los diez pares y escoge.

{a} Para cada casilla de $r$ con número se crea $x(s,a)\ge 0$. El diccionario `x` guarda la variable con la llave `(s, a)`.

{b} El objetivo es
$$\max\ \sum_{s,a}r(s,a)\,x(s,a)$$

`for (s, a) in x` recorre solo los pares que existen, y así nunca aparece un `np.nan` en la suma.
|||
```python
fer = pulp.LpProblem("ferreteria", pulp.LpMaximize)   #@b

x = {}
for s in range(4):                           #@a
    for a in range(4):                       #@a
        if not np.isnan(r_fer[s, a]):        #@a
            nombre = "x_" + str(s) + "_" + str(a)
            x[s, a] = pulp.LpVariable(nombre,  #@a
                                      lowBound=0)   #@a

fer += pulp.lpSum(r_fer[s, a] * x[s, a]      #@b
                  for (s, a) in x)           #@b

print(len(x), "variables")
print("Primeras llaves:", list(x)[:5])
```
:::
??? Error frecuente: crear las 16 variables y dejar `np.nan` en el objetivo. El programa falla al resolver.

=== Ecuaciones de balance de la ferretería || paso=7 || ejemplo=●●○ Ferretería
:::cols 44 56
{c} Para cada inventario $s'$,
$$\underbrace{\sum_{a}x(s',a)}_{\text{visitas}}-\gamma\underbrace{\sum_{s,a}P(s'\mid s,a)\,x(s,a)}_{\text{llegan}}=\underbrace{c(s')}_{\text{empiezan}}$$

| Matemática | Código |
|---|---|
| para cada $s'$ | `for s2 in range(4)` |
| $\sum_a x(s',a)$ | `visitas` |
| $P(s'\mid s,a)$ | `P_fer[a][s, s2]` |
| $=c(s')$ | `== c[s2]` |

En el balance de 3 aparecen $x(3,0)$ con $1-0{,}27=0{,}73$, como en la cuenta a mano, y los otros tres pares que dejan la bodega llena.
|||
```python
c = [1, 1, 1, 1]

for s2 in range(4):                          #@c
    visitas = pulp.lpSum(x[s, a] for (s, a) in x   #@c
                         if s == s2)         #@c
    llegan = pulp.lpSum(                     #@c
        P_fer[a][s, s2] * x[s, a] for (s, a) in x)   #@c
    fer += (visitas - gamma * llegan         #@c
            == c[s2], "balance_" + str(s2))  #@c

print(len(fer.constraints), "ecuaciones")
fila = fer.constraints["balance_3"]
for v in fila.keys():
    print("  ", v, round(fila[v], 2))
```
:::
??? El `if s == s2` deja solo los pares del estado que se está balanceando.

=== Solución del dual de la ferretería || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 44 56
{d} {e} De los diez pares, cuatro tienen visitas y son los que se calcularon a mano. En cada fila de la salida, la columna es el pedido.

| Al abrir | Pedido | Visitas | % |
|---|---|---|---|
| 0 | 1 | 24,3406 | 60,9 |
| 1 | 0 | 12,0753 | 30,2 |
| 2 | 0 | 2,2143 | 5,5 |
| 3 | 0 | 1,3699 | 3,4 |

El 91 % del tiempo descontado la tienda abre con 0 o 1 unidad. Los inventarios 2 y 3 aparecen solo al comienzo, cuando se empieza en ellos.

El valor, −69,7104, es la suma de los $V^*(s)$ de la clase 13.
|||
```python
fer.solve(pulp.PULP_CBC_CMD(msg=0))          #@d
print("Estado:", pulp.LpStatus[fer.status])
print("Valor:", round(pulp.value(fer.objective), 4))

X = np.zeros((4, 4))
for (s, a) in x:
    X[s, a] = x[s, a].value()                #@d
print(np.round(X, 4))
print("Suma:", round(X.sum(), 4))
print("Pedido con 0, 1, 2 y 3:",
      np.argmax(X, axis=1))                  #@e
```
:::
??? **Minuto 48.** Compare con el orden que escribieron en la lámina 10.

=== Visitas de una política fija || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 44 56
Si la política ya está dada, hay una incógnita $y(s)$ por estado y el balance es un sistema lineal,
$$y=c+\gamma\,(P^{\pi})^{\mathsf T}y$$

La función arma $P^\pi$ con la fila de la decisión de cada estado y resuelve $(I-\gamma (P^{\pi})^{\mathsf T})\,y=c$.

Estos son los costos si empieza con la bodega llena, $c=(0;\ 0;\ 0;\ 1)$.

| Política | Costo |
|---|---|
| (1, 0, 0, 0), óptima | 17,4269 |
| (3, 0, 0, 0), llenar al vaciarse | 22,2220 |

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
??? `0.1 * y` es $(1-\gamma)\,y$, que suma uno. Se usará otra vez con el transformador.

=== Ejercicio: una tienda que abre vacía || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 50 50
La tienda abre por primera vez con la bodega vacía, $c=(1;\ 0;\ 0;\ 0)$, y usa la política óptima (1, 0, 0, 0).

1. ¿Cuánto valen $x_2$ y $x_3$? Explique sin hacer cuentas.
2. Escriba las dos ecuaciones que quedan y calcule $x_0$ y $x_1$. El determinante sigue siendo 0,1.
3. Calcule el costo descontado y compárelo con $-V^*(0)=18{,}3$.
|||
<details>
<summary>Respuesta (tecla R)</summary>

$x_2=x_3=0$, porque desde 0 y 1 nunca se llega a 2 ni a 3.

$$0{,}37\,x_0-0{,}63\,x_1=1,\qquad -0{,}27\,x_0+0{,}73\,x_1=0$$
$$x_0=0{,}73/0{,}1=7{,}3,\qquad x_1=0{,}27/0{,}1=2{,}7$$

El costo es $2{,}1\cdot 7{,}3+1{,}1\cdot 2{,}7=18{,}3$, igual a $-V^*(0)$.

```python
vacia = [1, 0, 0, 0]
y = ocupacion(P_fer, [1, 0, 0, 0], gamma, vacia)
print("Visitas:", abs(np.round(y, 4)))
print("Costo:", round(2.1 * y[0] + 1.1 * y[1], 4))
```

</details>
:::
??? **Minuto 54.** Cinco minutos en parejas. La respuesta se abre con la tecla R o con un clic.

=== Estados, decisiones y retornos del transformador || paso=1,2,3,4,6 || ejemplo=●●● Transformador
:::cols 46 54
{1} Se decide cada mes, sin final.

{2} $\mathcal S=\{0,1,2,3\}$, de nuevo a fallado.

{3} $\mathcal A(s)=\{\text O,\text M\}$ en 0, 1 y 2. En 3 solo se puede reparar, $\mathcal A(3)=\{\text M\}$.

{4} Operar deja 10, 8 o 5 según el desgaste. El mantenimiento cuesta 4 y la reparación, 15.

{6} $\gamma=0{,}9$.

Hay una dificultad nueva. El regulador fija un tope al número de meses en falla, y ese tope depende de todo el recorrido del transformador.
|||
```python
estados = ["nuevo", "leve", "alto", "fallado"]   #@2
acciones = ["O", "M"]                        #@3
O, M = 0, 1                                  #@3
gamma = 0.9                                  #@6

r_tra = np.array([
    [10.0,    -4.0],                         #@4
    [ 8.0,    -4.0],                         #@4
    [ 5.0,    -4.0],                         #@4
    [np.nan, -15.0],                         #@4
])

factibles = np.sum(~np.isnan(r_tra))
print("Variables del dual:", factibles)
print("Ecuaciones de balance:", len(estados))
```
:::
??? **Minuto 60.** `~np.isnan` cuenta las casillas con número. Son siete, porque un transformador fallado no puede operar.

=== Transiciones y estado inicial del transformador || paso=5 || ejemplo=●●● Transformador
:::cols 46 54
{5} Si opera, se deteriora. El mantenimiento y la reparación lo dejan nuevo.

$$P^{\text O}=\ \begin{array}{c|cccc} & 0&1&2&3\\ \hline 0&0{,}8&0{,}2&0&0\\ 1&0&0{,}6&0{,}3&0{,}1\\ 2&0&0&0{,}5&0{,}5\\ 3&-&-&-&-\end{array}$$

La fila 3 de $P^{\text O}$ no es factible y nunca se usa.

La norma se refiere a un transformador nuevo. Por eso $c=(1;\ 0;\ 0;\ 0)$. Sin tope, $c$ no cambia la política óptima. Con tope sí puede cambiarla, y tiene que ser la distribución real del estado inicial.
|||
```python
P_O = np.array([
    [0.8, 0.2, 0.0, 0.0],                    #@5
    [0.0, 0.6, 0.3, 0.1],                    #@5
    [0.0, 0.0, 0.5, 0.5],                    #@5
    [0.0, 0.0, 0.0, 1.0],     # no factible
])
P_M = np.zeros((4, 4))
P_M[:, 0] = 1.0                              #@5
P_tra = [P_O, P_M]

nuevo = [1, 0, 0, 0]

print("Sumas:", P_O.sum(axis=1), P_M.sum(axis=1))
print("P(falla | leve, operar) =", P_tra[O][1, 3])
```
:::

=== Visitas de la política óptima sin tope, a mano || paso=7 || ejemplo=●●● Transformador
:::cols 52 48
Se llama A a la política (O, O, M, M), la óptima de la semana 6, y $y(s)$ a las visitas descontadas al estado $s$.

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

=== El programa dual en una función || paso=7 || ejemplo=●●● Transformador
:::cols 38 62
La función reúne las líneas de la ferretería y sirve para cualquier modelo.

{a} Una variable $x(s,a)\ge 0$ por par factible.

{b} $\max\ \sum_{s,a}r(s,a)\,x(s,a)$.

{c} Una ecuación de balance por estado,
$$\sum_a x(s',a)-\gamma\sum_{s,a}P(s'\mid s,a)x(s,a)=c(s')$$

Entrega el programa sin resolver y el diccionario de variables. Así se pueden agregar restricciones antes de llamar a `solve`.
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
??? Solo cambian los tamaños, que salen de `r.shape`, y los datos, que entran como argumentos.

=== Solución sin tope || paso=7,8 || ejemplo=●●● Transformador
:::cols 44 56
{d} Con los datos del transformador, el dual da la política de la semana 6 y las mismas visitas de la cuenta a mano.

| Estado | $x(s,\text O)$ | $x(s,\text M)$ |
|---|---|---|
| nuevo | 6,5267 | 0 |
| leve | 2,5539 | 0 |
| alto | 0 | 0,6896 |
| fallado | – | 0,2299 |

El valor es 79,4921. La casilla $x(3,\text M)$ cuenta los meses de falla descontados.

El tope del regulador se puede escribir entonces como una condición sobre una sola variable del dual.
|||
```python
def leer(x, S, A):
    X = np.zeros((S, A))
    for (s, a) in x:
        X[s, a] = x[s, a].value()
    return X

libre, x_libre = crear_dual(P_tra, r_tra, gamma, nuevo)
libre.solve(pulp.PULP_CBC_CMD(msg=0))        #@d
X_libre = leer(x_libre, 4, 2)                #@d

print("Estado:", pulp.LpStatus[libre.status])
print("Valor:", round(pulp.value(libre.objective), 4))
print(np.round(X_libre, 4))
print("Meses de falla:", round(X_libre[3, M], 4))
```
:::
??? La función `leer` pasa las variables a una tabla con la misma forma de `r_tra`. La casilla (3, O) queda en 0 porque el par no existe.

=== Visitas con mantenimiento desde el desgaste leve || paso=7 || ejemplo=●●● Transformador
:::cols 52 48
Una forma de cumplir el tope es cambiar el estado 1. Se llama B a la política (O, M, M, M). Al hacer mantenimiento en 1 nunca se llega a 2 ni a 3, de modo que $y(2)=y(3)=0$.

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
{f} El tope del regulador es
$$\sum_{t}\gamma^t P(s_t=3)=x(3,\text M)\le 0{,}1$$

{d} El programa da la misma mezcla que se calculó a mano.

| Estado | $x(s,\text O)$ | $x(s,\text M)$ |
|---|---|---|
| nuevo | 7,6271 | 0 |
| leve | **1,1111** | **0,8618** |
| alto | 0 | 0,3 |
| fallado | – | 0,1 |

Las fallas quedan exactamente en el tope y el valor baja de 79,4921 a 79,013. Se agregó una restricción y la política sortea la decisión en un solo estado, el 1.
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
??? **Minuto 69.** Otros topes se escriben igual. Si el límite fuera al gasto en mantenimiento, la línea sería una suma de $4\,x(s,\text M)$ con `lpSum`.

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
??? **Minuto 78.** En la práctica, la empresa sortea cada mes. Con una flota grande, hace mantenimiento al 43,7 % de los transformadores con desgaste leve.

=== Las ocho políticas sin sorteo || paso=8 || ejemplo=●●● Transformador
:::cols 46 54
```python oculto alt="Meses de falla y valor de las políticas; la mezcla está en el segmento entre B y A, sobre el tope de 0,1"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.0, 4.4))
y_C = ocupacion(P_tra, [O, O, O, M], gamma, nuevo)
v_C = 10 * y_C[0] + 8 * y_C[1] + 5 * y_C[2] - 15 * y_C[3]
eje.plot([0, y_A[3], y_C[3]], [v_B, v_A, v_C], color=AZUL, marker="o")
eje.axvline(TOPE, color=GRIS, linestyle="--", linewidth=1.2)
eje.text(TOPE + 0.012, 71.3, "tope 0,1", color=GRIS)
eje.plot([TOPE], [v_lim], "o", color=VINO, markersize=8, zorder=5)
eje.annotate("mezcla: 79,013", (TOPE, v_lim), xytext=(0.13, 76.6), color=VINO, arrowprops=dict(arrowstyle="-", color=VINO))
eje.text(-0.012, 77.7, "B", color=AZUL, ha="center", fontweight="bold"); eje.text(y_A[3] + 0.01, v_A + 0.25, "A = (O, O, M, M)", color=AZUL)
eje.text(y_C[3], v_C - 0.9, "(O, O, O, M)", color=AZUL, ha="right")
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

Sin sorteo, lo mejor que cumple el tope vale 78,6441. La mezcla vale 79,013 y gana 0,369 porque usa todo el margen que deja el regulador. Las cuatro políticas que empiezan con M nunca operan, valen −40 y quedan fuera de la gráfica.
??? (O, M, O, M) y (O, M, M, M) valen lo mismo. Con mantenimiento en 1 nunca se llega a 2, y lo que se decida ahí no importa.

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

Desde 0,2299 el tope no limita y vuelve la política de la semana 6.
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
??? **Minuto 84.** `changeRHS` cambia el lado derecho de una restricción que ya existe, como en el ejercicio de la clase 13.

=== Simulación y respuesta al problema inicial || paso=8 || ejemplo=●●● Transformador
:::cols 42 58
{e} Cada mes con desgaste leve se sortea la decisión con probabilidad 0,4368 de mantenimiento.

| | Valor | Fallas |
|---|---|---|
| Sin tope, (O, O, M, M) | 79,4921 | 0,2299 |
| Sin sorteo, (O, M, M, M) | 78,6441 | 0 |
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
| {a} | Variables $x(s,a)$ | 3, una por una | 10, con ciclos | 7, en `crear_dual` |
| {b} | Objetivo | $\sum r\,x$ | $\sum r\,x$ | $\sum r\,x$ |
| {c} | Balances | 2 | 4 | 4 |
| {f} | Tope | reparaciones $\le 0{,}1$ | ninguno | fallas $\le 0{,}1$ |
| {d} | Valor | 30,5 con tope, 32 sin él | −69,7104 | 79,013 con tope, 79,4921 sin él |
| {e} | Política | repara 1 de cada 6 veces | pide 1 con la bodega vacía | sortea con desgaste leve |

El método necesita el modelo completo, el estado inicial y un límite que se pueda escribir como una suma de visitas. Entrega la mejor política que cumple, tal vez con sorteo en un estado, y el precio del límite. Se vuelve pesado cuando hay muchos pares, y no sirve si se desconocen las probabilidades.

En la próxima clase se deja de recorrer todo el espacio de estados. Con el horizonte rodante se decide mirando unas pocas épocas adelante, en el problema de una batería en la bolsa de energía.
