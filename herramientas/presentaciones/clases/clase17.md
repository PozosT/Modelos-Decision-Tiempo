numero: 17
titulo: Evaluación y control Monte Carlo
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 17. Evaluación y control Monte Carlo || tipo=portada
Modelos de decisión en el tiempo · Semana 9, primera clase

Al terminar, usted estima el valor de una política con un registro de episodios, sin conocer las probabilidades, y usa esas estimaciones para escoger una política mejor.

=== El problema: cuándo retirar una herramienta de corte || ejemplo=Herramienta
:::cols 50 50
Una herramienta de corte está nueva (N), usada (U) o gastada (G). Cada día de uso deja una utilidad de 10, 8 o 3, según su estado. Si se rompe durante el día, se pierden además 20.

El jefe de taller no sabe con qué probabilidad se desgasta o se rompe. Hoy usa cada herramienta hasta que se rompe, y tiene el registro de tres de ellas.

¿Retiraría usted la herramienta al llegar a usada, al llegar a gastada o nunca?
|||
| Herramienta | Estado de cada día | Retorno de cada día | Suma |
|---|---|---|---|
| 1 | N, N, U, U, G | 10, 10, 8, 8, −17 | 19 |
| 2 | N, U, G, G | 10, 8, 3, −17 | 4 |
| 3 | N, N, N, U, U, U | 10, 10, 10, 8, 8, −12 | 34 |

En el último día de cada fila la herramienta se rompió. Las tres dejaron en promedio $(19+4+34)/3=19$ con la regla actual.
:::
??? **Minuto 0.** Cada estudiante escribe su regla antes de avanzar. Se compara en la lámina 19. Pregunta: ¿por qué el último retorno de la herramienta 3 es −12 y no −17? Porque estaba usada, $8-20=-12$.

=== Lo que usa el simulador y lo que ve el algoritmo
| | Elemento | Simulador | Algoritmo | En Python |
|---|---|---|---|---|
| {1} | Época $t$ | avanza un día | cuenta los días | un ciclo |
| {2} | Estado $s_t$ | lo produce | lo observa | un índice |
| {3} | Decisión $a_t$ | la recibe | la escoge | `politica[estado]` |
| {4} | Retorno $r_{t+1}$ | lo calcula | lo observa | lo que devuelve `paso` |
| {5} | Probabilidades $P(s'\mid s,a)$ | las usa en el sorteo | no las conoce | solo dentro de `paso` |
| {6} | Descuento $\gamma$ | no lo usa | lo usa | `gamma` |

El simulador reemplaza al taller. En la clase se escribe en una función aparte, que recibe el estado y la decisión y devuelve el retorno y el estado siguiente. El algoritmo trabaja solo con esos cuatro datos.
??? En las clases 9 a 14 el algoritmo recibía `P` y `r` como argumentos. Pida que comprueben, en cada función de hoy, que esos dos nombres no aparecen.

=== Una bicicleta que se usa hasta que se retira || ejemplo=●○○ Bicicleta
:::cols 48 52
La bicicleta de las clases anteriores ahora no se repara. Se usa todas las semanas hasta que se retira, y con eso termina el episodio.

La tienda anota en qué condición amanece y cuánto deja. Con esas anotaciones quiere estimar cuánto vale, en total y con descuento $\gamma=0{,}5$, una bicicleta buena y una mala.

El valor de un estado es el promedio de lo que se recibe desde ese estado hasta el final.
|||
| Condición | Retorno de la semana | Semana siguiente |
|---|---|---|
| buena (B) | 22 | B o M |
| mala (M) | 6 | M o fin |

| Episodio | Estados | Retornos |
|---|---|---|
| 1 | B, B, M | 22, 22, 6 |
| 2 | B, M, M | 22, 6, 6 |

Los retornos están en miles de pesos.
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

El episodio 3 se agrega en la lámina siguiente sin volver a sumar los anteriores.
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
Al llegar un retorno $G$ al estado $s$:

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
Con las probabilidades, que la tienda no tiene, se escribe una ecuación por estado:
$$V(M)=6+0{,}5\cdot 0{,}5\,V(M)\ \Rightarrow\ V(M)=8$$
$$V(B)=22+0{,}25\,V(B)+0{,}25\cdot 8\ \Rightarrow\ V(B)=32$$

Con tres episodios se obtuvo 33,417 y 7. El código simula más episodios que empiezan en B y promedia sus retornos acumulados.

`peso` vale $1,\gamma,\gamma^2,\dots$ y permite sumar los retornos con descuento a medida que se observan.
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

{6} $\gamma=0{,}9$ por día.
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

=== Retornos acumulados de la herramienta 1 || paso=6,7 || ejemplo=●●○ Herramienta
:::cols 50 50
El episodio fue N, N, U, U, G y terminó con la rotura.

{c} La cuenta empieza en el último día y retrocede, con $G_5=0$.

| $t$ | $s_t$ | $r_{t+1}+0{,}9\,G_{t+1}$ | $G_t$ |
|---|---|---|---|
| 4 | G | $-17+0{,}9\cdot 0$ | −17 |
| 3 | U | $8+0{,}9\cdot(-17)$ | −7,3 |
| 2 | U | $8+0{,}9\cdot(-7{,}3)$ | 1,43 |
| 1 | N | $10+0{,}9\cdot 1{,}43$ | 11,287 |
| 0 | N | $10+0{,}9\cdot 11{,}287$ | 20,1583 |

El primer día en U vale 1,43 y el segundo, −7,3, porque está más cerca de la rotura.
|||
```python
def retornos_acumulados(retornos, gamma):
    T = len(retornos)
    G = np.zeros(T + 1)
    for t in range(T - 1, -1, -1):              #@c
        G[t] = retornos[t] + gamma * G[t + 1]   #@c
    return G[:T]

estados_1 = [0, 0, 1, 1, 2]
retornos_1 = [10, 10, 8, 8, -17]
G_1 = retornos_acumulados(retornos_1, gamma)

for t in range(4, -1, -1):
    print("t =", t, nombres[estados_1[t]],
          "G =", round(G_1[t], 4))
```
:::
??? **Minuto 38.** Deje que calculen las dos primeras filas. `G[:T]` quita la última posición, que solo sirve para empezar la cuenta.

=== Retornos acumulados de las herramientas 2 y 3 || paso=7 || ejemplo=●●○ Herramienta
:::cols 50 50
**Herramienta 2**, con estados N, U, G, G

| $t$ | $s_t$ | $r_{t+1}+0{,}9\,G_{t+1}$ | $G_t$ |
|---|---|---|---|
| 3 | G | $-17+0{,}9\cdot 0$ | −17 |
| 2 | G | $3+0{,}9\cdot(-17)$ | **−12,3** |
| 1 | U | $8+0{,}9\cdot(-12{,}3)$ | **−3,07** |
| 0 | N | $10+0{,}9\cdot(-3{,}07)$ | **7,237** |

```python chico
retornos_2 = [10, 8, 3, -17]
G_2 = retornos_acumulados(retornos_2, gamma)
print(np.round(G_2, 4))
```
|||
**Herramienta 3**, con estados N, N, N, U, U, U

| $t$ | $s_t$ | $r_{t+1}+0{,}9\,G_{t+1}$ | $G_t$ |
|---|---|---|---|
| 5 | U | $-12+0{,}9\cdot 0$ | −12 |
| 4 | U | $8+0{,}9\cdot(-12)$ | −2,8 |
| 3 | U | $8+0{,}9\cdot(-2{,}8)$ | **5,48** |
| 2 | N | $10+0{,}9\cdot 5{,}48$ | 14,932 |
| 1 | N | $10+0{,}9\cdot 14{,}932$ | 23,4388 |
| 0 | N | $10+0{,}9\cdot 23{,}4388$ | **31,0949** |

```python chico
retornos_3 = [10, 10, 10, 8, 8, -12]
G_3 = retornos_acumulados(retornos_3, gamma)
print(np.round(G_3, 4))
```
:::

En negrita está el retorno de la primera visita a cada estado. La herramienta 3 no llegó a gastada, así que no aporta nada a la estimación de G.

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
episodios = [(estados_1, retornos_1),
    ([0, 1, 2, 2], retornos_2),
    ([0, 0, 0, 1, 1, 1], retornos_3)]

print("ep t s      G     N      V")
V_pv, N_pv, h = evaluar_mc(
    episodios, primera=True, mostrar=True)
```
:::

Con tres herramientas, una nueva vale 19,4967, una usada 1,28 y una gastada −14,65.

=== Cada visita con las mismas tres herramientas || paso=7 || ejemplo=●●○ Herramienta
:::cols 57 43
Ahora entran los 15 días del registro. Las filas de U muestran el efecto de las visitas repetidas:

| Ep. | $t$ | $G$ | <span style="white-space:nowrap">{e} $N$</span> | {f} Actualización | $\hat V(\text U)$ |
|---|---|---|---|---|---|
| 1 | 2 | 1,43 | 1 | $0+(1{,}43-0)$ | 1,43 |
| 1 | 3 | −7,3 | 2 | $1{,}43+\frac12(-7{,}3-1{,}43)$ | −2,935 |
| 2 | 1 | −3,07 | 3 | $-2{,}935+\frac13(-3{,}07+2{,}935)$ | −2,98 |
| 3 | 3 | 5,48 | 4 | $-2{,}98+\frac14(5{,}48+2{,}98)$ | −0,865 |
| 3 | 4 | −2,8 | 5 | $-0{,}865+\frac15(-2{,}8+0{,}865)$ | −1,252 |
| 3 | 5 | −12 | 6 | $-1{,}252+\frac16(-12+1{,}252)$ | −3,0433 |

La estimación de U pasa de 1,28 a −3,0433. Las visitas repetidas son las más cercanas a la rotura, y con pocos episodios bajan el promedio.
|||
```python chico
print("ep t s      G     N      V")
V_cv, N_cv, h = evaluar_mc(
    episodios, primera=False, mostrar=True)
```
:::

=== Valor exacto y estimación con 2000 herramientas || paso=7 || ejemplo=●●○ Herramienta
:::cols 50 50
```python oculto alt="Estimación del valor de una herramienta nueva con primera visita y con cada visita, según el número de episodios"
import matplotlib.pyplot as plt
P_pi = P_usar[:, :3]
r_pi = np.array([10.0, 8 - 0.1 * 20, 3 - 0.6 * 20])
V_exacto = np.linalg.solve(np.eye(3) - gamma * P_pi, r_pi)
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

El valor exacto se calculó con el modelo, como en la clase 12, y solo sirve para juzgar la estimación.
:::

Los dos métodos llegan cerca del valor exacto. En las primeras decenas de herramientas la estimación cambia varias unidades, porque los retornos desde N tienen una desviación estándar cercana a 14. Con $n$ episodios el error típico es $\sigma/\sqrt n$, que para 2000 es $14/\sqrt{2000}\approx 0{,}31$.

=== Comparación de tres políticas con episodios || paso=3,7,8 || ejemplo=●●○ Herramienta
:::cols 42 58
{3} Se cambia la política que genera los episodios.

{f} Para cada una se promedia $G_0$ desde una herramienta nueva.

{8} Retirar al llegar a gastada vale unos 27, contra unos 20 de usarla hasta que se rompa. Los intervalos no se tocan, y 2000 herramientas por política bastan para decidir.

Retirarla al llegar a usada vale menos que las otras dos, porque una herramienta usada todavía deja en promedio $8-0{,}1\cdot 20=6$ por día.

Compare con la regla que escribió al comienzo.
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
    print(titulos[j].ljust(18), round(media, 2),
          "+/-", round(margen, 2))                       #@8
```
:::
??? **Minuto 60.** Los valores exactos son 19,58, 27,11 y 18,18. Pregunta: ¿cuántas herramientas rotas costó este experimento? El jefe pagaría esas roturas; por eso importa cuántos episodios se necesitan.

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

=== La batería: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●● Batería
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «cada hora», sin final | $t=0,1,2,\dots$ |
| {2} | «almacena hasta 2 unidades»; «el precio es bajo (B) o alto (A)» | $s=(c,p)$, con $c\in\{0,1,2\}$ y $p\in\{B,A\}$ |
| {3} | «cargar, descargar o esperar», si hay espacio o energía | $a\in\{\text{desc},\text{esp},\text{carg}\}$, con $0\le c+\text{mov}(a)\le 2$ |
| {4} | «se carga al precio, 20 o 50»; «se recibe el 90 % al descargar» | $-p$, $0{,}9\,p$ o 0 |
| {5} | «el precio cambia según una cadena» que el operador no conoce | solo en el simulador |
| {6} | descuento por hora | $\gamma=0{,}9$ |

La batería es la de la clase 15. Hay tres dificultades nuevas. El problema no termina, así que cada episodio se corta. La batería siempre empieza vacía y con precio bajo. Además, no hay una lista de políticas para comparar, y el operador debe encontrar una mientras observa.
??? **Minuto 70.** Pregunta: si el operador empieza esperando siempre, ¿qué aprende de cargar? Nada, porque nunca lo prueba. De ahí sale la necesidad de explorar.

=== Simulador de la batería || paso=2,3,4,5 || ejemplo=●●● Batería
:::cols 42 58
{2} El estado $(c,p)$ es el índice $2c+p$, con $p=0$ para B y $p=1$ para A.

{3} Una decisión es factible si la carga queda entre 0 y 2.

{4} Descargar deja $0{,}9$ veces el precio y cargar lo cuesta.

{5} El precio siguiente es bajo con probabilidad 0,7 si hoy es bajo y con 0,4 si hoy es alto. El operador no ve estos números.

`s // 2` da la carga y `s % 2`, el precio.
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

def paso_bateria(s, a):        # simulador
    carga, precio = s // 2, s % 2
    retorno = 0.0                                      #@4
    if a == DESC:
        retorno = 0.9 * precios[precio]                #@4
    if a == CARG:
        retorno = -precios[precio]                     #@4
    precio_sig = 1
    if np.random.random() < prob_bajo[precio]:         #@5
        precio_sig = 0                                 #@5
    return retorno, 2 * (carga + movimiento[a]) + precio_sig
```
:::

=== Valor de una decisión y política ε-voraz || paso=3,7 || ejemplo=●●● Batería
:::cols 46 54
Para mejorar sin modelo se estima $\hat Q(s,a)$, el promedio de $G_t$ cuando en $s$ se tomó $a$. La decisión **voraz** es la de mayor $\hat Q(s,a)$, la que en las clases 15 y 16 se llamó codiciosa.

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

=== Política aprendida para la batería || paso=8 || ejemplo=●●● Batería
:::cols 46 54
{8} Después de 3000 episodios con $\varepsilon=0{,}1$, la parte voraz es la política óptima que la clase 15 obtuvo con el modelo:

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
print("Veces que se actualizó cada par:")
print(N.astype(int))
```
:::

=== Efecto de ε en el aprendizaje de la batería || paso=7,8 || ejemplo=●●● Batería
:::cols 46 54
```python oculto alt="Valor desde la batería vacía con precio bajo de la política óptima cuando se sigue explorando, según ε"
def valor_con_exploracion(voraz, eps):
    P_pi, r_pi = np.zeros((6, 6)), np.zeros(6)
    for s in range(6):
        fac = [a for a in range(3) if factible(s, a)]
        for a in fac:
            p = eps / len(fac) + (1 - eps if a == voraz[s] else 0)
            x = s % 2
            r_pi[s] += p * [0.9 * precios[x], 0, -precios[x]][a]
            P_pi[s, 2 * (s // 2 + a - 1)] += p * prob_bajo[x]
            P_pi[s, 2 * (s // 2 + a - 1) + 1] += p * (1 - prob_bajo[x])
    return np.linalg.solve(np.eye(6) - gamma * P_pi, r_pi)
fig, eje = plt.subplots(figsize=(6.4, 4.6))
ejes_x = np.linspace(0, 0.6, 61)
eje.plot(ejes_x, [valor_con_exploracion([CARG, ESP, CARG, DESC, ESP, DESC], e)[0] for e in ejes_x], color=AZUL)
for e in [0, 0.1, 0.3]:
    v = valor_con_exploracion([CARG, ESP, CARG, DESC, ESP, DESC], e)[0]
    eje.plot(e, v, "o", color=VINO)
    eje.text(e + 0.015, v + 0.5, f"{v:.2f}".replace(".", ","), color=VINO)
eje.set_ylim(0, 38)
eje.set_xticks([0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6]); eje.set_xticklabels(["0", "0,1", "0,2", "0,3", "0,4", "0,5", "0,6"])
eje.set_xlabel("ε"); eje.set_ylabel("Valor desde (0,B)")
```
|||
```python chico
optima = [CARG, ESP, CARG, DESC, ESP, DESC]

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

Con 500 episodios, explorar más ayuda a encontrar la política óptima. Con $\varepsilon=0{,}02$ casi nunca se prueba una decisión distinta de la voraz.
:::

La gráfica muestra lo que cuesta seguir explorando. La política óptima vale 34,79 desde (0,B), y si se ejecuta con $\varepsilon=0{,}1$ o $0{,}3$ vale 28,78 y 16,40, respectivamente. Por eso se explora mucho al comienzo, se reduce $\varepsilon$ con el tiempo y al final se ejecuta solo la parte voraz.
??? **Minuto 86.** Con $\varepsilon=0{,}1$ y 3000 episodios, 19 de 20 repeticiones llegan a la óptima. La lámina anterior muestra una de ellas. Los valores de la gráfica se calcularon con el modelo.

=== Del registro a la decisión en los tres ejemplos || paso=2,3,4,5,7,8
| | | Bicicleta | Herramienta | Batería |
|---|---|---|---|---|
| {2} | Estado | condición | desgaste | carga y precio |
| {3} | Decisión | ninguna, siempre se usa | usar o retirar | descargar, esperar o cargar |
| {4} | Retorno observado | 22 o 6 | utilidad, menos 20 si se rompe | $-p$, $0{,}9\,p$ o 0 |
| {5} | Probabilidades | en el simulador | en el simulador | en el simulador |
| {7} | Algoritmo | promedio de $G_t$ por estado | `evaluar_mc` con tres políticas | `control_mc` con $\hat Q(s,a)$ |
| {8} | Solución | buena 32, mala 8 | retirar al llegar a gastada | la política óptima de la clase 15 |

El jefe de taller puede decidir sin conocer las probabilidades. Con los episodios de cada política estima que retirar la herramienta al llegar a gastada vale unos 27, contra unos 20 de la regla actual.

El método necesita episodios completos y entrega el valor promedio de cada estado o de cada decisión. Es lento cuando los retornos varían mucho, y en un problema sin final obliga a cortar el episodio. En la próxima clase, TD(0) actualiza la estimación después de cada paso, sin esperar el final.
