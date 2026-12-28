numero: 19
titulo: Q-learning
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 19. *Q‑learning* || tipo=portada
Modelos de decisión en el tiempo · Semana 10, primera clase

Al terminar, usted aplica *Q‑learning* a mano a una lista de transiciones observadas, lo escribe en Python y escoge la exploración y el tamaño del paso.

=== El problema: cuándo retirar la herramienta de corte || ejemplo=Herramienta
:::cols 50 50
Una herramienta de corte está nueva (N), usada (U) o gastada (G). Cada mañana el jefe de taller decide si la usa o la retira.

Usarla un día deja 10 si está nueva, 8 si está usada y 3 si está gastada. Si se rompe, se daña la pieza y se pierden 20. Retirarla no deja nada y termina la vida de esa herramienta.

El jefe de taller no conoce las probabilidades de desgaste ni de rotura. Solo tiene el registro de lo que ha pasado.

¿Con qué desgaste la retiraría usted?
|||
Registro de tres herramientas que se usaron hasta que se rompieron. Junto a cada estado está el **retorno**, lo que se ganó ese día.

| Herramienta | Estado y retorno de cada día |
|---|---|
| 1 | N 10, N 10, U 8, U 8, G −17 |
| 2 | N 10, U 8, G 3, G −17 |
| 3 | N 10, N 10, N 10, U 8, U 8, U −12 |
:::

Escriba también cuántas herramientas cree que hay que gastar para aprender la regla correcta, y cuántas para conocer su valor con un error menor que 1.
??? **Minuto 0.** Cada estudiante anota tres respuestas: el desgaste y los dos números de herramientas. Se retoman en la lámina 29. El registro es el de la clase 17.

=== Valor de usar la herramienta hasta que se rompa || ejemplo=Herramienta
:::cols 46 54
Un peso que llega mañana vale 0,9 de uno que llega hoy, así que $\gamma=0{,}9$. La herramienta 2 dejó

$$10+0{,}9\cdot 8+0{,}9^2\cdot 3+0{,}9^3\cdot(-17)=7{,}237$$

El promedio de las tres es 19,50. Es una estimación de lo que vale esta regla. Estimar un valor con el promedio de lo observado se llama método de Monte Carlo.

Con tres estados y dos decisiones hay $2^3=8$ reglas. Probar cada una con muchas herramientas sale costoso.

*Q‑learning* corrige una tabla después de cada día y de ella sale la regla, sin evaluar las ocho por separado.
|||
```python
registro = [[10, 10, 8, 8, -17],
            [10, 8, 3, -17],
            [10, 10, 10, 8, 8, -12]]

suma = 0.0
for retornos in registro:
    G0 = 0.0
    descuento = 1.0
    for retorno in retornos:
        G0 = G0 + descuento * retorno
        descuento = 0.9 * descuento
    print("Retorno acumulado:", round(G0, 4))
    suma = suma + G0

print("Promedio:", round(suma / 3, 4))
```
:::
??? Pregunta: ¿qué regla siguió el jefe de taller en estas tres herramientas? Siempre «usar», también en G. Por eso el registro no dice nada sobre retirar.

=== Una bicicleta que se usa o se repara || ejemplo=●○○ Bicicleta
![La bicicleta con sus estados buena y mala y las transiciones de usar y reparar](../../../diagramas/c05_bicicleta.svg)

Una tienda alquila una bicicleta. Cada semana la encuentra buena o mala y decide qué hacer. Usar la buena deja 22 mil pesos, y a la semana siguiente amanece mala con probabilidad 0,5. Usar la mala deja mil y sigue mala. Reparar la mala cuesta 8 mil, toma la semana y la deja buena.

No hay fecha final, y un peso de la próxima semana vale la mitad de uno de hoy. ¿Repararía usted la bicicleta mala?

Las flechas del diagrama llevan las probabilidades. Quien no conoce el diagrama solo observa cada semana una **transición** $(s,a,r,s')$, es decir, el estado, la decisión, el retorno y el estado siguiente. Por ejemplo, $(B,\text{usar},22,M)$.
??? **Minuto 6.** Pregunta: con una sola transición $(B, \text{usar}, 22, M)$, ¿se puede saber que la probabilidad de amanecer mala es 0,5? El ejemplo muestra que no hace falta estimarla.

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
estados = ["B", "M"]                    #@2
USAR, REPARAR = 0, 1                    #@3
acciones = ["usar", "reparar"]          #@3
gamma = 0.5                             #@6

r = np.array([[22.0, np.nan],           #@4
              [1.0, -8.0]])             #@4
P_usar = np.array([[0.5, 0.5],          #@5
                   [0.0, 1.0]])         #@5
P_reparar = np.array([[1.0, 0.0],       # no factible
                      [1.0, 0.0]])      #@5
P = [P_usar, P_reparar]

print("r(M, reparar) =", r[M, REPARAR])
print("P(B | M, reparar) =", P[REPARAR][M, B])
```
:::
??? La casilla no factible lleva `np.nan`. Su fila en `P_reparar` se llena para completar la matriz y nunca se usa. No hay un `T` porque el problema no termina.

=== El simulador conoce el modelo y el algoritmo no || paso=4,5 || ejemplo=●○○ Bicicleta
:::cols 46 54
Para practicar se necesita algo que haga de bicicleta. Esa parte del programa es el **simulador**. El algoritmo es la parte que aprende a decidir.

| | Simulador | Algoritmo |
|---|---|---|
| Matrices $P$ | sí | no |
| Tabla $r(s,a)$ | sí | no |
| $s,\ a,\ r,\ s'$ de hoy | sí | sí |

{4} El simulador busca el retorno en la tabla. {5} Con un número al azar entre 0 y 1 sortea el estado siguiente.

El algoritmo solo recibe los dos valores de `return`. En una tienda real, esos dos valores se conocen al terminar la semana.
|||
```python
def simulador_bici(s, a):
    retorno = r[s, a]                          #@4
    siguiente = M                              #@5
    if np.random.random() < P[a][s, B]:        #@5
        siguiente = B                          #@5
    return retorno, siguiente

np.random.seed(1)
s = B
for semana in range(4):
    a = USAR
    retorno, s2 = simulador_bici(s, a)
    print("Se observa:", estados[s], acciones[a],
          retorno, estados[s2])
    s = s2
```
:::
??? Insista en la separación: todo lo que está arriba de `return` desaparece cuando se trabaja con una máquina real.

=== Valor exacto de la bicicleta || paso=6,8 || ejemplo=●○○ Bicicleta
:::cols 50 50
Con el modelo se calcula cuánto vale cada estado si siempre se decide bien. Se escribe $V^*(s)$ y es el retorno de hoy más 0,5 veces el valor promedio del estado siguiente. Es la **ecuación de Bellman**:

$$V^*(B)=22+0{,}5\,[0{,}5\,V^*(B)+0{,}5\,V^*(M)]$$
$$V^*(M)=\max\{\underbrace{1+0{,}5\,V^*(M)}_{\text{usar}},\ \underbrace{-8+0{,}5\,V^*(B)}_{\text{reparar}}\}$$

Si en $M$ se repara, la segunda se reemplaza en la primera y queda $V^*(B)=20+0{,}375\,V^*(B)$. Entonces

$$V^*(B)=\frac{20}{0{,}625}=32,\qquad V^*(M)=-8+16=8$$

{8} Usar la mala vale $1+0{,}5\cdot 8=5$, menos que 8. La **política** óptima, la regla que dice qué hacer en cada estado, es usar la buena y reparar la mala.
|||
```python
V = np.zeros(2)
for vuelta in range(60):
    buena = r[B, USAR] + gamma * P_usar[B] @ V
    usar = r[M, USAR] + gamma * P_usar[M] @ V
    reparar = (r[M, REPARAR]
               + gamma * P_reparar[M] @ V)
    V = np.array([buena, max(usar, reparar)])

print("V*(B) y V*(M):", np.round(V, 4))
print("En M: usar", round(usar, 4),
      "| reparar", round(reparar, 4))          #@8
```

El código empieza en cero y repite la ecuación hasta que los números dejan de cambiar. `P_usar[B] @ V` es el promedio $\sum_{s'}P(s'\mid s,a)V(s')$. Este método se llama iteración de valor.
:::
??? **Minuto 14.** Este cálculo usa `r` y `P`. Sirve de referencia para juzgar lo que aprende el algoritmo, que no los recibe.

=== Por qué se aprende $Q$ en lugar de $V$ || ejemplo=●○○ Bicicleta
![Con la tabla V* hace falta el modelo para decidir; con la tabla Q* basta mirar la fila del estado](../../../diagramas/c10_tablas.svg)

$Q^*(s,a)$ es el valor de tomar hoy la decisión $a$ en el estado $s$ y decidir bien desde la próxima semana.

Quien solo tiene $V^*(B)=32$ y $V^*(M)=8$ debe calcular $1+0{,}5\cdot 8=5$ y $-8+0{,}5\cdot 32=8$ para decidir en $M$. Esas cuentas usan los retornos y las transiciones, que el algoritmo no conoce.

La tabla $Q^*$ ya trae el 5 y el 8 en la fila de $M$, y basta escoger el mayor. Por eso se aprende una tabla de $Q$.

=== Una actualización de *Q‑learning* || paso=7 || ejemplo=●○○ Bicicleta
$$\hat Q(s,a)\ \leftarrow\ \hat Q(s,a)+\alpha\Big[\underbrace{r+\gamma\max_{a'}\hat Q(s',a')}_{\text{objetivo}}-\hat Q(s,a)\Big]$$

![La actualización de Q-learning usa el mayor valor de la fila del estado siguiente](../../../diagramas/c10_qlearning.svg)

$\hat Q$ es la estimación de $Q^*$ que guarda el algoritmo. Suponga que ya va en $\hat Q(B,\text{usar})=20$, $\hat Q(M,\text{usar})=4$ y $\hat Q(M,\text{reparar})=6$. El objetivo es lo que se ganó hoy más el mejor valor que la tabla da al estado siguiente. El tamaño del paso $\alpha$ dice qué fracción del camino se avanza. Con $\alpha=0{,}5$, la casilla avanza la mitad entre 20 y 25.
??? **Minuto 20.** Pregunta: ¿qué parte de la fórmula de TD(0) cambió? El valor $\hat V(s')$ se reemplazó por el máximo de la fila de $s'$.

=== Cuatro actualizaciones desde una tabla en ceros || paso=7 || ejemplo=●○○ Bicicleta
:::cols 47 53
Cuatro semanas observadas, con $\alpha=0{,}5$. {a} La tabla empieza en cero.

$(B,\text{usar},22,M)$. {d} $22+0{,}5\cdot 0=22$
$$\hat Q(B,\text{usar})=0+0{,}5\,(22-0)=11$$

$(M,\text{usar},1,M)$. {d} $1+0{,}5\cdot 0=1$
$$\hat Q(M,\text{usar})=0+0{,}5\,(1-0)=0{,}5$$

$(M,\text{reparar},-8,B)$. {d} $-8+0{,}5\cdot 11=-2{,}5$
$$\hat Q(M,\text{reparar})=0+0{,}5\,(-2{,}5-0)=-1{,}25$$

$(B,\text{usar},22,B)$. {d} $22+0{,}5\cdot 11=27{,}5$
$$\hat Q(B,\text{usar})=11+0{,}5\,(27{,}5-11)=19{,}25$$
|||
```python
Q = np.array([[0.0, np.nan], [0.0, 0.0]])             #@a
observadas = [(B, USAR, 22, M),
              (M, USAR, 1, M),
              (M, REPARAR, -8, B),
              (B, USAR, 22, B)]
alfa = 0.5
for s, a, retorno, s2 in observadas:
    mejor = np.nanmax(Q[s2])                          #@d
    objetivo = retorno + gamma * mejor                #@d
    Q[s, a] = Q[s, a] + alfa * (objetivo - Q[s, a])   #@e
    print(estados[s], acciones[a].ljust(7),
          "objetivo", objetivo, "-> Q =", Q[s, a])
```

`np.nanmax` da el mayor valor de la fila sin contar la casilla no factible. {e} Cada transición cambia una sola casilla.
:::
??? Error frecuente: usar en la tercera actualización el valor 0 de $\hat Q(B,\text{usar})$. La primera semana ya lo cambió a 11.

=== Política de la bicicleta después de 5000 semanas || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 44 56
Después de cuatro semanas la tabla prefiere usar la mala, porque $0{,}5>-1{,}25$. Es la decisión equivocada, y si se dejara de probar «reparar» no se corregiría.

Aquí se decide al azar en $M$ durante 5000 semanas, con $\alpha=0{,}02$.

| | $\hat Q$ | $Q^*$ |
|---|---|---|
| $B$, usar | 31,04 | 32 |
| $M$, usar | 4,63 | 5 |
| $M$, reparar | 7,17 | 8 |

{8} En $M$ el mayor valor es el de reparar. El algoritmo llegó a esa regla sin recibir la probabilidad 0,5 ni la tabla de retornos.
|||
```python
np.random.seed(2026)
Q = np.array([[0.0, np.nan], [0.0, 0.0]])             #@a
s = B
for semana in range(5000):
    a = USAR
    if s == M:
        a = np.random.randint(2)                      #@b
    retorno, s2 = simulador_bici(s, a)                #@c
    objetivo = retorno + gamma * np.nanmax(Q[s2])     #@d
    Q[s, a] = Q[s, a] + 0.02 * (objetivo - Q[s, a])   #@e
    s = s2                                            #@f

print(np.round(Q, 2))
print("Bicicleta mala:", acciones[np.nanargmax(Q[M])])   #@8
```

{b} Escoger. {c} Observar. {d} Objetivo. {e} Corregir. {f} Pasar al estado siguiente.
:::
??? **Minuto 28.** Pida que señalen la única línea en que el algoritmo se comunica con el simulador. Es la {c}.

=== Épocas, estados, decisiones y descuento de la herramienta || paso=1,2,3,6 || ejemplo=●●○ Herramienta
:::cols 46 54
Es la herramienta del problema inicial. Respecto a la bicicleta hay dos dificultades nuevas. La vida de la herramienta termina, y el retorno de usarla depende de si se rompe ese día.

{1} Días de vida $t=0,1,2,\dots$, hasta que se rompe o se retira. El código los recorrerá con `while s != R`.

{2} $\mathcal S=\{N,U,G\}$, más el estado terminal $R$, rota o retirada.

{3} En los tres estados, $\mathcal A(s)=\{\text{usar},\text{retirar}\}$.

{6} $\gamma=0{,}9$.

{a} La tabla tiene una fila para $R$ que se queda en cero. Así, el máximo en el estado terminal vale 0 y el código no necesita un caso aparte.
|||
```python
N, U, G, R = 0, 1, 2, 3                  #@2
estados = ["N", "U", "G", "R"]           #@2

USAR, RETIRAR = 0, 1                     #@3
acciones = ["usar", "retirar"]           #@3

GAMMA = 0.9                              #@6

Q = np.zeros((4, 2))                     #@a

print("Filas y columnas:", Q.shape)
print("Valor del estado terminal:", max(Q[R]))
```
:::
??? Error frecuente: numerar los días de forma continua entre herramientas. Cada herramienta es un episodio y empieza otra vez en N.

=== Retornos y transiciones que usa el simulador || paso=4,5 || ejemplo=●●○ Herramienta
:::cols 47 53
El jefe de taller no conoce estos números. Se escriben para construir el simulador.

{5} Si se usa, una nueva amanece nueva o usada con probabilidad 0,5. Una usada sigue usada con 0,5, pasa a gastada con 0,4 y se rompe con 0,1. Una gastada sigue igual con 0,4 y se rompe con 0,6.
$$P^{\text{usar}}=\ \begin{array}{c|cccc} & N&U&G&R\\ \hline N&0{,}5&0{,}5&0&0\\ U&0&0{,}5&0{,}4&0{,}1\\ G&0&0&0{,}4&0{,}6\end{array}$$

{4} La utilidad es 10, 8 o 3, y se restan 20 si se rompe:
$$r(U,\text{usar})=8-0{,}1\cdot 20=6$$
$$r(G,\text{usar})=3-0{,}6\cdot 20=-9$$

Retirar lleva a $R$ con retorno 0.
|||
```python
utilidad = np.array([10.0, 8.0, 3.0])    #@4
P_usar = np.array([
    [0.5, 0.5, 0.0, 0.0],                #@5
    [0.0, 0.5, 0.4, 0.1],                #@5
    [0.0, 0.0, 0.4, 0.6],                #@5
])

for s in range(3):
    esperado = utilidad[s] - 20 * P_usar[s, R]       #@4
    print("Retorno esperado de usar en",
          estados[s], "=", round(esperado, 2))
```

El promedio de un día con la herramienta gastada es negativo. El algoritmo nunca recibe ese −9; solo observa retornos de 3 y de −17.
:::
??? Pregunta: ¿por qué $r(N,\text{usar})=10$ sin descuento por rotura? Porque la fila N tiene probabilidad 0 de llegar a R.

=== Simulador de un día con la herramienta || paso=4,5 || ejemplo=●●○ Herramienta
:::cols 44 56
{5} El sorteo compara un número $U'$ entre 0 y 1 con las probabilidades acumuladas de la fila.

| Desde | Sorteo | Amanece |
|---|---|---|
| $N$ | $U'<0{,}5$ | $N$ |
| | $U'\ge 0{,}5$ | $U$ |
| $U$ | $U'<0{,}5$ | $U$ |
| | $0{,}5\le U'<0{,}9$ | $G$ |
| | $U'\ge 0{,}9$ | $R$ |
| $G$ | $U'<0{,}4$ | $G$ |
| | $U'\ge 0{,}4$ | $R$ |

{4} El retorno es el **realizado** ese día. En $G$ se observa 3 o −17, nunca el promedio −9.
|||
```python
def simulador(s, a):
    if a == RETIRAR:
        return 0.0, R
    u = np.random.random()                 #@5
    acumulada = 0.0
    for s2 in range(4):                    #@5
        acumulada = acumulada + P_usar[s, s2]    #@5
        if u < acumulada:                  #@5
            break                          #@5
    retorno = utilidad[s]                  #@4
    if s2 == R:                            #@4
        retorno = retorno - 20             #@4
    return retorno, s2

np.random.seed(3)
for dia in range(4):
    retorno, s2 = simulador(G, USAR)
    print("G usar", retorno, estados[s2])
```
:::
??? `break` detiene el ciclo y `s2` conserva el estado sorteado. **Minuto 38.**

=== Valores exactos para juzgar lo aprendido || paso=8 || ejemplo=●●○ Herramienta
:::cols 46 54
El algoritmo no usa esta cuenta. Se resuelve de $G$ hacia $N$, porque la herramienta nunca rejuvenece.

**Regla óptima.** Usar en $G$ pierde 9 en promedio y nunca lleva a algo mejor, así que se retira y $V^*(G)=0$.
$$V^*(U)=6+0{,}45\,V^*(U)=\tfrac{6}{0{,}55}=10{,}91$$
$$V^*(N)=\tfrac{10\,+\,0{,}45\cdot 10{,}91}{0{,}55}=27{,}11$$

**Usar hasta que se rompa.** No se retira en $G$.
$$V(G)=-9+0{,}36\,V(G)=\tfrac{-9}{0{,}64}=-14{,}06$$
$$V(U)=\tfrac{6\,-\,0{,}36\cdot 14{,}06}{0{,}55}=1{,}70$$
$$V(N)=\tfrac{10\,+\,0{,}45\cdot 1{,}70}{0{,}55}=19{,}58$$

{8} Conviene retirar la gastada y usar las otras dos.
|||
```python chico
Q_opt = np.zeros((4, 2))            # retirar vale 0
V_romper = np.zeros(4)
for vuelta in range(300):
    for s in range(3):
        futuro = 0.0
        futuro_romper = 0.0
        for s2 in range(4):
            futuro += P_usar[s, s2] * max(Q_opt[s2])
            futuro_romper += P_usar[s, s2] * V_romper[s2]
        hoy = utilidad[s] - 20 * P_usar[s, R]
        Q_opt[s, USAR] = hoy + GAMMA * futuro
        V_romper[s] = hoy + GAMMA * futuro_romper

for s in range(3):
    print(estados[s], "Q*(usar)", round(Q_opt[s, USAR], 2),
          "->", acciones[np.argmax(Q_opt[s])])            #@8
print("Usar hasta que se rompa:", round(V_romper[N], 2))
```

`max` corresponde a la regla óptima. La otra regla siempre usa.
:::
??? **Minuto 44.** El 0,45 es $0{,}9\cdot 0{,}5$ y el 0,36 es $0{,}9\cdot 0{,}4$. En un taller real esta lámina no existe, porque nadie conoce `P_usar`.

=== Decisión $\varepsilon$-voraz || paso=7 || ejemplo=●●○ Herramienta
:::cols 46 54
{b} La decisión **voraz** es la de mayor $\hat Q$ en la fila. Con probabilidad $\varepsilon$ se sortea entre todas para seguir probando.

Con $\varepsilon=0{,}2$ y dos decisiones,

$$P(\text{voraz})=0{,}8+\frac{0{,}2}{2}=0{,}9$$
$$P(\text{la otra})=\frac{0{,}2}{2}=0{,}1$$

A mano basta un número $U_t$. Si $U_t<0{,}9$ se toma la voraz y, si no, la otra. En un empate, la voraz es usar, porque `argmax` devuelve la primera posición.

La función solo lee la fila del estado. No necesita el modelo.
|||
```python
def elegir(Q, s, epsilon):
    if np.random.random() < epsilon:      #@b
        return np.random.randint(2)       #@b
    return np.argmax(Q[s])                #@b

ejemplo = np.zeros((4, 2))
ejemplo[G, USAR] = -8.5

np.random.seed(1)
veces_usar = 0
for k in range(10000):
    if elegir(ejemplo, G, 0.2) == USAR:
        veces_usar = veces_usar + 1

print("Voraz en G:", acciones[np.argmax(ejemplo[G])])
print("Fracción que usa:", veces_usar / 10000)
```
:::
??? Pregunta: ¿por qué la fracción es cercana a 0,1 y no a 0,2? La mitad de las veces que se explora sale otra vez la voraz.

=== Primera herramienta a mano || paso=7 || ejemplo=●●○ Herramienta
Con $\alpha=0{,}5$, $\varepsilon=0{,}2$ y la tabla en cero. $U_t$ sortea la decisión y $U'_t$, el estado siguiente.

| $t$ | $s$ | Voraz | $U_t$ | $a$ | $U'_t$ | $s'$ | $r$ | Objetivo | Casilla corregida |
|---|---|---|---|---|---|---|---|---|---|
| 0 | $N$ | usar | 0,35 | usar | 0,62 | $U$ | 10 | $10+0{,}9\cdot 0=10$ | $\hat Q(N,\text{usar})=0+0{,}5\,(10-0)=5$ |
| 1 | $U$ | usar | 0,71 | usar | 0,55 | $G$ | 8 | $8+0{,}9\cdot 0=8$ | $\hat Q(U,\text{usar})=0+0{,}5\,(8-0)=4$ |
| 2 | $G$ | usar | 0,12 | usar | 0,83 | $R$ | −17 | $-17+0{,}9\cdot 0=-17$ | $\hat Q(G,\text{usar})=0+0{,}5\,(-17-0)=-8{,}5$ |

Los objetivos de los dos primeros días solo contienen el retorno del día, porque la fila del estado siguiente todavía está en cero.

La herramienta se rompió estando gastada y la casilla $\hat Q(G,\text{usar})$ quedó en $-8{,}5$. Retirar en $G$ sigue en 0, que es mayor. Con una sola herramienta, la decisión voraz en $G$ ya es retirar.
??? **Minuto 48.** Los sorteos hacen las veces del taller. En la columna de $s'$ se usa la tabla de la lámina 14.

=== Segunda herramienta a mano || paso=7 || ejemplo=●●○ Herramienta
La tabla empieza con lo que dejó la primera: $\hat Q(N,\text{usar})=5$, $\hat Q(U,\text{usar})=4$, $\hat Q(G,\text{usar})=-8{,}5$ y retirar en 0.

| $t$ | $s$ | $U_t$ | $a$ | $U'_t$ | $s'$ | $r$ | Objetivo | Casilla corregida |
|---|---|---|---|---|---|---|---|---|
| 0 | $N$ | 0,48 | usar | 0,27 | $N$ | 10 | $10+0{,}9\cdot 5=14{,}5$ | $\hat Q(N,\text{usar})=5+0{,}5\,(14{,}5-5)=9{,}75$ |
| 1 | $N$ | 0,66 | usar | 0,91 | $U$ | 10 | $10+0{,}9\cdot 4=13{,}6$ | $\hat Q(N,\text{usar})=9{,}75+0{,}5\,(13{,}6-9{,}75)=11{,}675$ |
| 2 | $U$ | 0,20 | usar | 0,31 | $U$ | 8 | $8+0{,}9\cdot 4=11{,}6$ | $\hat Q(U,\text{usar})=4+0{,}5\,(11{,}6-4)=7{,}8$ |
| 3 | $U$ | 0,57 | usar | 0,64 | $G$ | 8 | $8+0{,}9\cdot 0=8$ | $\hat Q(U,\text{usar})=7{,}8+0{,}5\,(8-7{,}8)=7{,}9$ |
| 4 | $G$ | 0,75 | retirar | – | $R$ | 0 | $0+0{,}9\cdot 0=0$ | $\hat Q(G,\text{retirar})=0+0{,}5\,(0-0)=0$ |

El día 3 el máximo de la fila de $G$ es $\max\{-8{,}5;\ 0\}=0$, el valor de retirar. El objetivo supone que mañana se tomará la mejor decisión de la tabla, sin mirar qué se hizo después.

=== Las ocho actualizaciones en código || paso=7 || ejemplo=●●○ Herramienta
:::cols 42 58
El registro de las dos herramientas tiene ocho transiciones. El ciclo las recorre y no llama al simulador ni usa `P_usar`.

| $s$ | $\hat Q(s,\text{usar})$ | $Q^*(s,\text{usar})$ |
|---|---|---|
| $N$ | 11,675 | 27,107 |
| $U$ | 7,9 | 10,909 |
| $G$ | −8,5 | −9 |

La decisión voraz ya es la óptima en los tres estados. Los valores de $N$ y $U$ siguen lejos de $Q^*$, porque los retornos de los días futuros apenas empiezan a pasar de una fila a otra.
|||
```python chico
dias = [(N, USAR, 10, U), (U, USAR, 8, G), (G, USAR, -17, R),
        (N, USAR, 10, N), (N, USAR, 10, U), (U, USAR, 8, U),
        (U, USAR, 8, G), (G, RETIRAR, 0, R)]

Q = np.zeros((4, 2))                                  #@a
for s, a, retorno, s2 in dias:
    objetivo = retorno + GAMMA * max(Q[s2])           #@d
    Q[s, a] = Q[s, a] + 0.5 * (objetivo - Q[s, a])    #@e
    print(estados[s], acciones[a].ljust(7), "objetivo",
          str(round(objetivo, 3)).rjust(5),
          "-> Q =", round(Q[s, a], 3))
print(Q)
```
:::
??? Este código sirve para un registro histórico. Cualquier archivo con cuatro columnas, estado, decisión, retorno y estado siguiente, se procesa igual.

=== *Q‑learning*: del algoritmo a la función || paso=7 || ejemplo=●●○ Herramienta
:::cols 42 58
{a} Iniciar $\hat Q$ en cero.

Para cada herramienta, que empieza en $N$, repetir hasta llegar a $R$:

{b} Escoger $a$ con la regla $\varepsilon$-voraz.

{c} Ejecutar $a$ y observar $r$ y $s'$.

{d} Calcular $r+\gamma\max_{a'}\hat Q(s',a')$.

{e} Corregir $\hat Q(s,a)$ una fracción $\alpha$.

{f} Pasar a $s'$.

La función recibe el número de herramientas, $\varepsilon$ y $\alpha$. No recibe probabilidades ni retornos. `historia` guarda los valores de usar al final de cada herramienta, para ver cómo cambian.
|||
```python
def q_learning(herramientas, epsilon, alfa):
    Q = np.zeros((4, 2))                           #@a
    historia = np.zeros((herramientas, 3))
    for k in range(herramientas):
        s = N
        while s != R:
            a = elegir(Q, s, epsilon)              #@b
            retorno, s2 = simulador(s, a)          #@c
            objetivo = retorno + GAMMA * max(Q[s2])     #@d
            Q[s, a] += alfa * (objetivo - Q[s, a])      #@e
            s = s2                                 #@f
        historia[k] = Q[:3, USAR]
    return Q, historia
```
:::
??? **Minuto 58.** Pida que tapen la línea {c} y digan qué se escribiría en su lugar en un taller real: leer del registro del día el retorno y el estado en que amaneció.

=== Tabla aprendida con 5000 herramientas || paso=7,8 || ejemplo=●●○ Herramienta
:::cols 52 48
```python
np.random.seed(2026)
Q, historia = q_learning(5000, 0.2, 0.1)

print("     usar    Q*(usar)  retirar  voraz")
for s in range(3):
    print(estados[s],
          str(round(Q[s, USAR], 2)).rjust(8),
          str(round(Q_opt[s, USAR], 2)).rjust(9),
          str(round(Q[s, RETIRAR], 2)).rjust(8),
          "  ", acciones[np.argmax(Q[s])])        #@8
```
|||
{8} La regla que sale de la tabla es la óptima. Se usa la herramienta nueva o usada y se retira la gastada.

Los valores quedan cerca de $Q^*$, con errores de 2,09 en $N$, 2,45 en $U$ y 1,76 en $G$. Con $\alpha=0{,}1$ fijo la tabla no se estabiliza, porque cada día mueve la casilla una décima parte de la distancia al objetivo. Eso se corrige en el tercer ejemplo.

Para decidir solo importa cuál valor de la fila es mayor. En $N$ usar supera a retirar por 25, así que un error de 2 no cambia la decisión.
:::

=== Ejercicio: una tercera herramienta || ejemplo=●●○ Herramienta
:::cols 46 54
La tabla va en $\hat Q(N,\text{usar})=11{,}675$, $\hat Q(U,\text{usar})=7{,}9$ y $\hat Q(G,\text{usar})=-8{,}5$, con retirar en 0. La tercera herramienta dejó dos transiciones:

$$(N,\text{usar},10,U)\qquad (U,\text{usar},-12,R)$$

1. Calcule las dos actualizaciones con $\alpha=0{,}5$.
2. ¿Cuál es ahora la decisión voraz en $U$? ¿Es la óptima?
3. Repita la segunda actualización con $\alpha=0{,}1$.
|||
<details>
<summary>Respuesta (tecla R)</summary>

$$\hat Q(N,\text{usar})=11{,}675+0{,}5\,(17{,}11-11{,}675)=14{,}3925$$
$$\hat Q(U,\text{usar})=7{,}9+0{,}5\,(-12-7{,}9)=-2{,}05$$

La voraz en $U$ pasa a ser retirar, que no es la óptima. Con $\alpha=0{,}1$ queda en 5,91 y se sigue usando.

```python
Q3 = Q.copy()
Q3[:3, USAR] = [11.675, 7.9, -8.5]
for s, a, retorno, s2 in [(N, USAR, 10, U),
                          (U, USAR, -12, R)]:
    objetivo = retorno + GAMMA * max(Q3[s2])       #@d
    Q3[s, a] += 0.5 * (objetivo - Q3[s, a])        #@e
    print(estados[s], "objetivo", round(objetivo, 3),
          "-> Q =", round(Q3[s, a], 4))
print("Con 0.1:", round(7.9 + 0.1 * (-12 - 7.9), 2))
```

</details>
:::
??? **Minuto 66.** Cinco minutos en parejas. El objetivo de la primera es $10+0{,}9\cdot 7{,}9=17{,}11$, con el valor de $U$ antes de la rotura.

=== Cambios de decisión con un paso de 0,5 || paso=7 || ejemplo=●●● Exploración y paso
:::cols 46 54
Es la misma herramienta con una dificultad nueva, escoger $\alpha$ y $\varepsilon$. Los dos se fijan antes de aprender.

```python
np.random.seed(2026)
Q, hist = q_learning(1000, 0.2, 0.5)
cambios = 0
for k in range(1, 1000):
    antes = hist[k - 1, U] >= 0
    ahora = hist[k, U] >= 0
    if antes != ahora:
        cambios = cambios + 1
print("Cambios de decisión en U:", cambios)
```

Retirar siempre vale 0. Cuando la curva baja de cero, la decisión voraz en $U$ es retirar, como en el ejercicio.
|||
```python oculto alt="Valor estimado de usar en el estado U con paso 0,5 durante 200 herramientas; cruza el cero varias veces"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.6, 4.1))
x = np.arange(1, 201); y = hist[:200, U]
eje.plot(x, y, color=AZUL, linewidth=1.3)
eje.axhline(0, color=GRIS, linewidth=1)
eje.fill_between(x, y, 0, where=y < 0, color=VINO, alpha=0.35, interpolate=True)
eje.text(203, 0.4, "usar", color=AZUL, va="bottom"); eje.text(203, -0.6, "retirar", color=VINO, va="top")
eje.set_xlim(0, 200); eje.set_xlabel("Herramientas")
eje.set_title("Estimación de $Q$(U, usar) con paso 0,5", loc="left", color=AZUL, fontsize=12)
```
:::
??? **Minuto 70.** La gráfica muestra las primeras 200 herramientas. Pregunta: si se detiene el aprendizaje en una herramienta cualquiera, ¿qué regla se entrega? Depende de lo que pasó con la última.

=== Peso de cada objetivo según el tamaño del paso || paso=7 || ejemplo=●●● Exploración y paso
![El peso de cada objetivo en la estimación con paso 1/n y con paso constante 0,5](../../../diagramas/c10_pasos.svg)

Una casilla empieza en 0 y recibe los objetivos 10, 20 y 12. La letra $n$ cuenta las veces que se ha corregido esa casilla.

| | Primera | Segunda | Tercera |
|---|---|---|---|
| $\alpha_n=1/n$ | $0+1\,(10-0)=10$ | $10+\frac12\,(20-10)=15$ | $15+\frac13\,(12-15)=14$ |
| $\alpha=0{,}5$ | $0+0{,}5\,(10-0)=5$ | $5+0{,}5\,(20-5)=12{,}5$ | $12{,}5+0{,}5\,(12-12{,}5)=12{,}25$ |

Con $1/n$ la estimación es el promedio de todos los objetivos y cada vez se mueve menos. El paso constante da más peso a lo reciente y nunca deja de moverse.
??? Pregunta: ¿cuál conviene si los primeros objetivos se calcularon con una tabla casi en cero? Uno que los olvide, pero que también vaya disminuyendo. De ahí sale $1/n^{0{,}8}$.

=== Paso decreciente con el número de visitas || paso=7 || ejemplo=●●● Exploración y paso
:::cols 40 60
{e} El paso de cada casilla depende de cuántas veces se ha corregido,
$$\alpha_n=\frac{1}{n(s,a)^{w}}$$
Con $w=1$ se promedian todos los objetivos. Con $w=0{,}8$ los primeros pierden peso más rápido.

{b} `epsilon` trae un valor por herramienta, para poder bajarlo.

`ganado` acumula el valor descontado que recibe el taller mientras se aprende. El resto de la función no cambia.

*Q‑learning* converge a $Q^*$ si cada par se prueba infinitas veces y los pasos disminuyen a un ritmo adecuado. Los dos valores de $w$ lo cumplen.
|||
```python chico
def q_learning_visitas(herramientas, epsilon, w):
    Q = np.zeros((4, 2))
    visitas = np.zeros((4, 2))
    historia = np.zeros((herramientas, 3))
    ganado = np.zeros(herramientas)
    for k in range(herramientas):
        s = N
        descuento = 1.0
        while s != R:
            a = elegir(Q, s, epsilon[k])                  #@b
            retorno, s2 = simulador(s, a)
            ganado[k] += descuento * retorno
            descuento = descuento * GAMMA
            objetivo = retorno + GAMMA * max(Q[s2])
            visitas[s, a] += 1                            #@e
            alfa = 1 / visitas[s, a] ** w                 #@e
            Q[s, a] += alfa * (objetivo - Q[s, a])
            s = s2
        historia[k] = Q[:3, USAR]
    return Q, visitas, historia, ganado

np.random.seed(2026)
sale = q_learning_visitas(5000, np.full(5000, 0.2), 0.8)
print("Usar en N, U y G:", np.round(sale[0][:3, USAR], 2))
```
:::
??? Con las mismas 5000 herramientas, el error en N baja de 2,09 a 0,01. La casilla (G, usar) solo se corrigió 281 veces, porque en G casi siempre se retira. Las condiciones exactas del teorema de Watkins y Dayan están en el capítulo 10.

=== Comparación de tres reglas para el paso || paso=7,8 || ejemplo=●●● Exploración y paso
:::cols 53 47
```python chico
nombres = ["0,1 fijo", "1/n", "1/n^0,8"]
curvas = np.zeros((3, 20, 3000))
eps = np.full(3000, 0.2)
np.random.seed(2026)
for rep in range(20):
    Q, h = q_learning(3000, 0.2, 0.1)
    curvas[0, rep] = h[:, N]
    Q, visitas, h, g = q_learning_visitas(3000, eps, 1.0)     #@e
    curvas[1, rep] = h[:, N]
    Q, visitas, h, g = q_learning_visitas(3000, eps, 0.8)     #@e
    curvas[2, rep] = h[:, N]

for j in range(3):
    final = curvas[j, :, -1]
    print(nombres[j], "| media", round(final.mean(), 2),
          "| desviación", round(final.std(), 2))
```

La salida resume 20 repeticiones de 3000 herramientas. La regla $1/n^{0{,}8}$ da la media más cercana a 27,11 y la dispersión menor.
|||
```python oculto alt="Promedio de la estimación de Q(N, usar) en 20 repeticiones con paso 1/n, 1/n elevado a 0,8 y 0,1 fijo"
fig, eje = plt.subplots(figsize=(6.2, 4.0))
x = np.arange(1, 3001)
for j, c in enumerate([VINO, DORADO, AZUL]):
    eje.plot(x, curvas[j].mean(axis=0), color=c)
    eje.fill_between(x, np.percentile(curvas[j], 25, axis=0), np.percentile(curvas[j], 75, axis=0), color=c, alpha=0.15, linewidth=0)
eje.axhline(Q_opt[N, USAR], color=GRIS, linestyle="--", linewidth=1)
eje.text(1.1, Q_opt[N, USAR] + 0.5, "valor exacto 27,11", color=GRIS)
eje.text(9, 6.5, "0,1 fijo", color=VINO); eje.text(34, 19.2, "$1/n$", color=DORADO, fontsize=13); eje.text(3.6, 22.5, "$1/n^{0,8}$", color=AZUL, ha="right", fontsize=13)
eje.set_xscale("log"); eje.set_xticks([1, 10, 100, 1000], ["1", "10", "100", "1000"]); eje.set_xlabel("Herramientas"); eje.set_ylim(0, 31)
eje.set_title("Promedio y mitad central de $Q$(N, usar)", loc="left", color=AZUL, fontsize=12)
```

Con $1/n$ la media queda baja, porque los primeros objetivos, calculados con una tabla casi en cero, pesan igual que los últimos. El paso fijo tiene la mayor dispersión.
:::

=== Efecto de la exploración || paso=7,8 || ejemplo=●●● Exploración y paso
:::cols 53 47
```python chico
np.random.seed(2026)
print("epsilon  regla óptima  ganado  Q(N, usar)")
for eps in [0.0, 0.05, 0.2, 0.5, 1.0]:                  #@b
    aciertos = 0
    ganancia = 0.0
    valor = 0.0
    for rep in range(50):
        Q, visitas, h, ganado = q_learning_visitas(
            1000, np.full(1000, eps), 0.8)
        regla = [np.argmax(Q[s]) for s in range(3)]
        if regla == [USAR, USAR, RETIRAR]:               #@8
            aciertos += 1                                #@8
        ganancia += ganado.mean() / 50
        valor += Q[N, USAR] / 50
    print(str(eps).ljust(8), str(aciertos).rjust(4), "de 50",
          str(round(ganancia, 2)).rjust(9),
          str(round(valor, 2)).rjust(9))
```
|||
Cada fila repite 50 veces el aprendizaje con 1000 herramientas.

{b} Sin exploración, si una herramienta usada se rompe pronto, $\hat Q(U,\text{usar})$ queda negativa. Desde entonces se retira siempre en $U$ y la casilla no vuelve a corregirse. Pasó en 10 de las 50 repeticiones.

Con $\varepsilon=1$ se decide siempre al azar. El taller gana mucho menos, y aun así la tabla se acerca a 27,11, porque el objetivo usa el máximo de la fila y no la decisión que se tomó después.

Con $\varepsilon=0{,}05$ se aprende la regla óptima y se pierde poco mientras tanto.
:::
??? **Minuto 82.** La propiedad de la última fila se llama aprendizaje fuera de política. SARSA no la tiene y se estudia en la clase 20.

=== Exploración que disminuye con el tiempo || paso=7 || ejemplo=●●● Exploración y paso
:::cols 50 50
{b} Lo usual es explorar mucho al comienzo, cuando la tabla está casi vacía, y poco al final. Aquí $\varepsilon_k=\max\{0{,}05;\ 1-k/500\}$ baja de 1 a 0,05.

```python chico
fija = np.full(1000, 0.2)
baja = np.zeros(1000)
for k in range(1000):
    baja[k] = max(0.05, 1 - k / 500)               #@b

np.random.seed(2026)
gan_fija = np.zeros(1000)
gan_baja = np.zeros(1000)
for rep in range(50):
    sale = q_learning_visitas(1000, fija, 0.8)
    gan_fija += sale[3] / 50
    sale = q_learning_visitas(1000, baja, 0.8)
    gan_baja += sale[3] / 50

print("Primeras 500:", round(gan_fija[:500].mean(), 2),
      "y", round(gan_baja[:500].mean(), 2))
print("Últimas 500: ", round(gan_fija[500:].mean(), 2),
      "y", round(gan_baja[500:].mean(), 2))
```
|||
```python oculto alt="Valor promedio ganado por herramienta en bloques de 50, con exploración fija de 0,2 y con exploración que baja de 1 a 0,05"
fig, eje = plt.subplots(figsize=(6.2, 4.0))
x = np.arange(20) * 50 + 25
eje.plot(x, gan_fija.reshape(20, 50).mean(axis=1), color=DORADO, marker="o", markersize=4)
eje.plot(x, gan_baja.reshape(20, 50).mean(axis=1), color=AZUL, marker="o", markersize=4)
eje.axhline(Q_opt[N, USAR], color=GRIS, linestyle="--", linewidth=1); eje.text(20, Q_opt[N, USAR] + 0.6, "regla óptima sin explorar 27,11", color=GRIS)
eje.text(60, 22.4, "0,2 fija", color=DORADO); eje.text(290, 13.0, "baja de 1 a 0,05", color=AZUL)
eje.set_xlabel("Herramientas"); eje.set_ylim(0, 31); eje.set_xlim(0, 1000)
eje.set_title("Valor ganado por herramienta", loc="left", color=AZUL, fontsize=12)
```

La exploración decreciente cuesta más al comienzo y menos después. Al terminar de aprender se usa solo la parte voraz de la tabla, con $\varepsilon=0$.
:::

=== Cuándo retirar la herramienta y cuántas se gastan en aprenderlo || paso=8 || ejemplo=Herramienta
:::cols 57 43
```python chico
epsilon = np.full(3000, 0.2)
np.random.seed(2026)
desde_regla = []
desde_valor = []
for rep in range(50):
    h = q_learning_visitas(3000, epsilon, 0.8)[2]
    ultima_mala = 0
    ultima_lejos = 0
    for k in range(3000):
        regla_ok = h[k, N] >= 0 and h[k, U] >= 0 and h[k, G] < 0
        if not regla_ok:                                    #@8
            ultima_mala = k + 1                             #@8
        if abs(h[k, N] - Q_opt[N, USAR]) >= 1:              #@8
            ultima_lejos = k + 1                            #@8
    desde_regla.append(ultima_mala + 1)
    desde_valor.append(ultima_lejos + 1)

print("Regla óptima desde la herramienta",
      np.median(desde_regla))
print("Error menor que 1 desde la herramienta",
      np.median(desde_valor))
```
|||
{8} La herramienta se retira cuando amanece gastada. Desde una nueva, esa regla vale 27,11; usarla hasta que se rompa vale 19,58.

Se repitió 50 veces el aprendizaje y se buscó desde qué herramienta la tabla acierta sin volver a fallar. Las dos cifras son medianas.

La regla queda aprendida desde la herramienta 3, porque una gastada casi siempre da un mal retorno en los primeros intentos. Para conocer el valor con un error menor que 1 hacen falta unas 600.

Compare las tres cifras con las que escribió al comienzo.
:::
??? **Minuto 86.** Los valores 27,11 y 19,58 se calcularon en la lámina 15. El promedio de las tres herramientas del registro había dado 19,50.

=== De las transiciones observadas a la política || paso=1,2,3,4,5,6,7,8
| | | Bicicleta | Herramienta | Exploración y paso |
|---|---|---|---|---|
| {2} | Estado | condición | desgaste, con final $R$ | desgaste, con final $R$ |
| {3} | Decisión | usar, reparar | usar, retirar | usar, retirar |
| {4} | Retorno | fijo por casilla | depende de si se rompe | depende de si se rompe |
| {5} | Transición | la sortea el simulador | la sortea el simulador | la sortea el simulador |
| {6} | Descuento | 0,5 | 0,9 | 0,9 |
| {7} | Algoritmo | $\alpha=0{,}02$, azar en $M$ | $\alpha=0{,}1$, $\varepsilon=0{,}2$ | $\alpha=1/n^{0{,}8}$, $\varepsilon$ fijo o decreciente |
| {8} | Solución | reparar la mala | retirar en $G$ | retirar en $G$, con menos error |

*Q‑learning* necesita transiciones $(s,a,r,s')$ que pasen muchas veces por cada par, y entrega una tabla de la que se lee la política. Deja de servir cuando hay tantos pares que no se alcanzan a visitar, o cuando probar una mala decisión cuesta demasiado.

En la próxima clase se estudia una línea de empaque en la que explorar es peligroso. SARSA y *Q‑learning* aprenden allí políticas distintas.
