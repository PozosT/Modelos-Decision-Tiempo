numero: 10
titulo: Evaluar una política y comparar
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Contorno | Algoritmo | Solución

=== Clase 10. Evaluar una política y comparar || tipo=portada
Modelos de decisión en el tiempo · Semana 5, segunda clase

Al terminar, usted escribe una regla de decisión como una tabla, calcula su valor a mano y en Python, y dice cuánto pierde frente a la política óptima y en qué semana lo pierde.

=== El problema: qué regla usar en el embalse || ejemplo=Embalse
:::cols 48 52
En la clase 9 se calculó la política óptima del embalse. Con el embalse lleno vale 345,12, y turbinar todo cada semana vale 296. La diferencia es 49,12.

La operadora de la central prefiere una regla que se pueda recordar sin mirar una tabla, y tiene tres candidatas.

Ordene las tres reglas de mejor a peor. ¿Cuánto cree que pierde cada una frente a 345,12?
|||
| Regla | Semanas 1 a 3 | Semana 4 |
|---|---|---|
| Turbinar todo | todo | todo |
| Guardar todo | nada | todo |
| Dejar un espacio | 1 unidad si está lleno; si no, nada | todo |

| Semana | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Precio | 40 | 40 | 70 | 80 |
| Aporte medio | 1,1 | 1,1 | 0,5 | 0,5 |

El agua que queda al final vale 30 por unidad.
:::
??? **Minuto 0.** Pida que cada estudiante escriba el orden y una cifra para la segunda y la tercera regla. Se responde en la lámina 12.

=== El modelo del embalse que se escribió en la clase 9 || paso=1,2,3,4,5,6 || ejemplo=Embalse
```python oculto
def induccion_hacia_atras(P, r, contorno):
    T = len(r)
    S, A = r[0].shape
    V = np.zeros((T + 1, S))
    Q = np.full((T, S, A), np.nan)
    politica = np.zeros((T, S), dtype=int)
    V[T] = contorno
    for t in range(T - 1, -1, -1):
        for s in range(S):
            for a in range(A):
                if np.isnan(r[t][s, a]):
                    continue
                futuro = 0.0
                for s2 in range(S):
                    futuro += P[t][a][s, s2] * V[t + 1, s2]
                Q[t, s, a] = r[t][s, a] + futuro
            V[t, s] = np.nanmax(Q[t, s])
            politica[t, s] = np.nanargmax(Q[t, s])
    return V, politica, Q

def matrices_embalse(aporte):
    matrices = []
    for a in range(S):
        P_a = np.eye(S)
        for s in range(a, S):
            P_a[s] = 0.0
            for i in range(3):
                siguiente = min(s - a + i, CAPACIDAD)
                P_a[s, siguiente] += aporte[i]
        matrices.append(P_a)
    return matrices

import numpy as np
precios = [40, 40, 70, 80]
CAPACIDAD = 3
S = CAPACIDAD + 1
r_emb = []
for t in range(4):
    tabla = np.full((S, S), np.nan)
    for s in range(S):
        for a in range(s + 1):
            tabla[s, a] = precios[t] * a
    r_emb.append(tabla)
contorno_emb = 30.0 * np.arange(S)
lluvia = matrices_embalse([0.2, 0.5, 0.3])
seca = matrices_embalse([0.6, 0.3, 0.1])
P_emb = [lluvia, lluvia, seca, seca]
```
:::cols 50 50
| | Nombre | Contenido |
|---|---|---|
| {1} | `precios` | precio de cada semana |
| {2} | `S` | 4 niveles, de 0 a 3 |
| {3} | `np.nan` en `r_emb` | decisiones no factibles |
| {4} | `r_emb[t][s, a]` | $p_t\,a$ |
| {5} | `P_emb[t][a]` | matriz de turbinar $a$ |
| {6} | `contorno_emb` | $30\,s$ |

Para correr esta clase, ejecute primero las celdas del embalse y la función `induccion_hacia_atras` de la clase 9. Como allá, la posición `t = 0` es la semana 1.
|||
```python
import numpy as np

V_emb, pol_emb, Q_emb = induccion_hacia_atras(
    P_emb, r_emb, contorno_emb)

print("Política óptima (filas: semanas,")
print("columnas: niveles 0 a 3)")
print(pol_emb)
print("Valor con el embalse lleno:",
      round(V_emb[0, 3], 2))
```
:::

=== La regla «usar siempre» en la bicicleta || ejemplo=●○○ Bicicleta
![Al fijar la política usar siempre queda una cadena de Markov, y su valor se calcula de la última semana a la primera](../../../diagramas/c05_politica.svg)

Una **política** $\pi$ asigna una decisión factible a cada época y a cada estado. Al fijarla ya no se escoge nada, y la bicicleta se mueve como una cadena de Markov. Con «usar siempre», la bicicleta que se daña queda mala el resto de la temporada.

El **valor** de la política, $V^\pi_t(s)$, es el retorno total esperado desde la semana $t$ si se sigue la regla.
??? **Minuto 6.** Recuerde los datos: usar deja 22 si está buena y 1 si está mala; reparar cuesta 8 y la deja buena. La temporada dura tres semanas.

=== La regla como una tabla de decisiones || paso=3,4,5 || ejemplo=●○○ Bicicleta
:::cols 42 58
{3} La regla se escribe como la política óptima, con una fila por semana y una columna por estado. En cada casilla va el índice de la decisión.

Con la decisión fija, de cada tabla del modelo se usa una sola fila por estado:

{4} el retorno $r^\pi(s)=r(s,\pi(s))$

{5} la fila $P^\pi(\,\cdot\mid s)=P(\,\cdot\mid s,\pi(s))$

$$r^\pi=\ \begin{array}{c|c} B&22\\ M&1\end{array}\qquad P^\pi=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}$$
|||
```python chico
T = 3
B, M = 0, 1
USAR, REPARAR = 0, 1
r = np.array([[22.0, np.nan], [1.0, -8.0]])
P = [np.array([[0.5, 0.5], [0.0, 1.0]]),     # usar
     np.array([[1.0, 0.0], [1.0, 0.0]])]     # reparar

usar_siempre = np.full((T, 2), USAR)         #@3

r_pi = np.zeros(2)
P_pi = np.zeros((2, 2))
for s in range(2):
    a = usar_siempre[0, s]
    r_pi[s] = r[s, a]                        #@4
    P_pi[s] = P[a][s]                        #@5

print(usar_siempre)
print("r_pi =", r_pi)
print("P_pi =", P_pi[B], P_pi[M])
```
:::
??? `usar_siempre[0, s]` lee la semana 1. Como la regla es igual todas las semanas, basta una matriz. Error frecuente: escribir el nombre de la decisión en la tabla en lugar de su índice.

=== Valor de «usar siempre» semana por semana || paso=6,7 || ejemplo=●○○ Bicicleta
:::cols 50 50
{6} Al final la bicicleta no vale nada, $V^\pi_4=(0;\ 0)$.

{7} Cada semana se suma el retorno de hoy y el promedio de la semana siguiente. No hay máximo.

$$V^\pi_3(B)=22\qquad V^\pi_3(M)=1$$

$$V^\pi_2(B)=22+0{,}5\cdot 22+0{,}5\cdot 1=33{,}5$$
$$V^\pi_2(M)=1+1=2$$

$$V^\pi_1(B)=22+0{,}5\cdot 33{,}5+0{,}5\cdot 2=39{,}75$$
$$V^\pi_1(M)=1+2=3$$
|||
```python
V4 = np.zeros(2)                 #@6
V3 = r_pi + P_pi @ V4            #@7
V2 = r_pi + P_pi @ V3            #@7
V1 = r_pi + P_pi @ V2            #@7

print("       buena  mala")
print("V3 =", V3)
print("V2 =", V2)
print("V1 =", V1)
```

`P_pi @ V4` calcula la suma de los dos estados a la vez. La primera posición es el promedio desde B y la segunda, desde M.
:::

=== Evaluación de una política: del algoritmo a la función || paso=7
:::cols 42 58
**Datos.** $P$, $r$, el contorno y la política $\pi$.

{a} Fijar $V^\pi_{T+1}(s)$ igual al contorno.

{b} Para $t=T,T-1,\dots,1$ y para cada estado $s$:

{c} Leer la decisión de la regla, $a=\pi_t(s)$.

{d} Calcular
$$V^\pi_t(s)=r_t(s,a)+\sum_{s'}P_t(s'\mid s,a)\,V^\pi_{t+1}(s')$$

Frente a `induccion_hacia_atras` desaparecen el ciclo de decisiones y el máximo. La decisión se lee de la tabla.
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
                          np.zeros(2), usar_siempre)
print(V_usar)
```
:::
??? **Minuto 16.** Pida que comparen esta función con la de la clase 9 y digan qué líneas faltan. La salida tiene la semana 1 arriba y el contorno en la última fila.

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
reparar_siempre = np.full((T, 2), USAR)
reparar_siempre[:, M] = REPARAR

V_reparar = evaluar_politica([P] * T, [r] * T,
                    np.zeros(2), reparar_siempre)
V_opt, pol_opt, Q_opt = induccion_hacia_atras(
    [P] * T, [r] * T, np.zeros(2))

print("Usar siempre:   ", V_usar[0])
print("Reparar siempre:", V_reparar[0])
print("Óptima:         ", V_opt[0])
print("Pierde usar siempre:", V_opt[0] - V_usar[0])  #@8
```
:::

=== Las tres reglas del embalse escritas como tablas || paso=3 || ejemplo=●●○ Embalse
:::cols 42 58
{3} Cada regla es una tabla de 4 semanas por 4 niveles, con $\pi_t(s)\le s$.

{a} Turbinar todo: $\pi_t(s)=s$.

{b} Guardar todo: $\pi_t(s)=0$ en las semanas 1 a 3 y $\pi_4(s)=s$.

{c} Dejar un espacio: $\pi_t(3)=1$ en las semanas 1 a 3, cero en los demás niveles y $\pi_4(s)=s$.

Respecto a la bicicleta hay una dificultad nueva. Los precios y los aportes cambian cada semana, así que el valor depende de **cuándo** se vende el agua.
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
??? **Minuto 26.** `espacio[:3, 3] = 1` escribe en las filas 0, 1 y 2 (semanas 1 a 3) de la columna del nivel 3. Pregunta: ¿qué falla si una regla pone $a>s$? El retorno es `nan` y el valor también.

=== Turbinar todo: semanas 4 y 3 a mano || paso=7 || ejemplo=●●○ Embalse
Con esta regla quedan $s-a=0$ unidades. El nivel siguiente es el aporte, $s'=I_t$, y el futuro es el mismo para los cuatro niveles.

| Semana | Futuro $\sum_{i}P(I_t=i)\,V^\pi_{t+1}(i)$ | $V^\pi_t(s)$ | $s=0$ | $s=1$ | $s=2$ | $s=3$ |
|---|---|---|---|---|---|---|
| 4 | $0{,}6\cdot 0+0{,}3\cdot 30+0{,}1\cdot 60=15$ | $80\,s+15$ | 15 | 95 | 175 | 255 |
| 3 | $0{,}6\cdot 15+0{,}3\cdot 95+0{,}1\cdot 175=55$ | $70\,s+55$ | 55 | 125 | 195 | 265 |

```python
t, s = 2, 3                             # semana 3, embalse lleno
a = todo[t, s]
futuro = 0.6 * 15 + 0.3 * 95 + 0.1 * 175     #@7
print("Turbina", a, "| retorno", r_emb[t][s, a], "| futuro", round(futuro, 2),
      "| valor", round(r_emb[t][s, a] + futuro, 2))
```

En la semana 3 la óptima vale 277 con el embalse lleno, 12 más que esta regla. La óptima turbina una unidad y guarda dos para venderlas a 80.

=== Turbinar todo: semanas 2 y 1, y las cuatro con la función || paso=7,8 || ejemplo=●●○ Embalse
:::cols 47 53
{7} En las semanas 2 y 1 los aportes son los de lluvia.

**Semana 2.** El futuro es
$$0{,}2\cdot 55+0{,}5\cdot 125+0{,}3\cdot 195=132$$
y $V^\pi_2(s)=40\,s+132$, es decir, $(132;\ 172;\ 212;\ 252)$.

**Semana 1.** El futuro es
$$0{,}2\cdot 132+0{,}5\cdot 172+0{,}3\cdot 212=176$$
{8} y con el embalse lleno
$$V^\pi_1(3)=40\cdot 3+176=296$$

Es el mismo 296 de la clase 9, que se había obtenido sumando ventas medias.
|||
```python
V_todo = evaluar_politica(
    P_emb, r_emb, contorno_emb, todo)      #@7

print("nivel         0    1    2    3")
for t in range(4):
    print("semana", t + 1, " ", V_todo[t].round(1))
print("final     ", V_todo[4])
print()
print("Turbinar todo desde el nivel 3:",
      round(V_todo[0, 3], 2))              #@8
```

La función entrega el valor de la regla en todos los niveles y en todas las semanas. La suma de ventas medias solo servía para el embalse lleno en la semana 1.
:::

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

=== Simulación de una temporada con la política óptima || paso=1,2,3,4,5,6 || ejemplo=●●○ Embalse
:::cols 40 60
El valor es un promedio. Una temporada concreta puede dar más o menos. Para verlo se sigue el embalse semana por semana.

{a} Observar el nivel y leer la decisión en la tabla.

{b} Cobrar $p_t\,a$.

{c} Sortear el aporte con las probabilidades de esa semana.

{d} Actualizar el nivel, $s'=\min(s-a+I_t,3)$. Lo que pasa de 3 se vierte.

{e} Al final, cobrar 30 por cada unidad que quede.
|||
```python chico
aportes = [[0.2, 0.5, 0.3], [0.2, 0.5, 0.3],
           [0.6, 0.3, 0.1], [0.6, 0.3, 0.1]]
np.random.seed(2026)

s = 3
ingreso = 0
for t in range(4):
    a = pol_emb[t, s]                               #@a
    ingreso += precios[t] * a                       #@b
    i = np.random.choice(3, p=aportes[t])           #@c
    vertido = max(s - a + i - CAPACIDAD, 0)         #@d
    siguiente = min(s - a + i, CAPACIDAD)           #@d
    print("Semana", t + 1, "| nivel", s, "| turbina", a,
          "| aporte", i, "| vierte", vertido)
    s = siguiente                                   #@d
ingreso += 30 * s                                   #@e
print("Queda", s, "| ingreso de la temporada:", ingreso)
```
:::
??? **Minuto 46.** Recorra la salida con el curso y pida el ingreso a mano antes de mostrar la última línea. `np.random.choice(3, p=...)` devuelve 0, 1 o 2 con esas probabilidades.

=== Simulación de 10 000 temporadas || paso=7,8 || ejemplo=●●○ Embalse
:::cols 40 60
{a} La función repite la temporada `n` veces y guarda el ingreso y el agua vertida de cada una.

{b} La semilla está dentro de la función. Así las dos políticas reciben los mismos aportes, y la diferencia se debe solo a las decisiones.

{8} Los promedios quedan cerca de los valores exactos:

| | Exacto | Simulado |
|---|---|---|
| Óptima | 345,12 | 345,4 |
| Turbinar todo | 296,00 | 296,2 |

La óptima vierte 0,34 unidades por temporada y turbinar todo no vierte nada. Guardar agua para las semanas caras implica aceptar algo de vertimiento.
|||
```python chico
def simular_embalse(politica, n):
    np.random.seed(2026)                              #@b
    ingresos = np.zeros(n)                            #@a
    vertidos = np.zeros(n)                            #@a
    for k in range(n):                                #@a
        s = 3
        for t in range(4):
            a = politica[t, s]
            ingresos[k] += precios[t] * a
            i = np.random.choice(3, p=aportes[t])
            vertidos[k] += max(s - a + i - CAPACIDAD, 0)
            s = min(s - a + i, CAPACIDAD)
        ingresos[k] += 30 * s
    return ingresos, vertidos

ing_opt, ver_opt = simular_embalse(pol_emb, 10000)
ing_todo, ver_todo = simular_embalse(todo, 10000)

print("Óptima: ", round(ing_opt.mean(), 1),          #@8
      "| vierte", round(ver_opt.mean(), 2))
print("Todo:   ", round(ing_todo.mean(), 1),         #@8
      "| vierte", round(ver_todo.mean(), 2))
```
:::

=== Diferencia entre las dos políticas en cada temporada || paso=8 || ejemplo=●●○ Embalse
:::cols 52 48
```python oculto alt="Histograma de la diferencia de ingreso entre la política óptima y turbinar todo en 10 000 temporadas"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.2))
dif = ing_opt - ing_todo
valores, veces = np.unique(dif, return_counts=True)
colores = [VINO if v < 0 else (GRIS if v == 0 else AZUL) for v in valores]
eje.bar(valores, veces / 100, width=7, color=colores)
eje.axvline(dif.mean(), color=DORADO, linestyle="--")
arriba = veces.max() / 100
eje.set_ylim(0, arriba * 1.25)
eje.text(dif.mean() + 3, arriba * 1.16, f"promedio {dif.mean():.1f}".replace(".", ","), color=DORADO)
eje.set_xlabel("Ingreso de la óptima menos ingreso de turbinar todo")
eje.set_ylabel("Temporadas (%)")
```
|||
Con los mismos aportes, la óptima gana en el 90,6 % de las temporadas, empata en el 5,2 % y pierde en el 4,2 %.

Pierde cuando llueve mucho, porque parte del agua que guardó se vierte. Una política se juzga por el promedio de muchas temporadas.

```python chico
dif = ing_opt - ing_todo
print("Gana: ", round((dif > 0).mean() * 100, 1), "%")
print("Empata:", round((dif == 0).mean() * 100, 1), "%")
print("Pierde:", round((dif < 0).mean() * 100, 1), "%")
print("Diferencia media:", round(dif.mean(), 1))
```
:::

=== Valor del agua en la semana 1, a mano || paso=7 || ejemplo=●●○ Embalse
Sea $W_t(y)$ el valor esperado de dejar $y$ unidades después de turbinar. El **valor del agua** de la unidad $y$ es lo que agrega guardarla, $W_t(y)-W_t(y-1)$. En la semana 1 se usa $V_2=(140{,}6;\ 213{,}6;\ 263;\ 303)$.

| $y$ | $W_1(y)$ | Valor de la unidad $y$ | Precio 40 |
|---|---|---|---|
| 0 | $0{,}2\cdot 140{,}6+0{,}5\cdot 213{,}6+0{,}3\cdot 263=213{,}82$ | | |
| 1 | $0{,}2\cdot 213{,}6+0{,}5\cdot 263+0{,}3\cdot 303=265{,}12$ | $265{,}12-213{,}82=51{,}30$ | se guarda |
| 2 | $0{,}2\cdot 263+0{,}5\cdot 303+0{,}3\cdot 303=295$ | $295-265{,}12=29{,}88$ | se turbina |
| 3 | $0{,}2\cdot 303+0{,}5\cdot 303+0{,}3\cdot 303=303$ | $303-295=8$ | se turbina |

Cada unidad adicional vale menos, porque es más probable que se vierta. Se turbinan las unidades cuyo valor es menor que el precio. Con el embalse lleno son la tercera y la segunda, es decir, 2 unidades, la misma decisión de la política óptima.
??? **Minuto 56.** Pregunta: con el embalse en 2, ¿cuántas se turbinan? Solo la segunda, una unidad.

=== Valor del agua en las cuatro semanas || paso=7,8 || ejemplo=●●○ Embalse
:::cols 48 52
```python oculto alt="Valor de guardar cada unidad de agua por semana comparado con el precio"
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
??? **Minuto 63.** Dos minutos para llenar las seis casillas con A o B. Pregunta: ¿qué empuja el precio hacia abajo, que queden muchos cupos o que quede poco tiempo?

=== Épocas, estados y decisiones del vuelo || paso=1,2,3 || ejemplo=●●● Vuelo
:::cols 44 56
{1} Los períodos $t=1,2,3$.

{2} Los cupos que quedan al comenzar el período, $\mathcal S=\{0,1,2\}$.

{3} $\mathcal A(c)=\{\text{alto},\text{bajo}\}$. Con $c=0$ no hay nada que vender y las dos decisiones dan 0.

{a} Se vende si llega un cliente **y** acepta el precio. Las dos probabilidades se multiplican:

$$q(\text{alto})=0{,}6\cdot 0{,}4=0{,}24$$
$$q(\text{bajo})=0{,}6\cdot 0{,}9=0{,}54$$
|||
```python
T = 3                                      #@1
CUPOS = 2
n = CUPOS + 1                              #@2

acciones = ["alto", "bajo"]                #@3
ALTO, BAJO = 0, 1                          #@3
precios_vuelo = np.array([200.0, 120.0])   #@3

llegada = 0.6
acepta = np.array([0.4, 0.9])
prob_venta = llegada * acepta              #@a

print("Estados:", list(range(n)))
for a in range(2):
    print("Precio", acciones[a], precios_vuelo[a],
          "-> vende con", round(prob_venta[a], 2))
```
:::

=== Retornos y contorno del vuelo || paso=4,6 || ejemplo=●●● Vuelo
:::cols 44 56
{4} El retorno es el ingreso esperado del período, $r(c,a)=q(a)\cdot\text{precio}(a)$ si queda algún cupo.

| $r(c,a)$ | alto | bajo |
|---|---|---|
| $c=0$ | 0 | 0 |
| $c=1$ | $0{,}24\cdot 200=48$ | $0{,}54\cdot 120=64{,}8$ |
| $c=2$ | 48 | 64,8 |

{6} Los cupos que quedan después del período 3 no valen nada, $V_4(c)=0$.

En un solo período el precio bajo deja más dinero. El alto puede convenir porque conserva el cupo para después.
|||
```python
r_vue = np.zeros((n, 2))                     #@4
for c in range(1, n):                        #@4
    for a in range(2):                       #@4
        r_vue[c, a] = prob_venta[a] * precios_vuelo[a]  #@4

contorno_vue = np.zeros(n)                   #@6

print("    alto   bajo")
print(r_vue)
print("V4 =", contorno_vue)
```
:::
??? Error frecuente: poner 200 y 120 como retornos. Ese ingreso solo se recibe si hay venta.

=== Transiciones del vuelo || paso=5 || ejemplo=●●● Vuelo
:::cols 44 56
{5} Con venta se pasa de $c$ a $c-1$; sin venta se sigue en $c$.

$$P^{\text{alto}}=\ \begin{array}{c|ccc} & 0&1&2\\ \hline 0&1&0&0\\ 1&0{,}24&0{,}76&0\\ 2&0&0{,}24&0{,}76\end{array}$$

$$P^{\text{bajo}}=\ \begin{array}{c|ccc} & 0&1&2\\ \hline 0&1&0&0\\ 1&0{,}54&0{,}46&0\\ 2&0&0{,}54&0{,}46\end{array}$$

Con cero cupos el estado ya no cambia. El precio bajo mueve más rápido la cadena hacia ese estado.
|||
```python
P_vue = []
for a in range(2):
    P_a = np.zeros((n, n))
    P_a[0, 0] = 1.0                          #@5
    for c in range(1, n):
        P_a[c, c - 1] = prob_venta[a]        #@5
        P_a[c, c] = 1 - prob_venta[a]        #@5
    P_vue.append(P_a)

print("Precio alto:")
print(P_vue[ALTO])
print("Precio bajo:")
print(P_vue[BAJO])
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
V_vue, pol_vue, Q_vue = induccion_hacia_atras([P_vue] * T, [r_vue] * T, contorno_vue)   #@7
print("Período 3, un cupo:", Q_vue[2, 1].round(3), "| dos cupos:", Q_vue[2, 2].round(3))
print("Período 2, un cupo:", Q_vue[1, 1].round(3), "| dos cupos:", Q_vue[1, 2].round(3))
```

Con un cupo conviene esperar al cliente que paga 200, porque todavía queda otro período para venderlo a 120. Con dos cupos vender uno no reduce el futuro: en el período 3 vale lo mismo tener uno que dos.
??? **Minuto 72.** La función es la de la clase 9. Pida que calculen la fila de $c=2$ antes de mostrarla.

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
umbral = ((r_vue[1, BAJO] - r_vue[1, ALTO])      #@a
          / (prob_venta[BAJO] - prob_venta[ALTO]))  #@a
print("Umbral:", round(umbral, 2))

for t in range(T):
    for c in range(1, n):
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
:::cols 40 60
La probabilidad de aceptar 200 sube de 0,4 a 0,5. Lo demás sigue igual.

1. Calcule $q(\text{alto})$ y el retorno del precio alto.
2. Calcule el nuevo umbral de $\Delta$.
3. En el período 2 con dos cupos, ¿qué precio conviene?
4. ¿Qué línea del código cambia?
|||
<details>
<summary>Respuesta (tecla R)</summary>

$q(\text{alto})=0{,}6\cdot 0{,}5=0{,}30$ y el retorno es $0{,}30\cdot 200=60$. El umbral baja a $(64{,}8-60)/(0{,}54-0{,}30)=20$.

En el período 2, $\Delta_3(2)=64{,}8-64{,}8=0$ y conviene el bajo.

```python chico
q5 = llegada * np.array([0.5, 0.9])
r5 = np.zeros((3, 2))
P5 = [np.eye(3), np.eye(3)]
for a in range(2):
    for c in [1, 2]:
        r5[c, a] = q5[a] * precios_vuelo[a]
        P5[a][c, c - 1] = q5[a]
        P5[a][c, c] = 1 - q5[a]
V5, pol5, Q5 = induccion_hacia_atras([P5]*3, [r5]*3, np.zeros(3))
for t in range(3):
    print("Período", t + 1, "| 1 cupo:", acciones[pol5[t, 1]],
          "| 2 cupos:", acciones[pol5[t, 2]])
```

Cambia la línea de `acepta`. Con dos cupos en el período 1 ahora se cobra 200, porque $\Delta_2(2)=24{,}24$ supera 20.

</details>
:::
??? **Minuto 78.** Cinco minutos en parejas. La respuesta se abre con la tecla R o con un clic.

=== El modelo del vuelo para cualquier número de cupos || paso=1,2,4,5,6,7 || ejemplo=●●● Vuelo
:::cols 38 62
Con 10 cupos y 40 períodos no conviene hacer la cuenta a mano. Las líneas de las láminas anteriores se juntan en una función que recibe los dos tamaños.

{2} Los estados van de 0 a `cupos`.

{4} {5} Se llenan los retornos y las matrices.

{1} {6} Se repiten los datos en cada período y se agrega el contorno.

{7} Se resuelve con la misma función.

El problema tiene 40 períodos, 11 estados y 2 decisiones. El valor óptimo con 10 cupos es 1790,73.
|||
```python chico
def modelo_vuelo(cupos, periodos):
    n = cupos + 1                                     #@2
    r = np.zeros((n, 2))
    P = []
    for a in range(2):
        P_a = np.zeros((n, n))
        P_a[0, 0] = 1.0                               #@5
        for c in range(1, n):
            r[c, a] = prob_venta[a] * precios_vuelo[a]   #@4
            P_a[c, c - 1] = prob_venta[a]             #@5
            P_a[c, c] = 1 - prob_venta[a]             #@5
        P.append(P_a)
    return [P] * periodos, [r] * periodos, np.zeros(n)   #@6

P_10, r_10, contorno_10 = modelo_vuelo(10, 40)        #@1
V_10, pol_10, Q_10 = induccion_hacia_atras(           #@7
    P_10, r_10, contorno_10)                          #@7

P_2, r_2, contorno_2 = modelo_vuelo(2, 3)
V_2, pol_2, Q_2 = induccion_hacia_atras(P_2, r_2, contorno_2)
print("2 cupos,  3 períodos:", round(V_2[0, 2], 2))
print("10 cupos, 40 períodos:", round(V_10[0, 10], 2))
```
:::
??? El caso de 2 cupos y 3 períodos vuelve a dar 176,93. Conviene probar toda función con el ejemplo que ya se hizo a mano antes de usarla con uno grande.

=== Precio óptimo según los cupos y el período || paso=8 || ejemplo=●●● Vuelo
:::cols 54 46
```python oculto alt="Mapa del precio óptimo por período y cupos: alto a la izquierda y bajo a la derecha"
from matplotlib.colors import ListedColormap
fig, eje = plt.subplots(figsize=(6.6, 4.3))
mapa = np.where(pol_10[:, 1:].T == ALTO, 1, 0)
eje.imshow(mapa, origin="lower", aspect="auto", cmap=ListedColormap(["#e6ebf5", AZUL]), extent=[0.5, 40.5, 0.5, 10.5])
eje.text(11, 4, "200", color="white", fontsize=16, ha="center", va="center")
eje.text(33, 8.5, "120", color=AZUL, fontsize=16, ha="center", va="center")
eje.set_xticks([1, 10, 20, 30, 40]); eje.set_yticks(range(1, 11))
eje.set_xlabel("Período"); eje.set_ylabel("Cupos que quedan"); eje.grid(False)
```
|||
Cada casilla es una decisión. La frontera es el punto en que $\Delta_{t+1}(c)$ baja de 56.

Si todavía quedan los 10 cupos, se cobra 200 hasta el período 16. Con 5 cupos se sostiene hasta el 29 y con uno solo, hasta el 39.

```python
for c in [10, 5, 1]:
    ultimo = 0
    for t in range(40):
        if pol_10[t, c] == ALTO:       #@8
            ultimo = t + 1             #@8
    print(c, "cupos: 200 hasta el", ultimo)
```
:::

Para operar basta esta tabla. Al comenzar cada período se cuentan los cupos y se lee el precio.

=== El precio variable frente a dos precios fijos || paso=8 || ejemplo=●●● Vuelo
:::cols 48 52
```python oculto alt="Ingreso esperado con precio óptimo, siempre 200 y siempre 120, para 1 a 30 cupos"
fig, eje = plt.subplots(figsize=(6.4, 4.4))
cupos = np.arange(1, 31)
opt, alt, baj = [], [], []
for c0 in cupos:
    Pc, rc, gc = modelo_vuelo(c0, 40)
    opt.append(induccion_hacia_atras(Pc, rc, gc)[0][0, c0])
    alt.append(evaluar_politica(Pc, rc, gc, np.full((40, c0 + 1), ALTO))[0, c0])
    baj.append(evaluar_politica(Pc, rc, gc, np.full((40, c0 + 1), BAJO))[0, c0])
opt, alt, baj = np.array(opt), np.array(alt), np.array(baj)
eje.plot(cupos, opt, color=AZUL); eje.plot(cupos, alt, color=VINO, linestyle="--"); eje.plot(cupos, baj, color=VERDE, linestyle="--")
eje.text(30, 2440, "óptima", color=AZUL, ha="right"); eje.text(30, 1800, "siempre 200", color=VINO, ha="right"); eje.text(10.5, 1130, "siempre 120", color=VERDE)
eje.set_xlabel("Cupos al comenzar, con 40 períodos"); eje.set_ylabel("Ingreso esperado"); eje.set_ylim(0, 2750)
mejor = np.maximum(alt, baj)
gana = 100 * (opt - mejor) / mejor
k = np.argmax(gana)
eje.plot([cupos[k]] * 2, [mejor[k], opt[k]], color=DORADO, linewidth=3)
eje.text(cupos[k] - 0.4, opt[k] + 90, f"{gana[k]:.1f} % con {cupos[k]} cupos".replace(".", ","), color=DORADO, ha="right")
```
|||
Un precio fijo es una política con la misma decisión en todas las casillas, y se evalúa igual que las reglas del embalse.

```python
siempre_200 = np.full((40, 11), ALTO)
siempre_120 = np.full((40, 11), BAJO)
V_200 = evaluar_politica(P_10, r_10,
                         contorno_10, siempre_200)
V_120 = evaluar_politica(P_10, r_10,
                         contorno_10, siempre_120)
print("Siempre 200:", round(V_200[0, 10], 2))    #@8
print("Siempre 120:", round(V_120[0, 10], 2))    #@8
print("Óptima:     ", round(V_10[0, 10], 2))     #@8
```
:::

Con 10 cupos, cobrar siempre 200 pierde 47,7, un 2,7 % de la óptima, y puede bastar. Con 16 cupos la óptima supera en 15,7 % al mejor precio fijo. Con pocos cupos basta el precio alto y con muchos, el bajo.
??? **Minuto 86.** Pregunta: ¿cuándo vale la pena un sistema que cambie los precios? Cuando la capacidad se parece a la demanda.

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
