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

Un controlador que explora con $\varepsilon=0{,}3$ hace lo mismo que el aprendiz. En esta clase el controlador no conoce la tabla y aprende ensayando.
??? **Minuto 0.** Cada estudiante anota dos ritmos, uno con el aprendiz y otro sin él. Se retoman en la lámina 29.

=== Utilidad esperada de una hora con la palanca al azar || ejemplo=Línea de empaque
:::cols 48 52
Con probabilidad 0,3 la palanca se mueve al azar entre las tres decisiones. La decisión preferida, mantener, queda con $0{,}7+0{,}1=0{,}8$ y cada una de las otras, con 0,1.

Desde el ritmo alto,
$$0{,}8\cdot 6+0{,}1\cdot 5+0{,}1\cdot(-20)=3{,}3$$

Desde el ritmo medio,
$$0{,}8\cdot 5+0{,}1\cdot 2+0{,}1\cdot 6=4{,}8$$

Sin el aprendiz, el ritmo alto deja 6 y el medio, 5.

La cuenta mira una sola hora y usa la tabla de utilidades. Falta ver qué aprende un controlador que no la conoce y que tiene en cuenta las horas siguientes.
|||
```python
# en el orden bajar, mantener, subir
probabilidad = [0.1, 0.8, 0.1]
desde_medio = [2, 5, 6]
desde_alto = [5, 6, -20]

medio = 0.0
alto = 0.0
for a in range(3):
    medio = medio + probabilidad[a] * desde_medio[a]
    alto = alto + probabilidad[a] * desde_alto[a]

print("Una hora desde el ritmo medio:", round(medio, 2))
print("Una hora desde el ritmo alto: ", round(alto, 2))
```
:::
??? Error frecuente: dar probabilidad 0,7 a mantener. Una de cada tres veces que se sortea, también sale mantener.

=== Una transición de la bicicleta || ejemplo=●○○ Bicicleta
:::cols 46 54
Es la bicicleta de la clase 19, con $\gamma=0{,}5$ y $\alpha=0{,}5$. La tabla va así:

| $\hat Q$ | usar | reparar |
|---|---|---|
| $B$ | 20 | no factible |
| $M$ | 4 | 6 |

Se usa la bicicleta buena, deja 22 y amanece mala. La transición es $(B,\text{usar},22,M)$.

Hay que corregir el 20 con lo que se ganó más lo que vale amanecer en $M$. La fila de $M$ tiene dos valores, 4 y 6. SARSA y *Q‑learning* escogen de manera distinta cuál usar.
|||
```python
import numpy as np

B, M = 0, 1
USAR, REPARAR = 0, 1
gamma = 0.5
alfa = 0.5

tabla = np.array([
    [20.0, -np.inf],
    [4.0, 6.0],
])

print("Fila de M:", tabla[M])
print("Mayor valor de la fila B:", tabla[B].max())
```

En esta clase la casilla no factible lleva $-\infty$. Así `max` y `argmax` nunca la escogen.
:::
??? En la clase 19 la misma casilla llevaba `np.nan` y se usaba `np.nanmax`. Con $-\infty$ el código queda más corto y corre más rápido.

=== SARSA usa la decisión que se va a tomar mañana || paso=7 || ejemplo=●○○ Bicicleta
$$\hat Q(s,a)\ \leftarrow\ \hat Q(s,a)+\alpha\Big[r+\gamma\,\hat Q(s',\underbrace{a'}_{\text{la del sorteo}})-\hat Q(s,a)\Big]$$

![La actualización de SARSA usa el valor de la decisión que de verdad se toma mañana](../../../diagramas/c10_sarsa.svg)

Antes de corregir, SARSA escoge la decisión siguiente $a'$ con la regla $\varepsilon$-voraz. Aquí el sorteo dio usar, una exploración, y el objetivo lleva el 4. El nombre viene de los cinco datos que necesita, $s,\ a,\ r,\ s',\ a'$.
??? **Minuto 8.** Pregunta: ¿qué objetivo se obtiene si el sorteo da reparar? $22+0{,}5\cdot 6=25$.

=== *Q‑learning* usa el mayor valor de la fila || paso=7 || ejemplo=●○○ Bicicleta
$$\hat Q(s,a)\ \leftarrow\ \hat Q(s,a)+\alpha\Big[r+\gamma\,\underbrace{\max_{a'}\hat Q(s',a')}_{\text{la mejor de la fila}}-\hat Q(s,a)\Big]$$

![La actualización de Q-learning usa el mayor valor de la fila del estado siguiente](../../../diagramas/c10_qlearning.svg)

*Q‑learning* toma el 6 sin esperar el sorteo de mañana. La casilla queda en 22,5 y con SARSA quedó en 22. Esa diferencia de 0,5 es lo que cuesta, en esta actualización, que mañana se explore.

=== La misma actualización con las dos reglas en Python || paso=7 || ejemplo=●○○ Bicicleta
:::cols 50 50
**SARSA**

```python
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

=== Frecuencia con que difieren los dos objetivos || paso=7 || ejemplo=●○○ Bicicleta
:::cols 46 54
{b} Con $\varepsilon=0{,}2$, la bicicleta mala se repara con probabilidad 0,9 y se usa con probabilidad 0,1.

| Sale en $M$ | Probabilidad | Objetivo de SARSA |
|---|---|---|
| reparar | 0,9 | $22+0{,}5\cdot 6=25$ |
| usar | 0,1 | $22+0{,}5\cdot 4=24$ |

El objetivo promedio de SARSA es
$$0{,}9\cdot 25+0{,}1\cdot 24=24{,}9$$

El de *Q‑learning* es siempre 25. Los dos coinciden cuando la decisión siguiente es la voraz, y solo se separan cuando se explora.
|||
```python
np.random.seed(2026)
epsilon = 0.2
suma = 0.0
distintos = 0
for k in range(10000):
    a2 = np.argmax(tabla[M])                 #@b
    if np.random.random() < epsilon:         #@b
        a2 = np.random.randint(2)            #@b
    sarsa_obj = 22 + gamma * tabla[M, a2]    #@d
    q_obj = 22 + gamma * tabla[M].max()      #@d
    suma = suma + sarsa_obj
    if sarsa_obj != q_obj:
        distintos = distintos + 1

print("Promedio de SARSA:", round(suma / 10000, 3))
print("Fracción en que difieren:", distintos / 10000)
```
:::
??? **Minuto 18.** Con la bicicleta la diferencia es pequeña, porque explorar cuesta poco. En la línea de empaque un sorteo malo cuesta 20 millones.

=== SARSA esperado promedia la decisión siguiente || paso=7 || ejemplo=●○○ Bicicleta
$$\text{objetivo}=r+\gamma\Big[(1-\varepsilon)\max_{a'}\hat Q(s',a')+\varepsilon\cdot\underbrace{\tfrac{1}{m}\textstyle\sum_{a'}\hat Q(s',a')}_{\text{promedio de la fila}}\Big]$$

![La actualización de SARSA esperado usa el promedio de la fila según la política épsilon-voraz](../../../diagramas/c10_esperado.svg)

La letra $m$ es el número de decisiones factibles en $s'$. El promedio de la fila es 5, y $0{,}8\cdot 6+0{,}2\cdot 5=5{,}8$. El objetivo es 24,9 cualquiera que sea el sorteo, el mismo promedio que dio SARSA en 10 000 repeticiones. Este tercer algoritmo se usa en el último ejemplo.
??? Con $\varepsilon=0$ la fórmula se reduce al máximo de la fila y coincide con *Q‑learning*.

=== Épocas, estados, decisiones y descuento de la línea || paso=1,2,3,6 || ejemplo=●●○ Línea de empaque
:::cols 46 54
Respecto a la bicicleta hay una dificultad nueva. Explorar en un estado puede costar mucho más que en otro.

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
??? Es la iteración de valor de la clase 11. Si hubiera azar, habría que promediar con las probabilidades.

=== Hora 0: los dos objetivos difieren || paso=7 || ejemplo=●●○ Línea de empaque
Dos controladores tienen la misma tabla, con $\varepsilon=0{,}3$ y $\alpha=0{,}1$. La línea está en el ritmo 3 y los dos mantienen. Ganan 6 y siguen en 3.

:::cols 38 62
| $\hat Q$ | bajar | mantener | subir |
|---|---|---|---|
| 1 | – | 40 | 45 |
| 2 | 41 | 44 | 46 |
| 3 | 44 | 46 | 15 |

La voraz ocupa el intervalo $[0;\,0{,}8)$, bajar $[0{,}8;\,0{,}9)$ y subir $[0{,}9;\,1)$. Con $U=0{,}93$ sale **subir**, una exploración.
|||
**SARSA** pone en el objetivo la decisión que salió.
$$\text{objetivo}=6+0{,}9\cdot\hat Q(3,\text{subir})=6+0{,}9\cdot 15=19{,}5$$
$$\hat Q(3,\text{mantener})=46+0{,}1\,(19{,}5-46)=43{,}35$$

***Q‑learning*** pone el máximo de la fila.
$$\text{objetivo}=6+0{,}9\max\{44;\,46;\,15\}=47{,}4$$
$$\hat Q(3,\text{mantener})=46+0{,}1\,(47{,}4-46)=46{,}14$$
:::

Una sola exploración bajó la estimación de SARSA en 2,65. La de *Q‑learning* subió 0,14, porque su objetivo supone que en el ritmo 3 mañana se mantendrá.
??? **Minuto 34.** Haga la cuenta de SARSA en el tablero y pida la de *Q‑learning* al curso.

=== Hora 1: los dos objetivos coinciden || paso=7 || ejemplo=●●○ Línea de empaque
Los dos suben desde el ritmo 3 y la línea se atasca, con $r=-20$ y $s'=1$. En el ritmo 1 la voraz es subir y ocupa el intervalo $[0;\,0{,}85)$. Con $U=0{,}40$ sale subir.

| | Objetivo | Casilla corregida |
|---|---|---|
| SARSA | $-20+0{,}9\cdot\hat Q(1,\text{subir})=-20+0{,}9\cdot 45=20{,}5$ | $\hat Q(3,\text{subir})=15+0{,}1\,(20{,}5-15)=15{,}55$ |
| *Q‑learning* | $-20+0{,}9\max\{40;\,45\}=20{,}5$ | $\hat Q(3,\text{subir})=15+0{,}1\,(20{,}5-15)=15{,}55$ |

La decisión siguiente fue la voraz y los objetivos son iguales. Después de las dos horas, la fila del ritmo 3 es $(44;\ 43{,}35;\ 15{,}55)$ con SARSA y $(44;\ 46{,}14;\ 15{,}55)$ con *Q‑learning*. En el ritmo alto, la voraz de SARSA pasa a ser bajar y la de *Q‑learning* sigue siendo mantener.

```python chico
Q_s = np.array([[-np.inf, 40, 45], [41, 44, 46], [44, 46, 15]])
Q_l = Q_s.copy()
Q_s[ALTO, MANT] += 0.1 * (6 + GAMMA * Q_s[ALTO, SUBIR] - Q_s[ALTO, MANT])      #@d
Q_l[ALTO, MANT] += 0.1 * (6 + GAMMA * Q_l[ALTO].max() - Q_l[ALTO, MANT])       #@d
Q_s[ALTO, SUBIR] += 0.1 * (-20 + GAMMA * Q_s[BAJO, SUBIR] - Q_s[ALTO, SUBIR])  #@d
Q_l[ALTO, SUBIR] += 0.1 * (-20 + GAMMA * Q_l[BAJO].max() - Q_l[ALTO, SUBIR])   #@d
print("SARSA:", Q_s[ALTO], " Q-learning:", Q_l[ALTO])
```
??? Con dos decisiones factibles, la voraz tiene probabilidad $0{,}7+0{,}15=0{,}85$ en el ritmo 1.

=== SARSA y *Q‑learning* línea por línea || paso=7 || ejemplo=●●○ Línea de empaque
```python
def elegir(Q, s, epsilon, factibles):
    if np.random.random() < epsilon:
        return factibles[s][np.random.randint(len(factibles[s]))]
    return np.argmax(Q[s])
```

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
??? **Minuto 42.** Pida que tapen la línea {d} y digan qué programa es cada uno por la posición de `a2`. Pregunta: ¿dónde aparece la pérdida de 20? Solo en el simulador.

=== Tablas aprendidas en 100 000 horas || paso=7,8 || ejemplo=●●○ Línea de empaque
:::cols 54 46
```python
HORAS = 100000
np.random.seed(1)
Q_sarsa, ret_sarsa = sarsa(HORAS, 0.3, 0.02)
np.random.seed(1)
Q_q, ret_q = q_learning(HORAS, 0.3, 0.02)
def mostrar(Q):
    for s in range(3):
        print(" ritmo", s + 1, np.round(Q[s], 2),
              "->", acciones[np.argmax(Q[s])])     #@8

print("SARSA")
mostrar(Q_sarsa)
print("Q-learning")
mostrar(Q_q)
```
|||
{8} Los dos parten de la misma semilla, el mismo simulador y los mismos $\varepsilon=0{,}3$ y $\alpha=0{,}02$.

| Ritmo | SARSA | *Q‑learning* |
|---|---|---|
| 1 | subir | subir |
| 2 | mantener | subir |
| 3 | bajar | mantener |

*Q‑learning* encontró $Q^*$ y su regla opera en el ritmo alto. La de SARSA opera en el ritmo medio.

En SARSA, las casillas de los ritmos 2 y 3 valen entre 12 y 15 puntos menos, porque incluyen el costo de seguir explorando.
:::
??? Pregunta: ¿se equivocó SARSA? La lámina siguiente muestra que aprendió la mejor regla para quien explora tres de cada diez horas.

=== Valor de las dos reglas si se sigue explorando || paso=8 || ejemplo=●●○ Línea de empaque
:::cols 44 56
Con el modelo se evalúa cada regla y se incluye la exploración. Operar en 3 con $\varepsilon=0{,}3$ cumple

$$\begin{aligned}V(3)={}&0{,}8\,(6+0{,}9\,V(3))\\&+0{,}1\,(5+0{,}9\,V(2))\\&+0{,}1\,(-20+0{,}9\,V(1))\end{aligned}$$

y otras dos ecuaciones para $V(1)$ y $V(2)$.

{8} Desde cualquier ritmo, operar en 2 vale más. SARSA aprende el valor de la política que ejecuta, con sus exploraciones, y por eso llega a esa regla.

Se dice que SARSA aprende **en política** y *Q‑learning*, **fuera de política**, porque evalúa la regla voraz mientras ejecuta otra.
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
print("Operar en 3:",
      np.round(valor_explorando(operar_en_3, 0.3), 2))    #@8
print("Operar en 2:",
      np.round(valor_explorando(operar_en_2, 0.3), 2))    #@8
```
:::
??? La función resuelve $(I-\gamma P^\pi)V=r^\pi$, como en la evaluación de una política de la clase 12. En el capítulo se comprueba que operar en 2 es el punto al que converge SARSA con $\varepsilon=0{,}3$.

=== Utilidad por hora mientras aprenden || paso=8 || ejemplo=●●○ Línea de empaque
:::cols 54 46
```python oculto alt="Utilidad media por hora en bloques de 2000 horas mientras aprenden; SARSA queda por encima de Q-learning"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.6, 4.2))
x = (np.arange(50) + 1) * 2
eje.plot(x, ret_sarsa.reshape(50, 2000).mean(axis=1), color=AZUL)
eje.plot(x, ret_q.reshape(50, 2000).mean(axis=1), color=VINO)
eje.text(60, 4.95, "SARSA", color=AZUL); eje.text(60, 3.25, "Q-learning", color=VINO)
eje.set_ylim(2.5, 5.5); eje.set_xlim(0, 100); eje.set_xlabel("Miles de horas")
eje.set_title("Millones por hora, en bloques de 2000 horas", loc="left", color=AZUL, fontsize=12)
```
|||
Cada controlador explora tres de cada diez horas mientras aprende.

```python
print("SARSA:     ",
      round(ret_sarsa.mean(), 2), "por hora,",
      round(100 * np.mean(ret_sarsa == -20), 2),
      "% de atascos")
print("Q-learning:",
      round(ret_q.mean(), 2), "por hora,",
      round(100 * np.mean(ret_q == -20), 2),
      "% de atascos")
```

*Q‑learning* pasa la mayor parte del tiempo en el ritmo alto, y allí una exploración hacia arriba atasca la línea. SARSA se queda en el medio, donde subir por error lleva al ritmo alto y no causa daño.
:::
??? **Minuto 54.** Pregunta: si después de aprender se fija $\varepsilon=0$, ¿cuál gana más por hora? *Q‑learning* gana 6 y SARSA, 5.

=== Exploración con la que cambia la regla de SARSA || paso=8 || ejemplo=●●○ Línea de empaque
:::cols 54 46
```python oculto alt="Valor desde el ritmo medio de operar en 3 y de operar en 2 según epsilon; las curvas se cruzan entre 0,15 y 0,16"
fig, eje = plt.subplots(figsize=(6.6, 4.2))
malla = np.linspace(0, 0.5, 101)
v3 = [valor_explorando(operar_en_3, e)[MEDIO] for e in malla]
v2 = [valor_explorando(operar_en_2, e)[MEDIO] for e in malla]
eje.plot(malla, v3, color=VINO); eje.plot(malla, v2, color=AZUL)
eje.axvline(0.155, color=GRIS, linestyle="--", linewidth=1)
eje.text(0.165, 57, "se cruzan entre 0,15 y 0,16", color=GRIS)
eje.text(0.5, v3[-1] + 5.2, "operar en 3", color=VINO, ha="right"); eje.text(0.5, v2[-1] + 3.6, "operar en 2", color=AZUL, ha="right")
eje.set_xlabel("Probabilidad de explorar, ε"); eje.set_ylim(20, 62); eje.set_xlim(0, 0.51)
eje.set_title("Valor desde el ritmo medio", loc="left", color=AZUL, fontsize=12)
```
|||
Sin exploración, operar en 3 vale 60 y operar en 2 vale 50. Al aumentar $\varepsilon$, el ritmo alto pierde valor más rápido, porque cada hora se atasca con probabilidad $\varepsilon/3$.

```python
for eps in [0.0, 0.1, 0.15, 0.16, 0.3]:
    v3 = valor_explorando(operar_en_3, eps)[MEDIO]
    v2 = valor_explorando(operar_en_2, eps)[MEDIO]
    print("epsilon", str(eps).ljust(4),
          "| en 3:", round(v3, 2),
          "| en 2:", round(v2, 2))
```

Con $\varepsilon\le 0{,}15$ los dos algoritmos tienden a la misma regla. Desde 0,16, SARSA prefiere el ritmo medio.
:::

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
??? **Minuto 62.** Cinco minutos en parejas. Error frecuente: corregir la casilla de bajar. Se corrige la de mantener, que es la decisión que se ejecutó.

=== Dos productos con flete común || ejemplo=●●● Ferretería
:::cols 54 46
La ferretería vende taladros y pulidoras, con espacio para 3 unidades de cada uno. Cada noche decide cuántas pedir de cada producto, y el pedido llega antes de abrir.

La demanda diaria de cada producto es 0, 1 o 2. Si se pide algo se paga un solo flete, cualquiera que sea la cantidad.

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
??? **Minuto 68.** Es la ferretería de la clase 16. Cada estudiante anota su pedido; la respuesta está en la lámina 28.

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

=== Simulador de un día de la ferretería || paso=4,5 || ejemplo=●●● Ferretería
:::cols 40 60
{5} Se sortean las dos demandas con probabilidades 0,3, 0,5 y 0,2. El inventario siguiente de cada producto es
$$s'^i=\max(s^i+a^i-D^i,\ 0)$$

{4} El retorno es el costo del día con signo menos. Suma las unidades pedidas, el flete, los sobrantes y cuatro por cada venta perdida.

Las probabilidades y los costos solo están en estas dos funciones. El administrador observa el costo del día y el inventario con que abre al siguiente.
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

=== Un día con el inventario en (0, 1) || paso=4,5,7 || ejemplo=●●● Ferretería
Día 120 000 de una corrida de *Q‑learning*, con $\varepsilon=0{,}2$. Esta es la fila del estado $(0,1)$:

| Pedido | (0,0) | (0,1) | (0,2) | (1,0) | (1,1) | (1,2) |
|---|---|---|---|---|---|---|
| $\hat Q$ | **−53,8** | −55,9 | −56,9 | −54 | −54 | −54,5 |
| **Pedido** | **(2,0)** | **(2,1)** | **(2,2)** | **(3,0)** | **(3,1)** | **(3,2)** |
| $\hat Q$ | −54,1 | −53,9 | −54 | −54,6 | −54,1 | −54,3 |

{b} Se explora si $U<0{,}2$. Sale $U=0{,}47$ y se toma la voraz, no pedir nada.

{c} Llega un cliente por un taladro y ninguno por una pulidora. Se pierde una venta y sobra una pulidora:
$$r=-(4\cdot 1+1\cdot 1)=-5$$

El inventario cierra en $(0,1)$, el mismo estado. El valor de mañana sale de esta misma fila.
??? Los valores son negativos porque son costos. El mayor es el menos negativo. La tabla viene redondeada a un decimal, como en el capítulo.

=== Los tres objetivos del día || paso=7 || ejemplo=●●● Ferretería
:::cols 50 50
{d} ***Q‑learning*** toma el máximo de la fila.
$$-5+0{,}9\cdot(-53{,}8)=-53{,}42$$

**SARSA** sortea la decisión de mañana. Explora y sale el pedido $(0,2)$, que vale $-56{,}9$.
$$-5+0{,}9\cdot(-56{,}9)=-56{,}21$$

**SARSA esperado** combina el máximo con el promedio de la fila, $-654{,}1/12=-54{,}508$.
$$0{,}8\cdot(-53{,}8)+0{,}2\cdot(-54{,}508)=-53{,}942$$
$$-5+0{,}9\cdot(-53{,}942)=-53{,}548$$

El de SARSA es el más bajo porque mañana se explora un pedido malo.
|||
```python
fila = np.array([-53.8, -55.9, -56.9, -54.0,
                 -54.0, -54.5, -54.1, -53.9,
                 -54.0, -54.6, -54.1, -54.3])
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

La casilla se ha corregido 4666 veces y el paso es $1/4667^{0{,}7}=0{,}0027$. Los tres objetivos la mueven menos de una centésima.
:::
??? **Minuto 76.** Pregunta: ¿cuál de los tres objetivos cambia si mañana el sorteo es otro? Solo el de SARSA.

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
:::cols 54 46
```python oculto alt="Valor medio de la política voraz de los tres algoritmos cada 10 000 días, frente a la política óptima y a la política base"
# Modelo exacto: solo para juzgar, el algoritmo no lo recibe
P_dos = np.zeros((16, 16, 16)); r_dos = np.full((16, 16), -np.inf); prob_d = [0.3, 0.5, 0.2]
for s in range(16):
    for a in factibles_dos[s]:
        r_dos[s, a] = 0.0
        y1, y2 = pares[s][0] + pares[a][0], pares[s][1] + pares[a][1]
        pedido = sum(pares[a])
        for d1 in range(3):
            for d2 in range(3):
                p = prob_d[d1] * prob_d[d2]
                c = pedido + (3 if pedido > 0 else 0) + max(y1 - d1, 0) + 4 * max(d1 - y1, 0) + max(y2 - d2, 0) + 4 * max(d2 - y2, 0)
                r_dos[s, a] -= p * c
                P_dos[s, a, 4 * max(y1 - d1, 0) + max(y2 - d2, 0)] += p
def valor_exacto(regla):
    P = np.array([P_dos[s, regla[s]] for s in range(16)]); r = np.array([r_dos[s, regla[s]] for s in range(16)])
    return np.linalg.solve(np.eye(16) - GAMMA * P, r)
V_dos = np.zeros(16)
for k in range(2000):
    V_dos = (r_dos + GAMMA * P_dos @ V_dos).max(axis=1)
regla_optima = (r_dos + GAMMA * P_dos @ V_dos).argmax(axis=1)
regla_base = [(12 if pares[s][0] == 0 else 0) + (3 if pares[s][1] == 0 else 0) for s in range(16)]
np.random.seed(2026)
metodos = ["sarsa", "esperado", "q"]
nombres = {"sarsa": "SARSA", "esperado": "SARSA esperado", "q": "Q-learning"}
curvas, finales = {}, {}
for m in metodos:
    curvas[m], finales[m] = [], []
    for rep in range(3):
        Q, copias = aprender(m, 300000)
        curvas[m].append([valor_exacto(c.argmax(axis=1)).mean() for c in copias]); finales[m].append(Q)
fig, eje = plt.subplots(figsize=(6.6, 4.4))
x = (np.arange(30) + 1) * 10
for m, c in zip(metodos, [AZUL, VERDE, VINO]):
    eje.plot(x, np.mean(curvas[m], axis=0), color=c, label=nombres[m], linewidth=1.8)
eje.axhline(V_dos.mean(), color=GRIS, linestyle="--", linewidth=1); eje.text(300, V_dos.mean() + 0.2, "política óptima", color=GRIS, ha="right")
base = valor_exacto(regla_base).mean()
eje.axhline(base, color=DORADO, linestyle=":", linewidth=1.6); eje.text(300, base + 0.2, "pedir 3 de lo que se agota", color=DORADO, ha="right")
eje.set_ylim(-61.5, -51.5); eje.set_xlim(0, 305); eje.set_xlabel("Miles de días"); eje.legend(loc="lower right", bbox_to_anchor=(1, 0.17), frameon=False)
eje.set_title("Valor medio de la política voraz", loc="left", color=AZUL, fontsize=12)
```
|||
Cada curva promedia tres repeticiones. El modelo se usa solo para calcular el valor exacto de cada política, como en la clase 12.

```python
print("Óptima:         ", round(V_dos.mean(), 2))
print("Pedir 3 de lo que se agota:",
      round(base, 2))
for m in metodos:
    final = np.mean(curvas[m], axis=0)[-1]
    print(nombres[m].ljust(15), round(final, 2))
```

Los tres terminan cerca de la óptima y superan la regla base de la clase 16. *Q‑learning* avanza más despacio, porque el máximo escoge las casillas poco corregidas, que siguen cerca del 0 inicial.
:::
??? El bloque que calcula el valor exacto no se muestra porque usa el modelo. El código completo está en el capítulo 10.

=== Pedidos aprendidos y pedidos óptimos || paso=8 || ejemplo=●●● Ferretería
:::cols 56 44
```python
Q_final = finales["sarsa"][0]
print("SARSA, primera repetición (pedido por estado)")
print("taladros    pulidoras: 0       1       2       3")
diferencias = 0
for i in range(4):
    renglon = ""
    for j in range(4):
        s = 4 * i + j
        a = np.argmax(Q_final[s])                 #@8
        renglon = renglon + str(pares[a]) + "  "
        if a != regla_optima[s]:
            diferencias = diferencias + 1
    print("   ", i, "              ", renglon)
print("Estados con un pedido distinto del óptimo:",
      diferencias)
```
|||
{8} La política óptima solo pide en tres estados.

| Inventario | Pedido óptimo |
|---|---|
| $(0,0)$ | $(2,2)$ |
| $(0,3)$ | $(2,0)$ |
| $(3,0)$ | $(0,2)$ |
| los demás | $(0,0)$ |

Con $(0,1)$ conviene no pedir. Con probabilidad 0,7 la pulidora también se agota ese día, y los dos productos se piden con un solo flete.

SARSA no pide en $(0,3)$ ni en $(3,0)$. Allí no pedir vale −55,20 y el pedido óptimo, −55,00, así que el error cuesta poco.
:::
??? Compare con el pedido que cada estudiante anotó en la lámina 21. En (0, 1), no pedir vale −55,60 y pedir (2, 0) vale −56,51, según la tabla exacta.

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
| {4} {5} | Simulador | una transición dada | sin azar, atasco de −20 | demandas aleatorias |
| {6} | Descuento | 0,5 | 0,9 | 0,9 |
| {7} | SARSA | objetivo 24 | `Q[s2, a2]` | `Q[s2, a2]` |
| {7} | *Q‑learning* | objetivo 25 | `Q[s2].max()` | `Q[s2].max()` |
| {8} | Solución | una casilla corregida | medio y alto | casi la óptima con ambos |

Los dos necesitan transiciones que pasen muchas veces por cada par, y entregan una tabla $\hat Q$. SARSA necesita además la decisión siguiente. Dejan de servir cuando la tabla tiene demasiadas casillas para visitarlas todas.

El máximo de *Q‑learning* tiende a escoger la casilla que quedó alta por azar. En la próxima clase se mide ese sesgo y se corrige con dos tablas.
