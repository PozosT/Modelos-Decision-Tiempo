numero: 8
titulo: Decidir con una cadena absorbente
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 8. Decidir con una cadena absorbente || tipo=portada
Modelos de decisión en el tiempo · Semana 4, segunda clase

Al terminar, usted multiplica las visitas esperadas por los costos para comparar dos diseños de un proceso, y agrega al estado el dato que una regla de operación necesita.

=== El problema: limitar o no los reprocesos || ejemplo=Línea con reprocesos
```python oculto
import numpy as np
import matplotlib.pyplot as plt

def nodo(eje, x, y, texto, relleno="#e7ecf5", borde=AZUL, letra=AZUL, radio=0.36, tam=15):
    eje.add_patch(plt.Circle((x, y), radio, facecolor=relleno, edgecolor=borde, linewidth=1.8, zorder=3))
    eje.text(x, y, texto, ha="center", va="center", fontsize=tam, fontweight="bold", color=letra, zorder=4)

def flecha(eje, a, b, texto, tx, ty, color=AZUL, curva=0.0, margen=21):
    eje.annotate("", xy=b, xytext=a, arrowprops=dict(arrowstyle="-|>", color=color, lw=1.7, shrinkA=margen, shrinkB=margen, connectionstyle=f"arc3,rad={curva}"))
    eje.text(tx, ty, texto, ha="center", va="center", color=color, fontsize=13)
```

:::cols 54 46
```python oculto alt="Línea con mecanizado, inspección y reproceso; las piezas terminan aprobadas o en el desecho"
fig, eje = plt.subplots(figsize=(7.2, 4.4))
eje.set_xlim(-0.6, 6.7); eje.set_ylim(-2.35, 2.05); eje.set_aspect("equal"); eje.axis("off")
nodo(eje, 0, 0, "M"); nodo(eje, 3, 0, "I"); nodo(eje, 6, 0, "R")
nodo(eje, 3, 1.6, "A", VERDE, VERDE, "white"); nodo(eje, 3, -1.8, "D", VINO, VINO, "white")
flecha(eje, (0, 0), (3, 0), "0,95", 1.5, 0.2)
flecha(eje, (3, 0), (6, 0), "0,15", 4.5, 0.62, curva=-0.25)
flecha(eje, (6, 0), (3, 0), "0,90", 4.5, -0.17, curva=-0.25)
flecha(eje, (3, 0), (3, 1.6), "0,80", 3.4, 0.82, VERDE)
flecha(eje, (0, 0), (3, -1.8), "0,05", 1.2, -1.05, VINO)
flecha(eje, (3, 0), (3, -1.8), "0,05", 2.62, -0.95, VINO)
flecha(eje, (6, 0), (3, -1.8), "0,10", 4.85, -1.05, VINO)
eje.text(0, 0.55, "mecanizado", ha="center", color=GRIS); eje.text(2.4, 0.42, "inspección", ha="center", color=GRIS)
eje.text(6, 0.55, "reproceso", ha="center", color=GRIS); eje.text(3.5, 1.6, "aprobada", va="center", color=VERDE); eje.text(3.5, -1.95, "desecho", va="center", color=VINO)
```
|||
El diagrama da la probabilidad de cada paso. Al día entran 200 piezas. La que no se aprueba en inspección puede ir a reproceso y volver, las veces que haga falta. El material cuesta 50 y una pieza aprobada se vende en 120.

| Operación | Costo |
|---|---|
| Mecanizado | 20 |
| Inspección | 5 |
| Reproceso | 12 |

La planta quiere desechar toda pieza que lleve dos reprocesos y no se apruebe en la siguiente inspección. ¿Pondría usted ese límite?

También puede pagar 4 más por pieza en mecanizado y bajar de 0,15 a 0,08 el paso a reproceso. ¿Lo haría?
:::
??? **Minuto 0.** Pida las dos decisiones por escrito y cuál de los dos cambios vale más. Se retoman en las láminas 26, 28 y 29.

=== Costo por pieza aprobada si nunca se reprocesa || ejemplo=Línea con reprocesos
:::cols 48 52
La regla más estricta es no reprocesar. La pieza pasa por mecanizado y, si no se daña, por una sola inspección.

Se aprueba con probabilidad
$$0{,}95\cdot 0{,}80=0{,}76$$

Cada pieza que entra gasta el material, el mecanizado y, con probabilidad 0,95, una inspección:
$$50+20+0{,}95\cdot 5=74{,}75$$

De 100 piezas que entran se venden 76, y entre esas 76 se reparte el costo de las 100:
$$74{,}75/0{,}76=98{,}36$$

Se vende en 120 y deja 21,64. Falta saber cuánto mejora esa cifra cuando se permite reprocesar.
|||
```python
MATERIAL = 50.0
PRECIO = 120.0
PIEZAS_DIA = 200

p_aprobada = 0.95 * 0.80
costo_entra = MATERIAL + 20 + 0.95 * 5
costo_aprobada = costo_entra / p_aprobada
margen = PIEZAS_DIA * (p_aprobada * PRECIO
                       - costo_entra)

print("P(aprobada):", round(p_aprobada, 2))
print("Costo por pieza que entra:", costo_entra)
print("Costo por pieza aprobada:",
      round(costo_aprobada, 2))
print("Margen diario:", round(margen, 1))
```
:::
??? Error frecuente: dar 74,75 como costo de una pieza vendida. El margen diario supone que entran 200 piezas al día.

=== Una apuesta de 50 para llegar a 100 || ejemplo=●○○ Ruleta
```python oculto alt="Con apuestas de 25, el capital pasa por 0, 25, 50, 75 y 100; sube con probabilidad 18/38 y baja con 20/38"
fig, eje = plt.subplots(figsize=(12, 2.35))
eje.set_xlim(-0.9, 10.9); eje.set_ylim(-0.85, 0.95); eje.set_aspect("equal"); eje.axis("off")
for j, c in enumerate([0, 25, 50, 75, 100]):
    tono = VINO if c == 0 else (VERDE if c == 100 else AZUL)
    fin = c in (0, 100)
    nodo(eje, 2.5 * j, 0, str(c), tono if fin else "#e7ecf5", tono, "white" if fin else AZUL, 0.4)
for j in (1, 2, 3):
    flecha(eje, (2.5 * j, 0), (2.5 * j + 2.5, 0), "18/38", 2.5 * j + 1.25, 0.66, VERDE, curva=-0.25, margen=23)
    flecha(eje, (2.5 * j, 0), (2.5 * j - 2.5, 0), "20/38", 2.5 * j - 1.25, -0.66, VINO, curva=-0.25, margen=23)
```

:::cols 60 40
Una jugadora tiene 50 y quiere llegar a 100. En la ruleta gana cada ronda con probabilidad $18/38=0{,}474$. Si gana, recibe lo que apostó; si pierde, lo entrega. Se retira al llegar a 100 o al quedarse sin nada.

Apuesta siempre lo mismo. El diagrama muestra el capital cuando apuesta de a 25. También puede apostar de a 1, de a 10 o los 50 de una vez. ¿Qué tamaño escogería usted?
|||
| Apuesta | Su probabilidad de llegar a 100 |
|---|---|
| 1 | |
| 10 | |
| 50 | |
:::
??? **Minuto 8.** Haga votar a mano alzada y pida una razón a favor de cada tamaño. Se compara en las láminas 10 y 11.

=== El juego como cadena de Markov || paso=1,2,3 || ejemplo=●○○ Ruleta
:::cols 50 50
En una **cadena de Markov**, el estado siguiente depende solo del estado de hoy. Aquí basta saber cuánto tiene la jugadora.

{1} Se observa el juego después de cada ronda.

{2} $X_n$ es el capital medido en apuestas. Con 50 y apuestas de 10, $X_0=5$. Así, ganar suma 1 y perder resta 1.

{3} Si cada apuesta es de $b$, los estados son $0,1,\dots,100/b$. De 0 y de $100/b$ no se sale, porque el juego termina, y se llaman **absorbentes**. Los demás son **transitorios**, porque la jugadora pasa por ellos y al final los deja.
|||
```python
import numpy as np
np.set_printoptions(suppress=True, precision=4)

# n = 0, 1, 2, ... cuenta rondas         #@1

for b in [1, 10, 25, 50]:
    inicio = 50 // b                     #@2
    meta = 100 // b                      #@3
    transitorios = meta - 1              #@3
    print("Apuesta", b,
          "| inicio", inicio,
          "| meta", meta,
          "| transitorios", transitorios)
```

`//` es la división entera. Da 5 en lugar de 5.0, y ese número se usa después como posición en una matriz.
:::

=== Transiciones con apuestas de 25 || paso=4,5 || ejemplo=●○○ Ruleta
:::cols 52 48
{4} Sean $p=18/38=0{,}474$ y $q=20/38=0{,}526$. La fila es el capital de hoy y la columna, el de la ronda siguiente. Se escriben primero los transitorios.

$$P=\;\begin{array}{c|ccc|cc} &1&2&3&0&4\\ \hline 1&0&0{,}474&0&0{,}526&0\\ 2&0{,}526&0&0{,}474&0&0\\ 3&0&0{,}526&0&0&0{,}474\\ \hline 0&0&0&0&1&0\\ 4&0&0&0&0&1\end{array}$$

{a} Con ese orden $P$ está en **forma canónica**. De las filas de los transitorios salen dos bloques. $Q$ va de transitorio a transitorio y $R$, de transitorio a absorbente.

Desde 1 se pierde y se llega a 0, así que 0,526 va en $R$. Desde 2 no se termina en una ronda, y su fila en $R$ es cero.
|||
```python
p = 18 / 38
q = 1 - p

Q = np.array([           #@a
    [0, p, 0],           #@4
    [q, 0, p],           #@4
    [0, q, 0],           #@4
])
R = np.array([           #@a
    [q, 0],              #@4
    [0, 0],              #@4
    [0, p],              #@4
])

print(Q)
print("Sumas:", Q.sum(axis=1) + R.sum(axis=1))
```
:::

=== Función que construye Q y R para cualquier meta || paso=4 || ejemplo=●○○ Ruleta
:::cols 42 58
{4} Con apuestas de 1 la meta es 100 y hay 99 transitorios. Las filas siguen la misma regla, y las escribe un ciclo.

Desde el capital $i$ se va a $i+1$ con probabilidad $p$ y a $i-1$ con $1-p$. La probabilidad entra en $R$ cuando el destino es 0 o la meta, y en $Q$ en los demás casos.

El capital $i$ ocupa la fila $i-1$, porque Python cuenta las posiciones desde 0.

La última línea compara la función con las matrices que se escribieron a mano para apuestas de 25.
|||
```python chico
def ruina(meta, p):
    k = meta - 1
    Q = np.zeros((k, k))
    R = np.zeros((k, 2))        # columnas: 0 y meta
    for i in range(1, meta):
        fila = i - 1
        if i + 1 == meta:
            R[fila, 1] = p                  #@4
        else:
            Q[fila, fila + 1] = p           #@4
        if i - 1 == 0:
            R[fila, 0] = 1 - p              #@4
        else:
            Q[fila, fila - 1] = 1 - p       #@4
    return Q, R

Q_25, R_25 = ruina(4, p)
Q_1, R_1 = ruina(100, p)
print("Q con apuestas de 1:", Q_1.shape)
print("¿Iguales a las escritas a mano?",
      np.allclose(Q_25, Q), np.allclose(R_25, R))
```
:::

=== Visitas esperadas y matriz fundamental || paso=5 || ejemplo=●○○ Ruleta
:::cols 52 48
La entrada $(i,j)$ de $Q^n$ es la probabilidad de estar en $j$ después de $n$ rondas si se empezó en $i$. Al sumar todas las rondas se obtienen las visitas esperadas a $j$, la **matriz fundamental**:
$$N=I+Q+Q^2+\cdots=(I-Q)^{-1}$$

{b} {c} La suma es esa inversa, porque al multiplicarla por $I-Q$ se cancelan todos los términos y queda $I$.

A mano, con apuestas de 25 y desde 2, cada dos rondas se vuelve a 2 con probabilidad $2pq=0{,}4986$:

$$N_{22}=1+0{,}4986\,N_{22}=\frac{1}{0{,}5014}=1{,}9945$$

A 1 se llega desde 2 con probabilidad $q$ y a 3, con $p$:
$$N_{21}=0{,}5263\cdot 1{,}9945=1{,}0497$$
$$N_{23}=0{,}4737\cdot 1{,}9945=0{,}9448$$
|||
```python
I_menos_Q = np.eye(3) - Q            #@b
N = np.linalg.inv(I_menos_Q)         #@c
print(N)

suma = np.zeros((3, 3))
potencia = np.eye(3)          # Q elevado a 0
for n in range(41):
    suma = suma + potencia
    potencia = potencia @ Q
    if n == 2 or n == 10 or n == 40:
        print("Fila de 2, hasta la ronda",
              n, suma[1])
```

`suma[1]` es la fila de 2 y se acerca a la de $N$.
:::
??? **Minuto 20.** Escriba en el tablero los recorridos 2–1–2 y 2–3–2, cada uno con probabilidad $pq$. De ahí sale $2pq$. Error frecuente: `1 - Q` en lugar de `np.eye(3) - Q`.

=== Duración y probabilidad de llegar a la meta || paso=5 || ejemplo=●○○ Ruleta
:::cols 48 52
{d} Cada ronda empieza en un transitorio, así que la duración esperada es la suma de las visitas:
$$t_2=1{,}0497+1{,}9945+0{,}9448=3{,}989$$

{e} A la meta se entra solo desde 3, y en cada visita a 3 se gana con probabilidad $p$:
$$b_{2,4}=0{,}9448\cdot 0{,}4737=0{,}4475$$

Para todos los estados a la vez se multiplica $B=NR$. La fila es el estado inicial y la columna, el absorbente en el que se termina.

La función reúne los cuatro cálculos, porque se repiten en cada cadena de la clase.
|||
```python
def analisis_absorbente(Q, R):
    k = len(Q)
    I_menos_Q = np.eye(k) - Q          #@b
    N = np.linalg.inv(I_menos_Q)       #@c
    t = N.sum(axis=1)                  #@d
    B = N @ R                          #@e
    return N, B, t

N, B, t = analisis_absorbente(Q, R)
fila = 2 - 1                    # inicio: 2 apuestas
print("Visitas desde 2:", N[fila])
print("Duración:", round(t[fila], 3), "rondas")
print("Termina en 0 y en la meta:", B[fila])
```
:::

=== Comparación de seis tamaños de apuesta || paso=5,6 || ejemplo=●○○ Ruleta
:::cols 58 42
```python chico
apuestas = [1, 2, 5, 10, 25, 50]
prob_meta = []
rondas = []

for b in apuestas:
    meta = 100 // b
    inicio = 50 // b
    Q, R = ruina(meta, p)            #@a
    N, B, t = analisis_absorbente(Q, R)     #@c
    prob_meta.append(B[inicio - 1, 1])      #@e
    rondas.append(t[inicio - 1])            #@d

print("apuesta  P(llegar)  rondas  total apostado")
for j in range(6):
    print(str(apuestas[j]).rjust(7),
          f"{prob_meta[j]:10.4f}",
          f"{rondas[j]:7.1f}",
          f"{apuestas[j] * rondas[j]:12.1f}")    #@6
```
|||
Cada vuelta del ciclo resuelve una cadena completa. {a} Se construyen $Q$ y $R$, {c} se calcula $N$ y se guardan {e} la probabilidad y {d} la duración desde el capital inicial.

{6} Con apuestas de 1 se llega a 100 en 5 de cada 1000 intentos. Con una sola apuesta de 50 se llega en 474 de cada 1000.

La última columna es lo que se apuesta en total, en promedio, durante todo el juego. Son 940 con apuestas de 1 y 50 con la apuesta única.
:::

=== Tamaño de apuesta que conviene || paso=6 || ejemplo=●○○ Ruleta
:::cols 52 48
```python oculto alt="Probabilidad de llegar a 100 según el tamaño de la apuesta, de 0,005 con 1 a 0,474 con 50"
fig, eje = plt.subplots(figsize=(6.4, 4.2))
eje.bar(range(6), prob_meta, color=[GRIS] * 5 + [VERDE], width=0.62)
for j in range(6):
    eje.text(j, prob_meta[j] + 0.01, f"{prob_meta[j]:.3f}".replace(".", ","), ha="center", color=AZUL)
eje.set_xticks(range(6)); eje.set_xticklabels(apuestas); eje.set_ylim(0, 0.55)
eje.yaxis.set_major_formatter(lambda v, _: f"{v:.1f}".replace(".", ","))
eje.set_xlabel("Tamaño de la apuesta"); eje.set_ylabel("Probabilidad de llegar a 100")
```
|||
{6} Conviene apostar los 50 de una vez.

De cada peso que se apuesta se pierde en promedio
$$\tfrac{20}{38}-\tfrac{18}{38}=\tfrac{2}{38}=0{,}0526$$

Con apuestas de 1 se apuestan 940 en total y se pierden en promedio $940{,}3\cdot 0{,}0526=49{,}5$, casi todo el capital. Con la apuesta única se pierden en promedio $50\cdot 0{,}0526=2{,}6$.

En los dos casos la ruleta es la misma. Lo que cambia es el número de rondas, que sale de $N$. Si se ganara con probabilidad $20/38$, los papeles de 0 y 100 se intercambiarían. Con apuestas de 1 se llegaría a 100 con probabilidad $1-0{,}0051=0{,}9949$ y convendría apostar de a poco.

Compare con las probabilidades que escribió.
:::
??? **Minuto 32.** Comprobación rápida: con apuestas de 1 se espera terminar con $100\cdot 0{,}0051=0{,}5$, y $50-49{,}5=0{,}5$.

=== La línea: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●○ Línea con reprocesos
| | Dato del enunciado | Elemento del modelo |
|---|---|---|
| {1} | una pieza pasa de una operación a otra | $n=0,1,2,\dots$, un período es una operación |
| {2} | lo que se sigue es una pieza | $X_n$ es la estación donde está la pieza después de $n$ operaciones |
| {3} | mecanizado, inspección y reproceso | transitorios M, I y R |
| {3} | la pieza se aprueba o se desecha | absorbentes A y D |
| {4} | mecanizado daña 0,05; inspección aprueba 0,80, desecha 0,05 y reprocesa 0,15; reproceso daña 0,10; las demás piezas van a inspección | una fila de $Q$ y de $R$ por estación |
| {f} | costo de 20 en mecanizado, 5 en inspección y 12 en reproceso | $\mathbf c=(20;\ 5;\ 12)$, el costo de cada visita |

La dificultad nueva es el costo. En la ruleta bastaba con la probabilidad de llegar a la meta. Aquí cada visita a una estación cuesta, y unas piezas hacen más visitas que otras.

La letra R nombra la estación de reproceso y también el bloque $R$ de la forma canónica. En el código, la estación se llama `RE`.
??? **Minuto 34.** Pregunta: ¿por qué el período es una operación y no una hora? Porque el costo y las probabilidades dependen de la estación, sin importar cuánto se demore.

=== Espacio de estados y transiciones de la línea || paso=3,4 || ejemplo=●●○ Línea con reprocesos
:::cols 42 58
{3} Los transitorios van en el orden M, I, R.

{4} Cada fila de $Q$ y de $R$ suma uno entre las dos.

$$Q=\;\begin{array}{c|ccc} &M&I&R\\ \hline M&0&0{,}95&0\\ I&0&0&0{,}15\\ R&0&0{,}90&0\end{array}$$

$$R=\;\begin{array}{c|cc} &A&D\\ \hline M&0&0{,}05\\ I&0{,}80&0{,}05\\ R&0&0{,}10\end{array}$$

La pieza puede ir de I a R y volver a I muchas veces. Esos dos números, 0,15 y 0,90, determinan cuánto se repite el recorrido.
|||
```python
estaciones = ["M", "I", "R"]            #@3
M, I, RE = 0, 1, 2                      #@3
APROBADA, DESECHO = 0, 1                #@3

Q_linea = np.array([
    [0.0, 0.95, 0.0 ],                  #@4
    [0.0, 0.0,  0.15],                  #@4
    [0.0, 0.90, 0.0 ],                  #@4
])
R_linea = np.array([
    [0.0,  0.05],                       #@4
    [0.80, 0.05],                       #@4
    [0.0,  0.10],                       #@4
])
print("Sumas:",
      Q_linea.sum(axis=1) + R_linea.sum(axis=1))
```
:::

=== Visitas esperadas a cada estación, a mano || paso=5 || ejemplo=●●○ Línea con reprocesos
{b} {c} $N_{ij}$ es el número esperado de visitas a $j$ de una pieza que empieza en $i$. Se cuenta 1 si ya está en $j$ y se suma, por cada estación a la que puede pasar, la probabilidad por las visitas que se esperan desde allí. Las entradas de I y R se resuelven de a pares.

| Columna | Ecuaciones | Solución |
|---|---|---|
| I | $N_{II}=1+0{,}15\,N_{RI}$ y $N_{RI}=0{,}9\,N_{II}$ | $N_{II}=1/(1-0{,}135)=1{,}1561$ y $N_{RI}=1{,}0405$ |
| I | $N_{MI}=0{,}95\,N_{II}$ | $N_{MI}=0{,}95\cdot 1{,}1561=1{,}0983$ |
| R | $N_{RR}=1+0{,}9\,N_{IR}$ y $N_{IR}=0{,}15\,N_{RR}$ | $N_{RR}=1{,}1561$ y $N_{IR}=0{,}1734$ |
| R | $N_{MR}=0{,}95\,N_{IR}$ | $N_{MR}=0{,}95\cdot 0{,}1734=0{,}1647$ |
| M | a mecanizado no se vuelve | $N_{MM}=1$, $N_{IM}=0$ y $N_{RM}=0$ |

El 0,135 es $0{,}15\cdot 0{,}9$, la probabilidad de salir de inspección hacia reproceso y volver. Cada pieza que entra pasa una vez por mecanizado, 1,098 veces por inspección y 0,165 veces por reproceso.
??? **Minuto 40.** Resuelva en el tablero la columna de I y deje la de R para el curso. Las visitas a I y a R son promedios: la mayoría de las piezas nunca va a reproceso.

=== Carga diaria de las estaciones || paso=5,6 || ejemplo=●●○ Línea con reprocesos
:::cols 46 54
{c} La función da la misma matriz que se obtuvo a mano.

{6} Si entran 200 piezas al día, las visitas diarias son 200 por la fila de M:

| Estación | Por pieza | Por día |
|---|---|---|
| Mecanizado | 1 | 200 |
| Inspección | 1,0983 | 219,7 |
| Reproceso | 0,1647 | 32,9 |

La inspección debe tener capacidad para casi un 10 % más de piezas de las que entran. Si solo puede atender 200, se acumulan piezas sin inspeccionar.
|||
```python
N_linea, B_linea, t_linea = analisis_absorbente(  #@c
    Q_linea, R_linea)                             #@c

print("N =")
print(N_linea)

for j in range(3):
    visitas = PIEZAS_DIA * N_linea[M, j]          #@6
    print(estaciones[j], "atiende",
          round(visitas, 1), "piezas al día")
```
:::

=== Costo de las operaciones de una pieza || paso=5 || ejemplo=●●○ Línea con reprocesos
:::cols 48 52
{f} Cada visita a la estación $j$ cuesta $c_j$ y se esperan $N_{ij}$ visitas. El costo esperado desde $i$ es la suma de visitas por costo:
$$g_i=\sum_j N_{ij}\,c_j,\qquad \mathbf g=N\mathbf c$$

Para una pieza que entra por mecanizado:

| Estación | Visitas | Costo | Producto |
|---|---|---|---|
| M | 1 | 20 | 20,00 |
| I | 1,0983 | 5 | 5,49 |
| R | 0,1647 | 12 | 1,98 |
| **Total** | | | **27,47** |

Aprobada y desecho no están en $\mathbf c$, porque la pieza que sale de la línea ya no gasta.
|||
```python
costo_operacion = np.array([20.0, 5.0, 12.0])     #@f

costo_M = 0.0
for j in range(3):
    producto = N_linea[M, j] * costo_operacion[j] #@f
    costo_M = costo_M + producto                  #@f
    print(estaciones[j], round(producto, 2))
print("Total desde M:", round(costo_M, 2))

# La misma suma para los tres inicios
g_linea = N_linea @ costo_operacion               #@f
print("g =", g_linea)
```

`N_linea @ costo_operacion` hace el ciclo para cada fila de $N$. La primera entrada es el costo desde M.
:::
??? **Minuto 46.** Error frecuente: escribir `costo_operacion @ N_linea`. Esa cuenta suma por columnas y no da el costo desde cada estación.

=== Aprobación y costo por pieza aprobada || paso=5,6 || ejemplo=●●○ Línea con reprocesos
:::cols 50 50
{e} Solo desde inspección se aprueba, con probabilidad 0,8 en cada visita:
$$b_{MA}=N_{MI}\cdot 0{,}8=1{,}0983\cdot 0{,}8=0{,}8786$$

Al desecho se llega desde las tres estaciones:
$$1\cdot 0{,}05+1{,}0983\cdot 0{,}05+0{,}1647\cdot 0{,}10=0{,}1214$$

{6} Con el material, cada pieza que entra cuesta $50+27{,}47=77{,}47$. Ese costo se reparte entre las que se aprueban:
$$\frac{77{,}47}{0{,}8786}=88{,}17$$

Los reprocesos aportan 1,98 de los 77,47, menos del 3 %.
|||
```python
print("Aprobada y desecho desde M:", B_linea[M])  #@e

entra = MATERIAL + g_linea[M]                     #@6
por_aprobada = entra / B_linea[M, APROBADA]       #@6

print("Costo por pieza que entra:", round(entra, 2))
print("Costo por pieza aprobada:",
      round(por_aprobada, 2))
```

Sin reprocesos, la pieza aprobada costaba 98,36. Reprocesar agrega un gasto pequeño y salva piezas que ya tenían pagados el material y el mecanizado.
:::
??? $1{,}98/77{,}47=2{,}6\,\%$. Pregunta: si el reproceso cuesta tan poco, ¿vale la pena evitarlo? Se contesta con la mejora del mecanizado.

=== Función que resume una línea y su margen diario || paso=6 || ejemplo=●●○ Línea con reprocesos
:::cols 44 56
Para comparar diseños hay que repetir las mismas cuentas. La función recibe $Q$, $R$ y los costos, y devuelve cuatro números.

{6} Cada pieza que entra deja en promedio $0{,}8786\cdot 120-77{,}47=27{,}97$. Con 200 piezas al día, el margen es de 5593,1.

| | Sin reproceso | Con reproceso |
|---|---|---|
| Aprobadas | 0,76 | 0,8786 |
| Costo por aprobada | 98,36 | 88,17 |
| Margen diario | 3290,0 | 5593,1 |

Permitir reprocesos aumenta el margen en 2303 al día.
|||
```python
def resumen_linea(Q, R, costos):
    N, B, t = analisis_absorbente(Q, R)
    g = N @ costos                                #@f
    aprobada = B[0, APROBADA]                     #@e
    entra = MATERIAL + g[0]                       #@6
    por_aprobada = entra / aprobada               #@6
    margen = PIEZAS_DIA * (aprobada * PRECIO      #@6
                           - entra)               #@6
    return aprobada, entra, por_aprobada, margen

actual = resumen_linea(Q_linea, R_linea,
                       costo_operacion)
print("P(aprobada):", round(actual[0], 4))
print("Costo por pieza que entra:", round(actual[1], 2))
print("Costo por aprobada:", round(actual[2], 2))
print("Margen diario:", round(actual[3], 1))
```
:::

=== Ejercicio: un reproceso que daña más piezas || ejemplo=●●○ Línea con reprocesos
:::cols 46 54
Una herramienta gastada hace que el reproceso dañe la pieza con probabilidad 0,30 en lugar de 0,10. Lo demás sigue igual.

1. ¿Qué dos números cambian y en qué matrices están?
2. Calcule a mano $N_{II}$, $N_{MI}$ y la probabilidad de aprobar la pieza.
3. Antes de correr el código, diga si el margen queda más cerca de 5593 o de 3290.
|||
<details>
<summary>Respuesta (tecla R)</summary>

$N_{II}=1/(1-0{,}15\cdot 0{,}7)=1/0{,}895=1{,}1173$, $N_{MI}=0{,}95\cdot 1{,}1173=1{,}0615$ y se aprueba con probabilidad $0{,}8\cdot 1{,}0615=0{,}849$.

```python
Q_danada = Q_linea.copy()
R_danada = R_linea.copy()
Q_danada[RE, I] = 0.70                        #@4
R_danada[RE, DESECHO] = 0.30                  #@4

caso = resumen_linea(Q_danada, R_danada,
                     costo_operacion)
print("P(aprobada):", round(caso[0], 4))
print("Costo por aprobada:", round(caso[2], 2))
print("Margen diario:", round(caso[3], 1))
```

El margen baja 657 al día y sigue mucho más cerca de 5593. Reprocesar todavía conviene.

</details>
:::
??? **Minuto 58.** Seis minutos en parejas. Error frecuente: cambiar solo $Q$ y dejar una fila que suma 0,8.

=== Un dato que falta en el estado para aplicar el límite || paso=2 || ejemplo=●●● Límite de reprocesos
La regla dice que una pieza con dos reprocesos encima no va a un tercero. Estas dos piezas están hoy en inspección:

| Pieza | Recorrido | Estado | Probabilidad de ir a reproceso |
|---|---|---|---|
| 1 | M, I | I | 0,15 |
| 2 | M, I, R, I, R, I | I | 0 |

Las dos están en I y su futuro es distinto. Una cadena de Markov exige que el estado de hoy baste para conocer las probabilidades del paso siguiente, y con los estados M, I y R eso deja de cumplirse.

{2} La solución es incluir ese dato en la variable. $X_n$ pasa a ser la estación **y** el número de reprocesos que lleva la pieza.

La dificultad nueva está en el modelo. Una vez escrito el espacio de estados, el algoritmo es el mismo.
??? **Minuto 64.** Antes de mostrar la solución, pregunte: ¿qué le tendría que decir la pieza al inspector para poder aplicar la regla? Cuántos reprocesos lleva.

=== Espacio de estados ampliado || paso=3 || ejemplo=●●● Límite de reprocesos
```python oculto alt="Cadena ampliada M, I0, R1, I1, R2, I2 con sus probabilidades de avance, aprobación y desecho"
fig, eje = plt.subplots(figsize=(12, 3.1))
eje.set_xlim(-1.75, 11.1); eje.set_ylim(-1.75, 0.95); eje.set_aspect("equal"); eje.axis("off")
nombres_d = ["M", r"I$_0$", r"R$_1$", r"I$_1$", r"R$_2$", r"I$_2$"]
avance = ["0,95", "0,15", "0,90", "0,15", "0,90"]
aprueba = ["–", "0,80", "–", "0,80", "–", "0,80"]
desecha = ["0,05", "0,05", "0,10", "0,05", "0,10", "0,20"]
for j in range(6):
    ultimo = j == 5
    nodo(eje, 2.1 * j, 0.3, nombres_d[j], "#f8ecef" if ultimo else "#e7ecf5", VINO if ultimo else AZUL, VINO if ultimo else AZUL, 0.42)
    if j < 5:
        flecha(eje, (2.1 * j, 0.3), (2.1 * j + 2.1, 0.3), avance[j], 2.1 * j + 1.05, 0.52, margen=24)
    eje.text(2.1 * j, -0.6, aprueba[j], ha="center", va="center", color=VERDE, fontsize=13)
    eje.text(2.1 * j, -1.15, desecha[j], ha="center", va="center", color=VINO, fontsize=13, fontweight="bold" if ultimo else "normal")
eje.text(-0.75, -0.6, "aprobada", ha="right", va="center", color=VERDE, fontsize=13)
eje.text(-0.75, -1.15, "desecho", ha="right", va="center", color=VINO, fontsize=13)
```

{3} $I_0$, $I_1$ e $I_2$ son la inspección con 0, 1 y 2 reprocesos encima. $R_1$ y $R_2$ son el primer y el segundo reproceso. Hay seis transitorios, y los absorbentes siguen siendo aprobada y desecho.

La única fila con números nuevos es la de $I_2$. Lo que antes iba a reproceso ahora va a desecho, $0{,}05+0{,}15=0{,}20$. La pieza ya no puede volver a un estado anterior.

=== Lista de estados y costos con un ciclo || paso=3 || ejemplo=●●● Límite de reprocesos
:::cols 44 56
{3} Cada inspección con $n$ reprocesos encima queda en la posición $1+2n$, y el reproceso que la sigue, en la posición siguiente.

| Posición | Estado | Costo |
|---|---|---|
| 0 | $M$ | 20 |
| 1 | $I_0$ | 5 |
| 2 | $R_1$ | 12 |
| 3 | $I_1$ | 5 |
| 4 | $R_2$ | 12 |
| 5 | $I_2$ | 5 |

{f} El costo depende de la estación. No cambia con el número de reprocesos.
|||
```python
MAXIMO = 2

nombres = ["M"]                               #@3
costos = [20.0]                               #@f
for n in range(MAXIMO + 1):
    nombres.append("I" + str(n))              #@3
    costos.append(5.0)                        #@f
    if n < MAXIMO:
        nombres.append("R" + str(n + 1))      #@3
        costos.append(12.0)                   #@f

print(nombres)
print(costos)

for n in range(MAXIMO + 1):
    print("I" + str(n), "está en la posición", 1 + 2 * n)
```
:::

=== Filas de la cadena ampliada || paso=4 || ejemplo=●●● Límite de reprocesos
:::cols 62 38
$$\begin{array}{c|cccccc|cc} &M&I_0&R_1&I_1&R_2&I_2&\text{aprobada}&\text{desecho}\\ \hline M&0&0{,}95&0&0&0&0&0&0{,}05\\ I_0&0&0&0{,}15&0&0&0&0{,}80&0{,}05\\ R_1&0&0&0&0{,}90&0&0&0&0{,}10\\ I_1&0&0&0&0&0{,}15&0&0{,}80&0{,}05\\ R_2&0&0&0&0&0&0{,}90&0&0{,}10\\ I_2&0&0&0&0&0&0&0{,}80&0{,}20\end{array}$$
|||
{4} A la izquierda de la línea está $Q$ y a la derecha, $R$.

Las filas de $I_0$ e $I_1$ repiten los números de I en la línea sin límite, y las de $R_1$ y $R_2$ los de reproceso.

En la fila de $I_2$ no hay salida hacia otro transitorio.
:::

Cada probabilidad positiva de $Q$ está justo a la derecha de la diagonal, en la casilla `Q[i, i + 1]`. Por eso basta un ciclo que recorra las inspecciones. En cada vuelta se llenan la fila de la inspección y la del reproceso que la sigue.
??? **Minuto 72.** Tape la fila de $I_2$ y pida que la dicten. Error frecuente: dejar 0,05 en desecho y una fila que suma 0,85.

=== Función que construye la línea con límite || paso=3,4 || ejemplo=●●● Límite de reprocesos
:::cols 36 64
{3} El número de transitorios es `2 * maximo + 2`. Con un máximo de 2 son seis.

{4} Para cada $n$, `i = 1 + 2 * n` es la fila de $I_n$ e `i + 1`, la de $R_{n+1}$.

El `if` separa las inspecciones que admiten otro reproceso de la última, que manda a desecho todo lo que no se aprueba.

{f} El vector de costos se llena en el mismo ciclo.

El máximo es un argumento, de modo que la misma función sirve para probar otros límites.
|||
```python chico
def linea_con_limite(maximo):
    k = 2 * maximo + 2                       #@3
    Q = np.zeros((k, k))
    R = np.zeros((k, 2))
    costos = np.zeros(k)
    Q[0, 1] = 0.95                           #@4
    R[0, DESECHO] = 0.05                     #@4
    costos[0] = 20                           #@f
    for n in range(maximo + 1):
        i = 1 + 2 * n
        costos[i] = 5                        #@f
        R[i, APROBADA] = 0.80                #@4
        if n < maximo:
            Q[i, i + 1] = 0.15               #@4
            R[i, DESECHO] = 0.05             #@4
            Q[i + 1, i + 2] = 0.90           #@4
            R[i + 1, DESECHO] = 0.10         #@4
            costos[i + 1] = 12               #@f
        else:
            R[i, DESECHO] = 0.20             #@4
    return Q, R, costos
Q_lim, R_lim, c_lim = linea_con_limite(2)
print("Sumas:", Q_lim.sum(axis=1) + R_lim.sum(axis=1))
```
:::

=== Visitas esperadas con el límite, a mano || paso=5 || ejemplo=●●● Límite de reprocesos
:::cols 50 50
{c} La función devuelve $N$, y su primera fila da las visitas de una pieza que entra. Como no se vuelve atrás, cada estado se visita a lo sumo una vez. Las visitas esperadas son la probabilidad de llegar.

| Estado | Cuenta | Visitas |
|---|---|---|
| $I_0$ | $0{,}95$ | 0,9500 |
| $R_1$ | $0{,}95\cdot 0{,}15$ | 0,1425 |
| $I_1$ | $0{,}1425\cdot 0{,}90$ | 0,12825 |
| $R_2$ | $0{,}12825\cdot 0{,}15$ | 0,01924 |
| $I_2$ | $0{,}01924\cdot 0{,}90$ | 0,01731 |

{e} Las inspecciones suman 1,0956 y se aprueba con probabilidad
$$1{,}0956\cdot 0{,}8=0{,}8765$$
|||
```python
N_lim, B_lim, t_lim = analisis_absorbente(    #@c
    Q_lim, R_lim)                             #@c

for j in range(6):
    print(nombres[j], round(N_lim[0, j], 5))

inspecciones = (N_lim[0, 1] + N_lim[0, 3]
                + N_lim[0, 5])
print("Inspecciones:", round(inspecciones, 4))
print("P(aprobada):",
      round(B_lim[0, APROBADA], 4))           #@e
```

Solo 17 de cada 1000 piezas llegan a $I_2$, donde se aplica el límite.
:::

=== Margen con límite y sin límite || paso=6 || ejemplo=●●● Límite de reprocesos
:::cols 52 48
```python
con_limite = resumen_linea(Q_lim, R_lim, c_lim)  #@6
sin_limite = resumen_linea(Q_linea, R_linea,     #@6
                           costo_operacion)      #@6

textos = ["P(aprobada)", "Costo por pieza",
          "Costo por aprobada", "Margen diario"]
decimales = [4, 2, 2, 1]
for j in range(4):
    d = decimales[j]
    print(textos[j].ljust(19),
          "sin", round(sin_limite[j], d),
          "| con", round(con_limite[j], d))

print("Diferencia de margen:",
      round(sin_limite[3] - con_limite[3], 1))   #@6
```
|||
| | Sin límite | Máximo 2 |
|---|---|---|
| Aprobadas | 0,8786 | 0,8765 |
| Costo por pieza que entra | 77,47 | 77,42 |
| Costo por aprobada | 88,17 | 88,33 |
| Margen diario | 5593,1 | 5551,1 |

{6} El límite ahorra 5 centavos por pieza que entra y reduce el margen en 42 al día. No conviene.

El costo por pieza que entra baja con el límite. Si se decide solo con esa fila se escoge el límite, porque ese costo no incluye las ventas que se pierden.
:::
??? **Minuto 80.** Compare con la primera decisión que escribieron. Pregunta: ¿qué indicador usaría usted para decidir y por qué?

=== Valor de un tercer reproceso || paso=6 || ejemplo=●●● Límite de reprocesos
:::cols 50 50
Una pieza con dos reprocesos ya gastó el material y el mecanizado. Para decidir solo cuenta lo que falta. La fila de R en $N$ dice qué pasa si se manda otra vez a reproceso, sin límite:

| | Cuenta | Valor |
|---|---|---|
| Se aprueba | $1{,}04046\cdot 0{,}8$ | 0,83237 |
| Venta esperada | $0{,}83237\cdot 120$ | 99,884 |
| Costo que falta | $1{,}04046\cdot 5+1{,}15607\cdot 12$ | 19,075 |
| Ganancia | $99{,}884-19{,}075$ | 80,81 |

{6} Desecharla vale 0. El límite descarta $200\cdot 0{,}0173\cdot 0{,}15=0{,}52$ piezas al día, y $0{,}52\cdot 80{,}81$ da los 42 de la lámina anterior.
|||
```python
aprueba = B_linea[RE, APROBADA]
falta = g_linea[RE]
ganancia = aprueba * PRECIO - falta           #@6

I2 = 5            # posición de la última inspección
descartadas = PIEZAS_DIA * N_lim[0, I2] * 0.15

print("P(aprobada desde R):", round(aprueba, 5))
print("Costo que falta:", round(falta, 3))
print("Ganancia por pieza:", round(ganancia, 2))
print("Piezas descartadas al día:",
      round(descartadas, 3))
print("Margen perdido al día:",
      round(descartadas * ganancia, 1))       #@6
```
:::

=== Mejora del mecanizado por 4 más por pieza || paso=4,6 || ejemplo=●●● Límite de reprocesos
:::cols 42 58
{4} La mejora baja el paso de inspección a reproceso de 0,15 a 0,08. Los 0,07 de diferencia van a aprobación, que sube a 0,87. {f} El mecanizado pasa a costar 24.

| | Actual | Mejora |
|---|---|---|
| Aprobadas | 0,8786 | 0,8906 |
| Reprocesos al día | 32,9 | 16,4 |
| Margen diario | 5593,1 | 5354,7 |

{6} Los reprocesos bajan a la mitad y el margen también baja, en 238 al día. No conviene.

Cada pieza pasa una sola vez por mecanizado. La mejora quedaría a la par si costara $4-238{,}3/200=2{,}81$ por pieza.
|||
```python chico
Q_mejor = Q_linea.copy()
R_mejor = R_linea.copy()
Q_mejor[I, RE] = 0.08                             #@4
R_mejor[I, APROBADA] = 0.87                       #@4
c_mejor = np.array([24.0, 5.0, 12.0])             #@f

mejora = resumen_linea(Q_mejor, R_mejor, c_mejor)
N_mejor, B_mejor, t_mejor = analisis_absorbente(Q_mejor, R_mejor)
reprocesos = PIEZAS_DIA * N_mejor[M, RE]
baja = sin_limite[3] - mejora[3]                  #@6
maximo_pago = 4 - baja / PIEZAS_DIA               #@6

print("P(aprobada):", round(mejora[0], 4))
print("Costo por aprobada:", round(mejora[2], 2))
print("Reprocesos al día:", round(reprocesos, 1))
print("Margen diario:", round(mejora[3], 1))
print("El margen baja:", round(baja, 1))
print("Conviene si cuesta menos de", round(maximo_pago, 2))
```
:::
??? Error frecuente: decidir porque los reprocesos bajan a la mitad. Un reproceso cuesta 12 y salva la mayoría de las piezas, así que evitarlo vale poco.

=== Respuesta: margen según el límite que se ponga || paso=6 || ejemplo=●●● Límite de reprocesos
:::cols 48 52
```python chico
margenes = []
for maximo in range(5):
    Q, R, c = linea_con_limite(maximo)
    resultado = resumen_linea(Q, R, c)
    margenes.append(resultado[3])               #@6
    print("Máximo", maximo, "| margen",
          round(resultado[3], 1))
print("Sin límite | margen", round(sin_limite[3], 1))
```

{6} La respuesta al problema inicial es no poner el límite y no pagar los 4 de la mejora. El límite cuesta 42 al día y la mejora, 238.

Con máximo 0 aparece el margen de 3290 de la lámina 3. El primer reproceso agrega 1992 al día. Desde el tercero se gana muy poco, porque llegan pocas piezas.
|||
```python oculto alt="Margen diario según el máximo de reprocesos; sube de 3290 con cero a 5592 con cuatro, cerca de 5593 sin límite"
fig, eje = plt.subplots(figsize=(6.4, 4.2))
eje.plot(range(5), margenes, color=AZUL, marker="o")
eje.axhline(sin_limite[3], color=VERDE, linestyle="--", linewidth=1.2)
eje.text(0, sin_limite[3] + 70, "sin límite, 5593", color=VERDE)
for j in range(5):
    eje.text(j + (0.12 if j < 2 else 0), margenes[j] - (60 if j == 0 else 230), f"{margenes[j]:.0f}", ha="left" if j < 2 else "center", color=AZUL)
eje.set_xticks(range(5)); eje.set_ylim(3000, 6000); eje.set_xlim(-0.2, 4.3)
eje.set_xlabel("Máximo de reprocesos"); eje.set_ylabel("Margen diario")
```
:::
??? **Minuto 86.** Vuelva a las decisiones que escribieron. ¿Quién acertó las dos? El eje vertical empieza en 3000.

=== Los tres ejemplos con el mismo procedimiento || paso=1,2,3,4,5,6
| | | Ruleta | Línea con reprocesos | Límite de reprocesos |
|---|---|---|---|---|
| {1} | Período | una ronda | una operación | una operación |
| {2} | Variable | capital en apuestas | estación de la pieza | estación y reprocesos que lleva |
| {3} | Transitorios | $100/b-1$ | 3 | 6 |
| {4} | $Q$ y $R$ | `ruina(meta, p)` | tabla fija | `linea_con_limite(maximo)` |
| {5} | Algoritmo | $N$, $B$ y $\mathbf t$ | $N$, $B$ y $\mathbf g=N\mathbf c$ | $N$, $B$ y $\mathbf g=N\mathbf c$ |
| {6} | Comparación | probabilidad de llegar a 100 | margen con y sin reproceso | margen con y sin límite |
| {6} | Decisión | una apuesta de 50 | permitir reprocesos | no limitar y no pagar la mejora |

El método necesita las probabilidades y el costo de cada visita, y entrega el resultado de **un** diseño. Para escoger hay que calcular una cadena por alternativa. Deja de servir cuando las alternativas son demasiadas, por ejemplo, si en cada estado se puede escoger algo distinto.

En la próxima clase la decisión entra al modelo. En cada semana y en cada estado se escoge una acción, y la mejor se calcula de la última semana a la primera.
