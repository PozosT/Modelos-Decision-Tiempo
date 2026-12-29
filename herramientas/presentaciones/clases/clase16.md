numero: 16
titulo: Rollout
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 16. Rollout || tipo=portada
Modelos de decisión en el tiempo · Semana 8, segunda clase

Al terminar, usted toma una regla que ya se usa, prueba cada decisión de hoy suponiendo que después se sigue esa regla y obtiene una regla mejor, con cálculo exacto o con simulación.

=== El problema: llenar siempre la bodega || ejemplo=Ferretería
:::cols 54 46
La ferretería guarda hasta 3 taladros. Al abrir se ve el inventario y se decide cuántos pedir, y el pedido llega de inmediato.

Cada unidad pedida cuesta 1, cada unidad que sobra al cerrar cuesta 1 y cada venta perdida cuesta 4. El dinero de mañana vale 0,9 del de hoy.

Un empleado propone una regla fácil de recordar, «al abrir, llenar siempre la bodega».

¿En cuál inventario cree usted que la regla se equivoca más? ¿Cuánto pediría en ese caso?
|||
| Demanda del día | 0 | 1 | 2 |
|---|---|---|---|
| Probabilidad | 0,3 | 0,5 | 0,2 |

| Inventario al abrir | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| Pedido del empleado | 3 | 2 | 1 | 0 |
| Su pedido | | | | |
:::
??? **Minuto 0.** Pida que llenen la última fila y la guarden. Se compara en la lámina 16 y se retoma en la 30.

=== Costo de llenar siempre la bodega || ejemplo=Ferretería
:::cols 48 52
Después de pedir hay 3 unidades. Lo que sobra al cerrar cuesta en promedio
$$0{,}3\cdot 3+0{,}5\cdot 2+0{,}2\cdot 1=2{,}1$$

Al día siguiente se reponen las unidades vendidas, que en promedio son $0{,}5\cdot 1+0{,}2\cdot 2=0{,}9$. Sea $V(3)$ el valor de abrir con 3 unidades, es decir, la suma descontada de los costos con signo menos:
$$V(3)=-2{,}1+0{,}9\,\big(V(3)-0{,}9\big)$$
$$0{,}1\,V(3)=-2{,}91,\qquad V(3)=-29{,}1$$

Si se abre con la bodega vacía hay que pedir 3 unidades más, y el costo descontado es 32,1. Falta saber si otra regla cuesta menos.
|||
```python
sobrante = 0.3 * 3 + 0.5 * 2 + 0.2 * 1
vendidas = 0.5 * 1 + 0.2 * 2

# V3 = -sobrante + 0.9 * (V3 - vendidas)
V3 = (-sobrante - 0.9 * vendidas) / (1 - 0.9)

print("Sobrante medio:", round(sobrante, 2))
print("Unidades por reponer:", round(vendidas, 2))
print("V(3) =", round(V3, 2))
print("V(0) =", round(V3 - 3, 2))
```
:::

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala y las transiciones de usar y reparar](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta. Al empezar cada semana mira si está buena o mala y decide qué hacer. Usar la buena deja 22 mil pesos, y la semana siguiente amanece buena o mala con probabilidad 0,5. Usar la mala deja mil pesos y sigue mala. Repararla cuesta 8 mil, toma la semana completa y la deja buena.

El negocio no tiene fecha final, y el dinero de la semana siguiente vale la mitad del de hoy. Hoy la tienda usa siempre la bicicleta, esté como esté. ¿Se puede mejorar esa regla?
??? **Minuto 6.** Pida una respuesta rápida a mano alzada. Es el ejemplo de la clase 11 y aquí se desarrolla completo otra vez.

=== Modelo de la bicicleta en Python || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 46 54
{1} Las semanas $t=0,1,2,\dots$, sin final. {2} El estado es la condición, $\mathcal S=\{B,M\}$.

{3} En $B$ solo se usa. En $M$ se usa o se repara.

{4} Los retornos son 22, 1 y −8, con el costo en negativo. La casilla no factible se marca con `np.nan`.

{5} Hay una matriz por decisión. La fila es el estado de hoy y la columna, el de la semana siguiente. La fila $B$ de usar es $(0{,}5;\ 0{,}5)$, porque la buena se daña la mitad de las veces.

{6} El factor de descuento es $\gamma=0{,}5$. Lo que se recibe en $k$ semanas vale hoy $0{,}5^k$ por peso.
|||
```python
import numpy as np
np.set_printoptions(suppress=True)

B, M = 0, 1                            #@2
acciones = ["usar", "reparar"]         #@3
USAR, REPARAR = 0, 1                   #@3

r = np.array([[22.0, np.nan],          #@4
              [ 1.0,   -8.0]])         #@4
P_usar = np.array([[0.5, 0.5],         #@5
                   [0.0, 1.0]])        #@5
P_reparar = np.array([[1.0, 0.0],      # no factible
                      [1.0, 0.0]])     #@5
P = [P_usar, P_reparar]
gamma = 0.5                            #@6

print("r(mala, reparar) =", r[M, REPARAR])
print("P(buena | mala, reparar) =", P[REPARAR][M, B])
```
:::

=== Valor de la política base || paso=7 || ejemplo=●○○ Bicicleta
:::cols 46 54
Una **política** $\pi$ dice qué hacer en cada estado. La **política base** $\pi_b$ es la que ya se usa, en este caso «usar siempre».

Su valor $V^{\pi_b}(s)$ es la ganancia descontada que se espera al seguirla, es decir, lo de hoy más lo que vale el estado siguiente.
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

base = [USAR, USAR]
V_base = evaluar_politica(P, r, gamma, base)
print("V de usar siempre:", V_base)
```
:::
??? **Minuto 12.** Deje un minuto para despejar $V(B)$: $0{,}75\,V(B)=22{,}5$. Esta función se usa sin cambios en los tres ejemplos.

=== Rollout: probar hoy cada decisión y seguir la política base || paso=7 || ejemplo=●○○ Bicicleta
![El rollout prueba cada decisión hoy y supone que desde la semana siguiente se sigue la política base](../../../diagramas/c08_rollout.svg)

$$Q^{\pi_b}(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)\,V^{\pi_b}(s')$$

El *rollout* escoge en cada estado la decisión con el mayor $Q^{\pi_b}$. La política que resulta nunca es peor que la base cuando $Q^{\pi_b}$ se calcula de forma exacta.

La política base nunca repara. Aun así, sus valores muestran que una bicicleta buena vale 30 y una mala vale 2, y esa diferencia paga la reparación.
??? **Minuto 16.** Es una iteración de la política de la clase 12 y también una ventana de una época con $\hat g=V^{\pi_b}$, como en la clase 15.

=== Comparar las decisiones en Python || paso=7 || ejemplo=●○○ Bicicleta
:::cols 38 62
{a} Se recorren los estados y las decisiones, y se saltan las no factibles.

{b} Se calcula $Q(s,a)$. `P[a][s] @ V` multiplica la fila por $V$ y suma. Con la bicicleta mala:
$$\text{usar: } 1+0{,}5\cdot 2=2$$
$$\text{reparar: }{-8}+0{,}5\cdot 30=7$$

{c} Se guarda la decisión con el mayor $Q$.

La regla nueva usa la buena y repara la mala. Vale 32 y 8, más que los 30 y 2 de la política base.
|||
```python
def codiciosa(P, r, gamma, V):
    S, A = r.shape
    Q = np.full((S, A), np.nan)
    politica = np.zeros(S, dtype=int)
    for s in range(S):                               #@a
        for a in range(A):                           #@a
            if not np.isnan(r[s, a]):                #@a
                Q[s, a] = r[s, a] + gamma * P[a][s] @ V  #@b
        politica[s] = np.nanargmax(Q[s])             #@c
    return politica, Q

nueva, Q = codiciosa(P, r, gamma, V_base)
print("Q en la mala:", Q[M])
print("Decisión en la mala:", acciones[nueva[M]])
print("Valor de la política nueva:",
      evaluar_politica(P, r, gamma, nueva))
```
:::

=== Cuatro trayectorias simuladas a mano || paso=7 || ejemplo=●○○ Bicicleta
![Cuatro trayectorias de tres semanas que empiezan reparando y su promedio](../../../diagramas/c08_simulacion.svg)

$$\hat Q(s,a)=\frac1M\sum_{m=1}^{M}\ \sum_{k=0}^{H-1}\gamma^k\,r_k^{(m)}$$

En un problema grande no se puede calcular $V^{\pi_b}$ en todos los estados, pero sí se puede simular la política base desde el estado de hoy. Se promedian los retornos de $M$ trayectorias de $H$ épocas, aquí $M=4$ y $H=3$.

Usar siempre da $1+0{,}5+0{,}25=1{,}75$, sin azar. Se decide reparar, igual que con los valores exactos 7 y 2.
??? La letra $M$ cuenta trayectorias en la fórmula y es la bicicleta mala en el dibujo. La estimación 5,875 queda por debajo de 7 porque no cuenta lo que pasa después de la tercera semana.

=== Simulación de la política base en Python || paso=7 || ejemplo=●○○ Bicicleta
:::cols 40 60
{a} La primera semana usa la decisión que se prueba. Desde la segunda se sigue la política base.

{b} Se suma el retorno descontado.

{c} Se sortea el estado siguiente.

{d} Se repite y se promedia.

Con 3 semanas, reparar da cerca de 5,875. Con 10 semanas se acerca a los valores exactos, 7 y 2, porque lo que queda por fuera se multiplica por $0{,}5^{10}\approx 0{,}001$.
|||
```python chico
rng = np.random.default_rng(2026)
def simular_bici(decision, H):
    estado = M
    total = 0.0
    for k in range(H):
        if k > 0:                                     #@a
            decision = USAR                           #@a
        total += gamma**k * r[estado, decision]       #@b
        if rng.random() < P[decision][estado, B]:     #@c
            estado = B                                #@c
        else:                                         #@c
            estado = M                                #@c
    return total

for H in [3, 10]:
    for decision in [USAR, REPARAR]:
        suma = 0.0
        for m in range(4000):                         #@d
            suma += simular_bici(decision, H)         #@d
        print("H =", H, ["usar", "reparar"][decision],
              round(suma / 4000, 3))                  #@d
```
:::
??? **Minuto 26.** Error frecuente: dejar la decisión de prueba en todas las semanas. Eso evaluaría «reparar siempre», que ni siquiera es factible con la bicicleta buena.

=== La ferretería: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●○ Ferretería
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «al abrir», todos los días | $t=0,1,2,\dots$, sin final |
| {2} | «se ve el inventario»; «hasta 3 taladros» | $s\in\{0,1,2,3\}$ |
| {3} | «cuántos pedir», sin pasar de la capacidad | $a\in\{0,\dots,3-s\}$ |
| {4} | «pedida 1, que sobra 1, venta perdida 4» | $r(s,a)=-\big(a+L(s+a)\big)$ |
| {5} | «demanda del día» | $s'=\max(s+a-D,\ 0)$ |
| {6} | «vale 0,9 del de hoy» | $\gamma=0{,}9$ |

$L(y)$ es el costo medio de lo que sobra y de lo que falta cuando se empieza el día con $y=s+a$ unidades.

Frente a la bicicleta, el *rollout* se hace ahora en los cuatro estados y con hasta cuatro decisiones en cada uno.
??? **Minuto 31.** Es el modelo de la clase 12. Muestre primero la columna de frases y pida el elemento.

=== Retornos de la ferretería || paso=2,3,4 || ejemplo=●●○ Ferretería
:::cols 46 54
{4} Se promedia sobre la demanda:
$$\begin{aligned}L(0)&=4\,(0{,}5\cdot 1+0{,}2\cdot 2)=3{,}6\\ L(1)&=0{,}3\cdot 1+0{,}2\cdot 4=1{,}1\\ L(2)&=0{,}3\cdot 2+0{,}5\cdot 1=1{,}1\\ L(3)&=2{,}1\end{aligned}$$

Por ejemplo, $r(0,2)=-(2+1{,}1)=-3{,}1$.

{3} El ciclo `range(4 - s)` recorre $a=0,\dots,3-s$. Los pedidos que no caben quedan en `np.nan`.
|||
```python
prob = [0.3, 0.5, 0.2]

L = np.zeros(4)
for y in range(4):
    for d in range(3):
        sobra = max(y - d, 0)
        falta = max(d - y, 0)
        L[y] += prob[d] * (sobra + 4 * falta)     #@4

r_fer = np.full((4, 4), np.nan)
for s in range(4):                                #@2
    for a in range(4 - s):                        #@3
        r_fer[s, a] = -(a + L[s + a])             #@4

print("L =", L)
print(r_fer)
```
:::

=== Transiciones de la ferretería || paso=5,6 || ejemplo=●●○ Ferretería
:::cols 46 54
{5} El inventario de mañana depende solo de $y=s+a$. Con $y=2$:

| Demanda | Probabilidad | $s'=\max(2-D,0)$ |
|---|---|---|
| 0 | 0,3 | 2 |
| 1 | 0,5 | 1 |
| 2 | 0,2 | 0 |

$$\begin{array}{c|cccc} y & s'=0&1&2&3\\ \hline 1&0{,}7&0{,}3&0&0\\ 2&0{,}2&0{,}5&0{,}3&0\\ 3&0&0{,}2&0{,}5&0{,}3\end{array}$$

Abrir con 0 y pedir 2 da la misma fila que abrir con 1 y pedir 1.
|||
```python
P_fer = []
for a in range(4):
    P_a = np.eye(4)
    for s in range(4 - a):
        P_a[s] = 0.0
        for d in range(3):
            siguiente = max(s + a - d, 0)         #@5
            P_a[s, siguiente] += prob[d]          #@5
    P_fer.append(P_a)
GAMMA = 0.9                                       #@6

print("s = 0, pedir 1:", P_fer[1][0])
print("s = 0, pedir 2:", P_fer[2][0])
print("s = 1, pedir 1:", P_fer[1][1])
print("s = 0, pedir 3:", P_fer[3][0])
```
:::

=== Rollout con la bodega vacía a mano || paso=7 || ejemplo=●●○ Ferretería
Se abre con $s=0$. Hoy se prueba cada pedido y desde mañana se sigue la regla del empleado, cuyo valor es

```python
base = [3, 2, 1, 0]
V_base = evaluar_politica(P_fer, r_fer, GAMMA, base)
print("V de llenar siempre:", np.round(V_base, 2))
```

| Pedido $a$ | $r(0,a)$ | Futuro descontado | $Q^{\pi_b}(0,a)$ |
|---|---|---|---|
| 0 | −3,6 | $0{,}9\,[1\cdot(-32{,}1)]=-28{,}89$ | −32,49 |
| 1 | −2,1 | $0{,}9\,[0{,}7\cdot(-32{,}1)+0{,}3\cdot(-31{,}1)]=-28{,}62$ | **−30,72** |
| 2 | −3,1 | $0{,}9\,[0{,}2\cdot(-32{,}1)+0{,}5\cdot(-31{,}1)+0{,}3\cdot(-30{,}1)]=-27{,}9$ | −31 |
| 3 | −5,1 | $0{,}9\,[0{,}2\cdot(-31{,}1)+0{,}5\cdot(-30{,}1)+0{,}3\cdot(-29{,}1)]=-27$ | −32,1 |

El *rollout* pide 1 unidad. Pasar de 1 a 3 unidades mejora el futuro en 1,62, pero hoy cuesta 3 más.
??? **Minuto 42.** Deje que cada fila del salón calcule un pedido. El último renglón sirve para comprobar la cuenta, porque pedir 3 es lo que haría la política base y su valor es el mismo −32,1 de la lámina 3.

=== Rollout con 1, 2 y 3 unidades || paso=7 || ejemplo=●●○ Ferretería
:::cols 48 52
El futuro depende solo de $y=s+a$, así que se reutilizan los valores −28,62, −27,9 y −27.

| $s$ | $a$ | $y$ | $r(s,a)+$ futuro | $Q^{\pi_b}(s,a)$ |
|---|---|---|---|---|
| 1 | 0 | 1 | $-1{,}1-28{,}62$ | **−29,72** |
| 1 | 1 | 2 | $-2{,}1-27{,}9$ | −30 |
| 1 | 2 | 3 | $-4{,}1-27$ | −31,1 |
| 2 | 0 | 2 | $-1{,}1-27{,}9$ | **−29** |
| 2 | 1 | 3 | $-3{,}1-27$ | −30,1 |
| 3 | 0 | 3 | $-2{,}1-27$ | **−29,1** |

Con 1, 2 o 3 unidades conviene no pedir.
|||
{a} Evaluar la política base.

{b} Escoger en cada estado la decisión con el mayor $Q^{\pi_b}$.

```python
def rollout(P, r, gamma, base):
    V_base = evaluar_politica(P, r, gamma, base)   #@a
    return codiciosa(P, r, gamma, V_base)          #@b

pol_ro, Q = rollout(P_fer, r_fer, GAMMA, base)
print(np.round(Q, 2))
print("Rollout:", pol_ro)
```

La regla del empleado se equivoca más con la bodega vacía y con una unidad. En los dos casos, cambiar solo la decisión de hoy mejora el valor en 1,38.
:::

=== Comparación con la regla del empleado y con la óptima || paso=8 || ejemplo=●●○ Ferretería
:::cols 44 56
```python oculto alt="Costo descontado según el inventario inicial con la regla del empleado y con el rollout"
import matplotlib.pyplot as plt
V_ro = evaluar_politica(P_fer, r_fer, GAMMA, pol_ro)
fig, eje = plt.subplots(figsize=(6.0, 4.0))
x = np.arange(4)
b1 = eje.bar(x - 0.2, -V_base, 0.38, color=GRIS)
b2 = eje.bar(x + 0.2, -V_ro, 0.38, color=VINO)
for k in range(4):
    eje.text(k - 0.2, -V_base[k] + 0.5, f"{-V_base[k]:.1f}".replace(".", ","), ha="center", color=GRIS)
    eje.text(k + 0.2, -V_ro[k] + 0.5, f"{-V_ro[k]:.1f}".replace(".", ","), ha="center", color=VINO)
eje.text(-0.38, 36.2, "Llenar siempre", color=GRIS, fontsize=12); eje.text(1.0, 36.2, "Rollout, igual a la óptima", color=VINO, fontsize=12)
eje.set_xticks(x); eje.set_ylim(0, 39); eje.set_xlabel("Inventario al abrir"); eje.set_ylabel("Costo descontado")
```

Desde la bodega vacía, el costo baja de 32,1 a 18,3, un 43&nbsp;% menos. En este caso el *rollout* llegó a la óptima. En general solo se garantiza que no empeora la base.
|||
{a} La óptima se calcula con la **iteración de valor**. Se empieza en $W=0$ y se reemplaza $W(s)$ por $\max_a Q(s,a)$. {b} Se para cuando $W$ ya no cambia, y entonces ninguna decisión lo mejora.

```python chico
def iteracion_valor(P, r, gamma):
    W = np.zeros(r.shape[0])                      #@a
    cambio = 1.0
    while cambio > 1e-9:                          #@b
        politica, Q = codiciosa(P, r, gamma, W)   #@a
        nuevo = np.nanmax(Q, axis=1)              #@a
        cambio = np.max(np.abs(nuevo - W))        #@b
        W = nuevo
    return politica, W

V_ro = evaluar_politica(P_fer, r_fer, GAMMA, pol_ro)
pol_opt, V_opt = iteracion_valor(P_fer, r_fer, GAMMA)
print("Rollout:", pol_ro, np.round(V_ro, 2))      #@8
print("Óptima: ", pol_opt, np.round(V_opt, 2))    #@8
```
:::
??? **Minuto 50.** Compare con la fila «Su pedido» de la lámina 2. Pregunta: ¿por qué la mejora total, 13,8, es mucho mayor que 1,38? Porque la decisión nueva se aplica todos los días y no solo hoy.

=== Ejercicio: otra regla para la ferretería || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 46 54
Otro empleado propone pedir solo cuando la bodega está vacía, y en ese caso llenarla. La política base es ahora $(3,0,0,0)$, con
$$V^{\pi_b}=(-25{,}22;\ {-}23{,}27;\ {-}22{,}07;\ {-}22{,}22)$$

1. Calcule a mano $Q^{\pi_b}(0,a)$ para pedir 1 y para pedir 2.
2. ¿Cuál de las dos decisiones es mejor? ¿Es la óptima?
3. ¿Qué haría usted para seguir mejorando la regla?

|||
<details>
<summary>Respuesta (tecla R)</summary>

$$-2{,}1+0{,}9\,[0{,}7\,(-25{,}22)+0{,}3\,(-23{,}27)]=-24{,}27$$

La misma cuenta para pedir 2 da −24,07, que es mejor. La óptima pide 1.

```python chico
politica = [3, 0, 0, 0]
for vuelta in range(4):
    V = evaluar_politica(P_fer, r_fer, GAMMA, politica)
    print(politica, "V =", np.round(V, 2))
    politica, Q = codiciosa(P_fer, r_fer, GAMMA, V)
    politica = politica.tolist()
```

El *rollout* mejora la base, pero no llega a la óptima. Si la política nueva se toma como base y se repite el cálculo, se llega a $(1,0,0,0)$. Esa repetición se llama **iteración de política**.

</details>
:::
??? **Minuto 54.** Seis minutos en parejas. $-3{,}1+0{,}9\,[0{,}2\,(-25{,}22)+0{,}5\,(-23{,}27)+0{,}3\,(-22{,}07)]=-24{,}07$.

=== Dos productos que comparten el flete || ejemplo=●●● Dos productos
:::cols 54 46
La ferretería vende ahora taladros y pulidoras, con espacio para 3 unidades de cada uno. La demanda diaria de cada uno es 0, 1 o 2 con probabilidades 0,3, 0,5 y 0,2, y las dos demandas son independientes.

Cada unidad pedida cuesta 1, cada una que sobra al cerrar cuesta 1 y cada venta perdida, 4. Cada día en que se pide algo se paga además un flete de 3, sin importar cuántas unidades ni de qué producto. El dinero de mañana vale 0,9 del de hoy.

La regla actual trata los productos por separado. Cuando uno se acaba, se pide hasta 3 de ese producto.

Hoy se abre sin taladros y con una pulidora. ¿Cuánto pediría usted de cada producto?
|||
| | Taladros | Pulidoras |
|---|---|---|
| Inventario al abrir | 0 | 1 |
| Pedido de la regla actual | 3 | 0 |
| Su pedido | | |

La dificultad nueva es que el número de estados y de decisiones crece rápido con los productos. Con dos productos hay 16 estados, y con diez habría más de un millón. Por eso el valor de la política base se estima con simulación.
:::
??? **Minuto 61.** La regla paga el flete por un solo producto y probablemente tenga que pagarlo otra vez al día siguiente por el otro.

=== Dos productos: elementos del modelo || paso=1,2,3,4,5,6 || ejemplo=●●● Dos productos
| | Elemento | Escritura | En $(0,1)$ si se pide $(2,1)$ |
|---|---|---|---|
| {1} | Épocas | $t=0,1,2,\dots$ | hoy |
| {2} | Estado | $s=(s^1,s^2)$, 16 parejas | $(0,1)$ |
| {3} | Decisión | $a=(a^1,a^2)$ con $s^i+a^i\le 3$ | $(2,1)$, quedan $y=(2,2)$ |
| {4} | Retorno | $-\big(a^1+a^2+3\cdot\mathbf 1[a^1+a^2>0]+L(y^1)+L(y^2)\big)$ | $-(3+3+1{,}1+1{,}1)=-8{,}2$ |
| {5} | Transición | $\max(y^i-D^i,0)$ en cada producto, probabilidades multiplicadas | pasa a $(2,2)$ con $0{,}3\cdot 0{,}3=0{,}09$ |
| {6} | Descuento | $\gamma=0{,}9$ | |

El símbolo $\mathbf 1[\cdot]$ vale 1 si se cumple la condición y 0 si no se cumple. Así el flete se cobra una sola vez, aunque se pidan los dos productos.

La política base pide 3 del producto que tenga inventario 0 y nada del otro.

=== Estados, decisiones y política base en Python || paso=2,3 || ejemplo=●●● Dos productos
:::cols 42 58
{2} Los estados se guardan como parejas. La pareja $(s^1,s^2)$ queda en la posición $4s^1+s^2$.

{3} Las decisiones usan la misma lista y la misma posición, $4a^1+a^2$. Después se descartan las que no caben.

La política base se escribe con la regla del enunciado, sin llenar una tabla de 16 casillas. La misma función sirve después en la simulación.
|||
```python chico
parejas = []
for i in range(4):
    for j in range(4):
        parejas.append((i, j))               #@2

def posicion(i, j):
    return 4 * i + j                         #@2

def cabe(s, a):
    return s[0] + a[0] <= 3 and s[1] + a[1] <= 3  #@3

def pedido_base(s1, s2):
    a1 = 3 if s1 == 0 else 0                 #@3
    a2 = 3 if s2 == 0 else 0                 #@3
    return a1, a2

print("Posición de (0,1):", posicion(0, 1))
print("La base pide en (0,1):", pedido_base(0, 1))
print("La base pide en (0,0):", pedido_base(0, 0))
```
:::

=== Retornos y transiciones de los dos productos || paso=4,5 || ejemplo=●●● Dos productos
:::cols 38 62
{4} El flete se suma solo si se pide algo.

{5} Los dos ciclos de la demanda recorren las 9 parejas $(d^1,d^2)$ y acumulan el producto de las probabilidades.

Este modelo completo se usa para comprobar resultados. La simulación no necesita las 16 matrices. Le basta con sortear demandas y seguir la regla.
|||
```python chico
r_2 = np.full((16, 16), np.nan)
P_2 = []
for k in range(16):
    a1, a2 = parejas[k]
    P_a = np.eye(16)
    for i in range(16):
        s1, s2 = parejas[i]
        if cabe((s1, s2), (a1, a2)):
            y1, y2 = s1 + a1, s2 + a2
            flete = 3 if a1 + a2 > 0 else 0                #@4
            r_2[i, k] = -(a1 + a2 + flete + L[y1] + L[y2])  #@4
            P_a[i] = 0.0
            for d1 in range(3):                            #@5
                for d2 in range(3):                        #@5
                    j = posicion(max(y1 - d1, 0),          #@5
                                 max(y2 - d2, 0))          #@5
                    P_a[i, j] += prob[d1] * prob[d2]       #@5
    P_2.append(P_a)

i, k = posicion(0, 1), posicion(2, 1)
print("r((0,1), (2,1)) =", round(r_2[i, k], 2))
print("P((2,2)) =", round(P_2[k][i, posicion(2, 2)], 2))
```
:::

=== Valores exactos para comprobar la simulación || paso=7,8 || ejemplo=●●● Dos productos
:::cols 42 58
Con 16 estados todavía se puede calcular todo de forma exacta.

{a} Se guarda la decisión de la política base en cada estado.

{b} Se calcula el *rollout* exacto. {c} Se calcula la óptima con la iteración de valor.

| Costo descontado | Base | *Rollout* | Óptima |
|---|---|---|---|
| Desde $(0,1)$ | 64,86 | 57,09 | 55,60 |
| Media de los 16 | 60,46 | 54,10 | 52,92 |

En $(0,1)$ el *rollout* pide $(2,1)$ y aprovecha el flete. La óptima no pide nada y espera a juntar los dos pedidos.
|||
```python chico
base_2 = []
for s1, s2 in parejas:
    a1, a2 = pedido_base(s1, s2)
    base_2.append(posicion(a1, a2))                       #@a

V_b = evaluar_politica(P_2, r_2, GAMMA, base_2)
pol_r, Q_b = rollout(P_2, r_2, GAMMA, base_2)             #@b
V_r = evaluar_politica(P_2, r_2, GAMMA, pol_r)
pol_o, V_o = iteracion_valor(P_2, r_2, GAMMA)             #@c

print("Desde (0,1):", np.round([V_b[1], V_r[1], V_o[1]], 2))
print("Medias:", np.round([V_b.mean(), V_r.mean(),
                           V_o.mean()], 2))
print("En (0,1): rollout", parejas[pol_r[1]],
      "óptima", parejas[pol_o[1]])
for a in [(3, 0), (2, 1), (0, 0)]:
    k = posicion(a[0], a[1])
    print("Q exacto de pedir", a, "=", round(Q_b[1, k], 2))
```
:::
??? **Minuto 68.** Pida que comparen con el pedido que escribieron en la lámina 18. El *rollout* recupera el 84 % de la distancia entre la base y la óptima, $(60{,}46-54{,}10)/(60{,}46-52{,}92)$.

=== Dos trayectorias a mano para el pedido (3, 0) || paso=7 || ejemplo=●●● Dos productos
Se abre con $(0,1)$. El día 1 se pide $(3,0)$ y el día 2 se sigue la política base. Las demandas ya están sorteadas.

| | Trayectoria 1 | Trayectoria 2 |
|---|---|---|
| Día 1, después de pedir $(3,0)$ | $y=(3,1)$ | $y=(3,1)$ |
| Demanda del día 1 | $(1,0)$, sobran 2 y 1 | $(0,1)$, sobran 3 y 0 |
| Costo del día 1 | $3+3+3=9$ | $3+3+3=9$ |
| Día 2, inventario al abrir | $(2,1)$ | $(3,0)$ |
| Pedido de la base | $(0,0)$ | $(0,3)$ |
| Demanda del día 2 | $(2,1)$, sobran 0 y 0 | $(1,2)$, sobran 2 y 1 |
| Costo del día 2 | $0$ | $3+3+3=9$ |
| Retorno descontado | $-(9+0{,}9\cdot 0)=-9$ | $-(9+0{,}9\cdot 9)=-17{,}1$ |

$$\hat Q\big((0,1),(3,0)\big)=\frac{-9-17{,}1}{2}=-13{,}05$$

Los costos se suman en el orden pedido, flete y sobrantes. En estas dos trayectorias no se pierden ventas.
??? **Minuto 72.** Haga la trayectoria 1 en el tablero y deje la 2 a los estudiantes. En la trayectoria 2 se vuelve a pagar el flete el segundo día.

=== Tres decisiones con las mismas demandas || paso=7 || ejemplo=●●● Dos productos
| Decisión | Trayectoria | Costo día 1 | Inventario día 2 | Pedido base | Costo día 2 | Retorno | Promedio $\hat Q$ |
|---|---|---|---|---|---|---|---|
| $(3,0)$ | 1 | 9 | $(2,1)$ | $(0,0)$ | 0 | −9 | |
| | 2 | 9 | $(3,0)$ | $(0,3)$ | 9 | −17,1 | −13,05 |
| $(2,1)$ | 1 | 9 | $(1,2)$ | $(0,0)$ | 5 | −13,5 | |
| | 2 | 9 | $(2,1)$ | $(0,0)$ | 5 | −13,5 | −13,5 |
| $(0,0)$ | 1 | 5 | $(0,1)$ | $(3,0)$ | 7 | −11,3 | |
| | 2 | 0 | $(0,0)$ | $(3,3)$ | 12 | −10,8 | **−11,05** |

:::cols 50 50
El valor exacto de los dos días es el retorno de hoy más, descontado, el retorno medio de la política base mañana. La mejor de las tres decisiones es $(2,1)$, con −12,59.

El mayor promedio de la tabla es el de no pedir. La muestra se equivoca por azar y hacen falta más trayectorias.
|||
```python chico
r_base = np.zeros(16)
for i in range(16):
    r_base[i] = r_2[i, base_2[i]]
pol, Q_dos = codiciosa(P_2, r_2, GAMMA, r_base)     #@7
for a1, a2 in [(3, 0), (2, 1), (0, 0)]:
    print((a1, a2), "valor exacto",
          round(Q_dos[1, posicion(a1, a2)], 2))
```
:::

=== Simulación de una trayectoria en Python || paso=7 || ejemplo=●●● Dos productos
:::cols 38 62
{a} El primer día se usa la decisión que se prueba. Desde el segundo se llama a `pedido_base`.

{b} Se calcula el costo del día con las demandas sorteadas y se descuenta.

{c} El inventario del día siguiente es lo que sobró.

Con las demandas de la lámina 23 la última columna de la salida son los tres promedios que se calcularon a mano.
|||
```python chico
def trayectoria(estado, decision, demandas):
    s1, s2 = estado
    a1, a2 = decision
    retorno = 0.0
    for k in range(len(demandas)):
        if k > 0:                                      #@a
            a1, a2 = pedido_base(s1, s2)               #@a
        y1, y2 = s1 + a1, s2 + a2
        d1, d2 = demandas[k]
        costo = a1 + a2 + (3 if a1 + a2 > 0 else 0)    #@b
        costo += max(y1 - d1, 0) + 4 * max(d1 - y1, 0)  #@b
        costo += max(y2 - d2, 0) + 4 * max(d2 - y2, 0)  #@b
        retorno -= GAMMA**k * costo                    #@b
        s1, s2 = max(y1 - d1, 0), max(y2 - d2, 0)      #@c
    return retorno

tray_1 = [(1, 0), (2, 1)]
tray_2 = [(0, 1), (1, 2)]
for a in [(3, 0), (2, 1), (0, 0)]:
    G1 = trayectoria((0, 1), a, tray_1)
    G2 = trayectoria((0, 1), a, tray_2)
    print(a, round(G1, 2), round(G2, 2), round((G1 + G2)/2, 3))
```
:::

=== Números aleatorios comunes || paso=7 || ejemplo=●●● Dos productos
![La diferencia entre dos decisiones con las mismas demandas y con demandas distintas](../../../diagramas/c08_crn.svg)

En el dibujo se piden 1 o 2 unidades de un producto que cuesta 2 y se vende a 5. La demanda es 0, 1 o 2, igual de probable.

Si cada decisión recibe sus propias demandas, una puede tener un buen día y la otra uno malo, y la diferencia varía mucho. Con **números aleatorios comunes** las dos decisiones enfrentan las mismas demandas.

Las diferencias −2, −2 y 3 tienen media $-\frac13$ y varianza $\frac{4+4+9}{3}-\frac19=5{,}56$. Con las 9 parejas independientes la varianza es 22,22. Con números comunes se necesita la cuarta parte de las trayectorias para la misma precisión.
??? **Minuto 79.** Pregunta: ¿se usaron números comunes en la lámina 24? Sí, las tres decisiones recibieron las mismas dos trayectorias de demanda.

=== Efecto de los números comunes en los dos productos || paso=7 || ejemplo=●●● Dos productos
:::cols 42 58
Se comparan los pedidos $(2,1)$ y $(3,0)$ desde $(0,1)$, con 2000 trayectorias de 30 días.

{a} Se sortean las demandas de las trayectorias, con dos productos por día.

{b} Con números comunes, las dos decisiones reciben el mismo arreglo.

{c} Con números independientes, la segunda decisión recibe otro arreglo.

Aquí la varianza baja casi a la mitad. Los dos cálculos estiman la misma diferencia, que en los valores exactos de la lámina 22 es $-63{,}15+64{,}86=1{,}71$ a favor de $(2,1)$.
|||
```python chico
rng = np.random.default_rng(2026)

def sortear(M, H):
    demandas = rng.choice(3, size=(M, H, 2), p=prob)  #@a
    return demandas.tolist()

dem_a = sortear(2000, 30)
dem_b = sortear(2000, 30)
comunes = []
independientes = []
for m in range(2000):
    x = trayectoria((0, 1), (2, 1), dem_a[m])
    comunes.append(                                      #@b
        x - trayectoria((0, 1), (3, 0), dem_a[m]))       #@b
    independientes.append(                               #@c
        x - trayectoria((0, 1), (3, 0), dem_b[m]))       #@c

print("Comunes: media", round(np.mean(comunes), 2),
      "varianza", round(np.var(comunes), 1))
print("Independientes: media",
      round(np.mean(independientes), 2),
      "varianza", round(np.var(independientes), 1))
```
:::
??? El 1,71 sale de los valores exactos del *rollout*, $-63{,}15-(-64{,}86)$. La media simulada no coincide porque la muestra es finita y porque la trayectoria se corta a los 30 días.

=== Rollout por simulación: del algoritmo a la función || paso=7 || ejemplo=●●● Dos productos
:::cols 40 60
**Datos.** El estado de hoy, el número de trayectorias $M$, la ventana $H$ y la política base.

{a} Sortear las demandas una sola vez, para que sean comunes.

{b} Para cada decisión que cabe, simular las $M$ trayectorias y promediar.

{c} Guardar la decisión con el mayor promedio.

Se llama solo con el estado que se observa y no usa las matrices. Con `comunes=False`, cada decisión recibe sus propias demandas.

La decisión del *rollout* exacto en $(0,1)$ es $(2,1)$. Con 2 o con 20 trayectorias se encuentra en 2 de 10 repeticiones; con 200, en 8 de 10.
|||
```python chico
def rollout_simulado(estado, M, H, comunes=True):
    demandas = sortear(M, H)                         #@a
    mejor_valor = -np.inf
    for a in parejas:                                #@b
        if not cabe(estado, a):
            continue
        if not comunes:
            demandas = sortear(M, H)
        suma = 0.0
        for m in range(M):                           #@b
            suma += trayectoria(estado, a, demandas[m])  #@b
        if suma / M > mejor_valor:                   #@c
            mejor_valor = suma / M                   #@c
            mejor = a                                #@c
    return mejor

for M in [2, 20, 200]:
    veces = 0
    for rep in range(10):
        if rollout_simulado((0, 1), M, 30) == (2, 1):
            veces += 1
    print("M =", M, "-> (2,1) en", veces, "de 10")
```
:::

=== Política simulada en los 16 estados || paso=8 || ejemplo=●●● Dos productos
:::cols 50 50
```python oculto alt="Valor medio de la política de rollout simulado con 5, 20 y 100 trayectorias, con números comunes e independientes, frente a la base, el rollout exacto y la óptima"
rng = np.random.default_rng(2026)
medias = {}
for com in [True, False]:
    medias[com] = []
    for tr in [5, 20, 100]:
        v = []
        for rep in range(5):
            pol = [posicion(*rollout_simulado(s, tr, 30, com)) for s in parejas]
            v.append(evaluar_politica(P_2, r_2, GAMMA, pol).mean())
        medias[com].append(np.mean(v))
fig, eje = plt.subplots(figsize=(6.4, 4.4))
x = [0, 1, 2]
for y, texto, color in [(V_b.mean(), "base", GRIS), (V_r.mean(), "rollout exacto", VERDE), (V_o.mean(), "óptima", AZUL)]:
    eje.axhline(y, color=color, linewidth=1.2, linestyle="--")
    eje.text(2.12, y + 0.12, texto, color=color, va="bottom")
eje.plot(x, medias[True], color=VINO, marker="o"); eje.plot(x, medias[False], color=DORADO, marker="s")
eje.text(0.62, medias[True][1] + 0.55, "comunes", color=VINO, ha="center")
eje.text(1.35, medias[False][1] - 0.35, "independientes", color=DORADO)
eje.set_xlim(-0.15, 2.95); eje.set_xticks(x); eje.set_xticklabels(["5", "20", "100"]); eje.grid(False)
eje.set_xlabel("Trayectorias por decisión, M"); eje.set_ylabel("Valor medio en los 16 estados")
```
|||
Se simula la decisión de cada estado y la política que resulta se evalúa de forma exacta.

```python chico
rng = np.random.default_rng(2026)
for M in [5, 20, 100]:
    pol = []
    for s in parejas:
        a = rollout_simulado(s, M, 30)
        pol.append(posicion(a[0], a[1]))
    V = evaluar_politica(P_2, r_2, GAMMA, pol)     #@8
    print("M =", M, "| valor medio",
          round(V.mean(), 2))
```

Cada punto de la gráfica promedia cinco repeticiones. Con 5 trayectorias independientes la política vale −60,37 y casi no mejora la base, −60,46. Con 100 comunes vale −54,08, muy cerca del *rollout* exacto, −54,10.

Con 5, 20 y 100 trayectorias, los números comunes dan una política mejor.
:::
??? **Minuto 86.** El código muestra una sola repetición y la gráfica promedia cinco. La garantía de no empeorar la base es para el *rollout* exacto.

=== Del enunciado a la solución con rollout || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Ferretería | Dos productos |
|---|---|---|---|---|
| {2} | Estado | condición | inventario | dos inventarios |
| {3} | Decisión | usar, reparar | unidades, hasta $3-s$ | dos pedidos |
| {4} | Retorno | tabla fija | $-(a+L(s+a))$ | se agrega el flete de 3 |
| {5} | Transición | tabla fija | $\max(s+a-D,0)$ | una demanda por producto |
| {6} | Descuento | 0,5 | 0,9 | 0,9 |
| | Política base | usar siempre | llenar siempre | llenar lo que se acabe |
| {7} | Algoritmo | exacto y simulado | `rollout` | `rollout_simulado` |
| {8} | Solución | reparar la mala | pedir 1 si está vacía | en $(0,1)$ pedir $(2,1)$ |

Llenar siempre la bodega cuesta 32,1 si se abre con la bodega vacía. Pedir una unidad solo cuando está vacía cuesta 18,3, y es lo mejor que se puede hacer.

El *rollout* exacto necesita el modelo, y el simulado, una política base y un simulador. Entrega la decisión de hoy. Con pocas trayectorias el error de la simulación puede llevar a una política peor que la base, y con muchas decisiones cada cálculo se vuelve lento.

En la próxima clase no se conocen las probabilidades ni se tiene un simulador. Se estiman los valores con un registro de lo que ya ocurrió, con el método de Monte Carlo.
