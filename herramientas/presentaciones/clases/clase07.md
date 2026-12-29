numero: 7
titulo: Forma canónica y matriz fundamental
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 7. Forma canónica y matriz fundamental || tipo=portada
Modelos de decisión en el tiempo · Semana 4, primera clase

Al terminar, usted reconoce los estados en los que un proceso termina, separa la matriz de transición en $Q$ y $R$, calcula $N=(I-Q)^{-1}$ en Python y lee en ella cuánto dura el proceso y dónde termina.

=== El problema: qué parte de la cartera se va a cobrar || ejemplo=Cuentas por cobrar
:::cols 48 52
Una distribuidora vende a crédito y clasifica cada peso que le deben según su antigüedad. Cada mes, un peso se paga, sigue en el mismo tramo, envejece o se castiga como incobrable.

Hoy la cartera suma 185 millones. La empresa debe separar una provisión, es decir, el dinero que espera no recuperar.

¿De cuánto haría usted la provisión? De un peso recién vendido, ¿qué fracción cree que termina castigada?
|||
| Antigüedad (días) | Cartera de hoy (millones) |
|---|---|
| 0–30 | 120 |
| 31–60 | 45 |
| 61–90 | 20 |

| Cada mes | Se paga | Sigue igual | Envejece | Se castiga |
|---|---|---|---|---|
| 0–30 | 0,6 | 0 | 0,4 | 0 |
| 31–60 | 0,4 | 0,1 | 0,5 | 0 |
| 61–90 | 0,3 | 0,3 | – | 0,4 |
:::
??? **Minuto 0.** Pida que cada estudiante escriba las dos cifras, la provisión en millones y la fracción. La fracción se retoma en la lámina 25 y la provisión, en las láminas 26 y 29.

=== Lo que se castiga en los dos primeros meses || ejemplo=Cuentas por cobrar
:::cols 46 54
Solo se castiga desde el tramo de 61–90, con probabilidad 0,4. En el primer mes se espera castigar
$$20\cdot 0{,}4=8\ \text{millones}$$

En ese mes, la mitad de los 45 millones de 31–60 envejece y el 30 % de los 20 de 61–90 sigue ahí. El segundo mes empieza con
$$45\cdot 0{,}5+20\cdot 0{,}3=28{,}5$$
y se castigan $28{,}5\cdot 0{,}4=11{,}4$ millones más.

En dos meses van 19,4 millones y todavía queda cartera sin resolver. Falta sumar todos los meses que siguen, hasta que cada peso termine pagado o castigado.
|||
```python
tramo_1 = 120.0
tramo_2 = 45.0
tramo_3 = 20.0

castigo_mes_1 = tramo_3 * 0.4

nuevo_tramo_3 = tramo_2 * 0.5 + tramo_3 * 0.3
castigo_mes_2 = nuevo_tramo_3 * 0.4

print("Mes 1:", castigo_mes_1)
print("61-90 al empezar el mes 2:", nuevo_tramo_3)
print("Mes 2:", round(castigo_mes_2, 2))
print("Suma:", round(castigo_mes_1 + castigo_mes_2, 2))
```
:::
??? Error frecuente: dar por respuesta 8 millones. Es el castigo de un solo mes, y los 120 millones de 0–30 todavía pueden terminar castigados.

=== Un trámite que se corrige y se reenvía || ejemplo=●○○ Trámite
![Diagrama de transiciones del trámite y su matriz, con los bloques Q, R, cero e identidad](../../../diagramas/c04_canonica.svg)

Una oficina mira cada trámite una vez al día. De revisión pasa a corrección con probabilidad 0,4, se aprueba con 0,5 o se rechaza con 0,1. De corrección vuelve a revisión con probabilidad 0,5, se aprueba con 0,3 o se rechaza con 0,2. Un trámite aprobado o rechazado ya no se mueve.

¿Cuántos días dura en promedio un trámite que hoy entra a revisión y con qué probabilidad se aprueba?
??? **Minuto 8.** Pida una estimación de los dos números. Pregunta: ¿qué tienen en común A y X en el diagrama? Cada uno vuelve a sí mismo con probabilidad 1.

=== Temporalidad, variable y espacio de estados del trámite || paso=1,2,3 || ejemplo=●○○ Trámite
:::cols 46 54
El trámite se modela como una **cadena de Markov**. El estado de mañana depende solo del estado de hoy.

{1} Se observa el trámite una vez al día, $n=0,1,2,\dots$

{2} $X_n$ es la situación del trámite el día $n$.

{3} $\mathcal S=\{V,C,A,X\}$, es decir, en revisión, en corrección, aprobado y rechazado.

Un estado es **absorbente** si la cadena no sale de él. Aquí lo son A y X. Los demás, V y C, son **transitorios**, porque al final se dejan para siempre.

Los transitorios se escriben primero, para poder separar después la matriz.
|||
```python
import numpy as np
np.set_printoptions(suppress=True, precision=4)

# n = 0, 1, 2, ... cuenta días         #@1

# X_n: situación del trámite el día n  #@2

estados = ["V", "C", "A", "X"]         #@3
V, C, A, X = 0, 1, 2, 3                #@3

k = 2      # número de transitorios    #@3

print("Transitorios:", estados[:k])
print("Absorbentes: ", estados[k:])
```
:::

=== Matriz de transición del trámite || paso=4 || ejemplo=●○○ Trámite
:::cols 46 54
{4} La fila es el estado de hoy y la columna, el de mañana.

$$P=\;\begin{array}{c|cc|cc} & V&C&A&X\\ \hline V&0&0{,}4&0{,}5&0{,}1\\ C&0{,}5&0&0{,}3&0{,}2\\ \hline A&0&0&1&0\\ X&0&0&0&1\end{array}$$

La fila de V dice que mañana el trámite estará en corrección con probabilidad 0,4, aprobado con 0,5 o rechazado con 0,1.

Las filas de A y de X llevan un 1 en la diagonal, porque esos estados son absorbentes.
|||
```python
P = np.array([
    [0.0, 0.4, 0.5, 0.1],     #@4
    [0.5, 0.0, 0.3, 0.2],     #@4
    [0.0, 0.0, 1.0, 0.0],     #@4
    [0.0, 0.0, 0.0, 1.0],     #@4
])

print("Sumas:", P.sum(axis=1))

for s in range(4):
    if P[s, s] == 1:
        print(estados[s], "es absorbente")
```
:::

=== Separación de la matriz en Q y R || paso=5 || ejemplo=●○○ Trámite
:::cols 46 54
{a} Con los transitorios primero, $P$ queda en **forma canónica**:
$$P=\begin{pmatrix}Q&R\\ \mathbf 0&I\end{pmatrix}$$

$Q$ va de transitorio a transitorio y $R$, de transitorio a absorbente:
$$Q=\begin{pmatrix}0&0{,}4\\ 0{,}5&0\end{pmatrix}\qquad R=\begin{pmatrix}0{,}5&0{,}1\\ 0{,}3&0{,}2\end{pmatrix}$$

La fila de V en $Q$ suma 0,4. Lo que le falta para uno, 0,6, es la probabilidad de que el trámite termine mañana.
|||
```python
Q = P[:k, :k]     #@a
R = P[:k, k:]     #@a

print("Q =")
print(Q)
print("R =")
print(R)
print("Sigue abierto:", Q.sum(axis=1))
print("Termina:      ", R.sum(axis=1))
```

`P[:k, :k]` toma las primeras $k$ filas y las primeras $k$ columnas. `P[:k, k:]` toma las mismas filas y las columnas desde la $k$ en adelante.
:::
??? Error frecuente: escribir `P[k:, :k]`, que es el bloque de ceros. Pida que señalen cada bloque sobre la matriz de la lámina anterior.

=== Días que el trámite pasa en cada estado || paso=5 || ejemplo=●○○ Trámite
![La matriz fundamental suma la identidad, Q, Q al cuadrado, Q al cubo y las potencias siguientes](../../../diagramas/c04_fundamental.svg)

La fila de V en $Q^n$ da la probabilidad de que el trámite esté en V o en C el día $n$. Dentro de dos días está otra vez en revisión con probabilidad $0{,}4\cdot 0{,}5=0{,}2$, que es ir a corrección y volver.

Al sumar esas probabilidades día por día se obtiene el número esperado de días en cada estado. La suma de todas las potencias es la **matriz fundamental** $N$. Es también la inversa de $I-Q$, porque al multiplicar la suma por $I-Q$ se cancelan todos los términos y queda $I$.

=== Cálculo de la matriz fundamental || paso=5 || ejemplo=●○○ Trámite
:::cols 48 52
{b} Restar $Q$ de la identidad:
$$I-Q=\begin{pmatrix}1&-0{,}4\\ -0{,}5&1\end{pmatrix}$$

{c} Invertir. El determinante es $1-0{,}4\cdot 0{,}5=0{,}8$, y
$$N=\frac{1}{0{,}8}\begin{pmatrix}1&0{,}4\\ 0{,}5&1\end{pmatrix}=\begin{pmatrix}1{,}25&0{,}5\\ 0{,}625&1{,}25\end{pmatrix}$$

Desde V se esperan 1,25 días en revisión, contando el de hoy, y 0,5 en corrección.

El ciclo suma $I+Q+Q^2+Q^3$. Con cuatro términos la fila de V ya va en 1,2 y 0,48.
|||
```python
I_menos_Q = np.eye(k) - Q          #@b
N = np.linalg.inv(I_menos_Q)       #@c
print("N =")
print(N)

suma = np.zeros((k, k))
potencia = np.eye(k)               # Q elevado a 0
for n in range(4):
    suma = suma + potencia
    potencia = potencia @ Q
print("Suma de cuatro términos =")
print(suma)
```
:::
??? Error frecuente: `1 - Q` en lugar de `np.eye(k) - Q`. Python resta 1 a todas las entradas y no avisa.

=== Duración y destino del trámite || paso=5 || ejemplo=●○○ Trámite
:::cols 48 52
La fila de V en $N$ es $(1{,}25;\ 0{,}5)$.

{d} La duración esperada es la suma de los días en los transitorios, $\mathbf t=N\mathbf 1$:
$$t_V=1{,}25+0{,}5=1{,}75$$

{e} Para terminar aprobado hay que estar en V o en C y pasar de ahí a A. Cada día de visita se multiplica por esa probabilidad, $B=NR$:
$$b_{VA}=1{,}25\cdot 0{,}5+0{,}5\cdot 0{,}3=0{,}775$$
$$b_{VX}=1{,}25\cdot 0{,}1+0{,}5\cdot 0{,}2=0{,}225$$
|||
```python
t = N.sum(axis=1)                         #@d
B = N @ R                                 #@e

print("Días desde V:", t[V])
print("Días desde C:", t[C])
print("B =")
print(B)

# La misma cuenta, término por término
aprobado = N[V, V] * R[V, 0] + N[V, C] * R[C, 0]   #@e
print("Aprobado desde V:", round(aprobado, 3))
print("Suma de la fila de V:", round(B[V].sum(), 3))
```
:::
??? En `R` la columna 0 es A y la columna 1 es X. Pregunta: ¿por qué suman uno las filas de $B$? Porque todo trámite termina aprobado o rechazado.

=== Solución del trámite || paso=6 || ejemplo=●○○ Trámite
![Distribución de los días hasta terminar el trámite, con media 1,75](../../../diagramas/c04_varianza.svg)

El trámite dura 1,75 días en promedio y se aprueba con probabilidad 0,775. El 60 % termina el primer día, pero después de dos días sigue abierto el 20 %, así que la oficina no debería prometer la respuesta en dos días a todos.

Si el trámite ya está en corrección, la segunda fila de $N$ da $0{,}625+1{,}25=1{,}875$ días, y la aprobación baja a $0{,}625\cdot 0{,}5+1{,}25\cdot 0{,}3=0{,}6875$.

=== Una jugadora que apuesta hasta llegar a 4 fichas || ejemplo=●●○ Ruina del jugador
```python oculto alt="Cadena de la jugadora con capital de 0 a 4 fichas; sube con probabilidad 0,4 y baja con 0,6; 0 y 4 son absorbentes"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(11, 2.5))
eje.set_xlim(-0.75, 8.75); eje.set_ylim(-0.95, 1.05); eje.set_aspect("equal"); eje.axis("off")
colores = [VINO, "#e7ecf5", "#e7ecf5", "#e7ecf5", VERDE]
for i in range(5):
    absorbe = i in (0, 4)
    eje.add_patch(plt.Circle((2 * i, 0), 0.33, facecolor=colores[i], edgecolor=colores[i] if absorbe else AZUL, linewidth=1.8, zorder=3))
    eje.text(2 * i, 0, str(i), ha="center", va="center", fontsize=15, fontweight="bold", color="white" if absorbe else AZUL, zorder=4)
def flecha(a, b, color, texto, y):
    eje.annotate("", xy=(b, 0), xytext=(a, 0), arrowprops=dict(arrowstyle="-|>", color=color, lw=1.7, shrinkA=20, shrinkB=20, connectionstyle="arc3,rad=-0.3"))
    eje.text((a + b) / 2, y, texto, ha="center", va="center", color=color, fontsize=13)
for i in (1, 2, 3):
    flecha(2 * i, 2 * i + 2, VERDE, "0,4", 0.52)
    flecha(2 * i, 2 * i - 2, VINO, "0,6", -0.52)
eje.text(0, -0.72, "ruina", ha="center", color=VINO, fontsize=13)
eje.text(8, -0.72, "meta", ha="center", color=VERDE, fontsize=13)
```

:::cols 60 40
Una jugadora apuesta una ficha por ronda. La gana con probabilidad 0,4 y la pierde con 0,6. Se retira cuando llega a 4 fichas o cuando se queda sin ninguna.

Si empieza con 2 fichas, está a la misma distancia de la ruina y de la meta. ¿Con qué probabilidad llega a la meta?
|||
| Fichas al empezar | 1 | 2 | 3 |
|---|---|---|---|
| Su probabilidad de llegar a 4 | | | |
:::

Respecto al trámite hay una dificultad nueva. Desde 2 fichas no se termina en una sola ronda, así que hay que seguir recorridos de varias rondas.
??? **Minuto 32.** Deje un minuto para llenar la tabla. Error frecuente: escribir 0,4 en la casilla de 2 fichas, que es la probabilidad de ganar una sola ronda. Se compara en la lámina 18.

=== Temporalidad, variable y espacio de estados del juego || paso=1,2,3 || ejemplo=●●○ Ruina del jugador
:::cols 46 54
{1} Se observa el juego al terminar cada ronda. El período 0 es antes de la primera apuesta.

{2} $X_n$ es el número de fichas después de $n$ rondas.

{3} $\mathcal S=\{0,1,2,3,4\}$. Los transitorios son 1, 2 y 3; los absorbentes, 0 y 4.

En el código van primero los transitorios. El capital 1 queda en la posición 0, el capital 2 en la 1 y el 3 en la 2. La posición es siempre el capital menos 1.
|||
```python
# n = 0, 1, 2, ... cuenta rondas         #@1

# X_n: fichas después de n rondas        #@2

META = 4                                 #@3
transitorios = []                        #@3
for capital in range(1, META):           #@3
    transitorios.append(capital)         #@3
absorbentes = [0, META]                  #@3
RUINA, LLEGA = 0, 1     # columnas de R  #@3

print("Transitorios:", transitorios)
print("Absorbentes: ", absorbentes)
print("Posición del capital 2:", transitorios.index(2))
```
:::

=== Transiciones del juego en forma canónica || paso=4 || ejemplo=●●○ Ruina del jugador
:::cols 42 58
{4} Ganar suma una ficha y perder resta una. Si el nuevo capital es 0 o 4, la probabilidad va a $R$; en los demás casos va a $Q$.

$$Q=\;\begin{array}{c|ccc} &1&2&3\\ \hline 1&0&0{,}4&0\\ 2&0{,}6&0&0{,}4\\ 3&0&0{,}6&0\end{array}$$
$$R=\;\begin{array}{c|cc} &0&4\\ \hline 1&0{,}6&0\\ 2&0&0\\ 3&0&0{,}4\end{array}$$

La fila de 2 en $R$ solo tiene ceros, porque con 2 fichas el juego no termina en la ronda siguiente.
|||
```python chico
p = 0.4
Q_jug = np.zeros((3, 3))
R_jug = np.zeros((3, 2))

for capital in transitorios:
    fila = capital - 1
    if capital + 1 == META:
        R_jug[fila, LLEGA] = p             #@4
    else:
        Q_jug[fila, fila + 1] = p          #@4
    if capital - 1 == 0:
        R_jug[fila, RUINA] = 1 - p         #@4
    else:
        Q_jug[fila, fila - 1] = 1 - p      #@4

print(np.hstack([Q_jug, R_jug]))    # Q y R juntas
print("Sumas:", Q_jug.sum(axis=1) + R_jug.sum(axis=1))
```
:::

=== Análisis de una cadena absorbente: del algoritmo a la función || paso=5
:::cols 46 54
**Datos.** $P$ en forma canónica, con los transitorios primero, ya separada en $Q$ y $R$.

{b} Calcular $I-Q$, con la identidad del tamaño de $Q$.

{c} Invertir para obtener $N=(I-Q)^{-1}$. La entrada $N_{ij}$ es el número esperado de visitas a $j$ si se empieza en $i$.

{d} Sumar las filas, $\mathbf t=N\mathbf 1$. Es el número esperado de períodos hasta terminar.

{e} Multiplicar $B=NR$. La entrada $b_{ia}$ es la probabilidad de terminar en $a$ si se empieza en $i$.

Los pasos son los del trámite. La función evita repetirlos en cada problema.
|||
```python
def analisis_absorbente(Q, R):
    k = len(Q)
    I_menos_Q = np.eye(k) - Q          #@b
    N = np.linalg.inv(I_menos_Q)       #@c
    t = N.sum(axis=1)                  #@d
    B = N @ R                          #@e
    return N, B, t


# Comprobación con el trámite
N, B, t = analisis_absorbente(Q, R)
print("N, fila de V:", N[V])
print("B, fila de V:", B[V])
print("t, desde V:  ", t[V])
```
:::
??? **Minuto 42.** Pida que digan qué forma tiene cada resultado si hay $k$ transitorios y $r$ absorbentes: $N$ es $k\times k$, $B$ es $k\times r$ y $\mathbf t$ tiene $k$ números.

=== La fila de 2 fichas en la matriz fundamental, a mano || paso=5 || ejemplo=●●○ Ruina del jugador
:::cols 54 46
{b} $\displaystyle I-Q=\begin{pmatrix}1&-0{,}4&0\\ -0{,}6&1&-0{,}4\\ 0&-0{,}6&1\end{pmatrix}$

{c} El determinante es $1\cdot(1-0{,}24)-0{,}4\cdot 0{,}6=0{,}52$. Cada entrada de la fila de 2 es un cofactor dividido por $0{,}52$. La tabla dice qué fila y qué columna se tachan.

| Entrada | Se tachan | Cofactor | Valor |
|---|---|---|---|
| $N_{21}$ | 1 y 2 | $-(-0{,}6\cdot 1-0)=0{,}6$ | $15/13=1{,}1538$ |
| $N_{22}$ | 2 y 2 | $1\cdot 1-0=1$ | $25/13=1{,}9231$ |
| $N_{23}$ | 3 y 2 | $-(1\cdot(-0{,}4)-0)=0{,}4$ | $10/13=0{,}7692$ |
|||
La función calcula las nueve entradas. Al multiplicar por 13 se ven las fracciones exactas.

```python
N_jug, B_jug, t_jug = analisis_absorbente(
    Q_jug, R_jug)

print("Determinante:",
      round(np.linalg.det(np.eye(3) - Q_jug), 4))
print("N =")
print(N_jug)
print("13 N =")
print(np.round(13 * N_jug, 4))
```
:::
??? En la adjunta los índices van cruzados: para $N_{21}$ se tachan la fila 1 y la columna 2. Es el error más común al invertir a mano.

=== Rondas que dura el juego || paso=5,6 || ejemplo=●●○ Ruina del jugador
:::cols 48 52
La fila de 2 dice cuántas rondas empieza la jugadora con cada capital antes de retirarse.

| Capital | 1 | 2 | 3 | Suma |
|---|---|---|---|---|
| Rondas esperadas | 1,154 | 1,923 | 0,769 | 3,846 |

{d} La suma es la duración esperada:
$$t_2=\frac{15+25+10}{13}=\frac{50}{13}=3{,}846$$

{6} Con 2 fichas el juego dura casi 4 rondas en promedio. Con 1 ficha dura menos que con 3, porque la ruina está a una ronda y perder es lo más probable.
|||
```python
for capital in transitorios:
    fila = capital - 1
    print("Capital inicial", capital, "->",
          round(t_jug[fila], 3), "rondas")      #@6

# La suma de la fila de 2, desplegada
total = 0.0
for j in range(3):
    total = total + N_jug[1, j]                 #@d
    print("visitas a", transitorios[j], "=",
          round(N_jug[1, j], 3),
          "| acumulado", round(total, 3))
```
:::

=== Probabilidad de ruina y de llegar a la meta || paso=5,6 || ejemplo=●●○ Ruina del jugador
:::cols 50 50
{e} Solo desde 1 ficha se llega a la ruina, con probabilidad 0,6, y solo desde 3 se llega a la meta, con 0,4. En $B=NR$ queda un solo término por casilla:
$$b_{2,0}=N_{21}\cdot 0{,}6=\tfrac{15}{13}\cdot 0{,}6=0{,}6923$$
$$b_{2,4}=N_{23}\cdot 0{,}4=\tfrac{10}{13}\cdot 0{,}4=0{,}3077$$

| Fichas | Ruina | Meta |
|---|---|---|
| 1 | $\tfrac{19}{13}\cdot 0{,}6=0{,}8769$ | $\tfrac{4}{13}\cdot 0{,}4=0{,}1231$ |
| 2 | 0,6923 | 0,3077 |
| 3 | $\tfrac{9}{13}\cdot 0{,}6=0{,}4154$ | $\tfrac{19}{13}\cdot 0{,}4=0{,}5846$ |
|||
```python
print("   ruina    meta")
print(B_jug)                                    #@6

ruina_2 = N_jug[1, 0] * 0.6                     #@e
meta_2 = N_jug[1, 2] * 0.4                      #@e
print("Desde 2:", round(ruina_2, 4),
      round(meta_2, 4))
```

{6} Con 2 fichas la jugadora se arruina 69 de cada 100 veces, aunque le falte lo mismo para cada lado. Ganar una ronda tiene probabilidad 0,4, y llegar a la meta baja a 0,31, porque hay que ganar dos rondas más de las que se pierden.

Compare con la tabla que llenó antes de empezar.
:::

=== Comprobación con partidas simuladas || paso=6 || ejemplo=●●○ Ruina del jugador
:::cols 56 44
```python chico
def jugar(capital, meta, p):
    rondas = 0
    while capital > 0 and capital < meta:
        if np.random.random() < p:
            capital = capital + 1
        else:
            capital = capital - 1
        rondas = rondas + 1
    return capital, rondas

np.random.seed(2026)
llegadas = 0
duraciones = []
for i in range(5000):
    final, rondas = jugar(2, META, 0.4)
    if final == META:
        llegadas = llegadas + 1
    duraciones.append(rondas)

print("Meta:", llegadas / 5000, "y", round(B_jug[1, LLEGA], 4))  #@6
print("Rondas:", np.mean(duraciones), "y", round(t_jug[1], 4))   #@6
```
|||
```python oculto alt="Fracción de partidas simuladas según el número de rondas; solo hay valores pares"
fig, eje = plt.subplots(figsize=(5.6, 3.5))
valores = np.arange(2, 17, 2)
frac = [np.mean(np.array(duraciones) == v) for v in valores]
eje.bar(valores, frac, width=1.1, color=AZUL)
for v, f in zip(valores, frac):
    eje.text(v, f + 0.008, f"{f:.2f}".replace(".", ","), ha="center", color=AZUL, fontsize=10)
eje.set_xticks(valores); eje.set_ylim(0, 0.6); eje.yaxis.set_major_formatter(lambda v, _: f"{v:.1f}".replace(".", ",")); eje.set_xlabel("Rondas hasta retirarse"); eje.set_ylabel("Fracción de las partidas")
```

El `while` se repite mientras el capital sea un estado transitorio. En cada línea de la salida va primero el valor simulado y después el que se obtuvo con $N$.

Desde 2 fichas solo hay duraciones pares, y alrededor de la mitad de las partidas acaba en 2 rondas.
:::

=== Ejercicio: el mismo juego con una moneda justa || ejemplo=●●○ Ruina del jugador
:::cols 46 54
La jugadora gana cada ronda con probabilidad 0,5. Empieza con 2 fichas y la meta sigue en 4.

1. ¿Qué paso del modelo cambia y en qué línea del código está?
2. Escriba $I-Q$ y compruebe que su determinante es 0,5.
3. Calcule a mano la fila de 2 en $N$, la duración y la probabilidad de llegar a la meta.
4. ¿El juego dura más o menos que con 0,4? ¿Por qué?
|||
<details>
<summary>Respuesta (tecla R)</summary>

El determinante es $1\cdot(1-0{,}25)-0{,}5\cdot 0{,}5=0{,}5$, y la fila de 2 es $(0{,}5;\ 1;\ 0{,}5)/0{,}5=(1;\ 2;\ 1)$.

```python
p = 0.5                                          #@4
Q_justo = np.array([[0, p, 0],
                    [1 - p, 0, p],
                    [0, 1 - p, 0]])
R_justo = np.array([[1 - p, 0], [0, 0], [0, p]])
N_j, B_j, t_j = analisis_absorbente(Q_justo, R_justo)
print("Fila de 2 en N:", N_j[1])
print("Rondas:", t_j[1], "| ruina y meta:", B_j[1])
```

Solo cambian las transiciones. El juego dura $1+2+1=4$ rondas y se llega a la meta con probabilidad $1\cdot 0{,}5=0{,}5$. Dura un poco más que las 3,85 rondas de antes, porque el capital ya no tiende a bajar.

</details>
:::
??? **Minuto 58.** Seis minutos en parejas. Si alguien termina antes, pida la duración desde 1 ficha, que es $1{,}5+1+0{,}5=3$.

=== La cartera: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●● Cuentas por cobrar
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «cada mes» | $n=0,1,2,\dots$, un período es un mes |
| {2} | «clasifica cada peso que le deben según su antigüedad» | $X_n$ es la situación de un peso en el mes $n$ |
| {3} | «0–30, 31–60 y 61–90 días» | transitorios 1, 2 y 3 |
| {3} | «se paga… o se castiga como incobrable» | absorbentes: pagado y castigado |
| {4} | «un peso se paga, sigue en el mismo tramo, envejece o se castiga» | una fila de $Q$ y de $R$ por tramo |

La cadena sigue a **un** peso, y la empresa tiene 185 millones repartidos en tres tramos. Esa es la dificultad nueva. Después de resolver la cadena hay que multiplicar los resultados por la cartera que hay en cada tramo.

También hay un cambio en las transiciones, porque un peso puede quedarse en el mismo tramo de un mes a otro.
??? **Minuto 65.** Muestre primero solo la columna de frases y pida el elemento. Error frecuente: tomar como estado los millones de cada tramo.

=== Transiciones de un peso de la cartera || paso=3,4 || ejemplo=●●● Cuentas por cobrar
:::cols 44 56
{4} La tabla del enunciado pasa a la forma canónica. $Q$ recibe «sigue igual» y «envejece».

$$Q=\;\begin{array}{c|ccc} &1&2&3\\ \hline 1&0&0{,}4&0\\ 2&0&0{,}1&0{,}5\\ 3&0&0&0{,}3\end{array}$$

$R$ recibe «se paga» y «se castiga».

$$R=\;\begin{array}{c|cc} &\text{pagado}&\text{castigado}\\ \hline 1&0{,}6&0\\ 2&0{,}4&0\\ 3&0{,}3&0{,}4\end{array}$$

Debajo de la diagonal de $Q$ solo hay ceros, porque la deuda no rejuvenece.
|||
```python
tramos = ["0-30", "31-60", "61-90"]       #@3
PAGADO, CASTIGADO = 0, 1                  #@3

Q_cxc = np.array([
    [0.0, 0.4, 0.0],                      #@4
    [0.0, 0.1, 0.5],                      #@4
    [0.0, 0.0, 0.3],                      #@4
])
R_cxc = np.array([
    [0.6, 0.0],                           #@4
    [0.4, 0.0],                           #@4
    [0.3, 0.4],                           #@4
])

print("Sumas:", Q_cxc.sum(axis=1) + R_cxc.sum(axis=1))
```
:::

=== Meses en cada tramo, calculados de abajo hacia arriba || paso=5 || ejemplo=●●● Cuentas por cobrar
$N_{ij}$ es el número esperado de meses en el tramo $j$ de un peso que empieza en $i$. Se cuenta 1 si ya está en $j$ y se suma, por cada tramo al que puede pasar, la probabilidad por los meses que se esperan desde allí. Como la deuda solo envejece, se empieza por el tramo 3.

| Entrada | Ecuación | Valor |
|---|---|---|
| $N_{33}$ | $N_{33}=1+0{,}3\,N_{33}$ | $1/0{,}7=1{,}4286$ |
| $N_{22}$ | $N_{22}=1+0{,}1\,N_{22}$ | $1/0{,}9=1{,}1111$ |
| $N_{23}$ | $N_{23}=0{,}1\,N_{23}+0{,}5\,N_{33}$ | $0{,}5\cdot 1{,}4286/0{,}9=0{,}7937$ |
| $N_{12}$ | $N_{12}=0{,}4\,N_{22}$ | $0{,}4\cdot 1{,}1111=0{,}4444$ |
| $N_{13}$ | $N_{13}=0{,}4\,N_{23}$ | $0{,}4\cdot 0{,}7937=0{,}3175$ |

A un tramo anterior no se vuelve, así que $N_{21}=N_{31}=N_{32}=0$, y el primer tramo se visita una sola vez, $N_{11}=1$.

El 1 aparece en $N_{33}$ y en $N_{22}$ porque el mes inicial cuenta como visita. En las demás se empieza en otro tramo.
??? **Minuto 70.** Escriba en el tablero $N_{33}$ y $N_{23}$ y deje que ellos hagan $N_{12}$ y $N_{13}$. Las cinco ecuaciones son $N=I+QN$ entrada por entrada.

=== Meses que tarda un peso en resolverse || paso=5,6 || ejemplo=●●● Cuentas por cobrar
:::cols 46 54
{c} La función devuelve las nueve entradas, iguales a las que se calcularon a mano.

{d} La suma de cada fila da los meses hasta que el peso se paga o se castiga:
$$t_1=1+0{,}4444+0{,}3175=1{,}762$$

{6} Un peso recién vendido tarda 1,76 meses en resolverse y pasa cerca de un tercio de mes, en promedio, en el tramo de 61–90.

El peso de 31–60 tarda más que el nuevo, 1,905 meses, porque el 60 % de los nuevos se paga en el primer mes.
|||
```python
N_cxc, B_cxc, t_cxc = analisis_absorbente(  #@c
    Q_cxc, R_cxc)                           #@c

print("N =")
print(N_cxc)
for i in range(3):
    print("Un peso de", tramos[i], "tarda",
          round(t_cxc[i], 3), "meses")      #@d
```
:::

=== Fracción que se cobra según la antigüedad || paso=5,6 || ejemplo=●●● Cuentas por cobrar
:::cols 48 52
{e} Al castigo solo se llega desde el tramo 3, con probabilidad 0,4. La columna del castigo de $B=NR$ es la tercera columna de $N$ por 0,4:

| Tramo | Castigado | Cobrado |
|---|---|---|
| 0–30 | $0{,}3175\cdot 0{,}4=0{,}127$ | 0,873 |
| 31–60 | $0{,}7937\cdot 0{,}4=0{,}317$ | 0,683 |
| 61–90 | $1{,}4286\cdot 0{,}4=0{,}571$ | 0,429 |

{6} De cada peso recién vendido se cobran 87 centavos. Cuando ese peso pasa de 60 días, se cobran 43.

Compare con la fracción que escribió al comienzo.
|||
```python
print("          pagado castigado")
for i in range(3):
    print(tramos[i].rjust(6),
          round(B_cxc[i, PAGADO], 3),                    #@6
          round(B_cxc[i, CASTIGADO], 3),                 #@6
          sep="    ")

# La misma cuenta para un peso de 0-30
castigo_nuevo = 0.0
for j in range(3):
    castigo_nuevo += N_cxc[0, j] * R_cxc[j, CASTIGADO]   #@e
print("Peso nuevo castigado:", round(castigo_nuevo, 4))
```
:::

=== Provisión para los 185 millones || paso=6 || ejemplo=●●● Cuentas por cobrar
:::cols 50 50
Cada tramo aporta su saldo por la probabilidad de castigo.

| Tramo | Saldo | $P$(castigo) | Castigo esperado |
|---|---|---|---|
| 0–30 | 120 | 0,1270 | 15,24 |
| 31–60 | 45 | 0,3175 | 14,29 |
| 61–90 | 20 | 0,5714 | 11,43 |
| **Total** | **185** | | **40,95** |

{6} La empresa debe provisionar unos 41 millones, el 22 % de la cartera. Los tramos de 31 a 90 días reúnen el 35 % del saldo y el 63 % de la provisión. Un porcentaje igual para todos los tramos no recogería esa diferencia.
|||
```python
cartera = np.array([120.0, 45.0, 20.0])

provision = 0.0
for i in range(3):
    aporte = cartera[i] * B_cxc[i, CASTIGADO]     #@6
    provision = provision + aporte                #@6
    print(tramos[i].rjust(6), round(aporte, 2))

total = cartera.sum()
print("Provisión:", round(provision, 2), "millones")
print("Porcentaje:",
      round(100 * provision / total, 1))

# La misma suma en una línea
print(round(cartera @ B_cxc[:, CASTIGADO], 2))    #@6
```
:::
??? **Minuto 77.** Pida que comparen con la provisión que escribieron. Pregunta: si los 185 millones fueran todos de 0–30, ¿cuánto se provisionaría? $185\cdot 0{,}127=23{,}5$ millones.

=== Cartera de largo plazo con ventas de 100 millones al mes || paso=6 || ejemplo=●●● Cuentas por cobrar
:::cols 50 50
Cada mes los saldos se mueven con $Q$ y entran las ventas $\mathbf v=(100;\ 0;\ 0)$, es decir, $\mathbf x_{n+1}=\mathbf x_nQ+\mathbf v$. Un peso vendido pasa en promedio $N_{1j}$ meses en el tramo $j$, así que la cartera se estabiliza en
$$\mathbf x^*=\mathbf v\,N=(100;\ 44{,}44;\ 31{,}75)$$

```python chico
ventas = np.array([100.0, 0.0, 0.0])
x = np.zeros(3)
historia = [x]
for mes in range(12):
    x = x @ Q_cxc + ventas
    historia.append(x)

print("Mes 12:", np.round(x, 2))
print("v N:   ", np.round(ventas @ N_cxc, 2))      #@6
print("Total: ", round((ventas @ N_cxc).sum(), 1)) #@6
```
|||
```python oculto alt="Cartera por tramo durante doce meses; el total se estabiliza en 176,2 millones"
fig, eje = plt.subplots(figsize=(6.2, 4.1))
h = np.array(historia); meses = np.arange(13)
eje.stackplot(meses, h[:, 0], h[:, 1], h[:, 2], colors=[AZUL, DORADO, VINO], edgecolor="white", linewidth=1)
eje.axhline(176.2, color=GRIS, linestyle="--", linewidth=1)
eje.text(12, 181, "total de largo plazo, 176,2", ha="right", color=GRIS)
for y, n in [(50, "0–30"), (122, "31–60"), (160, "61–90")]:
    eje.text(8, y, n, color="white", ha="center", va="center", fontweight="bold")
eje.set_xlim(0, 12); eje.set_ylim(0, 200); eje.set_xlabel("Mes"); eje.set_ylabel("Cartera (millones)")
```

{6} La empresa financia 1,76 meses de ventas, que es la duración $t_1$ de un peso nuevo.
:::

=== Efecto de una gestión de cobro en el último tramo || paso=4,6 || ejemplo=●●● Cuentas por cobrar
:::cols 44 56
La empresa puede contratar una gestión de cobro que sube de 0,3 a 0,5 la probabilidad de pago en el tramo de 61–90 y baja de 0,4 a 0,2 la de castigo.

{4} Cambia una fila de $R$. $Q$ no cambia, y por eso $N$ tampoco.

{6} La probabilidad de castigo de un peso nuevo baja a la mitad:
$$0{,}3175\cdot 0{,}2=0{,}0635$$

De los 100 millones que se venden cada mes termina castigada esa fracción. En el largo plazo se castigan 6,35 millones mensuales en lugar de 12,70. La gestión conviene si cuesta menos de 6,35 millones al mes.
|||
```python
R_gestion = R_cxc.copy()
R_gestion[2] = [0.5, 0.2]                      #@4

N_g, B_g, t_g = analisis_absorbente(Q_cxc, R_gestion)

actual = 100 * B_cxc[0, CASTIGADO]             #@6
gestion = 100 * B_g[0, CASTIGADO]              #@6
print("Castigo de un peso nuevo:",
      round(B_g[0, CASTIGADO], 4))
print("Castigo mensual actual:   ", round(actual, 2))
print("Castigo mensual con cobro:", round(gestion, 2))
print("Ahorro mensual:", round(actual - gestion, 2))

print("Provisión de hoy con cobro:",
      round(cartera @ B_g[:, CASTIGADO], 2))   #@6
```
:::
??? Error frecuente: cambiar solo una de las dos probabilidades. La fila debe seguir sumando uno, $0{,}3+0{,}5+0{,}2$.

=== Respuesta al problema inicial, mes por mes || paso=6 || ejemplo=●●● Cuentas por cobrar
:::cols 50 50
El ciclo sigue la cartera de hoy, sin ventas nuevas, y suma lo que se castiga cada mes.

```python chico
x = cartera.copy()
acumulado = 0.0
castigos = [0.0]
for mes in range(1, 13):
    castigo = x @ R_cxc[:, CASTIGADO]
    acumulado = acumulado + castigo
    castigos.append(acumulado)
    x = x @ Q_cxc
    if mes <= 4 or mes == 12:
        print("Mes", mes, "| castigo", round(castigo, 2),
              "| acumulado", round(acumulado, 2))
print("Con N:", round(cartera @ B_cxc[:, 1], 2))      #@6
```
|||
```python oculto alt="Castigo acumulado por mes: 8 en el primero, 19,4 en el segundo, y se acerca a 40,95"
fig, eje = plt.subplots(figsize=(6.2, 3.9))
eje.plot(range(13), castigos, color=VINO, marker="o")
eje.axhline(castigos[-1], color=GRIS, linestyle="--", linewidth=1)
eje.text(12, 42.3, "provisión, 40,95", ha="right", color=GRIS)
for m, t_ in [(1, "8"), (2, "19,4"), (3, "33,3")]:
    eje.text(m + 0.3, castigos[m] - 1.6, t_, color=VINO)
eje.set_ylim(0, 47); eje.set_xlim(0, 12.3); eje.set_xlabel("Mes"); eje.set_ylabel("Castigo acumulado (millones)")
```
:::

{6} Los 8 y los 19,4 millones de la lámina 3 son los dos primeros puntos de la curva. Con $N$ se suman de una vez todos los meses y se llega a la provisión de 40,95 millones.
??? **Minuto 86.** Vuelva a las dos cifras del comienzo: provisión de unos 41 millones y 12,7 centavos castigados por cada peso vendido.

=== El mismo procedimiento en los tres ejemplos || paso=1,2,3,4,5,6
| | | Trámite | Ruina del jugador | Cuentas por cobrar |
|---|---|---|---|---|
| {1} | Período | un día | una ronda | un mes |
| {2} | Variable | situación del trámite | fichas | situación de un peso |
| {3} | Transitorios | V, C | 1, 2, 3 | 0–30, 31–60, 61–90 |
| {3} | Absorbentes | aprobado, rechazado | 0 y 4 | pagado, castigado |
| {4} | $Q$ y $R$ | tabla fija | ganar suma 1, perder resta 1 | seguir, envejecer, pagar, castigar |
| {5} | Algoritmo | paso por paso | `analisis_absorbente` | la misma función |
| {6} | Duración | 1,75 días desde V | 3,85 rondas desde 2 | 1,76 meses desde 0–30 |
| {6} | Destino | aprobado, 0,775 | meta, 0,308 | castigado, 0,127 |

El método necesita que desde todo estado transitorio se pueda llegar a uno absorbente, y entrega visitas, duración y destino. Si el proceso puede quedarse para siempre en un grupo de estados no absorbentes, $I-Q$ no tiene inversa. Tampoco sirve si las probabilidades cambian de un período a otro.

En la próxima clase se agrega un costo a cada visita para comparar tamaños de apuesta y decidir si una línea de producción debe limitar los reprocesos.
