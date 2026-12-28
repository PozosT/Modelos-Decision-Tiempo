numero: 10
titulo: Evaluar una política y comparar
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Contorno | Algoritmo | Solución

=== Clase 10. Evaluar una política y comparar || tipo=portada
Modelos de decisión en el tiempo · Semana 5, segunda clase

Al terminar, usted escribe una regla de decisión como una tabla, calcula su valor a mano y en Python, y dice cuánto pierde frente a la política óptima y en qué semana lo pierde.

=== El problema: qué regla usar en un embalse || ejemplo=Embalse
:::cols 50 50
Una central hidroeléctrica guarda hasta 3 unidades de agua. Al empezar cada semana, la operadora mira el nivel y decide cuántas unidades turbinar, es decir, convertir en energía y vender al precio de esa semana.

Después llega un aporte $I$ de 0, 1 o 2 unidades. Lo que no cabe se vierte y se pierde. El plan dura cuatro semanas y hoy el embalse está lleno.

La operadora quiere una regla fácil de recordar. Ordene las tres candidatas de mejor a peor. ¿Cuánto cree que recibe con cada una?
|||
| Semana | Precio | $P(I=0)$ | $P(I=1)$ | $P(I=2)$ |
|---|---|---|---|---|
| 1 | 40 | 0,2 | 0,5 | 0,3 |
| 2 | 40 | 0,2 | 0,5 | 0,3 |
| 3 | 70 | 0,6 | 0,3 | 0,1 |
| 4 | 80 | 0,6 | 0,3 | 0,1 |

El agua que queda al final vale 30 por unidad.

| Regla | Semanas 1 a 3 | Semana 4 |
|---|---|---|
| Turbinar todo | todo | todo |
| Guardar todo | nada | todo |
| Dejar un espacio | 1 si está lleno; si no, nada | todo |
:::
??? **Minuto 0.** Pida que cada estudiante escriba el orden y una cifra por regla. Se responde en la lámina 17. Las semanas 1 y 2 son de lluvia y las semanas 3 y 4, de la temporada seca.

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala y las transiciones de usar y reparar](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta durante tres semanas. Al empezar cada semana decide qué hacer con ella. Si está buena, usarla deja 22 mil pesos; si está mala, deja mil. La buena que se usa amanece mala la semana siguiente con probabilidad 0,5. Reparar la mala cuesta 8 mil, toma la semana completa y la deja buena. Al final de la temporada la bicicleta no vale nada.

La dueña propone usarla siempre y no gastar en reparaciones. Se quiere saber cuánto recibe con esa regla y cuánto deja de recibir.
??? **Minuto 5.** Este ejemplo se desarrolló en la clase 9 y aquí se repite completo, más rápido. Pregunta: si la bicicleta está mala en la última semana, ¿la repararía?

=== Épocas, estados, decisiones y retornos de la bicicleta || paso=1,2,3,4 || ejemplo=●○○ Bicicleta
:::cols 46 54
{1} Se decide al empezar cada semana, $t=1,2,3$.

{2} Para decidir basta saber cómo está la bicicleta, buena o mala, $\mathcal S=\{B,M\}$.

{3} La buena solo se usa. La mala se puede usar o reparar.

{4} El retorno es lo que se gana en la semana. Un costo lleva signo menos.

| $r(s,a)$ | usar | reparar |
|---|---|---|
| buena | 22 | no factible |
| mala | 1 | −8 |

El número en círculo indica qué elemento del modelo escribe cada línea de código.
|||
```python
import numpy as np

T = 3                               #@1

estados = ["buena", "mala"]         #@2
B, M = 0, 1                         #@2

acciones = ["usar", "reparar"]      #@3
USAR, REPARAR = 0, 1                #@3

r = np.array([
    [22.0, np.nan],                 #@4
    [ 1.0,   -8.0],                 #@4
])

print("r(mala, reparar) =", r[M, REPARAR])
print("r(buena, reparar) =", r[B, REPARAR])
```

`np.nan` marca la decisión que no es factible.
:::
??? Error frecuente: poner 0 en la casilla no factible. Al buscar el máximo se podría escoger esa decisión.

=== Transiciones y contorno de la bicicleta || paso=5,6 || ejemplo=●○○ Bicicleta
:::cols 46 54
{5} Hay una matriz por decisión. La fila es el estado de hoy y la columna, el de la próxima semana.

$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}$$
$$P^{\text{reparar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&-&-\\ M&1&0\end{array}$$

La fila $M$ de «usar» es $(0;\ 1)$ porque la bicicleta mala no mejora sola. La fila $M$ de «reparar» es $(1;\ 0)$ porque el taller la entrega buena.

{6} El contorno es lo que vale terminar en cada estado. Aquí $V_4(B)=V_4(M)=0$.
|||
```python
P_usar = np.array([
    [0.5, 0.5],                 #@5
    [0.0, 1.0],                 #@5
])
P_reparar = np.array([
    [1.0, 0.0],     # no factible, no se usa
    [1.0, 0.0],                 #@5
])
P = [P_usar, P_reparar]         #@5

contorno = np.array([0.0, 0.0])      #@6

print("Desde mala, si se usa:   ", P[USAR][M])
print("Desde mala, si se repara:", P[REPARAR][M])
print("Sumas:", P_usar.sum(axis=1),
      P_reparar.sum(axis=1))
```
:::

=== Política y valor de «usar siempre» || paso=3,7 || ejemplo=●○○ Bicicleta
![Al fijar la política usar siempre queda una cadena de Markov, y su valor se calcula de la última semana a la primera](../../../diagramas/c05_politica.svg)

Una **política** $\pi$ asigna una decisión factible a cada semana y a cada estado. Al fijarla ya no se escoge nada, y el estado cambia solo por azar. Con «usar siempre», la bicicleta que se daña queda mala el resto de la temporada.

El **valor** de la política, $V^\pi_t(s)$, es el retorno total que se espera desde la semana $t$ si hoy el estado es $s$ y se sigue la regla.

=== Valor de «usar siempre» semana por semana || paso=3,6,7 || ejemplo=●○○ Bicicleta
:::cols 48 52
{3} La regla se escribe como una tabla, con una fila por semana y una columna por estado.

{7} Se empieza por la última semana. Cada valor es el retorno de hoy más el promedio de la semana siguiente.

$$V^\pi_3(B)=22+0=22\qquad V^\pi_3(M)=1+0=1$$

$$V^\pi_2(B)=22+0{,}5\cdot 22+0{,}5\cdot 1=33{,}5$$
$$V^\pi_2(M)=1+1=2$$

$$V^\pi_1(B)=22+0{,}5\cdot 33{,}5+0{,}5\cdot 2=39{,}75$$
$$V^\pi_1(M)=1+2=3$$
|||
```python
usar_siempre = np.array([[USAR, USAR],     #@3
                         [USAR, USAR],     #@3
                         [USAR, USAR]])    #@3

V4 = contorno                              #@6
V3 = r[:, USAR] + P_usar @ V4              #@7
V2 = r[:, USAR] + P_usar @ V3              #@7
V1 = r[:, USAR] + P_usar @ V2              #@7

print("     [buena mala]")
print("V3 =", V3)
print("V2 =", V2)
print("V1 =", V1)
```

`P_usar @ V4` multiplica cada fila de la matriz por los valores de la semana siguiente y suma. Da los dos promedios a la vez.
:::

=== Evaluación de una política: del algoritmo a la función || paso=7 || ejemplo=●○○ Bicicleta
:::cols 42 58
**Datos.** $P$, $r$, el contorno y la política $\pi$.

{a} Fijar $V^\pi_{T+1}(s)$ igual al contorno.

{b} Para $t=T,T-1,\dots,1$ y para cada estado $s$:

{c} Leer la decisión de la regla, $a=\pi_t(s)$.

{d} Calcular
$$V^\pi_t(s)=r_t(s,a)+\sum_{s'}P_t(s'\mid s,a)\,V^\pi_{t+1}(s')$$

El ciclo de `s2` es la suma. `P[t][a]` y `r[t]` llevan la semana, para poder usar la función cuando los datos cambian. La posición `t = 0` es la semana 1.
|||
```python
def evaluar_politica(P, r, contorno, politica):
    T = len(r)
    S = len(contorno)
    V = np.zeros((T + 1, S))
    V[T] = contorno                             #@a
    for t in range(T - 1, -1, -1):              #@b
        for s in range(S):                      #@b
            a = politica[t, s]                  #@c
            futuro = 0.0                        #@d
            for s2 in range(S):                 #@d
                futuro += P[t][a][s, s2] * V[t + 1, s2]  #@d
            V[t, s] = r[t][s, a] + futuro       #@d
    return V

V_usar = evaluar_politica([P] * T, [r] * T,
                          contorno, usar_siempre)
print(V_usar)
```
:::
??? **Minuto 20.** Pida que señalen en el código cada símbolo de la fórmula. `[P] * T` repite las mismas matrices en las tres semanas. La salida tiene la semana 1 arriba y el contorno en la última fila.

=== La mejor decisión en cada semana, a mano || paso=7 || ejemplo=●○○ Bicicleta
:::cols 48 52
Para saber cuánto pierde la regla hace falta el mayor valor posible, $V_t(s)$. Se calcula también desde la última semana. En cada estado se compara lo que vale cada decisión y se guarda el máximo.

{a} Usar la mala: 1 más el valor de mañana en $M$.

{b} Reparar la mala: $-8$ más el valor de mañana en $B$.

| Semana | $V_t(B)$ | usar en $M$ | reparar en $M$ | $V_t(M)$ |
|---|---|---|---|---|
| 3 | 22 | $1+0$ | $-8+0$ | 1 |
| 2 | 33,5 | $1+1$ | $-8+22=14$ | 14 |
| 1 | 45,75 | $1+14$ | $-8+33{,}5=25{,}5$ | 25,5 |

{c} La buena solo se usa. En la semana 1, $22+0{,}5\cdot 33{,}5+0{,}5\cdot 14=45{,}75$.
|||
```python
manana = contorno
for semana in [3, 2, 1]:
    usar = r[M, USAR] + P_usar[M] @ manana       #@a
    reparar = (r[M, REPARAR]                     #@b
               + P_reparar[M] @ manana)          #@b
    buena = r[B, USAR] + P_usar[B] @ manana      #@c
    print("Semana", semana, "| buena", buena,
          "| mala: usar", usar,
          "reparar", reparar)
    manana = np.array([buena, max(usar, reparar)])
```

La mala se repara en las semanas 1 y 2 y se usa en la 3, cuando ya no queda tiempo de recuperar los 8 mil.
:::

=== Inducción hacia atrás: del algoritmo a la función || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 40 60
Este procedimiento se llama **inducción hacia atrás** y resuelve la ecuación de Bellman:

$$Q_t(s,a)=r_t(s,a)+\sum_{s'}P_t(s'\mid s,a)\,V_{t+1}(s')$$
$$V_t(s)=\max_{a}\,Q_t(s,a)$$

{a} Empezar con el contorno.

{b} Retroceder semana por semana y recorrer los estados.

{c} Calcular $Q_t(s,a)$ para cada decisión factible y saltar las que tienen `nan`.

{d} Guardar el máximo y la decisión que lo logra, que es la **política óptima**.

`evaluar_politica` lee la decisión de una tabla. Esta función la busca.
|||
```python chico
def induccion_hacia_atras(P, r, contorno):
    T = len(r)
    S, A = r[0].shape
    V = np.zeros((T + 1, S))
    Q = np.full((T, S, A), np.nan)
    politica = np.zeros((T, S), dtype=int)
    V[T] = contorno                                   #@a
    for t in range(T - 1, -1, -1):                    #@b
        for s in range(S):                            #@b
            for a in range(A):                        #@c
                if np.isnan(r[t][s, a]):              #@c
                    continue                          #@c
                futuro = 0.0                          #@c
                for s2 in range(S):                   #@c
                    futuro += P[t][a][s, s2] * V[t + 1, s2]   #@c
                Q[t, s, a] = r[t][s, a] + futuro      #@c
            V[t, s] = np.nanmax(Q[t, s])              #@d
            politica[t, s] = np.nanargmax(Q[t, s])    #@d
    return V, politica, Q
```
:::
??? **Minuto 31.** Compare esta función con `evaluar_politica` línea por línea. Aparecen el ciclo de decisiones y el máximo. `np.nanmax` busca el máximo sin contar los `nan`, y `np.nanargmax` devuelve su posición.

=== «Usar siempre» frente a la política óptima || paso=8 || ejemplo=●○○ Bicicleta
:::cols 44 56
| Desde la semana 1 | Buena | Mala |
|---|---|---|
| Usar siempre | 39,75 | 3 |
| Reparar siempre la mala | 43,5 | 21 |
| Óptima | 45,75 | 25,5 |

Si la bicicleta empieza mala, usarla siempre pierde 22,5 mil pesos de los 25,5 posibles. Si empieza buena pierde 6 mil, porque el daño llega más tarde o no llega.

Reparar siempre pierde menos. Solo se equivoca en la semana 3, cuando ya no hay tiempo de recuperar los 8 mil.
|||
```python
reparar_siempre = np.array([[USAR, REPARAR],
                            [USAR, REPARAR],
                            [USAR, REPARAR]])

V_reparar = evaluar_politica([P] * T, [r] * T,
                    contorno, reparar_siempre)
V_opt, pol_opt, Q_opt = induccion_hacia_atras(
    [P] * T, [r] * T, contorno)

print("Óptima si está mala:", pol_opt[:, M])    #@8
print("Usar siempre:   ", V_usar[0])
print("Reparar siempre:", V_reparar[0])
print("Óptima:         ", V_opt[0])
print("Pierde usar siempre:", V_opt[0] - V_usar[0])  #@8
```

La primera línea trae la decisión óptima en las semanas 1, 2 y 3, con 1 para reparar y 0 para usar.
:::

=== El modelo del embalse: decisiones, retornos y contorno || paso=1,2,3,4,6 || ejemplo=●●○ Embalse
:::cols 46 54
Hay dos dificultades nuevas. Lo que se puede turbinar depende del nivel, y los precios y los aportes cambian cada semana.

{1} Las cuatro semanas, $t=1,2,3,4$.

{2} El nivel al empezar la semana, $s\in\{0,1,2,3\}$.

{3} Las unidades que se turbinan, $a\in\{0,1,\dots,s\}$.

{4} La venta de la semana, $r_t(s,a)=p_t\,a$. Con $s=2$ en la semana 3 se puede ganar 0, 70 o 140.

{6} El agua que queda vale 30 por unidad, $V_5(s)=30\,s$.
|||
```python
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

print(r_emb[2])         # semana 3
print("Contorno:", contorno_emb)
```
:::
??? **Minuto 40.** `range(s + 1)` recorre 0, 1, …, s. Las casillas con $a>s$ se quedan en `nan` y ninguna función las escoge.

=== Transiciones del embalse || paso=5 || ejemplo=●●○ Embalse
:::cols 45 55
{5} Quedan $s-a$ unidades, llega el aporte y lo que pasa de 3 se vierte, $s'=\min(s-a+I_t,\,3)$.

En una semana de lluvia, con $s=3$ y $a=1$, quedan 2:

| $I$ | Prob. | $2+I$ | $s'$ | Se vierte |
|---|---|---|---|---|
| 0 | 0,2 | 2 | 2 | 0 |
| 1 | 0,5 | 3 | 3 | 0 |
| 2 | 0,3 | 4 | 3 | 1 |

La fila es $(0;\ 0;\ 0{,}2;\ 0{,}8)$. Dos aportes llevan al nivel 3 y sus probabilidades se suman.

{a} Una matriz por decisión y una fila por nivel con $s\ge a$.

{b} Cada aporte **acumula** su probabilidad en la columna $s'$, por eso se usa `+=`.
|||
```python chico
aportes = [[0.2, 0.5, 0.3], [0.2, 0.5, 0.3],
           [0.6, 0.3, 0.1], [0.6, 0.3, 0.1]]

P_emb = []
for t in range(4):
    matrices = []
    for a in range(S):                             #@a
        P_a = np.eye(S)        # filas no factibles
        for s in range(a, S):                      #@a
            P_a[s] = 0.0
            for i in range(3):                     #@b
                siguiente = min(s - a + i, CAPACIDAD)   #@b
                P_a[s, siguiente] += aportes[t][i]      #@b
        matrices.append(P_a)
    P_emb.append(matrices)

print(P_emb[0][1])     # semana 1, turbinar 1
```

La última fila es la que se calculó a mano. La primera no es factible y nunca se usa.
:::

=== Política óptima del embalse || paso=7,8 || ejemplo=●●○ Embalse
:::cols 54 46
En la semana 4 conviene vender todo, porque 80 es más que 30. El aporte que llega después deja en promedio $0{,}3\cdot 30+0{,}1\cdot 60=15$. Entonces $V_4(s)=80\,s+15$, es decir, $(15;\ 95;\ 175;\ 255)$.

{7} En la semana 3, con el embalse lleno, se comparan cuatro decisiones:

| $a$ | $70\,a$ | Futuro $\sum_{s'}P\,V_4(s')$ | $Q_3(3,a)$ |
|---|---|---|---|
| 0 | 0 | $0{,}6\cdot 255+0{,}3\cdot 255+0{,}1\cdot 255=255$ | 255 |
| 1 | 70 | $0{,}6\cdot 175+0{,}3\cdot 255+0{,}1\cdot 255=207$ | **277** |
| 2 | 140 | $0{,}6\cdot 95+0{,}3\cdot 175+0{,}1\cdot 255=135$ | 275 |
| 3 | 210 | $0{,}6\cdot 15+0{,}3\cdot 95+0{,}1\cdot 175=55$ | 265 |

Conviene turbinar una sola unidad. La función repite esta cuenta en todas las semanas y niveles.
|||
```python
V_emb, pol_emb, Q_emb = induccion_hacia_atras(
    P_emb, r_emb, contorno_emb)            #@7

print("Q semana 3, lleno:", Q_emb[2, 3])
print("nivel      0 1 2 3")
for t in range(4):
    print("semana", t + 1, "", pol_emb[t])   #@8
print("Valor con el embalse lleno:",
      round(V_emb[0, 3], 2))               #@8
```

{8} Con el embalse lleno, lo mejor que se puede esperar es 345,12. En las semanas 2 y 3 solo se turbina si está lleno, y una sola unidad.
:::

=== Las tres reglas del embalse escritas como tablas || paso=3 || ejemplo=●●○ Embalse
:::cols 42 58
{3} Cada regla es una tabla de 4 semanas por 4 niveles, con $\pi_t(s)\le s$.

{a} Turbinar todo: $\pi_t(s)=s$.

{b} Guardar todo: $\pi_t(s)=0$ en las semanas 1 a 3 y $\pi_4(s)=s$.

{c} Dejar un espacio: $\pi_t(3)=1$ en las semanas 1 a 3, cero en los demás niveles y $\pi_4(s)=s$.

Las tres venden todo en la semana 4. Se diferencian en cuánta agua guardan para las semanas de 70 y 80.
|||
```python chico
todo = np.zeros((4, S), dtype=int)          #@3
guardar = np.zeros((4, S), dtype=int)       #@3
espacio = np.zeros((4, S), dtype=int)       #@3

for t in range(4):
    for s in range(S):
        todo[t, s] = s                      #@a

guardar[3] = [0, 1, 2, 3]                   #@b

espacio[:3, 3] = 1                          #@c
espacio[3] = [0, 1, 2, 3]                   #@c

print("semana    todo     guardar   espacio")
for t in range(4):
    print(t + 1, "    ", todo[t], guardar[t], espacio[t])
```
:::
??? `espacio[:3, 3] = 1` escribe en las filas 0, 1 y 2 (semanas 1 a 3) de la columna del nivel 3. Pregunta: ¿qué falla si una regla pone $a>s$? El retorno es `nan` y el valor también.

=== Valor de turbinar todo, a mano y con la función || paso=7,8 || ejemplo=●●○ Embalse
Con esta regla quedan 0 unidades. El nivel siguiente es el aporte, y el futuro es el mismo para los cuatro niveles.

| Semana | Futuro $\sum_{i}P(I_t=i)\,V^\pi_{t+1}(i)$ | $V^\pi_t(s)$ | $s=0$ | $s=1$ | $s=2$ | $s=3$ |
|---|---|---|---|---|---|---|
| 4 | $0{,}6\cdot 0+0{,}3\cdot 30+0{,}1\cdot 60=15$ | $80\,s+15$ | 15 | 95 | 175 | 255 |
| 3 | $0{,}6\cdot 15+0{,}3\cdot 95+0{,}1\cdot 175=55$ | $70\,s+55$ | 55 | 125 | 195 | 265 |
| 2 | $0{,}2\cdot 55+0{,}5\cdot 125+0{,}3\cdot 195=132$ | $40\,s+132$ | 132 | 172 | 212 | 252 |
| 1 | $0{,}2\cdot 132+0{,}5\cdot 172+0{,}3\cdot 212=176$ | $40\,s+176$ | 176 | 216 | 256 | **296** |

```python
V_todo = evaluar_politica(P_emb, r_emb, contorno_emb, todo)     #@7
for t in [3, 2, 1, 0]:
    print("semana", t + 1, V_todo[t].round(2))
print("Turbinar todo con el embalse lleno:", round(V_todo[0, 3], 2))     #@8
```

=== Pérdida de cada regla frente a la óptima || paso=8 || ejemplo=●●○ Embalse
:::cols 44 56
| Regla | Valor desde $s=3$ | Pierde |
|---|---|---|
| Dejar un espacio | 335,00 | 10,12 |
| Turbinar todo | 296,00 | 49,12 |
| Guardar todo | 255,00 | 90,12 |

Guardar todo mantiene el embalse lleno, y todo el aporte de las tres primeras semanas se vierte. Queda $80\cdot 3+15=255$.

Dejar un espacio vende una unidad cuando el embalse está lleno. En lluvia, el aporte la repone con probabilidad $0{,}5+0{,}3=0{,}8$. La regla es fácil de recordar y pierde 10,12.

Compare este orden con el que escribió.
|||
```python
nombres = ["Dejar un espacio", "Turbinar todo",
           "Guardar todo", "Óptima"]
reglas = [espacio, todo, guardar, pol_emb]
optimo = V_emb[0, 3]

for k in range(4):
    V_regla = evaluar_politica(
        P_emb, r_emb, contorno_emb, reglas[k])
    valor = V_regla[0, 3]                      #@8
    print(nombres[k].ljust(17), round(valor, 2),
          "| pierde", round(optimo - valor, 2))
```
:::
??? La óptima también se puede evaluar, y `evaluar_politica` devuelve 345,12. Es una buena comprobación de las dos funciones. Pregunta: ¿en qué casilla de la semana 1 difieren «dejar un espacio» y la óptima si el embalse está lleno? La óptima turbina 2.

=== Semanas en las que se pierden los 49,12 || paso=7,8 || ejemplo=●●○ Embalse
:::cols 44 56
Para repartir la pérdida se arma una política mezclada:

{a} en las primeras $k$ semanas se turbina todo;

{b} en las demás se sigue la óptima;

{c} se evalúa la mezcla y se compara con la anterior.

| Turbinar todo en la semana | Pérdida que agrega |
|---|---|
| 1 | 11,30 |
| 2 | 29,22 |
| 3 | 8,60 |
| 4 | 0 |

La semana 2 explica más de la mitad. Es la última con precio de 40, y al vaciar el embalse solo queda el aporte para vender a 70 y a 80.
|||
```python chico
anterior = V_emb[0, 3]
for k in range(1, 5):
    mezcla = pol_emb.copy()                   #@b
    mezcla[:k] = todo[:k]                     #@a
    V_mezcla = evaluar_politica(              #@c
        P_emb, r_emb, contorno_emb, mezcla)   #@c
    valor = V_mezcla[0, 3]
    print("Todo hasta la semana", k,
          "| vale", round(valor, 2),
          "| se pierden", round(anterior - valor, 2))  #@c
    anterior = valor

solo_2 = todo.copy()                          #@d
solo_2[1] = pol_emb[1]                        #@d
V_solo = evaluar_politica(                    #@d
    P_emb, r_emb, contorno_emb, solo_2)       #@d
print("Corregir solo la 2:", round(V_solo[0, 3], 2))
```

{d} Corregir solo la semana 2 sube el valor de 296 a 322,70.
:::
??? Las cuatro pérdidas suman 49,12. Corregir solo la semana 3 da 304,60, y corregir solo la 1 o solo la 4 deja 296. Error frecuente: escribir `mezcla = pol_emb` sin `.copy()`, que cambia también la política óptima.

=== Simulación de 10 000 temporadas || paso=7,8 || ejemplo=●●○ Embalse
:::cols 40 60
El valor es un promedio. Para comprobarlo se simulan temporadas desde el embalse lleno.

{a} Leer la decisión en la tabla y cobrar $p_t\,a$.

{b} Sortear el aporte con las probabilidades de la semana.

{c} Anotar lo que se vierte y pasar al nivel siguiente.

{d} Al final, cobrar 30 por cada unidad que quede.

| | Exacto | Simulado | Vierte |
|---|---|---|---|
| Óptima | 345,12 | 345,4 | 0,34 |
| Turbinar todo | 296,00 | 296,2 | 0 |

La óptima vierte algo de agua. Es el costo de guardarla para las semanas caras.
|||
```python chico
def simular_embalse(politica, n):
    np.random.seed(2026)
    ingresos = np.zeros(n)
    vertidos = np.zeros(n)
    for k in range(n):
        s = 3
        for t in range(4):
            a = politica[t, s]                           #@a
            ingresos[k] += precios[t] * a                #@a
            i = np.random.choice(3, p=aportes[t])        #@b
            vertidos[k] += max(s - a + i - CAPACIDAD, 0)   #@c
            s = min(s - a + i, CAPACIDAD)                #@c
        ingresos[k] += 30 * s                            #@d
    return ingresos, vertidos

ing_opt, ver_opt = simular_embalse(pol_emb, 10000)
ing_todo, ver_todo = simular_embalse(todo, 10000)

print("Óptima: ", round(ing_opt.mean(), 1),
      "| vierte", round(ver_opt.mean(), 2))
print("Todo:   ", round(ing_todo.mean(), 1),
      "| vierte", round(ver_todo.mean(), 2))
```
:::
??? **Minuto 64.** La semilla va dentro de la función para que las dos políticas reciban los mismos aportes. `np.random.choice(3, p=...)` devuelve 0, 1 o 2 con esas probabilidades.

=== Valor del agua en la semana 1, a mano || paso=7 || ejemplo=●●○ Embalse
Sea $W_t(y)$ el valor esperado de dejar $y$ unidades después de turbinar. El **valor del agua** de la unidad $y$ es lo que agrega guardarla, $W_t(y)-W_t(y-1)$. En la semana 1 se usan los valores óptimos de la semana 2, $V_2=(140{,}6;\ 213{,}6;\ 263;\ 303)$.

| $y$ | $W_1(y)$ | Valor de la unidad $y$ | Precio 40 |
|---|---|---|---|
| 0 | $0{,}2\cdot 140{,}6+0{,}5\cdot 213{,}6+0{,}3\cdot 263=213{,}82$ | | |
| 1 | $0{,}2\cdot 213{,}6+0{,}5\cdot 263+0{,}3\cdot 303=265{,}12$ | $265{,}12-213{,}82=51{,}30$ | se guarda |
| 2 | $0{,}2\cdot 263+0{,}5\cdot 303+0{,}3\cdot 303=295$ | $295-265{,}12=29{,}88$ | se turbina |
| 3 | $0{,}2\cdot 303+0{,}5\cdot 303+0{,}3\cdot 303=303$ | $303-295=8$ | se turbina |

Cada unidad adicional vale menos, porque es más probable que se vierta. Se turbinan las unidades cuyo valor es menor que el precio. Con el embalse lleno son dos, la tercera y la segunda, igual que en la política óptima.

```python
W1 = P_emb[0][0] @ V_emb[1]        # semana 1, sin turbinar     #@7
print("V2 =", V_emb[1].round(2), "| W1 =", W1.round(2))
print("Valor de cada unidad:", (W1[1:] - W1[:-1]).round(2))     #@7
```

=== Valor del agua en las cuatro semanas || paso=7,8 || ejemplo=●●○ Embalse
:::cols 48 52
```python oculto alt="Valor de guardar cada unidad de agua por semana comparado con el precio"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.3))
semanas = np.arange(1, 5)
W = np.array([P_emb[t][0] @ V_emb[t + 1] for t in range(4)])
colores = [AZUL, VERDE, VINO]
rotulos = ["unidad 1", "unidad 2", "unidad 3"]
corre = [4, 1, -4]
for y in range(1, 4):
    eje.plot(semanas, W[:, y] - W[:, y - 1], marker="o", color=colores[y - 1])
    eje.text(4.1, W[3, y] - W[3, y - 1] + corre[y - 1], rotulos[y - 1], color=colores[y - 1], va="center")
eje.step(semanas, precios, where="mid", color=GRIS, linestyle="--", linewidth=1.5)
eje.text(4.1, 80, "precio", color=GRIS, va="center")
eje.set_xticks(semanas); eje.set_xlim(0.8, 4.75); eje.set_ylim(0, 95)
eje.set_xlabel("Semana"); eje.set_ylabel("Valor de guardar la unidad")
```
|||
{a} $W_t(y)$ es el futuro de no turbinar nada con el nivel en $y$. {b} Se resta $W_t(y-1)$. {c} Se cuentan las unidades que valen menos que el precio.

```python
for t in range(4):
    W = P_emb[t][0] @ V_emb[t + 1]            #@a
    turbinar = 0
    for y in range(1, S):
        valor = W[y] - W[y - 1]               #@b
        if valor < precios[t]:                #@c
            turbinar += 1                     #@c
        print(round(valor, 2), end="  ")
    print("| precio", precios[t],
          "| lleno: turbinar", turbinar)
```
:::

Las unidades que quedan por debajo de la línea punteada se turbinan. En la semana 3 la segunda unidad vale 72, frente a un precio de 70, y se guarda. Las cantidades 2, 1, 1 y 3 son las de la política óptima con el embalse lleno.

=== Precios de los últimos cupos de un vuelo || ejemplo=●●● Vuelo
:::cols 54 46
A una aerolínea le quedan 2 cupos y faltan 3 períodos para la salida. En cada período llega a lo sumo un cliente, con probabilidad 0,6.

Al comienzo del período se fija el precio, alto o bajo. El cliente que llega lo acepta o se va.

Un cupo que no se vende antes de la salida no vale nada.

¿Qué precio fijaría usted en cada casilla?
|||
| | Precio | El cliente acepta |
|---|---|---|
| Alto | 200 | 0,4 |
| Bajo | 120 | 0,9 |

| Cupos | Período 1 | Período 2 | Período 3 |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
:::

Respecto al embalse hay una dificultad nueva. Al decidir todavía no se sabe si habrá venta, y el precio cambia la probabilidad de vender. El retorno es un ingreso **esperado**.
??? **Minuto 73.** Dos minutos para llenar las seis casillas con A o B. Pregunta: ¿qué empuja el precio hacia abajo, que queden muchos cupos o que quede poco tiempo?

=== Épocas, estados, decisiones y retornos del vuelo || paso=1,2,3,4 || ejemplo=●●● Vuelo
:::cols 46 54
{1} Los períodos $t=1,2,3$. {2} Los cupos que quedan, $c\in\{0,1,2\}$. {3} Cobrar alto o bajo.

{a} Se vende si llega un cliente **y** acepta. Las dos probabilidades se multiplican:

$$q(\text{alto})=0{,}6\cdot 0{,}4=0{,}24$$
$$q(\text{bajo})=0{,}6\cdot 0{,}9=0{,}54$$

{4} El retorno es el ingreso esperado del período, la probabilidad de vender por el precio:

| $r(c,a)$ | alto | bajo |
|---|---|---|
| $c=0$ | 0 | 0 |
| $c=1$ | $0{,}24\cdot 200=48$ | $0{,}54\cdot 120=64{,}8$ |
| $c=2$ | 48 | 64,8 |
|||
```python
T = 3                                      #@1
CUPOS = 2                                  #@2

acciones = ["alto", "bajo"]                #@3
ALTO, BAJO = 0, 1                          #@3
precios_vuelo = np.array([200.0, 120.0])   #@3

llegada = 0.6
acepta = np.array([0.4, 0.9])
prob_venta = llegada * acepta              #@a

print("Probabilidad de vender:", prob_venta)
print("Ingreso esperado con un cupo:",
      (prob_venta * precios_vuelo).round(1))   #@4
```

En un solo período el precio bajo deja más dinero. El alto puede convenir porque conserva el cupo para después.
:::
??? Error frecuente: poner 200 y 120 como retornos. Ese ingreso solo se recibe si hay venta.

=== Transiciones y contorno del vuelo || paso=2,4,5,6 || ejemplo=●●● Vuelo
:::cols 40 60
{5} Con venta se pasa de $c$ a $c-1$, y sin venta se sigue en $c$. Con cero cupos no hay cambio.

$$P^{\text{alto}}=\ \begin{array}{c|ccc} & 0&1&2\\ \hline 0&1&0&0\\ 1&0{,}24&0{,}76&0\\ 2&0&0{,}24&0{,}76\end{array}$$

$$P^{\text{bajo}}=\ \begin{array}{c|ccc} & 0&1&2\\ \hline 0&1&0&0\\ 1&0{,}54&0{,}46&0\\ 2&0&0{,}54&0{,}46\end{array}$$

{6} Los cupos que sobran no valen nada, $V_4(c)=0$.

El modelo se escribe en una función para cambiar después el número de cupos y de períodos.
|||
```python chico
def modelo_vuelo(cupos, periodos, prob_venta):
    n = cupos + 1                                       #@2
    r = np.zeros((n, 2))
    P = []
    for a in range(2):
        P_a = np.zeros((n, n))
        P_a[0, 0] = 1.0                                 #@5
        for c in range(1, n):
            r[c, a] = prob_venta[a] * precios_vuelo[a]  #@4
            P_a[c, c - 1] = prob_venta[a]               #@5
            P_a[c, c] = 1 - prob_venta[a]               #@5
        P.append(P_a)
    contorno = np.zeros(n)                              #@6
    return [P] * periodos, [r] * periodos, contorno

P_vue, r_vue, contorno_vue = modelo_vuelo(
    CUPOS, T, prob_venta)
print("Fila de 2 cupos, alto:", P_vue[0][ALTO][2])
print("Fila de 2 cupos, bajo:", P_vue[0][BAJO][2])
```
:::

=== Períodos 3 y 2 a mano || paso=6,7 || ejemplo=●●● Vuelo
**Período 3.** El futuro vale 0. Con 1 o 2 cupos se compara 48 con 64,8 y se cobra el precio bajo. Queda $V_3=(0;\ 64{,}8;\ 64{,}8)$.

**Período 2.** Con probabilidad $q(a)$ se pasa a $c-1$ y con $1-q(a)$ se sigue en $c$.

| $c$ | $Q_2(c,\text{alto})$ | $Q_2(c,\text{bajo})$ | $V_2(c)$ | $\pi_2(c)$ |
|---|---|---|---|---|
| 1 | $48+0{,}24\cdot 0+0{,}76\cdot 64{,}8=97{,}248$ | $64{,}8+0{,}54\cdot 0+0{,}46\cdot 64{,}8=94{,}608$ | 97,248 | alto |
| 2 | $48+0{,}24\cdot 64{,}8+0{,}76\cdot 64{,}8=112{,}8$ | $64{,}8+0{,}54\cdot 64{,}8+0{,}46\cdot 64{,}8=129{,}6$ | 129,6 | bajo |

```python
V_vue, pol_vue, Q_vue = induccion_hacia_atras(P_vue, r_vue, contorno_vue)   #@7
print("Período 3, un cupo:", Q_vue[2, 1].round(3), "| dos cupos:", Q_vue[2, 2].round(3))
print("Período 2, un cupo:", Q_vue[1, 1].round(3), "| dos cupos:", Q_vue[1, 2].round(3))
```

Con un cupo conviene esperar al cliente que paga 200, porque todavía queda otro período para venderlo a 120. Con dos cupos vender uno no reduce el futuro: en el período 3 vale lo mismo tener uno que dos.
??? **Minuto 79.** Pida que calculen la fila de $c=2$ antes de mostrarla. La función es la misma de la bicicleta y del embalse.

=== Período 1 y política óptima con dos cupos || paso=7,8 || ejemplo=●●● Vuelo
:::cols 50 50
Se usa $V_2=(0;\ 97{,}248;\ 129{,}6)$. Con dos cupos,

$$\begin{aligned}Q_1(2,\text{alto})&=48+0{,}24\cdot 97{,}248+0{,}76\cdot 129{,}6\\&=169{,}84\\[4pt] Q_1(2,\text{bajo})&=64{,}8+0{,}54\cdot 97{,}248+0{,}46\cdot 129{,}6\\&=176{,}93\end{aligned}$$

Con un cupo,

$$\begin{aligned}Q_1(1,\text{alto})&=48+0{,}76\cdot 97{,}248=121{,}91\\[4pt] Q_1(1,\text{bajo})&=64{,}8+0{,}46\cdot 97{,}248=109{,}53\end{aligned}$$
|||
```python
print("Q del período 1, un cupo: ",
      Q_vue[0, 1].round(2))
print("Q del período 1, dos cupos:",
      Q_vue[0, 2].round(2))
print()
for t in range(T):                             #@8
    print("Período", t + 1,
          "| 1 cupo:", acciones[pol_vue[t, 1]],
          "| 2 cupos:", acciones[pol_vue[t, 2]])
print("Ingreso esperado:", round(V_vue[0, 2], 2))
```
:::

{8} Con dos cupos se cobra siempre 120. Con uno se cobra 200 y se baja a 120 en el último período. Compare con las seis casillas que llenó.

=== Valor de conservar un cupo y cambio de precio || paso=7,8 || ejemplo=●●● Vuelo
:::cols 48 52
Igual que el agua, un cupo tiene un valor marginal {b},
$$\Delta_{t+1}(c)=V_{t+1}(c)-V_{t+1}(c-1)$$

Vender hoy deja el precio y quita $\Delta$. El precio alto conviene si {a}

$$0{,}24\,(200-\Delta)\ \ge\ 0{,}54\,(120-\Delta)$$
$$0{,}30\,\Delta\ \ge\ 16{,}8\quad\Rightarrow\quad \Delta\ge 56$$

| Período | $\Delta_{t+1}(1)$ | $\Delta_{t+1}(2)$ |
|---|---|---|
| 1 | 97,248 (alto) | 32,352 (bajo) |
| 2 | 64,8 (alto) | 0 (bajo) |
| 3 | 0 (bajo) | 0 (bajo) |
|||
```python
umbral = ((r_vue[0][1, BAJO] - r_vue[0][1, ALTO])      #@a
          / (prob_venta[BAJO] - prob_venta[ALTO]))  #@a
print("Umbral:", round(umbral, 2))

for t in range(T):
    for c in [1, 2]:
        delta = V_vue[t+1, c] - V_vue[t+1, c-1]  #@b
        if delta >= umbral:
            precio = "alto"
        else:
            precio = "bajo"
        print("Período", t + 1, "cupos", c,
              "delta", round(delta, 3), precio)
```
:::

=== Ejercicio: más clientes aceptan el precio alto || ejemplo=●●● Vuelo
:::cols 44 56
La probabilidad de aceptar 200 sube de 0,4 a 0,5. Lo demás sigue igual.

1. Calcule $q(\text{alto})$ y el retorno del precio alto.
2. Calcule el nuevo umbral de $\Delta$.
3. En el período 2 con dos cupos, ¿qué precio conviene?
4. ¿Qué dato del código cambia?
|||
<details>
<summary>Respuesta (tecla R)</summary>

$q(\text{alto})=0{,}6\cdot 0{,}5=0{,}30$ y el retorno es $0{,}30\cdot 200=60$. El umbral baja a $(64{,}8-60)/(0{,}54-0{,}30)=20$.

En el período 2, $\Delta_3(2)=64{,}8-64{,}8=0$ y conviene el bajo.

```python
nueva = llegada * np.array([0.5, 0.9])
P5, r5, contorno5 = modelo_vuelo(2, 3, nueva)
V5, pol5, Q5 = induccion_hacia_atras(
    P5, r5, contorno5)
for t in range(3):
    print("Período", t + 1,
          "| 1 cupo:", acciones[pol5[t, 1]],
          "| 2 cupos:", acciones[pol5[t, 2]])
```

Solo cambia la probabilidad de aceptar. Con dos cupos en el período 1 ahora se cobra 200, porque $\Delta_2(2)=24{,}24$ supera 20.

</details>
:::
??? **Minuto 83.** Cinco minutos en parejas. La respuesta se abre con la tecla R o con un clic. $\Delta_2(2)=129{,}6-105{,}36$.

=== Diez cupos y cuarenta períodos frente a un precio fijo || paso=7,8 || ejemplo=●●● Vuelo
:::cols 48 52
```python oculto alt="Mapa del precio óptimo por período y cupos: 200 a la izquierda y 120 a la derecha"
import matplotlib.pyplot as plt
from matplotlib.colors import ListedColormap
Pg, rg, gg = modelo_vuelo(10, 40, prob_venta)
polg = induccion_hacia_atras(Pg, rg, gg)[1]
fig, eje = plt.subplots(figsize=(6.4, 4.4))
mapa = np.where(polg[:, 1:].T == ALTO, 1, 0)
eje.imshow(mapa, origin="lower", aspect="auto", cmap=ListedColormap(["#e6ebf5", AZUL]), extent=[0.5, 40.5, 0.5, 10.5])
eje.text(11, 4, "200", color="white", fontsize=16, ha="center", va="center")
eje.text(33, 8.5, "120", color=AZUL, fontsize=16, ha="center", va="center")
eje.set_xticks([1, 10, 20, 30, 40]); eje.set_yticks(range(1, 11))
eje.set_xlabel("Período"); eje.set_ylabel("Cupos que quedan"); eje.grid(False)
```

El mapa es la política óptima. Si todavía quedan los 10 cupos, se cobra 200 hasta el período 16; con uno solo, hasta el 39. Un precio fijo es otra política, con la misma decisión en todas las casillas.
|||
```python chico
P_10, r_10, contorno_10 = modelo_vuelo(10, 40, prob_venta)
V_10, pol_10, Q_10 = induccion_hacia_atras(
    P_10, r_10, contorno_10)                       #@7
print("Períodos a 200 con 10 cupos:",
      (pol_10[:, 10] == ALTO).sum(),
      "| con 1:", (pol_10[:, 1] == ALTO).sum())

siempre_200 = np.full((40, 11), ALTO)
siempre_120 = np.full((40, 11), BAJO)
V_200 = evaluar_politica(P_10, r_10,
                         contorno_10, siempre_200)  #@7
V_120 = evaluar_politica(P_10, r_10,
                         contorno_10, siempre_120)  #@7

print("Óptima:     ", round(V_10[0, 10], 2))        #@8
print("Siempre 200:", round(V_200[0, 10], 2))       #@8
print("Siempre 120:", round(V_120[0, 10], 2))       #@8
```

Cobrar siempre 200 pierde 47,7, un 2,7 % de la óptima, y puede bastar. Cobrar siempre 120 pierde 590,7.
:::
??? **Minuto 88.** Pregunta: si en el período 25 quedan 8 cupos, ¿qué precio se cobra? En el mapa es 120, porque con 8 cupos el precio de 200 llega hasta el período 22.

=== Evaluación y comparación en los tres ejemplos || paso=2,3,7,8
| | | Bicicleta | Embalse | Vuelo |
|---|---|---|---|---|
| {2} | Estado inicial | mala | lleno | 10 cupos, 40 períodos |
| {3} | Regla propuesta | usar siempre | turbinar todo | cobrar siempre 200 |
| {7} | Valor de la regla | 3 | 296 | 1743,08 |
| {7} | Valor óptimo | 25,5 | 345,12 | 1790,73 |
| {8} | Pérdida | 22,5 | 49,12 | 47,7 |
| {8} | Lo que se compara | reparar hoy y usar después | precio y valor del agua | umbral 56 y valor del cupo |

En el embalse, la operadora puede dejar siempre un espacio libre y vender todo en la semana 4. Esa regla vale 335 y pierde 10,12, frente a los 49,12 de turbinar todo.

`evaluar_politica` necesita el modelo completo y la tabla de la regla, y entrega su valor en cada época y estado. Deja de servir cuando no se conocen las probabilidades o cuando no hay una última época desde la cual retroceder.

En la próxima clase el problema no tiene final. Se resuelve la publicidad de una cafetería con iteración de valor.
