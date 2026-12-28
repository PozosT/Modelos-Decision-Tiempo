numero: 3
titulo: Cálculo de la distribución estacionaria
pasos: Temporalidad | Variable | Espacio | Transiciones | Algoritmo | Solución

=== Clase 3. Cálculo de la distribución estacionaria || tipo=portada
Modelos de decisión en el tiempo · Semana 2, primera clase

Al terminar, usted escribe las ecuaciones de la distribución estacionaria de una cadena, las resuelve a mano y las convierte en la matriz y el vector que recibe `np.linalg.solve`.

=== El problema: qué página se visita más || ejemplo=Red de cuatro páginas
:::cols 50 50
```python oculto alt="Red de cuatro páginas: A enlaza a B y a C, B enlaza a C, C enlaza a A, y D enlaza a A, B y C"
import matplotlib.pyplot as plt

def dibujar_red(flechas, resaltadas=()):
    lugar = {"A": (0, 2.6), "C": (4.6, 2.6), "B": (2.3, -0.6), "D": (2.3, 1.05)}
    fig, eje = plt.subplots(figsize=(6.4, 4.3))
    for origen, destino in flechas:
        color = VINO if origen + destino in resaltadas else (GRIS if origen == "D" else AZUL)
        curva = 0.13 if (destino, origen) in flechas else 0.0
        eje.annotate("", xy=lugar[destino], xytext=lugar[origen],
                     arrowprops=dict(arrowstyle="-|>,head_width=0.35,head_length=0.7", color=color, linewidth=1.8,
                                     shrinkA=23, shrinkB=23, connectionstyle=f"arc3,rad={curva}"))
    for nombre, (x, y) in lugar.items():
        eje.scatter([x], [y], s=1700, color="#E8EDF5", edgecolor=GRIS if nombre == "D" else AZUL, linewidth=1.8, zorder=3)
        eje.text(x, y, nombre, ha="center", va="center", fontsize=16, fontweight="bold", color=AZUL, zorder=4)
    eje.set_xlim(-0.6, 5.2); eje.set_ylim(-1.2, 3.3); eje.axis("off")

flechas_red = [("A", "B"), ("A", "C"), ("B", "C"), ("C", "A"), ("D", "A"), ("D", "B"), ("D", "C")]
dibujar_red(flechas_red)
```
|||
Una red tiene cuatro páginas. Cada flecha es un enlace. Un navegante está en una página, escoge al azar uno de sus enlaces y pasa a la página siguiente. Repite lo mismo miles de veces.

Ordene las cuatro páginas de la más visitada a la menos visitada.

| Puesto | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| Su orden | | | | |
:::
??? **Minuto 0.** Pida que sigan con el dedo unos veinte clics antes de llenar la tabla. El orden se retoma en las láminas 20 y 25.

=== Un primer orden: contar los enlaces que recibe cada página || ejemplo=Red de cuatro páginas
:::cols 44 56
La regla más sencilla ordena por el número de flechas que llegan. $C$ recibe tres enlaces, $A$ y $B$ reciben dos y $D$ no recibe ninguno.

En el código, los enlaces se guardan en un diccionario. A cada página le corresponde la lista de páginas a las que enlaza.

Con este conteo, $A$ y $B$ empatan. Sin embargo, el enlace que recibe $A$ viene de $C$, que no enlaza a nadie más, y $B$ recibe solo la mitad de las visitas que salen de $A$. Hay que calcular cuántas visitas pasan por cada enlace.
|||
```python
import numpy as np

paginas = ["A", "B", "C", "D"]
enlaces = {"A": ["B", "C"],
           "B": ["C"],
           "C": ["A"],
           "D": ["A", "B", "C"]}

for pagina in paginas:
    recibidos = 0
    for origen in paginas:
        if pagina in enlaces[origen]:
            recibidos += 1
    print("Página", pagina, "recibe", recibidos)
```
:::

=== Una impresora que funciona o está dañada || paso=1,2,3,4 || ejemplo=●○○ Impresora
Una oficina revisa su impresora cada mañana. Si hoy funciona, mañana amanece dañada con probabilidad 0,2. Si hoy está dañada, mañana amanece reparada con probabilidad 0,6, sin importar hace cuántos días se dañó. ¿Qué fracción de las mañanas estará dañada a la larga?

| | Paso del modelo | En la impresora |
|---|---|---|
| {1} | Temporalidad: cuándo se observa | cada mañana, $n=0,1,2,\dots$ |
| {2} | Variable: qué se anota | $X_n$ es la condición de la impresora la mañana del día $n$ |
| {3} | Espacio: qué valores puede tomar | $\mathcal S=\{F,D\}$, funciona o dañada |
| {4} | Transiciones: qué puede pasar de un día al siguiente | $p_{ij}$ es la probabilidad de amanecer en $j$ si hoy está en $i$ |

La condición de mañana depende solo de la de hoy. Un sistema con esa propiedad se llama **cadena de Markov** y queda descrito por sus probabilidades $p_{ij}$.
??? **Minuto 5.** Es la impresora de las clases 1 y 2. Pida una cifra para la fracción de mañanas dañadas; se responde en la lámina 9.

=== Matriz de transición de la impresora || paso=3,4 || ejemplo=●○○ Impresora
![Diagrama de transición de la impresora y su matriz](../../../diagramas/c01_matriz.svg)

:::cols 46 54
{4} El enunciado da $p_{FD}=0{,}2$ y $p_{DF}=0{,}6$. Cada fila suma uno, porque la impresora amanece en alguno de los dos estados:
$$p_{FF}=1-0{,}2=0{,}8,\qquad p_{DD}=1-0{,}6=0{,}4$$
|||
```python
estados = ["F", "D"]                  #@3
F, D = 0, 1                           #@3
P = np.array([[1 - 0.2, 0.2],         #@4
              [0.6, 1 - 0.6]])        #@4
print(P)
```
:::

=== Probabilidades de la impresora día por día || paso=5 || ejemplo=●○○ Impresora
:::cols 48 52
El vector $\boldsymbol\pi(n)$ guarda las probabilidades de encontrar la impresora en $F$ y en $D$ el día $n$. Si hoy funciona, $\boldsymbol\pi(0)=(1;\ 0)$.

Para funcionar mañana, o funciona hoy y no se daña, o está dañada hoy y se repara:
$$\pi_F(1)=1\cdot 0{,}8+0\cdot 0{,}6=0{,}8$$
$$\pi_F(2)=0{,}8\cdot 0{,}8+0{,}2\cdot 0{,}6=0{,}76$$

{5} Esa cuenta, hecha con cada columna de $P$, es el producto $\boldsymbol\pi(n+1)=\boldsymbol\pi(n)\,P$, que en Python se escribe con `@`.

En la salida, las dos columnas llegan a 0,75, tanto si se empieza con la impresora buena como si se empieza con la dañada.
|||
```python
desde_F = np.array([1.0, 0.0])
desde_D = np.array([0.0, 1.0])

print("n   P(F) desde F   P(F) desde D")
for n in range(7):
    print(n, "  ", round(desde_F[F], 4),
          "\t  ", round(desde_D[F], 4))
    desde_F = desde_F @ P             #@5
    desde_D = desde_D @ P             #@5
```
:::
??? **Minuto 10.** Pida $\pi_D(2)=0{,}8\cdot 0{,}2+0{,}2\cdot 0{,}4=0{,}24$. Pregunta: ¿se puede hallar el 0,75 sin repetir el ciclo?

=== Una distribución que se repite de un día al siguiente || paso=5 || ejemplo=●○○ Impresora
![Si hoy la distribución es 0,75 y 0,25, mañana también](../../../diagramas/c02_estacionaria.svg)

:::cols 50 50
El vector $\boldsymbol\pi^*$ es una **distribución estacionaria** si $\boldsymbol\pi^*P=\boldsymbol\pi^*$ y sus componentes suman uno. Con $(0{,}75;\ 0{,}25)$, la probabilidad de que mañana funcione es
$$0{,}75\cdot 0{,}8+0{,}25\cdot 0{,}6=0{,}60+0{,}15=0{,}75$$
|||
```python
hoy = np.array([0.75, 0.25])
manana = hoy @ P                  #@5
print("Hoy:", hoy, "Mañana:", manana)
```
:::

=== Una ecuación por cada columna de la matriz || paso=5 || ejemplo=●○○ Impresora
:::cols 44 56
{a} La ecuación del estado $j$ sale de la **columna** $j$, porque suma todas las formas de llegar a $j$:
$$\pi^*_j=\sum_{i}\pi^*_i\,p_{ij}$$

$$\begin{array}{c|cc} P & F & D\\ \hline F&0{,}8&0{,}2\\ D&0{,}6&0{,}4\end{array}$$

Columna $F$: $\ \pi^*_F=0{,}8\,\pi^*_F+0{,}6\,\pi^*_D$

Columna $D$: $\ \pi^*_D=0{,}2\,\pi^*_F+0{,}4\,\pi^*_D$

La función recorre las columnas y escribe la ecuación de cada una. Se usará con las otras cadenas de la clase.
|||
```python
def ecuaciones(P, nombres):
    for j in range(len(P)):                 #@a
        terminos = []
        for i in range(len(P)):             #@a
            if P[i, j] > 0:
                terminos.append(str(round(P[i, j], 4))
                                + " pi_" + nombres[i])
        if len(terminos) == 0:
            terminos.append("0")
        print("pi_" + nombres[j], "=",
              " + ".join(terminos))

ecuaciones(P, estados)
```
:::
??? Error frecuente: usar la fila. La fila de $F$ dice a dónde va la impresora desde $F$; la ecuación necesita de dónde llega. **Minuto 17.**

=== Solución a mano de la impresora || paso=5,6 || ejemplo=●○○ Impresora
![Cálculo de la distribución estacionaria en cuatro pasos](../../../diagramas/c02_calculo.svg)

:::cols 50 50
Las dos ecuaciones dicen lo mismo:

$$\begin{aligned}\text{columna }F:&\quad 0{,}2\,\pi^*_F=0{,}6\,\pi^*_D\\ \text{columna }D:&\quad 0{,}6\,\pi^*_D=0{,}2\,\pi^*_F\end{aligned}$$

De ambas sale $\pi^*_F=3\,\pi^*_D$, así que una sobra.
|||
La ecuación que falta es la suma igual a uno, llamada **normalización**:

$$3\,\pi^*_D+\pi^*_D=1\ \Rightarrow\ \pi^*_D=0{,}25,\quad \pi^*_F=0{,}75$$

A la larga, la impresora está dañada una de cada cuatro mañanas. De mil mañanas, se esperan unas 250 con la impresora dañada.
:::
??? En toda cadena sobra una ecuación, porque las filas de $P$ suman uno. En el tablero, reste $\pi^*_F$ en los dos lados de la primera.

=== De las ecuaciones a la matriz $A$ y el vector $\mathbf b$ || paso=5 || ejemplo=●○○ Impresora
:::cols 50 50
`np.linalg.solve(A, b)` resuelve $A\,\mathbf x=\mathbf b$. Las incógnitas van a la izquierda y los números, a la derecha.

{a} Se pasa todo a la izquierda. En la ecuación de $F$, el coeficiente de $\pi^*_F$ es $0{,}8-1$:
$$(0{,}8-1)\,\pi^*_F+0{,}6\,\pi^*_D=0$$

{b} La ecuación de $D$ se cambia por la normalización:
$$1\,\pi^*_F+1\,\pi^*_D=1$$

{c} Cada ecuación es una fila y cada incógnita, una columna:
$$\begin{array}{cccc}\begin{pmatrix}-0{,}2&0{,}6\\ 1&1\end{pmatrix}&\begin{pmatrix}\pi^*_F\\ \pi^*_D\end{pmatrix}&=&\begin{pmatrix}0\\ 1\end{pmatrix}\\[3pt] A&\mathbf x&&\mathbf b\end{array}$$
|||
```python
A = np.array([
    [0.8 - 1, 0.6],     #@a
    [1.0,     1.0],     #@b
])
b = np.array([0.0,      #@a
              1.0])     #@b

x = np.linalg.solve(A, b)     #@c

print(A)
print("pi_F =", round(x[F], 4))
print("pi_D =", round(x[D], 4))
```

La respuesta `x` sale en el mismo orden de las columnas de `A`, primero $F$ y después $D$.
:::
??? **Minuto 24.** Pida que dicten la fila 0 de $A$ antes de mostrarla. Error frecuente: escribir $0{,}8$ en lugar de $0{,}8-1$, que ocurre cuando no se pasa $\pi^*_F$ a la izquierda.

=== La matriz $A$ construida a partir de $P$ || paso=5 || ejemplo=●○○ Impresora
:::cols 47 53
{a} Las columnas de $P$ deben quedar como filas. Eso hace la traspuesta, `P.T`.

{b} Pasar $\pi^*_j$ a la izquierda resta 1 al coeficiente de la diagonal, es decir, resta la identidad `np.eye(2)`.

{c} La última fila se llena con unos.

{d} $\mathbf b$ es cero, salvo la última posición.

$$\begin{array}{c@{\,}c@{\,}c@{\,}c@{\,}c}\begin{pmatrix}0{,}8&0{,}6\\0{,}2&0{,}4\end{pmatrix}&\to&\begin{pmatrix}-0{,}2&0{,}6\\0{,}2&-0{,}6\end{pmatrix}&\to&\begin{pmatrix}-0{,}2&0{,}6\\1&1\end{pmatrix}\\[3pt] P^\top&&P^\top-I&&A\end{array}$$

En $P^\top-I$ una fila es la otra con el signo cambiado. Es la ecuación que sobra.
|||
```python
traspuesta = P.T                  #@a
A = traspuesta - np.eye(2)        #@b
print("P traspuesta menos I:")
print(np.round(A, 2))

A[-1, :] = 1.0                    #@c
b = np.zeros(2)                   #@d
b[-1] = 1.0                       #@d
print("A con la normalización:")
print(np.round(A, 2))
print("b =", b)

print("pi =", np.linalg.solve(A, b))
```
:::

=== La red: del enunciado al modelo || paso=1,2,3,4 || ejemplo=●●○ Red de cuatro páginas
| | Frase del enunciado | Elemento del modelo |
|---|---|---|
| {1} | «repite lo mismo miles de veces» | se observa la página después de cada clic, $n=0,1,2,\dots$ |
| {2} | «un navegante está en una página» | $X_n$ es la página que visita en el clic $n$ |
| {3} | «una red tiene cuatro páginas» | $\mathcal S=\{A,B,C,D\}$ |
| {4} | «escoge al azar uno de sus enlaces» | $p_{ij}=\dfrac{1}{\text{enlaces que da }i}$ si $i$ enlaza a $j$, y $p_{ij}=0$ si no |

El navegante escoge entre los enlaces de la página actual sin recordar las anteriores, así que es una cadena de Markov. Respecto a la impresora hay dos dificultades nuevas. La matriz se construye a partir de una lista de enlaces y hay una página a la que nadie llega, de modo que conviene clasificar los estados antes de calcular.
??? **Minuto 33.** Muestre primero la columna de frases. Pregunta: ¿por qué basta la página actual para predecir la siguiente?

=== De los enlaces a la matriz de transición || paso=3,4 || ejemplo=●●○ Red de cuatro páginas
:::cols 44 56
{4} La fila $A$ reparte la probabilidad entre dos enlaces; la fila $D$, entre tres.

$$\begin{array}{c|cccc} P & A&B&C&D\\ \hline A&0&\tfrac12&\tfrac12&0\\ B&0&0&1&0\\ C&1&0&0&0\\ D&\tfrac13&\tfrac13&\tfrac13&0\end{array}$$

`paginas.index("C")` devuelve 2, la posición de $C$ en la lista. Así, el nombre de una página se convierte en el número de una columna.

La columna $D$ quedó en ceros, porque ninguna página enlaza a $D$.
|||
```python
P_red = np.zeros((4, 4))

for i in range(4):                         #@3
    destinos = enlaces[paginas[i]]         #@4
    for nombre in destinos:                #@4
        j = paginas.index(nombre)          #@4
        P_red[i, j] = 1 / len(destinos)    #@4

print(np.round(P_red, 4))
print("Suma de cada fila:", P_red.sum(axis=1))
```
:::

=== Clasificación de las páginas || paso=4 || ejemplo=●●○ Red de cuatro páginas
:::cols 46 54
Dos páginas se comunican si se puede ir de cada una a la otra. $A$, $B$ y $C$ se comunican y ninguna enlaza a $D$. Un grupo así, del que no se sale, es una **clase cerrada**.

De $D$ se sale y no se regresa. Es un estado **transitorio**.

| Consecuencia | Razón |
|---|---|
| $\boldsymbol\pi^*$ es única | hay una sola clase cerrada |
| $\pi^*_D=0$ | $D$ es transitorio |
| $\boldsymbol\pi(n)\to\boldsymbol\pi^*$ | $A$ puede regresar en 2 clics y en 3, que no tienen divisor común mayor que 1 (cadena **aperiódica**) |
|||
La entrada $(i,j)$ de $P^n$ es la probabilidad de ir de $i$ a $j$ en $n$ clics. El código suma $P+P^2+P^3+P^4$, y una entrada positiva indica que se puede llegar en cuatro clics o menos.

```python
potencia = np.eye(4)
suma = np.zeros((4, 4))
for n in range(4):
    potencia = potencia @ P_red       #@4
    suma += potencia

for i in range(4):
    alcanza = []
    for j in range(4):
        if suma[i, j] > 0:            #@4
            alcanza.append(paginas[j])
    print("Desde", paginas[i], "se llega a", alcanza)
```
:::

=== Las cuatro ecuaciones de la red || paso=5 || ejemplo=●●○ Red de cuatro páginas
:::cols 46 54
{a} Se lee cada columna de $P$ de arriba abajo:

| Columna | Llegan desde | Ecuación |
|---|---|---|
| $A$ | $C$ y $D$ | $\pi^*_A=\pi^*_C+\tfrac13\pi^*_D$ |
| $B$ | $A$ y $D$ | $\pi^*_B=\tfrac12\pi^*_A+\tfrac13\pi^*_D$ |
| $C$ | $A$, $B$ y $D$ | $\pi^*_C=\tfrac12\pi^*_A+\pi^*_B+\tfrac13\pi^*_D$ |
| $D$ | ninguna | $\pi^*_D=0$ |

La mitad de las visitas a $A$ sigue hacia $B$ y la otra mitad, hacia $C$. Todas las visitas a $C$ siguen hacia $A$.
|||
La función `ecuaciones` de la impresora escribe las mismas cuatro.

```python
ecuaciones(P_red, paginas)            #@a
```
:::

La última ecuación confirma la clasificación. Como nadie enlaza a $D$, el navegante deja de pasar por esa página.
??? **Minuto 42.** Dos minutos para que escriban la ecuación de $C$ antes de mostrar la tabla. Error frecuente: poner los enlaces que salen de $C$.

=== Solución a mano de la red || paso=5,6 || ejemplo=●●○ Red de cuatro páginas
Se expresan todas las incógnitas en función de una, en este caso $\pi^*_A$, y se normaliza al final.

| Ecuación usada | Sustitución | Resultado |
|---|---|---|
| $D$ | la columna $D$ es cero | $\pi^*_D=0$ |
| $A$ | $\pi^*_A=\pi^*_C+\tfrac13\cdot 0$ | $\pi^*_C=\pi^*_A$ |
| $B$ | $\pi^*_B=\tfrac12\pi^*_A+\tfrac13\cdot 0$ | $\pi^*_B=\tfrac12\pi^*_A$ |
| $C$, la que sobra | $\tfrac12\pi^*_A+\tfrac12\pi^*_A+\tfrac13\cdot 0=\pi^*_A$ | se cumple, sirve de comprobación |
| Normalización | $\pi^*_A\,(1+\tfrac12+1+0)=1$ | $\pi^*_A=\dfrac{1}{2{,}5}=0{,}4$ |

$$\boldsymbol\pi^*=(\pi^*_A;\ \pi^*_B;\ \pi^*_C;\ \pi^*_D)=(0{,}4;\ 0{,}2;\ 0{,}4;\ 0)$$

De cada cien clics, unos 40 llegan a $A$, 40 a $C$ y 20 a $B$.

=== De las cuatro ecuaciones a $A\,\boldsymbol\pi^*=\mathbf b$ || paso=5 || ejemplo=●●○ Red de cuatro páginas
{a} Se pasa todo a la izquierda y se escriben los coeficientes de las cuatro incógnitas, incluso los que valen cero. {b} La última ecuación se cambia por la normalización. {c} Los coeficientes forman $A$ y los lados derechos forman $\mathbf b$.

$$\begin{array}{l@{\qquad}rrrrl}
\text{Fila }A: & -1\,\pi^*_A & +\ 0\,\pi^*_B & +\ 1\,\pi^*_C & +\ \tfrac13\,\pi^*_D & =0\\[3pt]
\text{Fila }B: & \tfrac12\,\pi^*_A & -\ 1\,\pi^*_B & +\ 0\,\pi^*_C & +\ \tfrac13\,\pi^*_D & =0\\[3pt]
\text{Fila }C: & \tfrac12\,\pi^*_A & +\ 1\,\pi^*_B & -\ 1\,\pi^*_C & +\ \tfrac13\,\pi^*_D & =0\\[3pt]
\text{Suma}: & 1\,\pi^*_A & +\ 1\,\pi^*_B & +\ 1\,\pi^*_C & +\ 1\,\pi^*_D & =1
\end{array}$$

$$\begin{array}{cccc}\begin{pmatrix}-1&0&1&\tfrac13\\[2pt] \tfrac12&-1&0&\tfrac13\\[2pt] \tfrac12&1&-1&\tfrac13\\[2pt] 1&1&1&1\end{pmatrix}&\begin{pmatrix}\pi^*_A\\[2pt] \pi^*_B\\[2pt] \pi^*_C\\[2pt] \pi^*_D\end{pmatrix}&=&\begin{pmatrix}0\\[2pt] 0\\[2pt] 0\\[2pt] 1\end{pmatrix}\\[3pt] A&\boldsymbol\pi^*&&\mathbf b\end{array}$$

La fila dice de qué ecuación se trata y la columna, a qué incógnita multiplica el número. En la fila de $C$, el 1 de la segunda columna es $p_{BC}$.
??? **Minuto 51.** Pida que un estudiante lea la fila de $B$ y otro la escriba como fila de la matriz. El $-1$ aparece siempre en la diagonal cuando $p_{jj}=0$.

=== La matriz $A$ de la red en Python || paso=5 || ejemplo=●●○ Red de cuatro páginas
:::cols 44 56
{a} `P_red.T` pone la columna de cada página como fila. Al restar `np.eye(4)` aparece el $-1$ de la diagonal.

Fila de $C$, de izquierda a derecha:

| | $A$ | $B$ | $C$ | $D$ |
|---|---|---|---|---|
| Columna $C$ de $P$ | 0,5 | 1 | 0 | 0,33 |
| Menos identidad | 0,5 | 1 | −1 | 0,33 |

{b} La fila de $D$ era $(0,\,0,\,0,\,-1)$ y se llena con unos. En $\mathbf b$, el 1 va en la misma posición.

{c} `np.linalg.solve` devuelve `x`. La fila $j$ de `A @ x` debe dar `b[j]`, y con eso se comprueba la solución.
|||
```python
A = P_red.T - np.eye(4)             #@a
print("Fila de C:", np.round(A[2], 2))
print("Fila de D:", np.round(A[3], 2))

A[3, :] = 1.0                       #@b
b = np.array([0.0, 0.0, 0.0, 1.0])  #@b
print("A =")
print(np.round(A, 2))

x = np.linalg.solve(A, b)           #@c
print("x     =", np.round(x, 4))
print("A @ x =", np.round(A @ x, 4))
```
:::

=== Del procedimiento a la función `estacionaria` || paso=5
:::cols 46 54
**Datos.** La matriz $P$ de una cadena con una sola clase cerrada.

{a} Escribir las ecuaciones como filas, $P^\top-I$.

{b} Cambiar la última por $\sum_j\pi^*_j=1$.

{c} Armar $\mathbf b=(0,\dots,0,1)$.

{d} Resolver $A\,\mathbf x=\mathbf b$ y devolver $\mathbf x$, que es $\boldsymbol\pi^*$.

El tamaño sale de `len(P)`, de modo que la función sirve para 2, 4 o 30 estados sin cambiar ninguna línea.
|||
```python
def estacionaria(P):
    n = len(P)
    A = P.T - np.eye(n)              #@a
    A[-1, :] = 1.0                   #@b
    b = np.zeros(n)                  #@c
    b[-1] = 1.0                      #@c
    return np.linalg.solve(A, b)     #@d

print("Impresora:", np.round(estacionaria(P), 4))
print("Red:", np.round(estacionaria(P_red), 4))
```
:::
??? **Minuto 57.** Pida que señalen en la función cada una de las líneas escritas en la lámina anterior. La función se usa en las clases 4, 5 y siguientes.

=== Orden de las páginas según la distribución estacionaria || paso=6 || ejemplo=●●○ Red de cuatro páginas
:::cols 46 54
| Página | Enlaces que recibe | $\pi^*_j$ | Puesto |
|---|---|---|---|
| $A$ | 2 | 0,4 | 1 |
| $B$ | 2 | 0,2 | 3 |
| $C$ | 3 | 0,4 | 1 |
| $D$ | 0 | 0 | 4 |

$A$ y $C$ empatan. $A$ recibe un enlace menos que $C$, pero uno de los suyos lleva todas las visitas de $C$.

$A$ y $B$ reciben dos enlaces cada una y, aun así, $A$ se visita el doble. El puntaje de una página depende de quién la enlaza y de cuántos enlaces da esa página.
|||
```python
pi_red = estacionaria(P_red)              #@6
siguiente = pi_red @ P_red

print("¿Se repite?", np.allclose(pi_red, siguiente))
print("¿Suma uno?", np.isclose(pi_red.sum(), 1))
print()
for j in range(4):
    print("Página", paginas[j], "->",
          round(pi_red[j], 4))
```
:::

Compare con el orden que escribió. ¿Qué página puso demasiado arriba?

=== Ejercicio: la página C agrega un enlace a D || paso=4,5,6 || ejemplo=●●○ Red de cuatro páginas
:::cols 42 58
$C$ enlaza ahora a $A$ y a $D$, con probabilidad $\tfrac12$ para cada una.

1. ¿Qué fila de $P$ cambia? ¿Sigue siendo $D$ un estado transitorio?
2. Escriba las ecuaciones de $A$, $B$ y $D$.
3. Exprese $\pi^*_D$, $\pi^*_A$ y $\pi^*_B$ en función de $\pi^*_C$ y normalice.
4. Escriba la fila de $A$ en la matriz del sistema.
|||
<details>
<summary>Respuesta (tecla R)</summary>

Cambia la fila $C$. La página $D$ ya no es transitoria.
$$\begin{aligned}\pi^*_D&=\tfrac12\pi^*_C\\ \pi^*_A&=\tfrac12\pi^*_C+\tfrac13\pi^*_D=\tfrac12\pi^*_C+\tfrac16\pi^*_C=\tfrac23\pi^*_C\\ \pi^*_B&=\tfrac12\pi^*_A+\tfrac13\pi^*_D=\tfrac13\pi^*_C+\tfrac16\pi^*_C=\tfrac12\pi^*_C\end{aligned}$$
$$\pi^*_C\left(\tfrac23+\tfrac12+1+\tfrac12\right)=\tfrac83\,\pi^*_C=1\ \Rightarrow\ \boldsymbol\pi^*=\left(\tfrac14;\ \tfrac{3}{16};\ \tfrac38;\ \tfrac{3}{16}\right)$$

```python
P_nueva = P_red.copy()
P_nueva[2] = [0.5, 0, 0, 0.5]                   #@4

fila_A = P_nueva.T[0] - np.eye(4)[0]            #@5
print("Fila de A:", np.round(fila_A, 4))
print("pi* =", np.round(estacionaria(P_nueva), 4))  #@6
```

$D$ pasa de 0 a 0,1875 y $A$ baja de 0,4 a 0,25. $C$ queda sola en el primer puesto.

</details>
:::
??? **Minuto 62.** Seis minutos en parejas. La fila de $A$ es $(-1;\ 0;\ 0{,}5;\ 0{,}3333)$.

=== Una red con dos clases cerradas || paso=4,5 || ejemplo=●●● Salto aleatorio
:::cols 46 54
Suponga tres páginas. La 1 enlaza a la 2 y a la 3; estas dos solo se enlazan a sí mismas. El navegante termina en una de las dos y no sale.

Las distribuciones $(0;\ 1;\ 0)$, $(0;\ 0;\ 1)$ y $(0;\ 0{,}3;\ 0{,}7)$ cumplen $\boldsymbol\pi P=\boldsymbol\pi$. Hay infinitas.

{a} En la matriz del sistema, las ecuaciones de 2 y 3 dicen lo mismo, $0{,}5\,\pi_1=0$. Al cambiar una sola por la normalización queda otra repetida, y `np.linalg.solve` responde que la matriz es singular.

En una red grande puede haber varios grupos de páginas de los que no se sale. PageRank, el método con el que Google ordenaba las páginas, modifica la cadena para que $\boldsymbol\pi^*$ sea única.
|||
```python
P_dos = np.array([[0.0, 0.5, 0.5],      #@4
                  [0.0, 1.0, 0.0],      #@4
                  [0.0, 0.0, 1.0]])     #@4

print(P_dos.T - np.eye(3))              #@a

try:
    print(estacionaria(P_dos))
except np.linalg.LinAlgError as error:
    print("No se pudo resolver:", error)
```

`try` intenta correr una línea que puede fallar. Si falla, se corre lo que está en `except`.
:::
??? **Minuto 70.** Pregunta: ¿qué distribución estacionaria se alcanza si se empieza en la página 1? La mitad de las veces se termina en 2 y la mitad en 3.

=== El salto aleatorio y la matriz $G$ || paso=4 || ejemplo=●●● Salto aleatorio
:::cols 50 50
En cada clic, con probabilidad $\alpha=0{,}85$ el navegante sigue un enlace. Con probabilidad 0,15 salta a una de las $N=4$ páginas, elegida al azar. A cada una le toca $0{,}15/4=0{,}0375$.

{4} En cada casilla se suman las dos formas de llegar:
$$g_{ij}=\alpha\,p_{ij}+\frac{1-\alpha}{N}$$

Fila de $A$, que enlaza a $B$ y a $C$:

| Destino | Por enlace | Por salto | $g_{Aj}$ |
|---|---|---|---|
| $A$ | $0{,}85\cdot 0=0$ | 0,0375 | 0,0375 |
| $B$ | $0{,}85\cdot 0{,}5=0{,}425$ | 0,0375 | 0,4625 |
| $C$ | $0{,}85\cdot 0{,}5=0{,}425$ | 0,0375 | 0,4625 |
| $D$ | $0{,}85\cdot 0=0$ | 0,0375 | 0,0375 |
|||
```python
def matriz_pagerank(P, alfa):
    N = len(P)
    salto = (1 - alfa) / N        #@4
    return alfa * P + salto       #@4

G = matriz_pagerank(P_red, 0.85)

print(np.round(G, 4))
print("Suma de cada fila:", G.sum(axis=1))
```

`alfa * P` multiplica todas las entradas y `+ salto` suma el mismo número a cada una.

Todas las entradas son positivas. Desde cualquier página se llega a cualquier otra en un clic, así que hay una sola clase y $\boldsymbol\pi^*$ es única.
:::
??? **Minuto 74.** Pregunta: ¿cuál es la fila de $C$? $(0{,}8875;\ 0{,}0375;\ 0{,}0375;\ 0{,}0375)$. Tape la salida antes de preguntar.

=== Solución a mano con el salto || paso=5 || ejemplo=●●● Salto aleatorio
:::cols 50 50
Como $\sum_i\pi^*_i=1$, el salto aporta 0,0375 a cada ecuación:
$$\pi^*_j=0{,}85\sum_i\pi^*_i\,p_{ij}+0{,}0375$$

**Página $D$.** No recibe enlaces, $\pi^*_D=0{,}0375$. A cada una de las otras le envía $0{,}85\cdot\tfrac13\cdot 0{,}0375=0{,}010625$.

**Las demás.** Con $0{,}0375+0{,}010625=0{,}048125$,
$$\begin{aligned}\pi^*_A&=0{,}85\,\pi^*_C+0{,}048125\\ \pi^*_B&=0{,}425\,\pi^*_A+0{,}048125\\ \pi^*_C&=0{,}425\,\pi^*_A+0{,}85\,\pi^*_B+0{,}048125\end{aligned}$$
|||
**Se reemplaza $\pi^*_B$ en la tercera:**
$$\pi^*_C=0{,}78625\,\pi^*_A+0{,}0890313$$

**Se reemplaza $\pi^*_C$ en la primera:**
$$\pi^*_A=0{,}6683125\,\pi^*_A+0{,}1238016$$
$$\pi^*_A=\frac{0{,}1238016}{0{,}3316875}=0{,}37325$$

**Se devuelve:**
$$\begin{aligned}\pi^*_B&=0{,}425\cdot 0{,}37325+0{,}048125=0{,}2068\\ \pi^*_C&=0{,}78625\cdot 0{,}37325+0{,}0890313=0{,}3825\end{aligned}$$

Los cuatro valores suman uno. La normalización ya se usó al escribir el término del salto.
:::

=== El sistema con el salto en `np.linalg.solve` || paso=5,6 || ejemplo=●●● Salto aleatorio
:::cols 48 52
{a} La fila de $A$ en el sistema es la columna $A$ de $G$, con un 1 menos en la diagonal:
$$(0{,}0375-1)\,\pi^*_A+0{,}0375\,\pi^*_B+0{,}8875\,\pi^*_C+0{,}3208\,\pi^*_D=0$$

{b} La última fila es la normalización.

{6} La función arma el mismo sistema y da el resultado de la cuenta a mano.

| | $A$ | $B$ | $C$ | $D$ |
|---|---|---|---|---|
| Sin salto | 0,4 | 0,2 | 0,4 | 0 |
| Con salto | 0,3732 | 0,2068 | 0,3825 | 0,0375 |

$C$ queda por encima de $A$, porque recibe enlaces de tres páginas. $D$ recibe las visitas de los saltos.
|||
```python
A = G.T - np.eye(4)               #@a
A[-1, :] = 1.0                    #@b
b = np.zeros(4)                   #@b
b[-1] = 1.0                       #@b
print(np.round(A, 4))
print("Sistema:", np.round(np.linalg.solve(A, b), 4))

pi_salto = estacionaria(G)        #@6
print("Función:", np.round(pi_salto, 4))

orden = np.argsort(-pi_salto)     #@6
for k in orden:
    print(paginas[k], end=" ")
```
:::
??? `np.argsort(-v)` devuelve las posiciones de mayor a menor. El signo menos invierte el orden. **Minuto 78.**

=== Fracción de visitas en 20 000 clics simulados || paso=6 || ejemplo=●●● Salto aleatorio
:::cols 50 50
```python oculto alt="Fracción acumulada de visitas a cada página en 20 000 clics, que se acerca a la distribución estacionaria"
np.random.seed(2026)
recorrido = [3]
for n in range(20000):
    actual = recorrido[-1]
    recorrido.append(np.random.choice(4, p=G[actual]))
recorrido_dibujo = np.array(recorrido)
clics = np.arange(1, 20002)
fig, eje = plt.subplots(figsize=(6.4, 4.6))
for j, color in enumerate([AZUL, DORADO, VINO, GRIS]):
    fraccion = np.cumsum(recorrido_dibujo == j) / clics
    eje.plot(clics, fraccion, color=color)
    eje.plot([1, 20000], [pi_salto[j]] * 2, color=color, linewidth=1, linestyle="--")
    eje.text(24000, pi_salto[j] + {0: -0.022, 2: 0.022}.get(j, 0), paginas[j], color=color, va="center", fontsize=13, fontweight="bold")
eje.set_xscale("log"); eje.set_xlim(1, 40000); eje.set_ylim(0, 1.02)
eje.set_yticks([0, 0.2, 0.4, 0.6, 0.8, 1]); eje.set_yticklabels(["0", "0,2", "0,4", "0,6", "0,8", "1"])
eje.set_xticks([1, 10, 100, 1000, 10000]); eje.set_xticklabels(["1", "10", "100", "1000", "10 000"])
eje.set_xlabel("Número de clics (escala logarítmica)"); eje.set_ylabel("Fracción de visitas")
```
|||
```python
np.random.seed(2026)
recorrido = [3]              # empieza en D
for n in range(20000):
    actual = recorrido[-1]
    siguiente = np.random.choice(4, p=G[actual])
    recorrido.append(siguiente)

recorrido = np.array(recorrido)
for j in range(4):
    fraccion = np.mean(recorrido == j)       #@6
    print(paginas[j], round(fraccion, 4),
          "| pi* =", round(pi_salto[j], 4))
```

Cada clic se sortea con la fila de la página actual. `recorrido == j` marca los clics en que se estuvo en $j$ y `np.mean` calcula la fracción.
:::

=== Una red de 30 páginas: enlaces y matriz || paso=3,4 || ejemplo=●●● Red de 30 páginas
:::cols 40 60
Con 30 páginas el sistema tiene 30 ecuaciones y ya no se resuelve a mano. Los pasos son los mismos.

{3} $\mathcal S=\{0,1,\dots,29\}$.

{4} Los enlaces se sortean. Cada página da entre 1 y 4 enlaces, y las de número bajo tienen más probabilidad de recibirlos, como ocurre con los sitios populares.

`np.random.randint(1, 5)` da 1, 2, 3 o 4. `np.random.choice` escoge los destinos sin repetir.

La línea que llena la matriz es la de la red de cuatro páginas, $p_{ij}=1/\text{enlaces de }i$.
|||
```python
N = 30                                            #@3
P_grande = np.zeros((N, N))
popularidad = 1 / np.arange(1, N + 1)

for i in range(N):                                #@4
    pesos = popularidad.copy()
    pesos[i] = 0             # no se enlaza a sí misma
    pesos = pesos / pesos.sum()
    n_enlaces = np.random.randint(1, 5)           #@4
    destinos = np.random.choice(N, size=n_enlaces,
                                replace=False, p=pesos)
    for j in destinos:                            #@4
        P_grande[i, j] = 1 / n_enlaces            #@4

print("Tamaño:", P_grande.shape)
print("Enlaces en total:", (P_grande > 0).sum())
print("¿Suman uno?", np.allclose(P_grande.sum(axis=1), 1))
```
:::

=== PageRank de las 30 páginas || paso=5,6 || ejemplo=●●● Red de 30 páginas
:::cols 50 50
```python oculto alt="PageRank de cada página frente al número de enlaces que recibe; la página 9 tiene dos enlaces y un puntaje alto"
G_dibujo = matriz_pagerank(P_grande, 0.85)
pi_dibujo = estacionaria(G_dibujo)
rec_dibujo = (P_grande > 0).sum(axis=0)
fig, eje = plt.subplots(figsize=(6.4, 4.6))
eje.scatter(rec_dibujo, pi_dibujo, s=55, color=AZUL, edgecolor="white", zorder=3)
for j in np.argsort(-pi_dibujo)[:5]:
    color = VINO if j == 9 else AZUL
    if j == 9:
        eje.scatter([rec_dibujo[j]], [pi_dibujo[j]], s=75, color=VINO, zorder=4)
    lado = -1 if j in (0, 9, 7) else 1
    alto = 0.006 if j == 7 else 0
    eje.text(rec_dibujo[j] + 0.35 * lado, pi_dibujo[j] + alto, f"página {j}", color=color, va="center", ha="right" if lado < 0 else "left")
eje.set_xlim(-2.6, 18); eje.set_ylim(0, 0.155); eje.set_xticks(range(0, 18, 2))
eje.set_yticks([0, 0.05, 0.10, 0.15]); eje.set_yticklabels(["0", "0,05", "0,10", "0,15"])
eje.set_xlabel("Enlaces que recibe la página"); eje.set_ylabel("PageRank, $\\pi^*_j$")
```
|||
`matriz_pagerank` agrega el salto y `estacionaria` arma y resuelve un sistema de $30\times 30$.

```python
G_grande = matriz_pagerank(P_grande, 0.85)   #@5
pi_grande = estacionaria(G_grande)           #@5
recibidos = (P_grande > 0).sum(axis=0)

orden = np.argsort(-pi_grande)               #@6
for j in orden[:5]:                          #@6
    print("Página", j, "PageRank",
          round(pi_grande[j], 4),
          "| recibe", recibidos[j])
```

En general, recibir más enlaces da un puntaje mayor. La página 9 se aparta, ya que recibe dos enlaces y ocupa el quinto puesto.
:::

=== Procedencia del puntaje de la página 9 || paso=6 || ejemplo=●●● Red de 30 páginas
:::cols 50 50
La ecuación de la página 9 suma lo que recibe de cada página que la enlaza:
$$\pi^*_9=0{,}85\sum_i\pi^*_i\,p_{i9}+\frac{0{,}15}{30}$$

| Enlaza a la 9 | $\pi^*_i$ | Enlaces que da | Aporte $0{,}85\,\pi^*_i\,p_{i9}$ |
|---|---|---|---|
| Página 7 | 0,0736 | 1 | 0,0625 |
| Página 11 | 0,0050 | 4 | 0,0011 |
| Salto | | | 0,0050 |

La página 7 tiene el tercer puntaje de la red y enlaza únicamente a la 9, de modo que le envía el 85 % de sus visitas.
|||
```python
total = 0.15 / 30
print("Salto:", round(total, 4))

for i in range(N):
    if P_grande[i, 9] > 0:                      #@6
        aporte = 0.85 * pi_grande[i]            #@6
        aporte = aporte * P_grande[i, 9]        #@6
        total += aporte                         #@6
        print("Desde", i, ":", round(aporte, 4))

print("Suma:", round(total, 4))
print("pi_9:", round(pi_grande[9], 4))
```

Un enlace exclusivo de una página importante aporta más que varios enlaces de páginas poco visitadas.
:::
??? **Minuto 86.** Los aportes se calculan con todos los decimales, por eso el de la página 7 es 0,0625. Es la misma idea que hizo empatar a $A$ y $C$ en la red pequeña.

=== De la matriz a la distribución estacionaria en los tres ejemplos || paso=1,2,3,4,5,6
| | | Impresora | Red de cuatro páginas | Con salto, 4 y 30 páginas |
|---|---|---|---|---|
| {3} | Espacio | $\{F,D\}$ | $\{A,B,C,D\}$ | $\{A,B,C,D\}$ y $\{0,\dots,29\}$ |
| {4} | Transiciones | tabla fija | uno sobre el número de enlaces | $\alpha\,p_{ij}+(1-\alpha)/N$ |
| {4} | Clases | una | una cerrada; $D$ transitoria | una |
| {5} | Sistema | $2\times 2$ | $4\times 4$ | $4\times 4$ y $30\times 30$ |
| {6} | $\boldsymbol\pi^*$ | (0,75; 0,25) | (0,4; 0,2; 0,4; 0) | (0,3732; 0,2068; 0,3825; 0,0375) |

**Respuesta al problema inicial.** Si solo se siguen enlaces, $A$ y $C$ empatan en el primer puesto, después va $B$ y al final, $D$. Con el salto, el orden es $C$, $A$, $B$, $D$.

El método necesita la matriz $P$ y una sola clase cerrada, y entrega la fracción del tiempo que se pasa en cada estado. Con dos clases cerradas el sistema tiene infinitas soluciones. Si la cadena recorre siempre el mismo ciclo, como $A\to B\to C\to A$, $\boldsymbol\pi^*$ existe, pero $\boldsymbol\pi(n)$ no se acerca a ella.

En la próxima clase cada estado tendrá un costo, y $\boldsymbol\pi^*$ servirá para comparar dos reglas de pedido y decidir si un taller contrata un segundo técnico.
