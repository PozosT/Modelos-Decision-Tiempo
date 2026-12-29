numero: 20
titulo: SARSA y comparación con Q-learning
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 20. SARSA y comparación con *Q‑learning* || tipo=portada
Modelos de decisión en el tiempo · Semana 10, segunda clase

Al terminar, usted escribe SARSA y *Q‑learning* a partir de las mismas transiciones, explica por qué aprenden políticas distintas y escoge uno según cómo se va a usar.

=== El problema: a qué ritmo operar una línea que se atasca || ejemplo=Línea de empaque
:::cols 54 46
Una línea de empaque trabaja a ritmo bajo, medio o alto. Al comenzar cada hora, el controlador baja un nivel, mantiene el ritmo o sube un nivel.

Si intenta subir desde el ritmo alto, la línea se atasca. Esa hora se pierden 20 millones y la línea vuelve a arrancar en ritmo bajo.

Suponga que en tres de cada diez horas un aprendiz mueve la palanca al azar. ¿A qué ritmo dejaría usted la línea el resto del tiempo?

¿Y si el aprendiz no vuelve a tocarla?
|||
| Ritmo durante la hora | Utilidad (millones) |
|---|---|
| 1, bajo | 2 |
| 2, medio | 5 |
| 3, alto | 6 |
| Atasco | −20 |
:::

En esta clase el controlador no conoce la tabla y aprende ensayando. Para conocer todas las decisiones, con probabilidad $\varepsilon=0{,}3$ toma una al azar, igual que el aprendiz. A esas decisiones al azar se les llama **exploración**.
??? **Minuto 0.** Cada estudiante anota dos ritmos, uno con el aprendiz y otro sin él. Se retoman en la lámina 29. El aprendiz representa la exploración.

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala y las transiciones de usar y reparar](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta. Cada semana la encuentra buena o mala y decide qué hacer. Usar la buena deja 22 mil pesos, y a la semana siguiente amanece mala con probabilidad 0,5. Usar la mala deja mil y sigue mala. Reparar la mala cuesta 8 mil, toma la semana y la deja buena.

No hay fecha final, y un peso de la próxima semana vale la mitad de uno de hoy. ¿Repararía usted la bicicleta mala?

Este ejemplo es pequeño y sirve para ver, en una sola cuenta, en qué se distinguen SARSA y *Q‑learning*.
??? **Minuto 5.** Dé un minuto para que cada estudiante decida si repara. La respuesta sale dos láminas después.

=== Modelo de la bicicleta || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 47 53
{1} Semanas $t=0,1,2,\dots$, sin final. {2} $\mathcal S=\{B,M\}$.

{3} En $B$ solo se usa; en $M$ se usa o se repara.

{4} El retorno sale del enunciado. Un costo lleva signo menos.

| $r(s,a)$ | usar | reparar |
|---|---|---|
| $B$ | 22 | no factible |
| $M$ | 1 | −8 |

{5} La fila es el estado de hoy y la columna, el de la próxima semana. Reparar la mala la deja buena, y su fila es $(1;\ 0)$.
$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}\qquad P^{\text{rep}}=\ \begin{array}{c|cc} & B & M\\ \hline B&-&-\\ M&1&0\end{array}$$

{6} El factor de descuento es $\gamma=0{,}5$.
|||
```python
import numpy as np

B, M = 0, 1                             #@2
USAR, REPARAR = 0, 1                    #@3
factibles_bici = [[0], [0, 1]]          #@3
gamma = 0.5                             #@6

r_bici = np.array([[22.0, -np.inf],     #@4
                   [1.0, -8.0]])        #@4
P_usar = np.array([[0.5, 0.5],          #@5
                   [0.0, 1.0]])         #@5
P_reparar = np.array([[1.0, 0.0],       # no factible
                      [1.0, 0.0]])      #@5
P_bici = [P_usar, P_reparar]

print("r(M, reparar) =", r_bici[M, REPARAR])
print("P(M | B, usar) =", P_bici[USAR][B, M])
```

La casilla no factible lleva $-\infty$. Así `max` y `argmax`, que buscan el mayor valor de una fila, nunca la escogen.
:::
??? La fila de $B$ en `P_reparar` se llena para completar la matriz y no se usa.

=== Valor exacto de cada decisión || paso=6,8 || ejemplo=●○○ Bicicleta
:::cols 50 50
$Q^*(s,a)$ es el valor de tomar hoy la decisión $a$ en el estado $s$ y decidir bien desde la próxima semana. Es el retorno de hoy más 0,5 veces el valor promedio del estado siguiente, y se llama **ecuación de Bellman**:

$$Q^*(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)\max_{a'}Q^*(s',a')$$

Suponga que en $M$ se repara y llame $x$ a $Q^*(B,\text{usar})$. Reparar vale $-8+0{,}5x$. Entonces

$$x=22+0{,}5\,[0{,}5\,x+0{,}5\,(-8+0{,}5\,x)]=20+0{,}375\,x$$

y $x=20/0{,}625=32$. Reparar vale $-8+16=8$ y usar la mala, $1+0{,}5\cdot 8=5$.

{8} Conviene reparar, como se supuso. La **política** óptima, la regla que dice qué hacer en cada estado, es usar la buena y reparar la mala.
|||
```python
Q_bici = np.array([[0.0, -np.inf],
                   [0.0, 0.0]])
for vuelta in range(60):
    for s in range(2):
        for a in factibles_bici[s]:
            futuro = 0.0
            for s2 in range(2):
                mejor = Q_bici[s2].max()
                futuro += P_bici[a][s, s2] * mejor
            Q_bici[s, a] = (r_bici[s, a]
                            + gamma * futuro)

print(np.round(Q_bici, 4))
print("Mejor en M:", np.argmax(Q_bici[M]))    #@8
```

El código empieza en cero y repite la ecuación hasta que los números dejan de cambiar. Este método se llama iteración de valor y necesita conocer `r_bici` y `P_bici`.
:::
??? **Minuto 12.** La decisión 1 es reparar. Estos números sirven de referencia; SARSA y *Q‑learning* no reciben el modelo.

=== Lo que el algoritmo guarda y observa || paso=7 || ejemplo=●○○ Bicicleta
:::cols 44 56
Ahora la tienda no conoce $r$ ni $P$. Guarda una tabla $\hat Q$, su estimación de $Q^*$, que hoy va así:

| $\hat Q$ | usar | reparar |
|---|---|---|
| $B$ | 20 | no factible |
| $M$ | 4 | 6 |

{b} Se decide con la regla **$\varepsilon$-voraz**. Con probabilidad $\varepsilon$ se toma una decisión al azar, y si no, la **voraz**, la de mayor $\hat Q$ en la fila.

{c} Se observa la **transición** $(B,\text{usar},22,M)$. La buena se usó, dejó 22 y amaneció mala.

{d} Con ella se corrige el 20. El **objetivo** es 22 más $\gamma$ por lo que vale amanecer en $M$. ¿Se usa el 4 o el 6?
|||
```python
tabla = np.array([[20.0, -np.inf],
                  [4.0, 6.0]])

def elegir(Q, s, epsilon, factibles):
    if np.random.random() < epsilon:              #@b
        k = np.random.randint(len(factibles[s]))  #@b
        return factibles[s][k]                    #@b
    return np.argmax(Q[s])                        #@b

np.random.seed(2026)
reparar = 0
for k in range(10000):
    if elegir(tabla, M, 0.2, factibles_bici) == REPARAR:
        reparar = reparar + 1
print("Fracción que repara:", reparar / 10000)
```

Con $\varepsilon=0{,}2$ se repara con probabilidad $0{,}8+0{,}1=0{,}9$, porque el azar también puede dar la voraz.

{e} Se corrige una fracción $\alpha=0{,}5$ de la distancia.
:::
??? Error frecuente: dar probabilidad 0,8 a reparar. La mitad de las exploraciones también repara.

=== SARSA usa la decisión que se va a tomar mañana || paso=7 || ejemplo=●○○ Bicicleta
$$\hat Q(s,a)\ \leftarrow\ \hat Q(s,a)+\alpha\Big[r+\gamma\,\hat Q(s',\underbrace{a'}_{\text{la del sorteo}})-\hat Q(s,a)\Big]$$

![La actualización de SARSA usa el valor de la decisión que de verdad se toma mañana](../../../diagramas/c10_sarsa.svg)

Antes de corregir, SARSA escoge la decisión siguiente $a'$ con la regla $\varepsilon$-voraz. Aquí el sorteo dio usar, una exploración, y el objetivo lleva el 4. El nombre viene de los cinco datos que necesita, $s,\ a,\ r,\ s',\ a'$.
??? **Minuto 22.** Pregunta: ¿qué objetivo se obtiene si el sorteo da reparar? $22+0{,}5\cdot 6=25$.

=== *Q‑learning* usa el mayor valor de la fila || paso=7 || ejemplo=●○○ Bicicleta
$$\hat Q(s,a)\ \leftarrow\ \hat Q(s,a)+\alpha\Big[r+\gamma\,\underbrace{\max_{a'}\hat Q(s',a')}_{\text{la mejor de la fila}}-\hat Q(s,a)\Big]$$

![La actualización de Q-learning usa el mayor valor de la fila del estado siguiente](../../../diagramas/c10_qlearning.svg)

*Q‑learning* toma el 6 sin esperar el sorteo de mañana. La casilla queda en 22,5 y con SARSA quedó en 22. Esa diferencia de 0,5 es lo que cuesta, en esta actualización, que mañana se explore.

=== La misma actualización con las dos reglas en Python || paso=7 || ejemplo=●○○ Bicicleta
:::cols 50 50
**SARSA**

```python
alfa = 0.5
Q = tabla.copy()
s, a, retorno, s2 = B, USAR, 22, M
a2 = USAR               # salió en el sorteo

objetivo = retorno + gamma * Q[s2, a2]    #@d
Q[s, a] += alfa * (objetivo - Q[s, a])

print("Objetivo:", objetivo)
print("Q(B, usar) =", Q[s, a])
```
|||
***Q‑learning***

```python
alfa = 0.5
Q = tabla.copy()
s, a, retorno, s2 = B, USAR, 22, M


objetivo = retorno + gamma * Q[s2].max()  #@d
Q[s, a] += alfa * (objetivo - Q[s, a])

print("Objetivo:", objetivo)
print("Q(B, usar) =", Q[s, a])
```
:::

{d} Los programas difieren en la línea del objetivo. SARSA lee la casilla `Q[s2, a2]` y por eso necesita conocer `a2`. *Q‑learning* lee el máximo de la fila, `Q[s2].max()`, y no necesita ese dato.
??? Pregunta: si `a2 = REPARAR`, ¿en qué cambia la salida de SARSA? Da lo mismo que *Q‑learning*, 25 y 22,5.

=== SARSA esperado promedia la decisión siguiente || paso=7 || ejemplo=●○○ Bicicleta
$$\text{objetivo}=r+\gamma\Big[(1-\varepsilon)\max_{a'}\hat Q(s',a')+\varepsilon\cdot\underbrace{\tfrac{1}{m}\textstyle\sum_{a'}\hat Q(s',a')}_{\text{promedio de la fila}}\Big]$$

![La actualización de SARSA esperado usa el promedio de la fila según la política épsilon-voraz](../../../diagramas/c10_esperado.svg)

La letra $m$ es el número de decisiones factibles en $s'$. El promedio de la fila es 5, y $0{,}8\cdot 6+0{,}2\cdot 5=5{,}8$. El objetivo es $22+0{,}5\cdot 5{,}8=24{,}9$, cualquiera que sea el sorteo. SARSA obtiene 25 con probabilidad 0,9 y 24 con probabilidad 0,1, que en promedio también dan 24,9. Este tercer algoritmo se usa en el último ejemplo.
??? Con $\varepsilon=0$ la fórmula se reduce al máximo de la fila y coincide con *Q‑learning*.

=== Épocas, estados, decisiones y descuento de la línea || paso=1,2,3,6 || ejemplo=●●○ Línea de empaque
:::cols 46 54
Es la línea del problema inicial. Respecto a la bicicleta hay una dificultad nueva. Explorar en un estado puede costar mucho más que en otro.

{1} Horas $t=0,1,2,\dots$, sin final.

{2} El ritmo al comenzar la hora, $\mathcal S=\{1,2,3\}$. En Python son las posiciones 0, 1 y 2.

{3} Bajar, mantener o subir. Desde el ritmo 1 no se puede bajar.

{6} $\gamma=0{,}9$ por hora.

{a} La tabla empieza en cero en las casillas factibles y en $-\infty$ en las demás.
|||
```python
BAJO, MEDIO, ALTO = 0, 1, 2                       #@2
BAJAR, MANT, SUBIR = 0, 1, 2                      #@3
acciones = ["bajar", "mantener", "subir"]         #@3
factibles = [[1, 2], [0, 1, 2], [0, 1, 2]]        #@3
GAMMA = 0.9                                       #@6

def tabla_inicial(factibles, decisiones):
    Q = np.full((len(factibles), decisiones), -np.inf)
    for s in range(len(factibles)):
        for a in factibles[s]:
            Q[s, a] = 0.0                         #@a
    return Q

print(tabla_inicial(factibles, 3))
```
:::
??? Error frecuente: confundir el ritmo 1 con la posición 1. Los nombres `BAJO`, `MEDIO` y `ALTO` evitan ese error.

=== Simulador de una hora de la línea || paso=4,5 || ejemplo=●●○ Línea de empaque
:::cols 46 54
{5} Las transiciones no tienen azar. El nivel nuevo es el actual más $-1$, 0 o 1. Subir desde 3 lleva a 1.

{4} Se gana la utilidad del nivel **nuevo**, o se pierden 20 si hay atasco.

| $r(s,a)$ | bajar | mantener | subir |
|---|---|---|---|
| 1 | – | 2 | 5 |
| 2 | 2 | 5 | 6 |
| 3 | 5 | 6 | −20 |

El simulador contiene las utilidades y la regla del atasco. El controlador llama la función y solo recibe el retorno y el nivel siguiente.
|||
```python
utilidad = [2.0, 5.0, 6.0]                #@4
def simulador(s, a):
    nivel = s + a - 1                     #@5
    if nivel > ALTO:
        return -20.0, BAJO                #@4
    return utilidad[nivel], nivel         #@4

print("ritmo  decisión  retorno  siguiente")
for s in range(3):
    for a in factibles[s]:
        retorno, s2 = simulador(s, a)
        print("  ", s + 1, "  ", acciones[a].ljust(9),
              str(retorno).rjust(6), "     ", s2 + 1)
```
:::
??? `a - 1` convierte la posición de la decisión en el cambio de nivel, porque bajar es 0, mantener es 1 y subir es 2.

=== Tabla $Q^*$ de la línea || paso=8 || ejemplo=●●○ Línea de empaque
:::cols 48 52
Con el modelo se calcula la respuesta exacta, que el controlador no conoce. Lo mejor es llegar al ritmo alto y quedarse:

$$V^*(3)=\frac{6}{1-0{,}9}=60$$
$$V^*(2)=6+0{,}9\cdot 60=60$$
$$V^*(1)=5+0{,}9\cdot 60=59$$

Atascar la línea vale
$$Q^*(3,\text{subir})=-20+0{,}9\cdot 59=33{,}1$$

{8} La política óptima sube desde 1 y desde 2, y mantiene en 3.
|||
```python
Q_opt = tabla_inicial(factibles, 3)
for vuelta in range(500):
    for s in range(3):
        for a in factibles[s]:
            retorno, s2 = simulador(s, a)
            mejor = Q_opt[s2].max()
            Q_opt[s, a] = retorno + GAMMA * mejor

print(np.round(Q_opt, 1))
for s in range(3):
    print("Ritmo", s + 1, "->",
          acciones[np.argmax(Q_opt[s])])         #@8
```

Como no hay azar, una sola llamada al simulador da el retorno y el estado siguiente de cada par.
:::
??? Es la misma iteración de valor de la bicicleta. Si hubiera azar, habría que promediar con las probabilidades.

=== Dos horas con SARSA y con *Q‑learning* || paso=7 || ejemplo=●●○ Línea de empaque
Dos controladores tienen la misma tabla, con $\varepsilon=0{,}3$ y $\alpha=0{,}1$. En el orden bajar, mantener, subir, la fila del ritmo 1 es (–; 40; 45), la del 2 es (41; 44; 46) y la del 3 es (44; 46; 15).

**Hora 0.** En el ritmo 3 los dos mantienen, ganan 6 y siguen en 3. Luego sale **subir**, una exploración.

| | Objetivo | $\hat Q(3,\text{mantener})$ |
|---|---|---|
| SARSA usa la decisión que salió | $6+0{,}9\cdot\hat Q(3,\text{subir})=6+0{,}9\cdot 15=19{,}5$ | $46+0{,}1\,(19{,}5-46)=43{,}35$ |
| *Q‑learning* usa el máximo de la fila | $6+0{,}9\max\{44;\,46;\,15\}=47{,}4$ | $46+0{,}1\,(47{,}4-46)=46{,}14$ |

**Hora 1.** Los dos suben y la línea se atasca, con $r=-20$ y $s'=1$. Luego sale subir, la voraz del ritmo 1, y los dos objetivos son $-20+0{,}9\cdot 45=20{,}5$. La casilla de subir en 3 pasa a $15+0{,}1\,(20{,}5-15)=15{,}55$.

```python chico
Q_s = np.array([[-np.inf, 40, 45], [41, 44, 46], [44, 46, 15]]); Q_l = Q_s.copy()
Q_s[ALTO, MANT] += 0.1 * (6 + GAMMA * Q_s[ALTO, SUBIR] - Q_s[ALTO, MANT])      #@d
Q_l[ALTO, MANT] += 0.1 * (6 + GAMMA * Q_l[ALTO].max() - Q_l[ALTO, MANT])       #@d
Q_s[ALTO, SUBIR] += 0.1 * (-20 + GAMMA * Q_s[BAJO, SUBIR] - Q_s[ALTO, SUBIR])  #@d
Q_l[ALTO, SUBIR] += 0.1 * (-20 + GAMMA * Q_l[BAJO].max() - Q_l[ALTO, SUBIR])   #@d
print("Ritmo 3 con SARSA:", Q_s[ALTO], " con Q-learning:", Q_l[ALTO])
```

En el ritmo 3, la voraz de SARSA pasa a ser bajar.
??? **Minuto 40.** Haga la cuenta de SARSA en el tablero y pida la de *Q‑learning* al curso. Una sola exploración bajó la estimación de SARSA en 2,65.

=== SARSA y *Q‑learning* línea por línea || paso=7 || ejemplo=●●○ Línea de empaque
Los dos programas usan `tabla_inicial`, `simulador` y `elegir`, la función $\varepsilon$-voraz que se escribió con la bicicleta.

:::cols 50 50
```python chico
def sarsa(horas, epsilon, alfa):
    Q = tabla_inicial(factibles, 3)
    retornos = np.zeros(horas)
    s = BAJO
    a = elegir(Q, s, epsilon, factibles)
    for t in range(horas):
        retorno, s2 = simulador(s, a)
        a2 = elegir(Q, s2, epsilon, factibles)
        objetivo = retorno + GAMMA * Q[s2, a2]     #@d
        Q[s, a] += alfa * (objetivo - Q[s, a])

        retornos[t] = retorno
        s, a = s2, a2
    return Q, retornos
```
|||
```python chico
def q_learning(horas, epsilon, alfa):
    Q = tabla_inicial(factibles, 3)
    retornos = np.zeros(horas)
    s = BAJO
    a = elegir(Q, s, epsilon, factibles)
    for t in range(horas):
        retorno, s2 = simulador(s, a)

        objetivo = retorno + GAMMA * Q[s2].max()   #@d
        Q[s, a] += alfa * (objetivo - Q[s, a])
        a2 = elegir(Q, s2, epsilon, factibles)
        retornos[t] = retorno
        s, a = s2, a2
    return Q, retornos
```
:::

{d} Esta es la línea en que difieren. La línea de `a2` es igual en los dos y solo cambia de lugar. SARSA la necesita antes del objetivo; *Q‑learning* escoge después, con la tabla ya corregida.
??? **Minuto 46.** Pida que tapen la línea {d} y digan qué programa es cada uno por la posición de `a2`. Pregunta: ¿dónde aparece la pérdida de 20? Solo en el simulador.

=== Tablas aprendidas en 100 000 horas || paso=7,8 || ejemplo=●●○ Línea de empaque
:::cols 54 46
```python chico
np.random.seed(1)
Q_sarsa, ret_sarsa = sarsa(100000, 0.3, 0.02)
np.random.seed(1)
Q_q, ret_q = q_learning(100000, 0.3, 0.02)

def mostrar(nombre, Q, retornos):
    print(nombre)
    for s in range(3):
        print(" ritmo", s + 1, np.round(Q[s], 2),
              "->", acciones[np.argmax(Q[s])])          #@8
    atascos = 100 * np.mean(retornos == -20)
    print(" por hora:", round(retornos.mean(), 2),
          "| atascos:", round(atascos, 2), "%")

mostrar("SARSA", Q_sarsa, ret_sarsa)
mostrar("Q-learning", Q_q, ret_q)
```
|||
{8} Los dos usan el mismo simulador, $\varepsilon=0{,}3$ y $\alpha=0{,}02$.

| Ritmo | SARSA | *Q‑learning* |
|---|---|---|
| 1 | subir | subir |
| 2 | mantener | subir |
| 3 | bajar | mantener |

*Q‑learning* encontró $Q^*$ y su regla opera en el ritmo alto. Mientras aprende gana menos, porque allí una exploración hacia arriba atasca la línea.

La regla de SARSA opera en el ritmo medio. Sus casillas de los ritmos 2 y 3 valen entre 12 y 15 puntos menos que las de $Q^*$, porque incluyen el costo de seguir explorando.
:::
??? **Minuto 52.** Pregunta: ¿se equivocó SARSA? La lámina siguiente muestra que aprendió la mejor de las dos reglas para quien explora tres de cada diez horas.

=== Valor de las dos reglas si se sigue explorando || paso=8 || ejemplo=●●○ Línea de empaque
:::cols 45 55
Con el modelo se evalúa cada regla y se incluye la exploración. Con $\varepsilon=0{,}3$, la decisión de la regla sale con probabilidad $0{,}7+0{,}1=0{,}8$ y las otras dos, con 0,1.

Una hora que empieza en 3 deja en promedio
$$\underbrace{0{,}8\cdot 6}_{\text{mantener}}+\underbrace{0{,}1\cdot 5}_{\text{bajar}}+\underbrace{0{,}1\cdot(-20)}_{\text{subir}}=3{,}3$$
y su valor cumple
$$V(3)=3{,}3+0{,}9\,[0{,}8V(3)+0{,}1V(2)+0{,}1V(1)]$$

Hay una ecuación por ritmo. Juntas son $V=r+\gamma PV$, y `solve` resuelve $(I-\gamma P)V=r$.

{8} Con $\varepsilon=0{,}3$, operar en 2 vale más desde cualquier ritmo. SARSA aprende el valor de la política que ejecuta, con sus exploraciones. Por eso se dice que aprende **en política**. *Q‑learning* aprende **fuera de política**, porque evalúa la regla voraz mientras ejecuta otra.
|||
```python chico
def valor_explorando(regla, epsilon):
    P = np.zeros((3, 3))
    r = np.zeros(3)
    for s in range(3):
        for a in factibles[s]:
            prob = epsilon / len(factibles[s])
            if a == regla[s]:
                prob = prob + 1 - epsilon
            retorno, s2 = simulador(s, a)
            P[s, s2] += prob
            r[s] += prob * retorno
    return np.linalg.solve(np.eye(3) - GAMMA * P, r)

operar_en_3 = [SUBIR, SUBIR, MANT]
operar_en_2 = [SUBIR, MANT, BAJAR]
for epsilon in [0.3, 0.0]:
    v3 = valor_explorando(operar_en_3, epsilon)
    v2 = valor_explorando(operar_en_2, epsilon)
    print("epsilon", epsilon, "| operar en 3:", np.round(v3, 2))   #@8
    print("epsilon", epsilon, "| operar en 2:", np.round(v2, 2))   #@8
```
:::
??? En el capítulo se comprueba que operar en 2 es el punto al que converge SARSA con $\varepsilon=0{,}3$. Sin exploración, operar en 3 vale 60 desde el ritmo medio y operar en 2, 50. El orden cambia entre 0,15 y 0,16.

=== Ejercicio: una hora en el ritmo medio || ejemplo=●●○ Línea de empaque
:::cols 48 52
| $\hat Q$ | bajar | mantener | subir |
|---|---|---|---|
| 1 | – | 40 | 45 |
| 2 | 41 | 44 | 46 |
| 3 | 44 | 46 | 15 |

La línea está en el ritmo 2 y se mantiene, con $r=5$ y $s'=2$. Con $\varepsilon=0{,}3$, la voraz ocupa $[0;\,0{,}8)$, bajar $[0{,}8;\,0{,}9)$ y mantener $[0{,}9;\,1)$. Use $\alpha=0{,}1$.

1. Con $U=0{,}85$, ¿qué decisión siguiente sale?
2. Calcule el objetivo y la casilla corregida con SARSA y con *Q‑learning*.
3. ¿Qué cambia si $U=0{,}40$?
|||
<details>
<summary>Respuesta (tecla R)</summary>

Con $U=0{,}85$ sale bajar. Los objetivos son $5+0{,}9\cdot 41=41{,}9$ con SARSA y $5+0{,}9\cdot 46=46{,}4$ con *Q‑learning*.

```python
fila = np.array([41.0, 44.0, 46.0])      # ritmo 2
a2 = BAJAR
obj_sarsa = 5 + GAMMA * fila[a2]         #@d
obj_q = 5 + GAMMA * fila.max()           #@d
for nombre, objetivo in [("SARSA     ", obj_sarsa),
                         ("Q-learning", obj_q)]:
    nuevo = 44 + 0.1 * (objetivo - 44)
    print(nombre, round(objetivo, 2), "->",
          round(nuevo, 2))
```

Con $U=0{,}40$ sale subir, la voraz. SARSA obtiene también 46,4 y las dos casillas quedan en 44,24.

</details>
:::
??? **Minuto 60.** Cinco minutos en parejas. Error frecuente: corregir la casilla de bajar. Se corrige la de mantener, que es la decisión que se ejecutó.

=== Dos productos con flete común || ejemplo=●●● Ferretería
:::cols 54 46
El administrador de una ferretería vende taladros y pulidoras, con espacio para 3 unidades de cada uno. Cada noche decide cuántas pedir de cada producto, y el pedido llega antes de abrir.

La demanda diaria de cada producto es 0, 1 o 2, con probabilidades 0,3, 0,5 y 0,2. Las dos demandas son independientes entre sí y de un día a otro.

Si se pide algo se paga un solo flete, cualquiera que sea la cantidad. La venta que no se puede atender se pierde. El negocio no tiene fecha final.

Hoy el inventario abre con 0 taladros y 1 pulidora. ¿Qué pediría usted?
|||
| Concepto | Costo |
|---|---|
| Unidad pedida | 1 |
| Flete, si se pide algo | 3 |
| Unidad que sobra al cierre | 1 |
| Venta perdida | 4 |
:::

Respecto a la línea hay tres dificultades nuevas. El estado tiene dos componentes, la demanda es aleatoria y hay 100 pares de estado y decisión por aprender. El administrador no conoce las probabilidades de la demanda, solo ve cada día lo que pasó.
??? **Minuto 65.** Cada estudiante anota su pedido; la respuesta está en la lámina 23.

=== Estados y decisiones factibles de la ferretería || paso=1,2,3,6 || ejemplo=●●● Ferretería
:::cols 46 54
{1} Los días $t=0,1,2,\dots$, sin final.

{2} Los inventarios al abrir, $s=(s^1,s^2)$, cada uno de 0 a 3. Son $4\cdot 4=16$ estados.

{3} Los pedidos $a=(a^1,a^2)$ que caben en la bodega:
$$s^1+a^1\le 3,\qquad s^2+a^2\le 3$$

En $(0,1)$ hay $4\cdot 3=12$ pedidos factibles.

{6} $\gamma=0{,}9$, el mismo valor de la línea.

`pares` da el número de cada pareja. El estado $(0,1)$ está en la posición 1, y el pedido $(2,0)$, en la 8.
|||
```python
pares = []
for i in range(4):
    for j in range(4):
        pares.append((i, j))                      #@2

factibles_dos = []
for s in range(16):
    lista = []
    for a in range(16):
        y1 = pares[s][0] + pares[a][0]
        y2 = pares[s][1] + pares[a][1]
        if y1 <= 3 and y2 <= 3:                   #@3
            lista.append(a)                       #@3
    factibles_dos.append(lista)

total = 0
for lista in factibles_dos:
    total = total + len(lista)
print("Pedidos en (0, 1):", len(factibles_dos[1]))
print("Casillas de la tabla:", total)
```
:::
??? La misma lista `pares` sirve para los estados y para los pedidos, porque los dos van de (0, 0) a (3, 3).

=== Costo y cierre de un solo producto || paso=4,5 || ejemplo=●●● Ferretería
:::cols 48 52
Primero se calcula la solución exacta, para poder juzgar después lo aprendido. Sea $y=s+a$ lo que hay de un producto al abrir, con el pedido ya recibido.

{4} Con $y=1$ sobra 1 si la demanda es 0, y falta 1 si es 2. El costo esperado de sobrantes y faltantes es
$$L(1)=0{,}3\cdot 1+0{,}5\cdot 0+0{,}2\cdot 4=1{,}1$$

{5} Al cierre quedan $\max(y-D,0)$ unidades. Con $y=1$ queda 1 con probabilidad 0,3 y 0 con probabilidad $0{,}5+0{,}2=0{,}7$. La fila es
$$q(\cdot\mid 1)=(0{,}7;\ 0{,}3;\ 0;\ 0)$$

El programa hace la misma cuenta para $y=0,1,2,3$.
|||
```python
prob_d = [0.3, 0.5, 0.2]
L = np.zeros(4)
q = np.zeros((4, 4))
for y in range(4):
    for d in range(3):
        sobran = max(y - d, 0)
        faltan = max(d - y, 0)
        L[y] += prob_d[d] * (sobran + 4 * faltan)  #@4
        q[y, sobran] += prob_d[d]                  #@5

print("L =", np.round(L, 2))
print("q (fila y, columna cierre)")
print(np.round(q, 2))
```
:::
??? Pregunta: ¿por qué $L(1)$ y $L(2)$ son iguales? Con 2 unidades sobran 2 con probabilidad 0,3 y 1 con probabilidad 0,5, que también da 1,1.

=== Retornos y transiciones de los dos productos || paso=4,5 || ejemplo=●●● Ferretería
:::cols 44 56
En $(0,1)$ sin pedir se abre con $y^1=0$ y $y^2=1$.

{4} No hay unidades pedidas ni flete:
$$r=-(L(0)+L(1))=-(3{,}6+1{,}1)=-4{,}7$$

Con el pedido $(2,0)$ se abre con $(2,1)$. Se pagan 2 unidades y el flete:
$$r=-(2+3+1{,}1+1{,}1)=-7{,}2$$

{5} Las demandas son independientes y las probabilidades de los dos cierres se multiplican. En $(0,1)$ sin pedir, los taladros cierran en 0:

| Mañana | Probabilidad |
|---|---|
| $(0,0)$ | $1\cdot 0{,}7=0{,}7$ |
| $(0,1)$ | $1\cdot 0{,}3=0{,}3$ |
|||
```python chico
P_dos = np.zeros((16, 16, 16))      # estado, pedido, mañana
r_dos = np.full((16, 16), -np.inf)
for s in range(16):
    for a in factibles_dos[s]:
        y1 = pares[s][0] + pares[a][0]
        y2 = pares[s][1] + pares[a][1]
        unidades = pares[a][0] + pares[a][1]
        flete = 0
        if unidades > 0:
            flete = 3
        r_dos[s, a] = -(unidades + flete + L[y1] + L[y2])   #@4
        for s2 in range(16):
            j1, j2 = pares[s2]
            P_dos[s, a, s2] = q[y1, j1] * q[y2, j2]         #@5

print("r en (0, 1) sin pedir:", round(r_dos[1, 0], 2))
print("r en (0, 1) con (2, 0):", round(r_dos[1, 8], 2))
print("P en (0, 1) sin pedir:", np.round(P_dos[1, 0, :4], 2))
```

La última línea muestra las probabilidades de $(0,0)$, $(0,1)$, $(0,2)$ y $(0,3)$.
:::
??? El estado (0, 1) es la posición 1 y el pedido (2, 0), la 8.

=== Política óptima de la ferretería || paso=8 || ejemplo=●●● Ferretería
:::cols 47 53
Se repite la ecuación de Bellman, como con la bicicleta, hasta que los 16 valores no cambian:
$$V(s)=\max_a\Big\{r(s,a)+0{,}9\sum_{s'}P(s'\mid s,a)V(s')\Big\}$$

{8} La política óptima solo pide en tres estados.

| Inventario | Pedido óptimo |
|---|---|
| $(0,0)$ | $(2,2)$ |
| $(0,3)$ | $(2,0)$ |
| $(3,0)$ | $(0,2)$ |
| los demás | $(0,0)$ |

Con $(0,1)$ conviene no pedir, que vale
$$-4{,}7+0{,}9\,(0{,}7\cdot(-56{,}96)+0{,}3\cdot(-55{,}60))=-55{,}60$$
Con probabilidad 0,7 la pulidora también se agota ese día, y los dos productos se piden con un solo flete.
|||
```python
V_dos = np.zeros(16)
for vuelta in range(2000):
    valores = r_dos + GAMMA * P_dos @ V_dos
    V_dos = valores.max(axis=1)
regla_optima = valores.argmax(axis=1)          #@8

for s in range(16):
    if regla_optima[s] != 0:
        print("En", pares[s], "pide",
              pares[regla_optima[s]])          #@8
print("V*(0, 0) y V*(0, 1):", np.round(V_dos[:2], 2))
print("En (0, 1), no pedir: ", round(valores[1, 0], 2))
print("En (0, 1), (2, 0):   ", round(valores[1, 8], 2))
```

`P_dos @ V_dos` da el promedio $\sum_{s'}P(s'\mid s,a)V(s')$ de todos los pares a la vez.
:::
??? **Minuto 74.** Compare con el pedido que cada estudiante anotó en la lámina 19. En la cuenta a mano, −56,96 y −55,60 son los valores de (0, 0) y (0, 1) que da el programa.

=== Una regla sencilla para comparar || paso=8 || ejemplo=●●● Ferretería
:::cols 45 55
Una regla fácil de aplicar es pedir solo cuando algo se acaba. La **regla base** pide 3 unidades de cada producto agotado y nada de los demás. En $(0,1)$ pide $(3,0)$.

Con una regla fija no hay máximo. El valor de cada estado cumple
$$V(s)=r(s,a_s)+0{,}9\sum_{s'}P(s'\mid s,a_s)V(s')$$
donde $a_s$ es el pedido de la regla. Son 16 ecuaciones con 16 incógnitas, y `solve` las resuelve, como en la línea de empaque.

Para comparar con un solo número se promedian los 16 estados. Ese es el **valor medio**.

{8} La regla base vale 7,54 menos que la óptima. Un costo de 1 cada día suma $1/(1-0{,}9)=10$, así que la diferencia equivale a unos 0,75 por día.
|||
```python chico
def valor_exacto(regla):
    P = np.zeros((16, 16))
    r = np.zeros(16)
    for s in range(16):
        P[s] = P_dos[s, regla[s]]
        r[s] = r_dos[s, regla[s]]
    return np.linalg.solve(np.eye(16) - GAMMA * P, r)

regla_base = []
for s in range(16):
    pedido = 0
    if pares[s][0] == 0:
        pedido = pedido + 12        # 3 taladros
    if pares[s][1] == 0:
        pedido = pedido + 3         # 3 pulidoras
    regla_base.append(pedido)

base = valor_exacto(regla_base).mean()
optimo = valor_exacto(regla_optima).mean()
print("En (0, 1) la base pide", pares[regla_base[1]])
print("Valor medio de la regla base:", round(base, 2))    #@8
print("Valor medio de la óptima:    ", round(optimo, 2))  #@8
```
:::
??? El pedido (3, 0) está en la posición 12 de `pares`, el (0, 3) en la 3 y el (3, 3) en la 15.

=== Simulador de un día de la ferretería || paso=4,5 || ejemplo=●●● Ferretería
:::cols 40 60
El algoritmo no recibe `r_dos` ni `P_dos`. Aprende de los días que produce este simulador.

{5} Se sortean las dos demandas. El inventario siguiente de cada producto es
$$s'^i=\max(s^i+a^i-D^i,\ 0)$$

{4} El retorno es el costo del día con signo menos. Suma las unidades pedidas, el flete, los sobrantes y cuatro por cada venta perdida.

El administrador observa el costo del día y el inventario con que abre al siguiente.
|||
```python chico
def demanda():
    u = np.random.random()
    if u < 0.3:                                   #@5
        return 0                                  #@5
    if u < 0.8:                                   #@5
        return 1                                  #@5
    return 2                                      #@5
def simulador_dos(s, a):
    costo = pares[a][0] + pares[a][1]             #@4
    if costo > 0:
        costo = costo + 3                         #@4
    cierre = [0, 0]
    for i in range(2):
        y = pares[s][i] + pares[a][i]
        d = demanda()
        costo += max(y - d, 0) + 4 * max(d - y, 0)    #@4
        cierre[i] = max(y - d, 0)                 #@5
    return -costo, 4 * cierre[0] + cierre[1]

np.random.seed(2)
for dia in range(2):
    retorno, s2 = simulador_dos(1, 0)
    print("(0, 1) sin pedir:", retorno, "y abre en", pares[s2])
```
:::
??? `4 * cierre[0] + cierre[1]` da la posición de la pareja en `pares`. Por ejemplo, (0, 1) es la 1 y (2, 0) es la 8.

=== Los tres objetivos de un día en (0, 1) || paso=4,5,7 || ejemplo=●●● Ferretería
Un aprendizaje lleva 120 000 días y $\varepsilon$ ha bajado a 0,2. Esta es la fila del estado $(0,1)$:

| Pedido | (0,0) | (0,1) | (0,2) | (1,0) | (1,1) | (1,2) | (2,0) | (2,1) | (2,2) | (3,0) | (3,1) | (3,2) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| $\hat Q$ | **−53,8** | −55,9 | −56,9 | −54 | −54 | −54,5 | −54,1 | −53,9 | −54 | −54,6 | −54,1 | −54,3 |

{c} Se toma la voraz, no pedir. Llega un cliente por un taladro y ninguno por una pulidora. Se pierde una venta y sobra una pulidora, $r=-(4+1)=-5$. El inventario cierra otra vez en $(0,1)$.

:::cols 48 52
{d} ***Q‑learning*** toma el máximo de la fila.
$$-5+0{,}9\cdot(-53{,}8)=-53{,}42$$

**SARSA** sortea la decisión de mañana. Explora y sale el pedido $(0,2)$, que vale $-56{,}9$.
$$-5+0{,}9\cdot(-56{,}9)=-56{,}21$$

**SARSA esperado** combina el máximo con el promedio de la fila, $-654{,}1/12=-54{,}508$.
$$0{,}8\cdot(-53{,}8)+0{,}2\cdot(-54{,}508)=-53{,}942$$
$$-5+0{,}9\cdot(-53{,}942)=-53{,}548$$
|||
```python chico
fila = np.array([-53.8, -55.9, -56.9, -54.0, -54.0, -54.5,
                 -54.1, -53.9, -54.0, -54.6, -54.1, -54.3])
eps = 0.2
a2 = 2                         # el pedido (0, 2)

obj_q = -5 + GAMMA * fila.max()                #@d
obj_sarsa = -5 + GAMMA * fila[a2]              #@d
mezcla = (1 - eps) * fila.max() + eps * fila.mean()
obj_esperado = -5 + GAMMA * mezcla             #@d
print("Q-learning:    ", round(obj_q, 4))
print("SARSA:         ", round(obj_sarsa, 4))
print("SARSA esperado:", round(obj_esperado, 4))
```
:::
??? **Minuto 80.** Los valores son negativos porque son costos; el mayor es el menos negativo. La fila es la del capítulo, redondeada a un decimal. Pregunta: ¿cuál de los tres objetivos cambia si mañana el sorteo es otro? Solo el de SARSA.

=== Los tres algoritmos en una función || paso=7 || ejemplo=●●● Ferretería
:::cols 36 64
{d} Hay tres maneras de calcular el valor de mañana. Es la única parte que depende del algoritmo.

{b} $\varepsilon$ baja de 1 a 0,05 en la primera mitad de los días.

{e} El paso es $1/n^{0{,}7}$, donde $n$ cuenta las correcciones de la casilla.

La decisión `a2` se escoge antes de corregir en los tres casos, para que el código sea uno solo. *Q‑learning* no la usa en el objetivo.

`copias` guarda la tabla cada 10 000 días para evaluarla después. La función no recibe el modelo.
|||
```python chico
def aprender(metodo, dias):
    Q = tabla_inicial(factibles_dos, 16)
    n = np.zeros((16, 16))
    copias = []
    s = 15                                  # bodega llena
    a = elegir(Q, s, 1.0, factibles_dos)
    for t in range(dias):
        epsilon = max(0.05, 1 - t / (dias / 2))           #@b
        retorno, s2 = simulador_dos(s, a)
        a2 = elegir(Q, s2, epsilon, factibles_dos)
        if metodo == "sarsa":
            manana = Q[s2, a2]                            #@d
        elif metodo == "q":
            manana = Q[s2].max()                          #@d
        else:
            promedio = Q[s2, factibles_dos[s2]].mean()    #@d
            manana = ((1 - epsilon) * Q[s2].max()         #@d
                      + epsilon * promedio)               #@d
        objetivo = retorno + GAMMA * manana
        n[s, a] += 1                                      #@e
        Q[s, a] += (objetivo - Q[s, a]) / n[s, a] ** 0.7  #@e
        s, a = s2, a2
        if (t + 1) % 10000 == 0:
            copias.append(Q.copy())
    return Q, copias
```
:::
??? Pregunta: ¿por qué *Q‑learning* puede usar una decisión escogida con la tabla sin corregir? Su objetivo no depende de quién decide, siempre que se visiten todos los pares.

=== Valor de las políticas aprendidas en 300 000 días || paso=7,8 || ejemplo=●●● Ferretería
:::cols 52 48
```python chico
metodos = ["sarsa", "esperado", "q"]
curvas = np.zeros((3, 3, 30))
np.random.seed(2026)
for m in range(3):
    for rep in range(3):
        Q, copias = aprender(metodos[m], 300000)
        for k in range(30):
            regla = copias[k].argmax(axis=1)            #@8
            curvas[m, rep, k] = valor_exacto(regla).mean()
        if m == 0 and rep == 0:
            regla_sarsa = Q.argmax(axis=1)
    print(metodos[m], round(curvas[m, :, -1].mean(), 2))
for s in range(16):
    if regla_sarsa[s] != regla_optima[s]:
        a = regla_sarsa[s]
        print("SARSA en", pares[s], "pide", pares[a],
              round(valores[s, a], 2), "| óptimo",
              round(V_dos[s], 2))
```
|||
```python oculto alt="Valor medio de la política voraz de los tres algoritmos cada 10 000 días, frente a la política óptima y a la regla base"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.3))
x = (np.arange(30) + 1) * 10
for m, c, nombre in zip(range(3), [AZUL, VERDE, VINO], ["SARSA", "SARSA esperado", "Q-learning"]):
    eje.plot(x, curvas[m].mean(axis=0), color=c, label=nombre, linewidth=1.8)
eje.axhline(optimo, color=GRIS, linestyle="--", linewidth=1); eje.text(300, optimo + 0.2, "política óptima", color=GRIS, ha="right")
eje.axhline(base, color=DORADO, linestyle=":", linewidth=1.6); eje.text(300, base + 0.2, "regla base", color=DORADO, ha="right")
eje.set_ylim(-62.5, -51.5); eje.set_xlim(0, 305); eje.set_xlabel("Miles de días"); eje.legend(loc="lower right", bbox_to_anchor=(1, 0.3), frameon=False)
eje.set_title("Valor medio de la política voraz", loc="left", color=AZUL, fontsize=12)
```

Cada curva promedia tres repeticiones. Los tres algoritmos terminan cerca de la óptima, −52,92, y superan la regla base, −60,46.

{8} En su primera repetición, SARSA difiere de la óptima en dos estados, y el error cuesta 0,2 en cada uno.
:::
??? *Q‑learning* avanza más despacio, porque el máximo escoge las casillas poco corregidas, que siguen cerca del 0 inicial.

=== Qué algoritmo usar en la línea de empaque || paso=8 || ejemplo=Línea de empaque
:::cols 54 46
```python
def por_hora(regla, epsilon, horas):
    s = BAJO
    total = 0.0
    for t in range(horas):
        a = regla[s]
        if np.random.random() < epsilon:
            a = np.random.choice(factibles[s])
        retorno, s = simulador(s, a)
        total = total + retorno
    return total / horas

np.random.seed(2026)
for eps in [0.3, 0.0]:
    print("epsilon", eps,
          "| ritmo medio:",
          round(por_hora(operar_en_2, eps, 100000), 2),
          "| ritmo alto:",
          round(por_hora(operar_en_3, eps, 100000), 2))   #@8
```
|||
{8} Con el aprendiz, la línea debe quedarse en el ritmo medio. Sin él, en el alto. Compare con los dos ritmos que anotó al comienzo.

| Situación | Algoritmo |
|---|---|
| Se aprende en la línea real y se sigue explorando | SARSA |
| Se aprende en un simulador y después se deja de explorar | *Q‑learning* |

Con $\varepsilon=0{,}3$, la regla de SARSA gana 0,75 millones más por hora. Sin exploración, la de *Q‑learning* gana 1 millón más.
:::
??? **Minuto 86.** Pregunta: ¿qué haría SARSA si $\varepsilon$ baja poco a poco hasta cero? Si cada par se sigue visitando, también llega a $Q^*$.

=== De la transición observada a la política con los dos algoritmos || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Línea de empaque | Dos productos |
|---|---|---|---|---|
| {2} | Estado | condición | ritmo | dos inventarios, 16 estados |
| {3} | Decisión | usar, reparar | bajar, mantener, subir | pedido de cada producto |
| {4} {5} | Transiciones | amanece mala con probabilidad 0,5 | sin azar, atasco de −20 | demandas aleatorias |
| {6} | Descuento | 0,5 | 0,9 | 0,9 |
| {7} | SARSA | objetivo 24 | `Q[s2, a2]` | `Q[s2, a2]` |
| {7} | *Q‑learning* | objetivo 25 | `Q[s2].max()` | `Q[s2].max()` |
| {8} | Solución | una casilla corregida | medio y alto | casi la óptima con ambos |

Los dos necesitan transiciones que pasen muchas veces por cada par, y entregan una tabla $\hat Q$. SARSA necesita además la decisión siguiente. Dejan de servir cuando la tabla tiene demasiadas casillas para visitarlas todas.

El máximo de *Q‑learning* tiende a escoger la casilla que quedó alta por azar. En la próxima clase se mide ese sesgo y se corrige con dos tablas.
