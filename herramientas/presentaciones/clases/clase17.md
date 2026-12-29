numero: 17
titulo: Evaluación y control Monte Carlo
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 17. Evaluación y control Monte Carlo || tipo=portada
Modelos de decisión en el tiempo · Semana 9, primera clase

Al terminar, usted estima el valor de una política con un registro de episodios, sin conocer las probabilidades, y usa esas estimaciones para escoger una política mejor.

=== El problema: cuándo retirar una herramienta de corte || ejemplo=Herramienta
:::cols 50 50
Una herramienta de corte está nueva (N), usada (U) o gastada (G). Cada día de uso deja una utilidad de 10, 8 o 3, según su estado. Si se rompe durante el día, se pierden además 20. Retirarla deja 0, y ahí termina.

Al comenzar cada día, el jefe de taller decide si la usa o la retira. No sabe con qué probabilidad se desgasta o se rompe. Hoy usa cada herramienta hasta que se rompe, y tiene el registro de tres de ellas.

Un retorno de mañana cuenta como 0,9 veces el de hoy, un descuento $\gamma=0{,}9$ por día.

¿Retiraría usted la herramienta al llegar a usada, al llegar a gastada o nunca?
|||
| Herramienta | Estado de cada día | Retorno de cada día | Suma |
|---|---|---|---|
| 1 | N, N, U, U, G | 10, 10, 8, 8, −17 | 19 |
| 2 | N, U, G, G | 10, 8, 3, −17 | 4 |
| 3 | N, N, N, U, U, U | 10, 10, 10, 8, 8, −12 | 34 |

En el último día de cada fila la herramienta se rompió. Las tres dejaron en promedio $(19+4+34)/3=19$ con la regla actual, sin aplicar descuento.
:::
??? **Minuto 0.** Cada estudiante escribe su regla antes de avanzar. Se compara en la lámina 18. Pregunta: ¿por qué el último retorno de la herramienta 3 es −12 y no −17? Porque estaba usada, $8-20=-12$.

=== Lo que usa el simulador y lo que ve el algoritmo
| | Elemento | Simulador | Algoritmo | En Python |
|---|---|---|---|---|
| {1} | Época $t$ | avanza un día | cuenta los días | un ciclo |
| {2} | Estado $s_t$ | lo produce | lo observa | un índice |
| {3} | Decisión $a_t$ | la recibe | la escoge | `politica[estado]` |
| {4} | Retorno $r_{t+1}$ | lo calcula | lo observa | lo que devuelve `paso` |
| {5} | Probabilidades $P(s'\mid s,a)$ | las usa en el sorteo | no las conoce | solo dentro de `paso` |
| {6} | Descuento $\gamma$ | no lo usa | lo usa | `gamma` |

Una **política** es una regla que asigna una decisión a cada estado. Su **valor** en un estado es lo que se recibe en promedio desde ahí hasta el final. Los métodos **Monte Carlo** estiman ese promedio con lo que se observa en muchas repeticiones, llamadas **episodios**.

El simulador reemplaza al taller. En la clase se escribe en una función aparte, que recibe el estado y la decisión y devuelve el retorno y el estado siguiente. El algoritmo trabaja solo con esos cuatro datos.

=== Una bicicleta que se usa hasta que se retira || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 52 48
Una tienda alquila una bicicleta y anota, cada semana, en qué condición amanece y cuánto deja. Quiere estimar cuánto vale una bicicleta buena y cuánto una mala.

{1} Las semanas $t=0,1,2,\dots$, hasta que se retira. Ahí termina el episodio.

{2} Los estados son buena (B) y mala (M), y el final.

{3} La única decisión es usarla.

{4} Deja 22 mil pesos si está buena y 6 mil si está mala.

{5} La buena amanece buena o mala. La mala amanece mala o se retira. La tienda no conoce las probabilidades.

{6} Con $\gamma=0{,}5$, un peso de la próxima semana cuenta como medio peso de hoy.
|||
La tienda registró dos bicicletas:

| Episodio | Estados | Retornos |
|---|---|---|
| 1 | B, B, M | 22, 22, 6 |
| 2 | B, M, M | 22, 6, 6 |

El episodio 1 dejó en total, con descuento,
$$22+0{,}5\cdot 22+0{,}25\cdot 6=34{,}5$$

El valor de una bicicleta buena es el promedio de esos totales sobre muchos episodios que empiezan en B.
:::
??? **Minuto 8.** Pregunta: con estos dos episodios, ¿qué número daría para el valor de una bicicleta mala? Anote dos o tres respuestas en el tablero.

=== Simulador de la bicicleta y un tercer episodio || paso=2,4,5 || ejemplo=●○○ Bicicleta
:::cols 42 58
{2} Los estados son B, M y el final.

{4} El retorno de la semana es 22 o 6.

{5} Las probabilidades están solo en el simulador. La buena amanece mala con probabilidad 0,5, y la mala se retira con probabilidad 0,5.

{a} El algoritmo pide un paso, anota lo que recibe y sigue desde el estado nuevo.

Cada línea de la salida tiene el estado, el retorno y el estado siguiente. El tercer episodio es B, B, B, M, con retornos 22, 22, 22 y 6.
|||
```python chico
import numpy as np

B, M, FIN = 0, 1, 2                             #@2
nombres = ["B", "M", "fin"]                     #@2
def paso_bicicleta(estado):       # simulador
    u = np.random.random()
    if estado == B and u < 0.5:                 #@5
        return 22.0, B                          #@4
    if estado == B:                             #@5
        return 22.0, M                          #@4
    if u < 0.5:                                 #@5
        return 6.0, M                           #@4
    return 6.0, FIN                             #@4

np.random.seed(49)
estado = B
while estado != FIN:                            #@a
    retorno, siguiente = paso_bicicleta(estado) #@a
    print(nombres[estado], retorno, nombres[siguiente])
    estado = siguiente                          #@a
```
:::

=== Retornos acumulados del primer episodio || paso=6,7 || ejemplo=●○○ Bicicleta
:::cols 12 76 12
|||
![El episodio 1 y sus retornos acumulados, calculados del final al comienzo](../../../diagramas/c09_episodio.svg)
|||
:::
:::cols 48 52
{b} El retorno acumulado cumple $G_t=r_{t+1}+\gamma\,G_{t+1}$.

El ciclo va de la última semana a la primera, porque cada $G_t$ necesita el siguiente. Después del final no se recibe nada, $G_3=0$.

En el código, `retornos[t]` es $r_{t+1}$, el retorno que se observa después de decidir en $t$.
|||
```python chico
gamma = 0.5                          #@6
retornos = [22.0, 22.0, 6.0]
G = [0.0, 0.0, 0.0, 0.0]

for t in [2, 1, 0]:                  #@b
    G[t] = (retornos[t]              #@b
            + gamma * G[t + 1])      #@b
    print("G", t, "=", G[t])
```
:::

=== Promedio de los retornos de primera visita || paso=7 || ejemplo=●○○ Bicicleta
:::cols 6 88 6
|||
![Retornos de primera visita de los episodios 1 y 2 y su promedio](../../../diagramas/c09_evaluacion.svg)
|||
:::
:::cols 60 40
Con **primera visita**, cada episodio aporta un solo retorno por estado, el de la primera vez que se pasa por él.

En el episodio 2, la bicicleta mala dejó $G_1=6+0{,}5\cdot 6=9$ y la buena, $G_0=22+0{,}5\cdot 9=26{,}5$. El promedio con dos episodios es 30,5 para la buena y 7,5 para la mala.

El episodio 3 se agrega enseguida sin volver a sumar los anteriores. Los valores exactos del diagrama se calculan después, con las probabilidades del simulador.
|||
```python chico
G_B = [34.5, 26.5]
G_M = [6.0, 9.0]

print("V(B) =", sum(G_B) / 2)
print("V(M) =", sum(G_M) / 2)
```
:::

=== Actualización del promedio con tres episodios || paso=7 || ejemplo=●○○ Bicicleta
:::cols 50 50
Al llegar un retorno $G$ al estado $s$, el promedio se actualiza sin guardar los anteriores:

{c} se cuenta, $N(s)\leftarrow N(s)+1$;

{d} se corrige la estimación con una fracción del error,
$$\hat V(s)\leftarrow \hat V(s)+\frac{1}{N(s)}\big[G-\hat V(s)\big]$$

| Ep. | $s$ | $G$ | {c} $N$ | $\hat V$ antes | Error | {d} $\hat V$ |
|---|---|---|---|---|---|---|
| 1 | B | 34,5 | 1 | 0 | 34,5 | 34,5 |
| 1 | M | 6 | 1 | 0 | 6 | 6 |
| 2 | B | 26,5 | 2 | 34,5 | −8 | 30,5 |
| 2 | M | 9 | 2 | 6 | 3 | 7,5 |
| 3 | B | 39,25 | 3 | 30,5 | 8,75 | 33,417 |
| 3 | M | 6 | 3 | 7,5 | −1,5 | 7 |
|||
Cada fila de la tabla es una vuelta del ciclo.

```python chico
registro = [(1, B, 34.5), (1, M, 6.0),
            (2, B, 26.5), (2, M, 9.0),
            (3, B, 39.25), (3, M, 6.0)]
V = np.zeros(2)
N = np.zeros(2)

for episodio, s, G in registro:
    N[s] = N[s] + 1                    #@c
    error = G - V[s]                   #@d
    V[s] = V[s] + error / N[s]         #@d
    print(episodio, nombres[s], "G", G,
          "| error", round(error, 3),
          "| V", round(V[s], 3))
```
:::
??? **Minuto 20.** Pida que calculen la fila del episodio 3 antes de mostrar la salida: $30{,}5+8{,}75/3=33{,}417$. El episodio 3 es B, B, B, M y su $G_0$ es $22+11+5{,}5+0{,}75=39{,}25$.

=== Comparación con el valor exacto de la bicicleta || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 44 56
Con las probabilidades, que la tienda no tiene, el valor de un estado es el retorno de la semana más $\gamma$ por el valor promedio de la semana siguiente.
$$V(M)=6+0{,}5\,[\,0{,}5\,V(M)+0{,}5\cdot 0\,]$$
$$0{,}75\,V(M)=6\ \Rightarrow\ V(M)=8$$
$$V(B)=22+0{,}5\,[\,0{,}5\,V(B)+0{,}5\cdot 8\,]$$
$$0{,}75\,V(B)=24\ \Rightarrow\ V(B)=32$$

Con tres episodios se obtuvo 33,417 y 7. El código promedia el retorno acumulado de más episodios que empiezan en B.

`peso` vale $1,\gamma,\gamma^2,\dots$
|||
```python chico
def retorno_desde(estado):
    G = 0.0
    peso = 1.0
    while estado != FIN:
        retorno, estado = paso_bicicleta(estado)
        G = G + peso * retorno
        peso = peso * gamma
    return G

np.random.seed(1)
V_B = 0.0
for n in range(1, 10001):
    G = retorno_desde(B)
    V_B = V_B + (G - V_B) / n                   #@d
    if n in [10, 100, 1000, 10000]:
        print(n, "episodios: V(B) =", round(V_B, 3))
```
:::

La estimación se acerca a 32 a medida que hay más episodios. {8} Para la tienda, una bicicleta buena vale unos 32 mil pesos y una mala, 8 mil.

=== Épocas, estados, decisiones y descuento de la herramienta || paso=1,2,3,6 || ejemplo=●●○ Herramienta
:::cols 46 54
Respecto a la bicicleta hay dos dificultades nuevas, un retorno que puede ser negativo y una decisión.

{1} Los días de vida de una herramienta, $t=0,1,2,\dots$, hasta que se rompe o se retira. En el código será un ciclo que termina en R.

{2} $\mathcal S=\{\text N,\text U,\text G\}$ y el estado terminal R, rota o retirada.

{3} $\mathcal A(s)=\{\text{usar},\text{retirar}\}$. Una política se guarda como una lista con la decisión de cada estado.

{6} $\gamma=0{,}9$ por día. Un retorno de mañana cuenta como 0,9 veces el de hoy.
|||
```python
nombres = ["N", "U", "G", "R"]             #@2
NUEVA, USADA, GASTADA, R = 0, 1, 2, 3      #@2

USAR, RETIRAR = 0, 1                       #@3
usar_siempre = [USAR, USAR, USAR]          #@3
retirar_en_G = [USAR, USAR, RETIRAR]       #@3
retirar_en_U = [USAR, RETIRAR, RETIRAR]    #@3

gamma = 0.9                                #@6

print("Con la regla actual, en G se decide",
      usar_siempre[GASTADA])
print("Con retirar_en_G se decide",
      retirar_en_G[GASTADA])
```
:::
??? **Minuto 28.** N es la herramienta nueva y $N(s)$ es el contador de retornos. En el código el contador se llama `N` y el estado, `NUEVA`.

=== Simulador de la herramienta || paso=4,5 || ejemplo=●●○ Herramienta
:::cols 46 54
Estas son las reglas del taller, que el jefe no conoce.

{5} Al usarla, el estado siguiente sale de
$$P^{\text{usar}}=\ \begin{array}{c|cccc} & \text N&\text U&\text G&\text R\\ \hline \text N&0{,}5&0{,}5&0&0\\ \text U&0&0{,}5&0{,}4&0{,}1\\ \text G&0&0&0{,}4&0{,}6\end{array}$$

Retirarla lleva a R con probabilidad 1.

{4} El retorno realizado es la utilidad del día, menos 20 si se rompió. Retirar deja 0.

`np.random.choice(4, p=...)` sortea un número entre 0 y 3 con las probabilidades de la fila.
|||
```python chico
utilidad = [10.0, 8.0, 3.0]
P_usar = np.array([[0.5, 0.5, 0.0, 0.0],        #@5
                   [0.0, 0.5, 0.4, 0.1],        #@5
                   [0.0, 0.0, 0.4, 0.6]])       #@5

def paso_herramienta(estado, decision):   # simulador
    if decision == RETIRAR:
        return 0.0, R                           #@4
    siguiente = np.random.choice(4, p=P_usar[estado])  #@5
    retorno = utilidad[estado]                  #@4
    if siguiente == R:                          #@4
        retorno = retorno - 20                  #@4
    return retorno, siguiente

np.random.seed(5)
for k in range(4):
    retorno, siguiente = paso_herramienta(GASTADA, USAR)
    print("G y usar: retorno", retorno,
          "| amanece", nombres[siguiente])
```
:::
??? Error frecuente: devolver el retorno esperado, $3-0{,}6\cdot 20=-9$. El taller nunca anota −9 en un día; anota 3 o −17.

=== Generación de un episodio con una política || paso=3,7 || ejemplo=●●○ Herramienta
:::cols 44 56
**Datos.** Una política y un estado inicial.

{a} Mientras la herramienta no esté en R, escoger la decisión de la política y observar un paso.

{b} Anotar el estado y el retorno, en ese orden, y pasar al estado siguiente.

El resultado son dos listas de la misma longitud. La posición $t$ guarda $s_t$ y $r_{t+1}$, como las filas del registro del jefe.

La función no menciona `P_usar`. Si en lugar del simulador hubiera un taller, el resto del código sería igual.
|||
```python
def generar_episodio(politica, estado):
    estados = []
    retornos = []
    while estado != R:                            #@a
        decision = politica[estado]               #@a
        retorno, siguiente = paso_herramienta(    #@a
            estado, decision)                     #@a
        estados.append(estado)                    #@b
        retornos.append(retorno)                  #@b
        estado = siguiente                        #@b
    return estados, retornos

np.random.seed(17)
estados, retornos = generar_episodio(
    usar_siempre, NUEVA)
print("Estados: ", estados)
print("Retornos:", retornos)
```
:::

=== Retornos acumulados de las tres herramientas || paso=6,7 || ejemplo=●●○ Herramienta
:::cols 50 50
{c} La cuenta empieza en el último día y retrocede. Para la herramienta 1, con estados N, N, U, U, G y $G_5=0$:

| $t$ | $s_t$ | $r_{t+1}+0{,}9\,G_{t+1}$ | $G_t$ |
|---|---|---|---|
| 4 | G | $-17+0{,}9\cdot 0$ | **−17** |
| 3 | U | $8+0{,}9\cdot(-17)$ | −7,3 |
| 2 | U | $8+0{,}9\cdot(-7{,}3)$ | **1,43** |
| 1 | N | $10+0{,}9\cdot 1{,}43$ | 11,287 |
| 0 | N | $10+0{,}9\cdot 11{,}287$ | **20,1583** |

En negrita está el retorno de la primera visita a cada estado. En la herramienta 2 (N, U, G, G) son 7,237, −3,07 y −12,3. En la 3 (N, N, N, U, U, U) son 31,0949 y 5,48, y no hay retorno de G.
|||
```python
def retornos_acumulados(retornos, gamma):
    T = len(retornos)
    G = np.zeros(T + 1)
    for t in range(T - 1, -1, -1):              #@c
        G[t] = retornos[t] + gamma * G[t + 1]   #@c
    return G[:T]

retornos_1 = [10, 10, 8, 8, -17]
retornos_2 = [10, 8, 3, -17]
retornos_3 = [10, 10, 10, 8, 8, -12]

for retornos in [retornos_1, retornos_2,
                 retornos_3]:
    G = retornos_acumulados(retornos, gamma)
    print(np.round(G, 4))
```
:::
??? **Minuto 38.** Deje que calculen las dos primeras filas y después la herramienta 2 completa: −17, $3+0{,}9(-17)=-12{,}3$, $8+0{,}9(-12{,}3)=-3{,}07$ y $10+0{,}9(-3{,}07)=7{,}237$. `G[:T]` quita la última posición, que solo sirve para empezar la cuenta.

=== Evaluación Monte Carlo: del algoritmo a la función || paso=7
:::cols 40 60
**Datos.** Una lista de episodios, cada uno con sus estados y retornos. No recibe las probabilidades ni los retornos esperados.

{c} Calcular los $G_t$ del episodio, desde el final.

{d} Recorrer el episodio desde $t=0$. Con primera visita se salta un estado que ya apareció en ese episodio.

{e} Contar el retorno, $N(s)\leftarrow N(s)+1$.

{f} Actualizar el promedio,
$$\hat V(s)\leftarrow\hat V(s)+\tfrac{1}{N(s)}\big[G_t-\hat V(s)\big]$$

Con `primera=False` entran todas las visitas. Es el método de **cada visita**.
|||
```python chico
def evaluar_mc(episodios, primera, mostrar=False):
    V = np.zeros(3)
    N = np.zeros(3)
    historia = []
    for k in range(len(episodios)):
        estados, retornos = episodios[k]
        G = retornos_acumulados(retornos, gamma)       #@c
        visitado = [False, False, False]
        for t in range(len(estados)):                  #@d
            s = estados[t]                             #@d
            if primera and visitado[s]:                #@d
                continue                               #@d
            visitado[s] = True                         #@d
            N[s] = N[s] + 1                            #@e
            V[s] = V[s] + (G[t] - V[s]) / N[s]         #@f
            if mostrar:
                print(k + 1, t, nombres[s],
                      f"{G[t]:9.4f} {N[s]:3.0f} {V[s]:9.4f}")
        historia.append(V.copy())
    return V, N, historia
```
:::
??? **Minuto 46.** `f"{G[t]:9.4f}"` escribe el número en 9 espacios con 4 decimales, para que las columnas queden alineadas. `continue` pasa a la visita siguiente sin actualizar.

=== Primera visita con las tres herramientas || paso=7 || ejemplo=●●○ Herramienta
:::cols 60 40
| Ep. | $s$ | $G$ | <span style="white-space:nowrap">{e} $N$</span> | {f} Actualización de $\hat V(s)$ | $\hat V(s)$ |
|---|---|---|---|---|---|
| 1 | N | 20,1583 | 1 | $0+(20{,}1583-0)$ | 20,1583 |
| 1 | U | 1,43 | 1 | $0+(1{,}43-0)$ | 1,43 |
| 1 | G | −17 | 1 | $0+(-17-0)$ | −17 |
| 2 | N | 7,237 | 2 | $20{,}1583+\frac12(7{,}237-20{,}1583)$ | 13,6976 |
| 2 | U | −3,07 | 2 | $1{,}43+\frac12(-3{,}07-1{,}43)$ | −0,82 |
| 2 | G | −12,3 | 2 | $-17+\frac12(-12{,}3+17)$ | −14,65 |
| 3 | N | 31,0949 | 3 | $13{,}6976+\frac13(31{,}0949-13{,}6976)$ | 19,4967 |
| 3 | U | 5,48 | 3 | $-0{,}82+\frac13(5{,}48+0{,}82)$ | 1,28 |
|||
Dos líneas de la función hacen cada fila:

```python chico ver
N[s] = N[s] + 1                      #@e
V[s] = V[s] + (G[t] - V[s]) / N[s]   #@f
```

```python chico
episodios = [([0, 0, 1, 1, 2], retornos_1),
    ([0, 1, 2, 2], retornos_2),
    ([0, 0, 0, 1, 1, 1], retornos_3)]

print("ep t s      G     N      V")
V_pv, N_pv, h = evaluar_mc(
    episodios, primera=True, mostrar=True)
```
:::

Con tres herramientas, una nueva vale 19,4967, una usada 1,28 y una gastada −14,65.

=== Valor exacto de una política con el modelo || paso=4,5,7 || ejemplo=●●○ Herramienta
:::cols 48 52
Para juzgar la estimación se calcula el valor con las probabilidades del simulador. El jefe de taller no puede hacerlo.

{4} El retorno esperado de usar es $10$ en N, $8-0{,}1\cdot 20=6$ en U y $3-0{,}6\cdot 20=-9$ en G.

{5} El valor de un estado es su retorno esperado más $0{,}9$ por el valor promedio del día siguiente, con $V(\text R)=0$. Se despejan G, U y N, en ese orden:
$$V(\text G)=-9+0{,}9\cdot 0{,}4\,V(\text G)=\tfrac{-9}{0{,}64}=-14{,}0625$$
$$V(\text U)=6+0{,}45\,V(\text U)+0{,}36\,V(\text G)=1{,}7045$$
$$V(\text N)=10+0{,}45\,V(\text N)+0{,}45\,V(\text U)=19{,}5764$$

{h} En forma de matrices, $V=r+\gamma PV$, es decir, $(I-\gamma P)V=r$. `np.linalg.solve` resuelve ese sistema.
|||
```python chico
def valor_exacto(politica):          # usa el modelo
    r = np.zeros(3)
    P = np.zeros((3, 3))
    for s in range(3):
        if politica[s] == USAR:
            r[s] = utilidad[s] - 20 * P_usar[s, R]     #@4
            for s2 in range(3):
                P[s, s2] = P_usar[s, s2]               #@5
    return np.linalg.solve(np.eye(3) - gamma * P, r)   #@h

V_exacto = valor_exacto(usar_siempre)
print("Exacto:        ", np.round(V_exacto, 4))
print("Tres episodios:", np.round(V_pv, 4))
```

Con solo tres herramientas la estimación quedó cerca, en buena parte por azar. Los tres retornos desde N fueron 20,1583, 7,237 y 31,0949, muy distintos entre sí.
:::
??? **Minuto 54.** Se resuelve de G hacia N porque la herramienta nunca rejuvenece. Si la política retira en un estado, el retorno y la fila quedan en 0.

=== Primera visita y cada visita con 2000 herramientas || paso=7 || ejemplo=●●○ Herramienta
:::cols 50 50
```python oculto alt="Estimación del valor de una herramienta nueva con primera visita y con cada visita, según el número de episodios"
import matplotlib.pyplot as plt
np.random.seed(2026)
muchos = []
for k in range(2000):
    muchos.append(generar_episodio(usar_siempre, NUEVA))
V_1, N_1, h_1 = evaluar_mc(muchos, primera=True)
V_2, N_2, h_2 = evaluar_mc(muchos, primera=False)
h_1, h_2 = np.array(h_1), np.array(h_2)
fig, eje = plt.subplots(figsize=(6.4, 4.2))
x = np.arange(1, 2001)
eje.plot(x, h_1[:, 0], color=AZUL, label="primera visita")
eje.plot(x, h_2[:, 0], color=DORADO, label="cada visita")
eje.axhline(V_exacto[0], color=GRIS, linestyle="--", linewidth=1, label="valor exacto, 19,58")
eje.set_xscale("log"); eje.set_xticks([1, 10, 100, 1000]); eje.set_xticklabels(["1", "10", "100", "1000"])
eje.set_xlabel("Herramientas observadas"); eje.set_ylabel("Estimación de V(N)"); eje.legend(frameon=False)
```
|||
```python chico
V_cv, N_cv, h = evaluar_mc(episodios, primera=False)
print("Tres, cada visita:", np.round(V_cv, 4))

np.random.seed(2026)
muchos = []
for k in range(2000):
    muchos.append(generar_episodio(usar_siempre, NUEVA))
V_1, N_1, h_1 = evaluar_mc(muchos, primera=True)
V_2, N_2, h_2 = evaluar_mc(muchos, primera=False)
print("Primera visita:", np.round(V_1, 3))
print("Cada visita:   ", np.round(V_2, 3))
print("Exacto:        ", np.round(V_exacto, 3))
```

Con las tres herramientas del registro, **cada visita** estima −3,0433 para U y primera visita, 1,28. Las visitas repetidas son las más cercanas a la rotura y bajan el promedio.
:::

Con 2000 herramientas los dos métodos quedan cerca del valor exacto.

=== Comparación de tres políticas con episodios || paso=3,7,8 || ejemplo=●●○ Herramienta
:::cols 42 58
{3} Se cambia la política que genera los episodios.

{f} Para cada una se promedia $G_0$ desde una herramienta nueva. El margen, $1{,}96\,\sigma/\sqrt n$, da un intervalo del 95 %. Para reducirlo a la mitad se necesitan cuatro veces más episodios.

{8} Retirar al llegar a gastada vale unos 27, contra unos 20 de usarla hasta que se rompa. Los intervalos no se tocan, y 2000 herramientas por política bastan para decidir.

Retirarla al llegar a usada vale menos que las otras dos, porque una herramienta usada todavía deja en promedio $8-0{,}1\cdot 20=6$ por día. Compare con la regla que escribió al comienzo.
|||
```python chico
politicas = [usar_siempre, retirar_en_G, retirar_en_U]   #@3
titulos = ["Usar hasta romper", "Retirar en G",
           "Retirar en U"]

np.random.seed(9)
for j in range(3):
    G_0 = np.zeros(2000)
    for k in range(2000):
        estados, retornos = generar_episodio(
            politicas[j], NUEVA)                         #@3
        G_0[k] = retornos_acumulados(retornos, gamma)[0]
    media = G_0.mean()                                   #@f
    margen = 1.96 * G_0.std() / np.sqrt(2000)
    print(titulos[j].ljust(18), round(media, 2),         #@8
          "+/-", round(margen, 2), "| desviación",
          round(G_0.std(), 1), "| exacto",
          round(valor_exacto(politicas[j])[0], 2))
```
:::
??? **Minuto 60.** Pregunta: ¿cuántas herramientas rotas costó este experimento? El jefe pagaría esas roturas; por eso importa cuántos episodios se necesitan.

=== Ejercicio: una cuarta herramienta || paso=7 || ejemplo=●●○ Herramienta
:::cols 46 54
El jefe registra otra herramienta con la regla actual:

| $t$ | $s_t$ | $r_{t+1}$ |
|---|---|---|
| 0 | N | 10 |
| 1 | U | 8 |
| 2 | U | −12 |

1. Calcule $G_2$, $G_1$ y $G_0$.
2. Actualice con primera visita las estimaciones 19,4967, 1,28 y −14,65.
3. ¿Qué estado no cambia y por qué?
|||
<details>
<summary>Respuesta (tecla R)</summary>

$G_2=-12$, $G_1=8+0{,}9\cdot(-12)=-2{,}8$ y $G_0=10+0{,}9\cdot(-2{,}8)=7{,}48$.

$$\hat V(\text N)=19{,}4967+\tfrac14(7{,}48-19{,}4967)\approx 16{,}493$$
$$\hat V(\text U)=1{,}28+\tfrac14(-2{,}8-1{,}28)=0{,}26$$

El estado G no cambia, porque la herramienta se rompió antes de llegar a gastada.

```python chico
cuatro = episodios + [([0, 1, 1], [10, 8, -12])]
V_4, N_4, h = evaluar_mc(cuatro, primera=True)
print(np.round(V_4, 3), N_4)
```

</details>
:::
??? **Minuto 64.** Cinco minutos en parejas. Error frecuente: dividir también por 4 en U con el retorno −12, que es de la segunda visita.

=== La batería: enunciado y modelo || paso=1,2,3,4,5,6 || ejemplo=●●● Batería
:::cols 47 53
Una empresa opera una batería que guarda hasta 2 unidades de energía. Cada hora observa el precio, bajo (20) o alto (50), y decide si carga una unidad, descarga una o espera.

Cargar cuesta el precio de la hora y descargar deja el 90 % de ese precio, por las pérdidas de conversión. No se puede cargar llena ni descargar vacía. El precio de la hora siguiente es aleatorio y depende del actual, con probabilidades que el operador no conoce.

La batería empieza vacía y con precio bajo. Hoy el operador espera siempre y gana 0. ¿Cuándo conviene cargar y cuándo descargar?
|||
| | Elemento | En este problema |
|---|---|---|
| {1} | Épocas | las horas $t=0,1,2,\dots$, sin final |
| {2} | Estados | $(c,p)$, con carga $c\in\{0,1,2\}$ y precio $p\in\{\text B,\text A\}$ |
| {3} | Decisiones | desc, esp o carg; la carga cambia en −1, 0 o 1 y queda entre 0 y 2 |
| {4} | Retornos | desc: 18 con B y 45 con A; esp: 0; carg: −20 con B y −50 con A |
| {5} | Transiciones | la carga, según la decisión; el precio, por sorteo del simulador |
| {6} | Descuento | $\gamma=0{,}9$ por hora |
:::

Hay tres dificultades nuevas. El problema no termina, así que cada episodio se corta. No se puede escoger el estado inicial. Tampoco hay una lista de políticas para comparar, y el operador debe encontrar una mientras observa.
??? **Minuto 70.** Pregunta: si el operador empieza esperando siempre, ¿qué aprende de cargar? Nada, porque nunca lo prueba. De ahí sale la necesidad de explorar.

=== Simulador de la batería || paso=2,3,4,5 || ejemplo=●●● Batería
:::cols 42 58
{2} El estado $(c,p)$ es el índice $2c+p$, con $p=0$ para B y $p=1$ para A.

{3} Una decisión es factible si la carga queda entre 0 y 2.

{4} Descargar deja $0{,}9$ veces el precio y cargar lo cuesta.

{5} El precio siguiente es bajo con probabilidad 0,7 si hoy es bajo y con 0,4 si hoy es alto. El operador no ve estos números.

`s // 2` da la carga y `s % 2`, el precio.

Por ejemplo, cargar en (0,B) deja −20 y lleva a (1,B) con probabilidad 0,7 o a (1,A) con 0,3.
|||
```python chico
nombres_bat = ["(0,B)", "(0,A)", "(1,B)",              #@2
               "(1,A)", "(2,B)", "(2,A)"]              #@2
DESC, ESP, CARG = 0, 1, 2                              #@3
acciones = ["desc", "esp", "carg"]
movimiento = [-1, 0, 1]
precios = [20.0, 50.0]
prob_bajo = [0.7, 0.4]                                 #@5

def factible(s, a):
    return 0 <= s // 2 + movimiento[a] <= 2            #@3

def retorno_bateria(s, a):
    if a == DESC:
        return 0.9 * precios[s % 2]                    #@4
    if a == CARG:
        return -precios[s % 2]                         #@4
    return 0.0                                         #@4

def paso_bateria(s, a):        # simulador
    carga = s // 2 + movimiento[a]                     #@5
    precio = 1                                         #@5
    if np.random.random() < prob_bajo[s % 2]:          #@5
        precio = 0                                     #@5
    return retorno_bateria(s, a), 2 * carga + precio
```
:::

=== Valor de una decisión y política ε-voraz || paso=3,7 || ejemplo=●●● Batería
:::cols 46 54
Para mejorar sin modelo se estima $\hat Q(s,a)$, el promedio de $G_t$ cuando en $s$ se tomó $a$. La decisión **voraz** es la de mayor $\hat Q(s,a)$. La lista `voraz` guarda la de cada estado y es la **parte voraz** de la política.

{a} Con probabilidad $1-\varepsilon$ se toma la voraz.

{b} Con probabilidad $\varepsilon$ se sortea entre las $m(s)$ factibles, incluida la voraz.

Con $\varepsilon=0{,}3$ y «esperar» como voraz:

| $m(s)$ | $\pi(\text{esp}\mid s)$ | cada una de las otras |
|---|---|---|
| 2 | $0{,}7+\frac{0{,}3}{2}=0{,}85$ | $\frac{0{,}3}{2}=0{,}15$ |
| 3 | $0{,}7+\frac{0{,}3}{3}=0{,}8$ | $\frac{0{,}3}{3}=0{,}1$ |
|||
```python chico
def elegir_accion(s, voraz, epsilon):
    if np.random.random() >= epsilon:            #@a
        return voraz[s]                          #@a
    factibles = []                               #@b
    for a in range(3):                           #@b
        if factible(s, a):                       #@b
            factibles.append(a)                  #@b
    return np.random.choice(factibles)           #@b

voraz = [ESP] * 6
np.random.seed(3)
for s in [0, 2]:
    veces = np.zeros(3)
    for k in range(10000):
        veces[elegir_accion(s, voraz, 0.3)] += 1
    print(nombres_bat[s], "desc, esp, carg:",
          veces / 10000)
```
:::

=== Un episodio de 8 horas con ε = 0,3 || paso=7 || ejemplo=●●● Batería
| $t$ | $s_t$ | Intervalo de la voraz y de las otras | $U_t$ | $a_t$ | $r_{t+1}$ | $s_{t+1}$ |
|---|---|---|---|---|---|---|
| 0 | (0,B) | esp $[0;\,0{,}85)$, carg $[0{,}85;\,1)$ | 0,93 | **carg** | −20 | (1,A) |
| 1 | (1,A) | esp $[0;\,0{,}8)$, desc $[0{,}8;\,0{,}9)$, carg $[0{,}9;\,1)$ | 0,84 | **desc** | 45 | (0,A) |
| 2 | (0,A) | esp $[0;\,0{,}85)$, carg $[0{,}85;\,1)$ | 0,40 | esp | 0 | (0,B) |
| 3 | (0,B) | esp $[0;\,0{,}85)$, carg $[0{,}85;\,1)$ | 0,12 | esp | 0 | (0,B) |
| 4 | (0,B) | esp $[0;\,0{,}85)$, carg $[0{,}85;\,1)$ | 0,88 | **carg** | −20 | (1,A) |
| 5 | (1,A) | esp $[0;\,0{,}8)$, desc $[0{,}8;\,0{,}9)$, carg $[0{,}9;\,1)$ | 0,33 | esp | 0 | (1,A) |
| 6 | (1,A) | esp $[0;\,0{,}8)$, desc $[0{,}8;\,0{,}9)$, carg $[0{,}9;\,1)$ | 0,86 | **desc** | 45 | (0,B) |
| 7 | (0,B) | esp $[0;\,0{,}85)$, carg $[0{,}85;\,1)$ | 0,55 | esp | 0 | (0,B) |

El número $U_t$ cae en el intervalo de la decisión que se toma. Las decisiones en negrita son exploratorias, y con ellas la batería compró a 20 y vendió por 45. Con la voraz inicial habría esperado las 8 horas sin salir de (0,B) y (0,A). Al algoritmo solo le llegan las columnas $s_t$, $a_t$, $r_{t+1}$ y $s_{t+1}$.
??? El estado siguiente sale de otro sorteo, que hace el simulador. En el capítulo están los dos números de cada hora. En el cálculo a mano, un solo $U_t$ decide con los intervalos; `elegir_accion` hace dos sorteos, y las probabilidades son las mismas.

=== Actualización de Q con el episodio de 8 horas || paso=7 || ejemplo=●●● Batería
:::cols 47 53
| $t$ | $s_t$ | $a_t$ | $r_{t+1}+0{,}9\,G_{t+1}$ | {c} $G_t$ |
|---|---|---|---|---|
| 7 | (0,B) | esp | $0+0{,}9\cdot 0$ | 0 |
| 6 | (1,A) | desc | $45+0{,}9\cdot 0$ | 45 |
| 5 | (1,A) | esp | $0+0{,}9\cdot 45$ | **40,5** |
| 4 | (0,B) | carg | $-20+0{,}9\cdot 40{,}5$ | 16,45 |
| 3 | (0,B) | esp | $0+0{,}9\cdot 16{,}45$ | **14,805** |
| 2 | (0,A) | esp | $0+0{,}9\cdot 14{,}805$ | **13,3245** |
| 1 | (1,A) | desc | $45+0{,}9\cdot 13{,}3245$ | **56,9921** |
| 0 | (0,B) | carg | $-20+0{,}9\cdot 56{,}9921$ | **31,2928** |

{d} En negrita están las primeras visitas de cada par. Las demás no se usan.

{e} Cada par en negrita queda con $N(s,a)=1$. {f} Su estimación es $\hat Q(s,a)=0+\frac11(G_t-0)=G_t$.
|||
```python chico
def actualizar_Q(Q, N, ss, aa, rr, usar):
    G = retornos_acumulados(rr, gamma)             #@c
    visitado = np.zeros((6, 3), dtype=bool)
    for t in range(usar):
        s, a = ss[t], aa[t]
        if visitado[s, a]:                         #@d
            continue                               #@d
        visitado[s, a] = True                      #@d
        N[s, a] = N[s, a] + 1                      #@e
        Q[s, a] = Q[s, a] + (G[t] - Q[s, a]) / N[s, a]   #@f

Q = np.zeros((6, 3))
N = np.zeros((6, 3))
actualizar_Q(Q, N, [0, 3, 1, 0, 0, 3, 3, 0],
             [CARG, DESC, ESP, ESP, CARG, ESP, DESC, ESP],
             [-20, 45, 0, 0, -20, 0, 45, 0], usar=8)
for s in [0, 1, 3]:
    print(nombres_bat[s], np.round(Q[s], 4))
```
:::

=== Mejora de la parte voraz || paso=7 || ejemplo=●●● Batería
:::cols 48 52
{g} En cada estado se escoge la decisión de mayor $\hat Q$ entre las que tienen datos.

| $s$ | $\hat Q(s,\text{desc})$ | $\hat Q(s,\text{esp})$ | $\hat Q(s,\text{carg})$ | Nueva voraz |
|---|---|---|---|---|
| (0,B) | no factible | 14,805 | **31,2928** | carg |
| (0,A) | no factible | **13,3245** | sin datos | esp |
| (1,A) | **56,9921** | 40,5 | sin datos | desc |

(1,B), (2,B) y (2,A) no se visitaron y conservan «esperar».

Un $\hat Q$ de 0 sin visitas es un valor inicial. Por eso el código mira antes `N[s, a]`.
|||
```python
def mejorar(Q, N, voraz):
    for s in range(6):                          #@g
        for a in range(3):                      #@g
            if N[s, a] == 0:                    #@g
                continue                        #@g
            actual = voraz[s]                   #@g
            if (N[s, actual] == 0               #@g
                    or Q[s, a] > Q[s, actual]): #@g
                voraz[s] = a                    #@g

voraz = [ESP] * 6
mejorar(Q, N, voraz)
for s in range(6):
    print(nombres_bat[s], acciones[voraz[s]])
```
:::

Con un solo episodio, el operador ya carga con precio bajo y descarga con precio alto cuando tiene una unidad.
??? Error frecuente: usar `argmax` sobre la fila completa. Con todos los $\hat Q$ negativos escogería una casilla sin datos, que vale 0.

=== Control Monte Carlo ε-voraz: del algoritmo a la función || paso=7 || ejemplo=●●● Batería
:::cols 16 68 16
|||
![El control Monte Carlo repite tres pasos: generar un episodio, evaluar y mejorar](../../../diagramas/c09_control.svg)
|||
:::
:::cols 40 60
{a} Generar un episodio de 80 horas con la política ε-voraz vigente, siempre desde (0,B).

{f} Evaluar con las visitas de las primeras 40 horas, para que cada $G_t$ incluya al menos 40 horas.

{g} Mejorar la parte voraz y volver a empezar.
|||
```python chico
def control_mc(n_episodios, epsilon):
    Q, N = np.zeros((6, 3)), np.zeros((6, 3))
    voraz = [ESP] * 6
    for e in range(n_episodios):
        s, ss, aa, rr = 0, [], [], []                  #@a
        for t in range(80):                            #@a
            a = elegir_accion(s, voraz, epsilon)       #@a
            retorno, siguiente = paso_bateria(s, a)    #@a
            ss.append(s)                               #@a
            aa.append(a)                               #@a
            rr.append(retorno)                         #@a
            s = siguiente                              #@a
        actualizar_Q(Q, N, ss, aa, rr, usar=40)        #@f
        mejorar(Q, N, voraz)                           #@g
    return Q, N, voraz
```
:::
??? **Minuto 80.** Lo que se omite después de 40 horas pesa a lo sumo $0{,}9^{40}\approx 0{,}015$ veces el valor de seguir operando.

=== Política óptima de la batería con el modelo || paso=7,8 || ejemplo=●●● Batería
:::cols 44 56
Para juzgar lo que se aprende, se calcula la política óptima con las probabilidades del simulador. El operador no puede hacerlo.

{b} Lo que vale una decisión es su retorno más $0{,}9$ por el valor promedio del estado siguiente.

{c} El valor óptimo de un estado es el mayor de esos números:
$$V(s)=\max_a\Big\{r(s,a)+0{,}9\sum_{s'}P(s'\mid s,a)V(s')\Big\}$$

{a} Se empieza con $V=0$ y se repite la cuenta hasta que $V$ no cambia; aquí bastan 200 vueltas. El método se llama iteración de valor.

Con los valores finales, cargar en (0,B) da
$$-20+0{,}9\,(0{,}7\cdot 56{,}01+0{,}3\cdot 72{,}23)=34{,}79$$
|||
```python chico
def valor_decision(s, a, V):         # usa el modelo
    bajo = 2 * (s // 2 + movimiento[a])
    p = prob_bajo[s % 2]
    futuro = p * V[bajo] + (1 - p) * V[bajo + 1]       #@b
    return retorno_bateria(s, a) + gamma * futuro      #@b

V = np.zeros(6)
optima = [ESP] * 6
for k in range(200):                                   #@a
    anterior = V.copy()                                #@a
    for s in range(6):
        V[s] = -np.inf
        for a in range(3):
            if factible(s, a):
                q = valor_decision(s, a, anterior)     #@b
                if q > V[s]:                           #@c
                    V[s], optima[s] = q, a             #@c
for s in range(6):
    print(nombres_bat[s], acciones[optima[s]], round(V[s], 2))
```
:::

=== Política aprendida para la batería || paso=8 || ejemplo=●●● Batería
:::cols 46 54
{8} Después de 3000 episodios con $\varepsilon=0{,}1$, la parte voraz coincide con la política óptima que se calculó con el modelo:

| | Precio bajo | Precio alto |
|---|---|---|
| vacía | cargar | esperar |
| 1 unidad | cargar | descargar |
| 2 unidades | esperar | descargar |

Los $\hat Q$ quedan por debajo de los valores óptimos. En (1,A), por ejemplo, el óptimo es 72,23. La diferencia se debe a que estiman lo que vale decidir si después se sigue explorando, y a que incluyen retornos de las primeras políticas.

En este problema, el orden entre las decisiones resulta ser el mismo con exploración y sin ella.
|||
```python chico
np.random.seed(1)
Q, N, voraz = control_mc(3000, epsilon=0.1)

print("estado  desc    esp   carg")
for s in range(6):
    print(nombres_bat[s],
          f"{Q[s,0]:6.2f} {Q[s,1]:6.2f} {Q[s,2]:6.2f}",
          "->", acciones[voraz[s]])                   #@8
print("¿Es la óptima?", voraz == optima)
print("Veces que se actualizó cada par:")
print(N.astype(int))
```
:::

=== Efecto de ε en el aprendizaje y costo de explorar || paso=7,8 || ejemplo=●●● Batería
:::cols 50 50
Se repite el aprendizaje 20 veces, con 500 episodios cada vez, y se cuenta cuántas veces se llega a la política óptima.

```python chico
np.random.seed(11)
for epsilon in [0.02, 0.1, 0.3]:
    aciertos = 0
    for repeticion in range(20):
        Q, N, voraz = control_mc(500, epsilon)
        if voraz == optima:
            aciertos = aciertos + 1
    print("epsilon", epsilon, "| llega a la óptima",
          aciertos, "de 20 veces")
```

Con $\varepsilon=0{,}02$ casi nunca se prueba una decisión distinta de la voraz, y se aprende despacio.
|||
Ahora se ejecuta la política óptima y se sigue explorando. Se promedia $G_0$ desde (0,B) en 3000 episodios.

```python chico
np.random.seed(4)
for epsilon in [0.0, 0.1, 0.3]:
    suma = 0.0
    for e in range(3000):
        s, G = 0, 0.0
        for t in range(80):
            a = elegir_accion(s, optima, epsilon)
            retorno, s = paso_bateria(s, a)
            G = G + gamma**t * retorno
        suma = suma + G
    print("epsilon", epsilon, "| valor",
          round(suma / 3000, 1))
```

El valor baja de 35,3 sin explorar a 28,2 con $\varepsilon=0{,}1$ y a 16,5 con $\varepsilon=0{,}3$.
:::

Por eso se explora mucho al comienzo, se reduce $\varepsilon$ con el tiempo y al final se ejecuta solo la parte voraz.
??? **Minuto 86.** Con $\varepsilon=0{,}1$ y 3000 episodios, 19 de 20 repeticiones llegan a la óptima. La lámina anterior muestra una de ellas. Los valores exactos de la derecha son 34,79, 28,78 y 16,40.

=== Del registro a la decisión en los tres ejemplos || paso=2,3,4,5,7,8
| | | Bicicleta | Herramienta | Batería |
|---|---|---|---|---|
| {2} | Estado | condición | desgaste | carga y precio |
| {3} | Decisión | usar, la única | usar o retirar | descargar, esperar o cargar |
| {4} | Retorno observado | 22 o 6 | utilidad, menos 20 si se rompe | $-p$, $0{,}9\,p$ o 0 |
| {5} | Probabilidades | en el simulador | en el simulador | en el simulador |
| {7} | Algoritmo | promedio de $G_t$ por estado | promedio de $G_0$ con tres políticas | `control_mc` con $\hat Q(s,a)$ |
| {8} | Solución | buena 32, mala 8 | retirar al llegar a gastada | cargar con precio bajo y descargar con precio alto |

El jefe de taller puede decidir sin conocer las probabilidades. Con los episodios de cada política estima que retirar la herramienta al llegar a gastada vale unos 27, contra unos 20 de la regla actual.

El método necesita episodios completos y entrega el valor promedio de cada estado o de cada decisión. Es lento cuando los retornos varían mucho, y en un problema sin final obliga a cortar el episodio. En la próxima clase, TD(0) actualiza la estimación después de cada paso, sin esperar el final.
