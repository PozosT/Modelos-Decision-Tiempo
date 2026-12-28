numero: 9
titulo: Modelo de decisión e inducción hacia atrás
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Contorno | Algoritmo | Solución

=== Clase 9. Modelo de decisión e inducción hacia atrás || tipo=portada
Modelos de decisión en el tiempo · Semana 5, primera clase

Al terminar, usted convierte un enunciado en un modelo de decisión de seis elementos, escribe cada elemento en Python y lo resuelve de la última época a la primera.

=== El problema: cuánta agua turbinar cada semana || ejemplo=Embalse
:::cols 54 46
Un embalse guarda hasta 3 unidades de agua. Cada semana se observa el nivel, se decide cuántas unidades turbinar y se venden al precio de esa semana.

Durante la semana llega un aporte de 0, 1 o 2 unidades. Lo que no cabe se vierte.

Hoy el embalse está lleno. ¿Cuántas unidades turbinaría usted esta semana?
|||
| Semana | Precio | $P(I=0)$ | $P(I=1)$ | $P(I=2)$ |
|---|---|---|---|---|
| 1 | 40 | 0,2 | 0,5 | 0,3 |
| 2 | 40 | 0,2 | 0,5 | 0,3 |
| 3 | 70 | 0,6 | 0,3 | 0,1 |
| 4 | 80 | 0,6 | 0,3 | 0,1 |

El agua que queda al final de la semana 4 vale 30 por unidad.
:::
??? **Minuto 0.** Pida que cada estudiante escriba su cifra para la semana 1 antes de avanzar. Se retoma en la lámina 29.

=== Ingreso esperado si se turbina todo cada semana || ejemplo=Embalse
:::cols 46 54
Con esta regla, el agua disponible desde la semana 2 es el aporte de la semana anterior.

El aporte medio es $0{,}5\cdot 1+0{,}3\cdot 2=1{,}1$ en lluvia y $0{,}3\cdot 1+0{,}1\cdot 2=0{,}5$ en la temporada seca.

$$40\cdot 3+40\cdot 1{,}1+70\cdot 1{,}1+80\cdot 0{,}5+30\cdot 0{,}5=296$$

De las 5,7 unidades que se venden en promedio, 4,1 se venden a 40. Dos semanas después se pagan a 70 y a 80. Falta saber cuánta conviene guardar.
|||
```python
lluvia = 0.5 * 1 + 0.3 * 2
seca = 0.3 * 1 + 0.1 * 2

semana_1 = 40 * 3
semana_2 = 40 * lluvia
semana_3 = 70 * lluvia
semana_4 = 80 * seca
final = 30 * seca

print("Aporte medio:", lluvia, "y", seca)
print("Ingreso esperado:", round(semana_1 + semana_2
      + semana_3 + semana_4 + final, 2))
```
:::
??? El nivel al comienzo de la semana 3 es el aporte de la semana 2, que todavía es de lluvia. Error frecuente: usar 0,5 en la semana 3.

=== Los seis elementos del modelo y su lugar en el código
| | Elemento | Pregunta que responde | En Python |
|---|---|---|---|
| {1} | Épocas $t=1,\dots,T$ | ¿Cuándo se decide? | `T = 3` |
| {2} | Estados $s\in\mathcal S$ | ¿Qué hay que mirar antes de decidir? | lista de nombres; cada estado es un índice |
| {3} | Decisiones $a\in\mathcal A(s)$ | ¿Qué se puede hacer en ese estado? | lista de nombres; cada decisión es un índice |
| {4} | Retornos $r_t(s,a)$ | ¿Cuánto se gana en esta época? | `r[s, a]`, una fila por estado |
| {5} | Transiciones $P(s'\mid s,a)$ | ¿Dónde se amanece en la época siguiente? | `P[a][s, s2]`, una matriz por decisión |
| {6} | Contorno $V_{T+1}(s)$ | ¿Cuánto vale terminar en ese estado? | un vector con un valor por estado |

En toda la clase, el número en círculo que acompaña una línea de código indica qué elemento del modelo se escribe en ella.
??? Al pasar el ratón sobre un número se resaltan las líneas que tienen el mismo número en la lámina.

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala y las transiciones de usar y reparar](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta durante tres semanas. Si está buena, usarla deja 22 mil pesos; si está mala, deja mil. La buena amanece mala con probabilidad 0,5. Reparar la mala cuesta 8 mil, toma la semana completa y la deja buena. Al final de la temporada la bicicleta no vale nada.
??? **Minuto 8.** Pregunta: si la bicicleta está mala en la última semana, ¿la repararía? ¿Y en la primera?

=== Épocas, estados y decisiones de la bicicleta || paso=1,2,3 || ejemplo=●○○ Bicicleta
:::cols 46 54
{1} Se decide al empezar cada semana, $t=1,2,3$.

{2} Basta mirar la condición de la bicicleta, $\mathcal S=\{B,M\}$.

{3} Si está buena solo se usa; si está mala se puede usar o reparar:
$$\mathcal A(B)=\{\text{usar}\},\quad \mathcal A(M)=\{\text{usar},\text{reparar}\}$$

En el código, cada estado y cada decisión es una posición. `B = 0` permite escribir después `r[B, USAR]` en lugar de `r[0, 0]`.
|||
```python
import numpy as np

T = 3                                   #@1

estados = ["buena", "mala"]             #@2
B, M = 0, 1                             #@2

acciones = ["usar", "reparar"]          #@3
USAR, REPARAR = 0, 1                    #@3

print("Estado", M, "->", estados[M])
print("Decisión", REPARAR, "->", acciones[REPARAR])
```
:::

=== Retornos de la bicicleta || paso=3,4 || ejemplo=●○○ Bicicleta
:::cols 46 54
{4} El retorno depende del estado y de la decisión. Un costo entra con signo menos.

| $r(s,a)$ | usar | reparar |
|---|---|---|
| buena | 22 | no factible |
| mala | 1 | −8 |

La tabla pasa al código con la misma forma, una fila por estado y una columna por decisión.

{3} La casilla que no es factible se marca con `np.nan`. El algoritmo la reconoce y la salta.
|||
```python
r = np.array([
    [22.0, np.nan],     #@4
    [ 1.0,   -8.0],     #@4
])

print("r(mala, reparar) =", r[M, REPARAR])
print("¿Reparar la buena es factible?",
      not np.isnan(r[B, REPARAR]))
```
:::
??? Error frecuente: poner 0 en la casilla no factible. El máximo podría escoger esa decisión.

=== Transiciones de la bicicleta || paso=5 || ejemplo=●○○ Bicicleta
:::cols 46 54
{5} Hay una matriz por decisión. La fila es el estado de hoy y la columna, el de la próxima semana.

$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}$$
$$P^{\text{reparar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&-&-\\ M&1&0\end{array}$$

La fila que no es factible se llena con un 1 en la diagonal. Nunca se usa, y así todas las filas suman uno.
|||
```python chico
P_usar = np.array([
    [0.5, 0.5],     #@5
    [0.0, 1.0],     #@5
])
P_reparar = np.array([
    [1.0, 0.0],     # no factible
    [1.0, 0.0],     #@5
])
P = [P_usar, P_reparar]

print("Sumas:", P_usar.sum(axis=1), P_reparar.sum(axis=1))
print("P(buena | mala, reparar) =", P[REPARAR][M, B])
```
:::

=== Semana 3: se decide sin futuro || paso=6,7 || ejemplo=●○○ Bicicleta
:::cols 46 54
{6} Después de la semana 3 la bicicleta no vale nada, $V_4(B)=V_4(M)=0$.

{7} Se compara lo que vale cada decisión.

$$V_3(B)=22+0{,}5\cdot 0+0{,}5\cdot 0=22$$

$$V_3(M)=\max\{\underbrace{1+0}_{\text{usar}},\ \underbrace{-8+0}_{\text{reparar}}\}=1$$

En la última semana la bicicleta mala se usa, porque ya no queda tiempo para recuperar los 8 mil de la reparación.
|||
```python
V4 = np.array([0.0, 0.0])                          #@6

V3 = np.zeros(2)
V3[B] = r[B, USAR] + P_usar[B, B] * V4[B] \   #@7
                   + P_usar[B, M] * V4[M]          #@7

usar = r[M, USAR] + P_usar[M, B] * V4[B] \   #@7
                  + P_usar[M, M] * V4[M]           #@7
reparar = r[M, REPARAR] + P_reparar[M, B] * V4[B] \   #@7
                        + P_reparar[M, M] * V4[M]  #@7
V3[M] = max(usar, reparar)                         #@7

print("Mala: usar", usar, "| reparar", reparar)
print("V3 =", V3)
```
:::

=== Semana 2: el valor de la semana 3 entra en la cuenta || paso=7 || ejemplo=●○○ Bicicleta
:::cols 46 54
{7} El futuro de cada decisión se resume en $V_3(B)=22$ y $V_3(M)=1$.

$$V_2(B)=22+0{,}5\cdot 22+0{,}5\cdot 1=33{,}5$$

$$V_2(M)=\max\{\underbrace{1+1}_{\text{usar}},\ \underbrace{-8+22}_{\text{reparar}}\}=14$$

Ahora conviene reparar. Se pagan 8 mil hoy y la próxima semana se ganan 22 mil en lugar de mil.

El código es el de la semana 3. Solo cambia `V4` por `V3`.
|||
```python
V2 = np.zeros(2)
V2[B] = r[B, USAR] + P_usar[B, B] * V3[B] \   #@7
                   + P_usar[B, M] * V3[M]          #@7

usar = r[M, USAR] + P_usar[M, B] * V3[B] \   #@7
                  + P_usar[M, M] * V3[M]           #@7
reparar = r[M, REPARAR] + P_reparar[M, B] * V3[B] \   #@7
                        + P_reparar[M, M] * V3[M]  #@7
V2[M] = max(usar, reparar)                         #@7

print("Mala: usar", usar, "| reparar", reparar)
print("V2 =", V2)
```
:::

=== Semana 1: la ecuación de Bellman en un estado || paso=7 || ejemplo=●○○ Bicicleta
![Bellman en el estado M de la semana 1](../../../diagramas/c05_bellman.svg)

$$V_t(s)=\max_{a\in\mathcal A(s)}\Big\{\,r(s,a)+\sum_{s'}P(s'\mid s,a)\,V_{t+1}(s')\Big\}$$

La ecuación dice en general lo que se hizo en las tres semanas. Lo que vale una decisión, $Q_t(s,a)$, es el retorno de hoy más el valor promedio del estado en que se amanece. El valor del estado es el mayor de esos números.
??? **Minuto 22.** Antes de mostrar la lámina siguiente, pida calcular $V_1(B)$: $22+0{,}5\cdot 33{,}5+0{,}5\cdot 14=45{,}75$.

=== Las tres semanas escritas con un ciclo || paso=1,6,7 || ejemplo=●○○ Bicicleta
:::cols 38 62
Las cuentas de las semanas 3, 2 y 1 se repiten, así que se escriben una sola vez.

{a} El ciclo retrocede de la última semana a la primera.

{b} Para cada estado se recorren las decisiones y se saltan las que no son factibles.

{c} $Q$ suma el retorno y el futuro. `P[a][s] @ V[t + 1]` es la suma $\sum_{s'}P(s'\mid s,a)V_{t+1}(s')$.

{d} Se guardan el máximo y la decisión que lo logra.

Las filas de `V` son las semanas. La fila `T + 1` guarda el contorno y la fila 0 no se usa.
|||
```python
V = np.zeros((T + 2, 2))          # V[T + 1] = 0
politica = np.zeros((T + 2, 2), dtype=int)

for t in range(T, 0, -1):                          #@a
    for s in range(2):                             #@b
        Q = np.full(2, np.nan)
        for a in range(2):                         #@b
            if not np.isnan(r[s, a]):              #@b
                Q[a] = r[s, a] + P[a][s] @ V[t+1]  #@c
        V[t, s] = np.nanmax(Q)                     #@d
        politica[t, s] = np.nanargmax(Q)           #@d
    print("Semana", t, "V =", V[t],
          "| si está mala:", acciones[politica[t, M]])
```
:::
??? `range(T, 0, -1)` da 3, 2, 1. Pregunta: ¿qué falla si se escribe `range(1, T + 1)`? Se usarían valores de $V_{t+1}$ que todavía valen 0.

=== Política óptima de la bicicleta || paso=8 || ejemplo=●○○ Bicicleta
![La inducción llena valores y política de la semana 3 a la 1](../../../diagramas/c05_induccion.svg)

La bicicleta mala se repara en las semanas 1 y 2 y se usa en la 3. La regla cambia con el tiempo que falta, aunque los retornos y las probabilidades sean iguales todas las semanas.

Si la temporada empieza con la bicicleta mala, la política óptima vale 25,5 mil pesos. Usarla siempre vale $1+1+1=3$ mil.

=== Vender una máquina usada en cuatro semanas || ejemplo=●●○ Máquina usada
:::cols 56 44
Cada semana llega una oferta por la máquina. Usted la ve y decide si la acepta o la rechaza. La oferta rechazada se pierde.

Guardar la máquina una semana más cuesta 0,3 millones. Si al final de la semana 4 no se ha vendido, se entrega como chatarra por 5 millones.

¿Cuál es la oferta mínima que usted aceptaría en cada semana?
|||
| Oferta (millones) | Probabilidad |
|---|---|
| 6 | 0,3 |
| 8 | 0,5 |
| 10 | 0,2 |

| Semana | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Su oferta mínima | | | | |
:::

Respecto a la bicicleta hay una dificultad nueva. El azar trae la oferta **antes** de decidir, y por eso la oferta forma parte del estado.
??? **Minuto 32.** Deje un minuto para que llenen la tabla. Se compara en la lámina 22.

=== Épocas, estados y decisiones de la venta || paso=1,2,3 || ejemplo=●●○ Máquina usada
:::cols 46 54
{1} Las cuatro semanas, $t=1,2,3,4$.

{2} Para decidir hay que conocer la oferta de la semana. También hay que saber si la máquina ya se vendió:
$$\mathcal S=\{6,\ 8,\ 10,\ \text{vendida}\}$$

{3} Con una oferta sobre la mesa,
$$\mathcal A(s)=\{\text{aceptar},\text{rechazar}\}$$

En «vendida» no hay nada que decidir. Se dejan las dos decisiones con retorno 0 y sin salir del estado, para que las matrices queden completas.
|||
```python
T = 4                                       #@1

estados = ["6", "8", "10", "vendida"]       #@2
ofertas = np.array([6.0, 8.0, 10.0])        #@2
prob_oferta = np.array([0.3, 0.5, 0.2])
VENDIDA = 3                                 #@2

acciones = ["aceptar", "rechazar"]          #@3
ACEPTAR, RECHAZAR = 0, 1                    #@3

print(len(estados), "estados y",
      len(acciones), "decisiones")
print("Oferta media:", round(ofertas @ prob_oferta, 2))
```
:::
??? Pregunta: ¿por qué no basta el estado «no vendida»? Porque la decisión depende de la oferta que se acaba de ver.

=== Retornos y contorno de la venta || paso=4,6 || ejemplo=●●○ Máquina usada
:::cols 46 54
{4} Aceptar deja el valor de la oferta. Rechazar cuesta una semana de bodega. {6} Si después de la semana 4 no se ha vendido, queda la chatarra.

| $s$ | $r(s,\text{aceptar})$ | $r(s,\text{rechazar})$ | $V_5(s)$ |
|---|---|---|---|
| 6 | 6 | −0,3 | 5 |
| 8 | 8 | −0,3 | 5 |
| 10 | 10 | −0,3 | 5 |
| vendida | 0 | 0 | 0 |

El código llena la tabla con la regla del enunciado en lugar de copiar ocho números. Si cambia el costo de bodega, se cambia una sola línea.
|||
```python
r = np.zeros((4, 2))               # vendida queda en 0

for s in range(3):
    r[s, ACEPTAR] = ofertas[s]     #@4
    r[s, RECHAZAR] = -0.3          #@4

contorno = np.array([5.0, 5.0, 5.0, 0.0])     #@6

print(r)
print("V5 =", contorno)
```
:::
??? Error frecuente: poner 5 también en «vendida». Se cobraría la venta y además la chatarra.

=== Transiciones de la venta || paso=5 || ejemplo=●●○ Máquina usada
:::cols 46 54
{5} Aceptar lleva a «vendida» con probabilidad 1. Rechazar trae una oferta nueva, que no depende de la rechazada.

$$P^{\text{rechazar}}=\ \begin{array}{c|cccc} & 6&8&10&\text{v}\\ \hline 6&0{,}3&0{,}5&0{,}2&0\\ 8&0{,}3&0{,}5&0{,}2&0\\ 10&0{,}3&0{,}5&0{,}2&0\\ \text{v}&0&0&0&1\end{array}$$

Las tres primeras filas son iguales. Por eso rechazar una oferta de 6 vale lo mismo que rechazar una de 10.
|||
```python
P_aceptar = np.zeros((4, 4))
P_rechazar = np.zeros((4, 4))

for s in range(3):
    P_aceptar[s, VENDIDA] = 1.0        #@5
    P_rechazar[s, :3] = prob_oferta    #@5

P_aceptar[VENDIDA, VENDIDA] = 1.0      #@5
P_rechazar[VENDIDA, VENDIDA] = 1.0     #@5
P = [P_aceptar, P_rechazar]

print(P_rechazar)
print("Sumas:", P_aceptar.sum(axis=1),
      P_rechazar.sum(axis=1))
```
:::

=== Inducción hacia atrás: del algoritmo a la función || paso=7
:::cols 40 60
**Datos.** $P$, $r$ y el contorno.

{a} Fijar $V_{T+1}(s)$ igual al contorno.

{b} Para $t=T,T-1,\dots,1$ y para cada estado $s$:

{c} Para cada decisión factible, calcular
$$Q_t(s,a)=r_t(s,a)+\sum_{s'}P_t(s'\mid s,a)V_{t+1}(s')$$

{d} Guardar $V_t(s)=\max_a Q_t(s,a)$ y la decisión $\pi_t(s)$ que alcanza el máximo.

`r[t][s, a]` y `P[t][a]` llevan la época adelante, porque en el embalse los datos cambian cada semana. La posición `t = 0` corresponde a la semana 1.
|||
```python
def induccion_hacia_atras(P, r, contorno):
    T = len(r)
    S, A = r[0].shape
    V = np.zeros((T + 1, S))
    Q = np.full((T, S, A), np.nan)
    politica = np.zeros((T, S), dtype=int)
    V[T] = contorno                               #@a

    for t in range(T - 1, -1, -1):                #@b
        for s in range(S):                        #@b
            for a in range(A):                    #@c
                if np.isnan(r[t][s, a]):          #@c
                    continue                      #@c
                futuro = 0.0                      #@c
                for s2 in range(S):               #@c
                    futuro += P[t][a][s, s2] * V[t + 1, s2]  #@c
                Q[t, s, a] = r[t][s, a] + futuro  #@c
            V[t, s] = np.nanmax(Q[t, s])          #@d
            politica[t, s] = np.nanargmax(Q[t, s])  #@d
    return V, politica, Q
```
:::
??? **Minuto 45.** Pida que señalen en el código dónde está cada símbolo de la ecuación de Bellman. El ciclo de `s2` es la suma.

=== Semana 4 a mano y en la función || paso=7 || ejemplo=●●○ Máquina usada
:::cols 46 54
Rechazar vale lo mismo en los tres estados:
$$Q_4(s,\text{rechazar})=-0{,}3+\underbrace{(0{,}3+0{,}5+0{,}2)\cdot 5}_{\text{chatarra}}=4{,}7$$

Aceptar vale la oferta, y las tres superan 4,7:

| $s$ | aceptar | rechazar | $V_4(s)$ | $\pi_4(s)$ |
|---|---|---|---|---|
| 6 | 6 | 4,7 | 6 | aceptar |
| 8 | 8 | 4,7 | 8 | aceptar |
| 10 | 10 | 4,7 | 10 | aceptar |

En la última semana se acepta cualquier oferta.
|||
Los mismos números salen de la función. La semana 4 está en la posición `t = 3`.

```python
V, politica, Q = induccion_hacia_atras(
    [P] * T, [r] * T, contorno)

def mostrar(semana):
    t = semana - 1
    for s in range(3):
        print(estados[s].rjust(2),
              "aceptar", round(Q[t, s, 0], 3),
              "| rechazar", round(Q[t, s, 1], 3),
              "| V =", round(V[t, s], 3),
              acciones[politica[t, s]])

mostrar(4)
```
:::
??? `[r] * T` repite la misma tabla cuatro veces, porque los retornos no cambian de una semana a otra.

=== Semana 3: rechazar vale más que una oferta de 6 || paso=7 || ejemplo=●●○ Máquina usada
:::cols 46 54
El futuro de rechazar es el promedio de $V_4$:
$$0{,}3\cdot 6+0{,}5\cdot 8+0{,}2\cdot 10=7{,}8$$
$$Q_3(s,\text{rechazar})=-0{,}3+7{,}8=7{,}5$$

| $s$ | aceptar | rechazar | $V_3(s)$ | $\pi_3(s)$ |
|---|---|---|---|---|
| 6 | 6 | 7,5 | 7,5 | rechazar |
| 8 | 8 | 7,5 | 8 | aceptar |
| 10 | 10 | 7,5 | 10 | aceptar |
|||
Esta es la línea del ciclo de `s2`, desplegada para $s=6$:

```python
t, s = 2, 0          # semana 3, oferta de 6
futuro = 0.0
for s2 in range(4):
    termino = P[RECHAZAR][s, s2] * V[t + 1, s2]     #@7
    futuro += termino                               #@7
    print(estados[s2].rjust(7), P[RECHAZAR][s, s2],
          "x", V[t + 1, s2], "=", round(termino, 2))
print("Rechazar vale", round(r[s, RECHAZAR] + futuro, 3))
```

```python
mostrar(3)
```
:::

=== Semanas 2 y 1 || paso=7 || ejemplo=●●○ Máquina usada
:::cols 50 50
**Semana 2.** El futuro es $0{,}3\cdot 7{,}5+0{,}5\cdot 8+0{,}2\cdot 10=8{,}25$, y rechazar vale 7,95.

| $s$ | aceptar | rechazar | $V_2(s)$ | $\pi_2(s)$ |
|---|---|---|---|---|
| 6 | 6 | 7,95 | 7,95 | rechazar |
| 8 | 8 | 7,95 | 8 | aceptar |
| 10 | 10 | 7,95 | 10 | aceptar |

```python
mostrar(2)
```
|||
**Semana 1.** El futuro es $0{,}3\cdot 7{,}95+0{,}5\cdot 8+0{,}2\cdot 10=8{,}385$, y rechazar vale 8,085.

| $s$ | aceptar | rechazar | $V_1(s)$ | $\pi_1(s)$ |
|---|---|---|---|---|
| 6 | 6 | 8,085 | 8,085 | rechazar |
| 8 | 8 | 8,085 | 8,085 | rechazar |
| 10 | 10 | 8,085 | 10 | aceptar |

```python
mostrar(1)
```
:::

La oferta de 8 se rechaza en la semana 1 y se acepta en la semana 2. La diferencia es de 0,085 millones a favor de esperar en la primera y de 0,05 en contra en la segunda.

=== Oferta mínima aceptada en cada semana || paso=8 || ejemplo=●●○ Máquina usada
:::cols 52 48
```python oculto alt="Valor de rechazar en cada semana frente a las ofertas de 6, 8 y 10"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.2))
semanas = [1, 2, 3, 4]
rechazar = [Q[k, 0, 1] for k in range(4)]
for o in ofertas:
    eje.plot([0.7, 4.25], [o, o], color=GRIS, linewidth=1, linestyle="--")
    eje.text(4.32, o, f"oferta {o:.0f}", va="center", color=GRIS)
eje.plot(semanas, rechazar, color=VINO, marker="o")
for k, v in zip(semanas, rechazar):
    eje.text(k, v - 0.5, f"{v:.3f}".rstrip("0").replace(".", ","), ha="center", color=VINO)
eje.set_xticks(semanas); eje.set_xlim(0.7, 5); eje.set_ylim(3.6, 10.6); eje.grid(False)
eje.set_xlabel("Semana"); eje.set_ylabel("Millones"); eje.set_title("Valor de rechazar", color=VINO, loc="left", fontsize=12)
```
|||
Se aceptan las ofertas que quedan por encima de la curva: solo 10 en la semana 1, desde 8 en las semanas 2 y 3, y cualquiera en la 4.

Antes de ver la primera oferta se esperan 8,468 millones. Aceptar siempre la primera oferta da 7,8 en promedio.

```python
optimo = prob_oferta @ V[0, :3]          #@8
primera = prob_oferta @ ofertas
print("Política óptima:", round(optimo, 3))
print("Aceptar la primera:", round(primera, 3))
```
:::

Compare con las ofertas mínimas que escribió. ¿En qué semana fue demasiado exigente o demasiado flexible?

=== Ejercicio: otro costo de bodega || ejemplo=●●○ Máquina usada
:::cols 48 52
Guardar la máquina cuesta ahora 1 millón por semana en lugar de 0,3.

1. ¿Qué elemento del modelo cambia y en qué línea del código está?
2. Calcule a mano cuánto vale rechazar en las semanas 4 y 3.
3. Antes de correr el código, diga si la empresa será más o menos exigente.

|||
<details>
<summary>Respuesta (tecla R)</summary>

Semana 4: $-1+5=4$. Semana 3: $-1+7{,}8=6{,}8$.

```python
r_caro = r.copy()
r_caro[:3, RECHAZAR] = -1.0                     #@4

V_c, pol_c, Q_c = induccion_hacia_atras(
    [P] * T, [r_caro] * T, contorno)

for t in range(T):
    minima = min(ofertas[s] for s in range(3)
                 if pol_c[t, s] == ACEPTAR)
    print("Semana", t + 1, "rechazar vale",
          round(Q_c[t, 0, RECHAZAR], 3),
          "| oferta mínima:", minima)
```

Solo cambia el retorno de rechazar. Esperar vale menos, y la oferta de 8 se acepta desde la semana 1.

</details>
:::
??? **Minuto 60.** Cinco minutos en parejas. La respuesta se abre con la tecla R o con un clic.

=== El embalse: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●● Embalse
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «cada semana… durante cuatro semanas» | $t=1,2,3,4$ |
| {2} | «se observa el nivel»; «guarda hasta 3 unidades» | $s\in\{0,1,2,3\}$ |
| {3} | «cuántas unidades turbinar», y no se puede turbinar lo que no hay | $\mathcal A(s)=\{0,1,\dots,s\}$ |
| {4} | «se venden al precio de esa semana» | $r_t(s,a)=p_t\,a$, con $p=(40,40,70,80)$ |
| {5} | «llega un aporte… lo que no cabe se vierte» | $s'=\min(s-a+I_t,\ 3)$ |
| {6} | «el agua que queda al final vale 30 por unidad» | $V_5(s)=30\,s$ |

Hay dos dificultades nuevas. Las decisiones factibles dependen del nivel, y los precios y los aportes cambian de una semana a otra.
??? **Minuto 66.** Muestre primero solo la columna de frases y pida el elemento.

=== Decisiones factibles y retornos del embalse || paso=1,2,3,4,6 || ejemplo=●●● Embalse
:::cols 44 56
{3} `range(s + 1)` recorre $0,1,\dots,s$, es decir, $\mathcal A(s)$. Las demás casillas se quedan en `np.nan`.

{4} Hay una tabla de retornos por semana, con $r_t(s,a)=p_t\,a$. La de la semana 3 es

| $r_3$ | $a=0$ | $a=1$ | $a=2$ | $a=3$ |
|---|---|---|---|---|
| $s=0$ | 0 | – | – | – |
| $s=1$ | 0 | 70 | – | – |
| $s=2$ | 0 | 70 | 140 | – |
| $s=3$ | 0 | 70 | 140 | 210 |
|||
```python chico
precios = [40, 40, 70, 80]                  #@1
CAPACIDAD = 3
S = CAPACIDAD + 1                           #@2

r_emb = []
for t in range(4):
    tabla = np.full((S, S), np.nan)
    for s in range(S):
        for a in range(s + 1):              #@3
            tabla[s, a] = precios[t] * a    #@4
    r_emb.append(tabla)

contorno_emb = 30.0 * np.arange(S)          #@6

print("Semana 3:")
print(r_emb[2])
print("Contorno:", contorno_emb)
```
:::

=== Una fila de la matriz de transición a mano || paso=5 || ejemplo=●●● Embalse
Semana de lluvia, nivel $s=3$ y se turbina $a=1$. Quedan $3-1=2$ unidades, y el nivel siguiente es $s'=\min(2+I,\,3)$.

| Aporte $I$ | Probabilidad | $2+I$ | $s'=\min(2+I,3)$ | Agua vertida |
|---|---|---|---|---|
| 0 | 0,2 | 2 | 2 | 0 |
| 1 | 0,5 | 3 | 3 | 0 |
| 2 | 0,3 | 4 | 3 | 1 |

$$P(\,\cdot\mid 3,1)=\begin{array}{cccc} s'=0&1&2&3\\ \hline 0&0&0{,}2&0{,}5+0{,}3=0{,}8\end{array}$$

Dos aportes distintos llevan al mismo nivel, así que sus probabilidades se suman. En el código, esa suma es la razón para escribir `+=` en lugar de `=`.
??? Pregunta: ¿qué fila resulta con $s=2$ y $a=0$? La misma, porque también quedan 2 unidades.

=== Transiciones del embalse || paso=5 || ejemplo=●●● Embalse
:::cols 42 58
{a} Una matriz por decisión.

{b} Solo se llenan las filas factibles, $a\le s$. Las otras llevan un 1 en la diagonal.

{c} Para cada aporte se calcula $s'=\min(s-a+i,\,3)$ y se **acumula** su probabilidad en la columna $s'$.

La fila 3 de la salida es la que se calculó a mano, $(0;\ 0;\ 0{,}2;\ 0{,}8)$.

{d} Las dos primeras semanas usan los aportes de lluvia y las dos últimas, los de la temporada seca.
|||
```python chico
def matrices_embalse(aporte):
    matrices = []
    for a in range(S):                                  #@a
        P_a = np.eye(S)
        for s in range(a, S):                           #@b
            P_a[s] = 0.0
            for i in range(3):                          #@c
                siguiente = min(s - a + i, CAPACIDAD)   #@c
                P_a[s, siguiente] += aporte[i]          #@c
        matrices.append(P_a)
    return matrices

lluvia = matrices_embalse([0.2, 0.5, 0.3])
seca = matrices_embalse([0.6, 0.3, 0.1])
P_emb = [lluvia, lluvia, seca, seca]                    #@d

print("Turbinar 1 en semana de lluvia:")
print(lluvia[1])
```
:::
??? `range(a, S)` recorre los niveles $s=a,\dots,3$, que son los que permiten turbinar $a$.

=== Semana 3 con el embalse lleno, a mano || paso=7 || ejemplo=●●● Embalse
La semana 4 ya está resuelta: $V_4=(15;\ 95;\ 175;\ 255)$. Con $s=3$ se comparan las cuatro decisiones al precio de 70.

| $a$ | Quedan | $70\,a$ | Futuro $\sum_{s'} P\,V_4(s')$ | $Q_3(3,a)$ |
|---|---|---|---|---|
| 0 | 3 | 0 | $0{,}6\cdot 255+0{,}3\cdot 255+0{,}1\cdot 255=255$ | 255 |
| 1 | 2 | 70 | $0{,}6\cdot 175+0{,}3\cdot 255+0{,}1\cdot 255=207$ | **277** |
| 2 | 1 | 140 | $0{,}6\cdot 95+0{,}3\cdot 175+0{,}1\cdot 255=135$ | 275 |
| 3 | 0 | 210 | $0{,}6\cdot 15+0{,}3\cdot 95+0{,}1\cdot 175=55$ | 265 |

Conviene turbinar una sola unidad. Bajar de 3 a 2 unidades reduce el futuro en 48 y se cobran 70. La segunda unidad reduce el futuro en 72, más de los 70 que se cobran.

```python
V_emb, pol_emb, Q_emb = induccion_hacia_atras(P_emb, r_emb, contorno_emb)
print(Q_emb[2, 3])
```
??? La función devuelve los cuatro valores en `Q_emb[2, 3]`: semana 3, nivel 3. **Minuto 78.**

=== Política óptima del embalse || paso=8 || ejemplo=●●● Embalse
:::cols 50 50
La función es la misma de la máquina usada. Solo cambiaron los datos que recibe.

```python chico
print("Unidades que se turbinan")
print("nivel      0  1  2  3")
for t in range(4):                               #@8
    print("semana", t + 1, " ", *pol_emb[t], sep="  ")
print()
print("Valor con el embalse lleno:",
      round(V_emb[0, 3], 2))                     #@8
```

En las semanas 2 y 3 solo se turbina con el embalse lleno, porque guardar agua permite venderla más adelante a 70 u 80.
|||
| Política | Valor desde $s=3$ |
|---|---|
| Turbinar todo cada semana | 296,00 |
| Óptima | 345,12 |

Con el embalse lleno, en la semana 1 se turbinan 2 unidades y se guarda 1. La óptima gana 49,12 más que turbinar todo, un 17 %.

Compare las 2 unidades con la cifra que escribió al comienzo de la clase.
:::

=== Del enunciado a la solución en los tres ejemplos || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Máquina usada | Embalse |
|---|---|---|---|---|
| {2} | Estado | condición | oferta o «vendida» | nivel del agua |
| {3} | Decisión | usar, reparar | aceptar, rechazar | unidades, hasta $s$ |
| {4} | Retorno | tabla fija | la oferta o −0,3 | $p_t\,a$ |
| {5} | Transición | tabla fija | oferta nueva | $\min(s-a+I_t,3)$ |
| {6} | Contorno | 0 | 5 de chatarra | $30\,s$ |
| {7} | Algoritmo | ciclo | `induccion_hacia_atras` | la misma función |
| {8} | Solución | reparar salvo al final | oferta mínima 10, 8, 8, 6 | guardar para las semanas caras |

El método necesita las probabilidades, los retornos y un final conocido, y entrega la mejor decisión en cada semana y cada estado. Se vuelve lento cuando el estado tiene muchas componentes, porque recorre todos los estados en cada época.

En la próxima clase se evalúan otras reglas en el embalse, se calcula cuánto vale guardar una unidad de agua y se fijan los precios de los últimos cupos de un vuelo.
