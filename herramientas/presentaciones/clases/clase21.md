numero: 21
titulo: Sesgo de maximización y Double Q-learning
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 21. Sesgo de maximización y Double Q-learning || tipo=portada
Modelos de decisión en el tiempo · Semana 11, primera clase

Al terminar, usted mide cuánto exagera el máximo de varias estimaciones, explica cómo aprende Q-learning, reconoce ese máximo en su actualización y lo corrige en Python con dos tablas.

=== El problema: escoger un local con una semana piloto || ejemplo=Ubicaciones
:::cols 54 46
Una cadena de panaderías va a abrir un local y tiene tres ubicaciones candidatas. Pone un punto de venta temporal durante una semana en cada una y escoge la que más gane.

La ganancia de esa semana es la esperada más o menos 4 millones, con probabilidad 0,5 para cada signo y de forma independiente en cada ubicación.

La mejor ubicación del piloto ganó 14 millones. ¿Cuánto pronosticaría usted para las semanas siguientes?
|||
| Ubicación | Ganancia semanal esperada (millones) |
|---|---|
| A | 10 |
| B | 9 |
| C | 8 |

La cadena no conoce esta tabla. Solo ve lo que ganó cada punto de venta en la semana piloto.
:::
??? **Minuto 0.** Cada estudiante escribe su pronóstico: 14, más o menos. Se retoma en la última lámina.

=== Lo que promete el piloto y lo que gana el local || ejemplo=Ubicaciones
:::cols 44 56
El código repite el piloto muchas veces. En cada repetición, la cadena escoge la ubicación que más ganó y usa esa ganancia como pronóstico.

En promedio se prometen 12,5 millones por semana y el local gana 9,5.

La decepción es de 3 millones, aunque la ganancia de cada semana piloto es correcta en promedio. En esta clase se explica de dónde sale y cómo se corrige, primero en este problema y después en Q-learning, un algoritmo que aprende a decidir con los datos que observa.
|||
```python chico
import numpy as np
np.random.seed(2026)
medias = np.array([10.0, 9.0, 8.0])
prometido = 0.0
obtenido = 0.0
for k in range(50000):
    signos = np.random.choice([-1, 1], size=3)
    semana = medias + 4 * signos
    i = np.argmax(semana)
    prometido += semana[i]
    obtenido += medias[i]
    if k < 4:
        print("Piloto", semana, "| promete",
              semana[i], "| gana", medias[i])

print("Promete en promedio:", round(prometido / 50000, 2))
print("Gana en promedio:   ", round(obtenido / 50000, 2))
```
:::
??? Pregunta: ¿la semana piloto está mal medida? No, cada ganancia tiene el promedio correcto. El error aparece al quedarse con la mayor.

=== Dos proveedores que valen lo mismo || paso=1,3,4 || ejemplo=●○○ Proveedores
:::cols 50 50
Una empresa escoge entre dos proveedores que valen exactamente lo mismo, 10. La empresa no lo sabe. De cada uno tiene una estimación que da 8 o 12 con igual probabilidad.

{1} Se decide una sola vez.

{3} Las decisiones son los dos proveedores, $\mathcal A=\{1,2\}$.

{4} El retorno verdadero es $\mu_1=\mu_2=10$. Lo que se observa es $X_1$ y $X_2$, con
$$\mathbb E[X_i]=\tfrac12\cdot 8+\tfrac12\cdot 12=10$$

Una estimación cuyo promedio es el valor verdadero se llama **insesgada**.
|||
```python
proveedores = [1, 2]            #@3
valor_verdadero = 10            #@4
posibles = [8, 12]
prob = 0.5

promedio = 0.0
for x in posibles:
    promedio += prob * x

print("Promedio de una estimación:", promedio)
print("Valor verdadero:", valor_verdadero)
```

Se escoge el proveedor con la mayor estimación y se usa $\max\{X_1,X_2\}$ como pronóstico. ¿Cuánto vale ese pronóstico en promedio?
:::
??? **Minuto 8.** Muchos responden 10, porque cada estimación promedia 10. Deje la pregunta abierta hasta la lámina siguiente.

=== Los cuatro casos del máximo || paso=7 || ejemplo=●○○ Proveedores
![Los cuatro pares de estimaciones igual de probables: el máximo vale 8 en un caso y 12 en los otros tres](../../../diagramas/c11_sesgo.svg)

El máximo vale 8 solo cuando las dos estimaciones salen bajas. Basta que una salga alta para que gane y se reporten 12. Cada caso tiene probabilidad $0{,}5\cdot 0{,}5=0{,}25$, y el promedio de los cuatro es 11, una unidad por encima del valor verdadero.

Este exceso se llama **sesgo de maximización**. En general, si cada $X_i$ es insesgada, $\mathbb E[\max_i X_i]\ \ge\ \max_i \mu_i$.

=== El estimador doble: unos datos escogen y otros califican || paso=7 || ejemplo=●○○ Proveedores
![Las estimaciones A escogen la opción 2 y las estimaciones B le ponen el valor 8](../../../diagramas/c11_doble.svg)

La estimación que gana suele ser la que tuvo un error a favor. Si se usa la misma estimación para escoger y para calificar, ese error queda en el pronóstico.

El **estimador doble** pide dos estimaciones independientes de cada proveedor. Con las A se escoge y con las B se reporta el valor. Para el proveedor escogido, B da 8 o 12 con igual probabilidad, y en promedio $0{,}5\cdot 8+0{,}5\cdot 12=10$.

=== Los dos estimadores en Python || paso=7 || ejemplo=●○○ Proveedores
:::cols 42 58
Hay cuatro pares de estimaciones A y cuatro de estimaciones B. Son 16 casos con probabilidad $1/16$.

{a} Con las estimaciones A se escoge la posición de la mayor.

{b} El estimador simple lee el valor en las mismas estimaciones A.

{c} El doble lo lee en las estimaciones B.

El simple promedia 11, como en la cuenta a mano, y el doble, 10. La única diferencia es la lista donde se lee el valor, `B[i]` en lugar de `A[i]`.
|||
```python
simple = 0.0
doble = 0.0
for a1 in posibles:
    for a2 in posibles:
        for b1 in posibles:
            for b2 in posibles:
                A = [a1, a2]
                B = [b1, b2]
                i = np.argmax(A)         #@a
                simple += A[i] / 16      #@b
                doble += B[i] / 16       #@c

print("Simple: escoge A, califica A ->", simple)
print("Doble:  escoge A, califica B ->", doble)
```
:::

=== Una bicicleta que se usa o se repara || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 50 50
Una tienda alquila una bicicleta y quiere saber qué hacer cuando amanece mala. Las cifras están en miles de pesos.

{1} Decide al empezar cada semana, sin fecha final.

{2} Mira si está buena o mala, $\mathcal S=\{B,M\}$.

{3} La buena solo se usa. La mala se usa o se repara.

{4} Usarla deja 22 si está buena y 1 si está mala. Repararla cuesta 8 y toma la semana.

{5} La buena que se usa amanece mala con probabilidad 0,5. La mala que se usa sigue mala. La reparada amanece buena.
$$P^{\text{usar}}=\ \begin{array}{c|cc} & B & M\\ \hline B&0{,}5&0{,}5\\ M&0&1\end{array}\qquad P^{\text{reparar}}=\ \begin{array}{c|cc} & B & M\\ \hline M&1&0\end{array}$$

{6} Lo que se gana una semana después pesa la mitad, $\gamma=0{,}5$.
|||
```python
B, M = 0, 1                          #@2
USAR, REPARAR = 0, 1                 #@3
pares = [(B, USAR), (M, USAR),       #@3
         (M, REPARAR)]               #@3

r_bici = np.array([[22.0, np.nan],   #@4
                   [1.0, -8.0]])     #@4

P_bici = np.zeros((2, 2, 2))
P_bici[B, USAR] = [0.5, 0.5]         #@5
P_bici[M, USAR] = [0.0, 1.0]         #@5
P_bici[M, REPARAR] = [1.0, 0.0]      #@5

gamma = 0.5                          #@6

for s, a in pares:
    print("Estado", s, "decisión", a, "-> retorno",
          r_bici[s, a], "| mañana", P_bici[s, a])
```
:::
??? **Minuto 20.** `P_bici[s, a]` es la fila de probabilidades del estado siguiente. La casilla (B, reparar) no es factible y no se usa.

=== Lo que vale cada decisión de la bicicleta || paso=7 || ejemplo=●○○ Bicicleta
:::cols 48 52
$Q^*(s,a)$ es lo que se gana en promedio si hoy se toma $a$ en $s$ y después se decide siempre lo mejor. Es el retorno de hoy más el valor descontado de mañana:
$$Q^*(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)\max_{a'}Q^*(s',a')$$

{a} Se empieza en cero y {b} se repite la cuenta hasta que la tabla no cambia. Con la tabla final se comprueba:
$$22+0{,}5\,(0{,}5\cdot 32+0{,}5\cdot 8)=32$$
$$1+0{,}5\cdot 8=5\qquad\quad {-8}+0{,}5\cdot 32=8$$

En M conviene reparar, 8 contra 5. Para hacer esta cuenta hay que conocer $r$ y $P$.
|||
```python chico
Q_bici = np.zeros((2, 2))                    #@a
for k in range(1, 41):
    # valor de la mejor decisión en B y en M
    V = np.array([Q_bici[B, USAR],
                  Q_bici[M].max()])
    for s, a in pares:
        futuro = P_bici[s, a] @ V            #@b
        Q_bici[s, a] = r_bici[s, a] + gamma * futuro  #@b
    if k in [1, 2, 3, 40]:
        print("Repetición", k,
              "| B usar", round(Q_bici[B, USAR], 3),
              "| M usar", round(Q_bici[M, USAR], 3),
              "| M reparar", round(Q_bici[M, REPARAR], 3))
```
:::
??? `P_bici[s, a] @ V` multiplica cada probabilidad por el valor de su estado y suma. Pida la cuenta de la segunda repetición en B: $22+0{,}5\,(0{,}5\cdot 22+0{,}5\cdot 1)=27{,}75$.

=== Q-learning: corregir la tabla con una transición || paso=7 || ejemplo=●○○ Bicicleta
![La bicicleta buena se usa, deja 22 y amanece mala; el objetivo usa el mayor valor de la fila de M, que es 6](../../../diagramas/c10_qlearning.svg)

**Q-learning** no usa $r$ ni $P$. Corrige una tabla $\hat Q$ con cada transición que observa: estado, decisión, retorno y estado siguiente. Suponga que va en 20 para usar la buena, 4 para usar la mala y 6 para repararla.

:::cols 47 53
{a} El objetivo es el retorno observado más el mayor valor de mañana, $r+\gamma\max_{a'}\hat Q(s',a')$.

{b} La casilla avanza hacia el objetivo una fracción $\alpha$, aquí 0,5: $20+0{,}5\,(25-20)=22{,}5$.
|||
```python chico
Q = np.array([[20.0, 0.0], [4.0, 6.0]])
s, a, r, s2 = B, USAR, 22.0, M        # lo observado
objetivo = r + gamma * Q[s2].max()              #@a
Q[s, a] += 0.5 * (objetivo - Q[s, a])           #@b
print("Objetivo", objetivo, "-> Q(B, usar) =", Q[s, a])
```
:::
??? **Minuto 28.** El objetivo es una muestra de la ecuación de $Q^*$. El retorno y el estado siguiente observados reemplazan a $r(s,a)$ y a la suma con $P$. Con muchas transiciones, las muestras se promedian.

=== El máximo de Q-learning también exagera || paso=7 || ejemplo=●○○ Bicicleta
:::cols 46 54
En el objetivo $r+\gamma\max_{a'}\hat Q(s',a')$ se toma el mayor de varios valores estimados con error. Es la misma operación que se hizo con los proveedores.

Para usar esa cuenta, suponga que en M las dos decisiones valieran 10 y que cada estimación diera 8 o 12.

{a} Con los valores verdaderos, el objetivo es $22+0{,}5\cdot 10=27$.

{b} Con el máximo de las estimaciones, en promedio es $22+0{,}5\cdot 11=27{,}5$.

{c} Con el estimador doble vuelve a ser 27.
|||
```python
r = 22

con_verdad = r + gamma * valor_verdadero     #@a
con_maximo = r + gamma * simple              #@b
con_doble = r + gamma * doble                #@c

print("Objetivo con valores verdaderos:", con_verdad)
print("Objetivo promedio con el máximo:", con_maximo)
print("Objetivo promedio con el doble: ", con_doble)
```

El exceso de 0,5 queda en $\hat Q(B,\text{usar})$. Cuando otro estado use esa casilla en su propio máximo, lo recibirá también. En un problema de varias etapas, el sesgo pasa de cada estado al que lo precede.
:::
??? En la bicicleta los valores verdaderos son 5 y 8. El supuesto de que las dos decisiones valen 10 es solo para reutilizar la cuenta de los proveedores.

=== Tres ubicaciones con valores distintos || paso=1,3,4 || ejemplo=●●○ Ubicaciones
:::cols 46 54
{1} La cadena decide una vez, después de la semana piloto.

{3} $\mathcal A=\{\text{A},\text{B},\text{C}\}$.

{4} Los retornos verdaderos son $\mu=(10;\ 9;\ 8)$. La semana piloto da
$$X_i=\mu_i+4\,\xi_i,\qquad \xi_i=\pm 1$$
con probabilidad 0,5 para cada signo.

Respecto a los proveedores hay una dificultad nueva. Las alternativas valen distinto, así que el ruido también puede hacer que se escoja una que no es la mejor.
|||
```python
ubicaciones = ["A", "B", "C"]             #@3
medias = np.array([10.0, 9.0, 8.0])       #@4

signos = np.array([-1, 1, 1])
semana = medias + 4 * signos              #@4
escogida = np.argmax(semana)              #@3

print("Semana piloto:", semana)
print("Se escoge", ubicaciones[escogida])
print("Pronóstico:", semana[escogida])
print("Ganancia esperada:", medias[escogida])
print("Mejor ubicación:", ubicaciones[np.argmax(medias)])
```
:::

=== Los ocho resultados de la semana piloto || paso=7 || ejemplo=●●○ Ubicaciones
| $\xi_A$ | $\xi_B$ | $\xi_C$ | $X_A$ | $X_B$ | $X_C$ | Escogida | Pronóstico | Ganancia esperada |
|---|---|---|---|---|---|---|---|---|
| + | + | + | 14 | 13 | 12 | A | 14 | 10 |
| + | + | − | 14 | 13 | 4 | A | 14 | 10 |
| + | − | + | 14 | 5 | 12 | A | 14 | 10 |
| + | − | − | 14 | 5 | 4 | A | 14 | 10 |
| − | + | + | 6 | 13 | 12 | B | 13 | 9 |
| − | + | − | 6 | 13 | 4 | B | 13 | 9 |
| − | − | + | 6 | 5 | 12 | C | 12 | 8 |
| − | − | − | 6 | 5 | 4 | A | 6 | 10 |

$$\mathbb E\bigl[\max_i X_i\bigr]=\frac{4\cdot 14+2\cdot 13+12+6}{8}=12{,}5\qquad\quad \mathbb E[\mu_{a^*}]=\frac{5\cdot 10+2\cdot 9+1\cdot 8}{8}=9{,}5$$

El pronóstico promedia 12,5 y la ganancia de la escogida, 9,5. En siete de los ocho casos el pronóstico supera lo que gana la ubicación escogida. La mejor ubicación se escoge en 5 de 8 casos.
??? **Minuto 38.** Muestre la tabla con las tres últimas columnas tapadas y pida la fila (−, +, +).

=== Los ocho casos en Python y una segunda semana || paso=7 || ejemplo=●●○ Ubicaciones
:::cols 42 58
{a} Un ciclo por ubicación recorre los signos.

{b} Se arma la semana piloto y se escoge la mayor.

{c} Se acumulan el pronóstico y la ganancia esperada de la escogida, con peso $1/8$ por caso.

{d} Para el estimador doble se hace una **segunda semana** en cada ubicación. La primera escoge y la segunda pronostica. En la escogida, la segunda semana da $\mu_i+4$ o $\mu_i-4$, que promedian $\mu_i$.

El pronóstico simple promete 3 millones de más. El doble promete 9,5, lo mismo que gana el local. Queda por debajo de 10 porque a veces se escoge B o C.
|||
```python
simple = 0.0
ganancia = 0.0
doble = 0.0
for xA in [1, -1]:                             #@a
    for xB in [1, -1]:                         #@a
        for xC in [1, -1]:                     #@a
            signos = np.array([xA, xB, xC])
            semana = medias + 4 * signos       #@b
            i = np.argmax(semana)              #@b
            simple += semana[i] / 8            #@c
            ganancia += medias[i] / 8          #@c
            segunda = 0.5 * (medias[i] + 4) \   #@d
                    + 0.5 * (medias[i] - 4)    #@d
            doble += segunda / 8               #@d

print("Pronóstico simple:", simple)
print("Pronóstico doble: ", doble)
print("Ganancia esperada:", ganancia)
```
:::
??? **Minuto 43.** Pregunta: ¿por qué la segunda semana no hereda el error de la primera? Porque es independiente, y la ubicación ya estaba escogida cuando se midió.

=== Una función para cualquier número de ubicaciones || paso=7 || ejemplo=●●○ Ubicaciones
:::cols 38 62
Con diez ubicaciones y ruido normal ya no se pueden listar los casos. Se simula.

{a} Una fila por ubicación y una columna por semana, con desviación 4.

{b} El estimador simple escoge y pronostica con el promedio de todas las semanas.

{c} El doble escoge con la primera mitad de las semanas y pronostica con la segunda.

{d} Se acumulan los dos pronósticos y lo que gana la ubicación escogida por cada uno.
|||
```python chico
def piloto(medias, semanas, repeticiones):
    m = len(medias)
    mitad = semanas // 2
    suma = np.zeros(4)
    for k in range(repeticiones):
        ruido = 4.0 * np.random.randn(m, semanas)
        datos = medias.reshape(m, 1) + ruido           #@a
        promedio = datos.mean(axis=1)                  #@b
        i = np.argmax(promedio)                        #@b
        A = datos[:, :mitad].mean(axis=1)              #@c
        B = datos[:, mitad:].mean(axis=1)              #@c
        j = np.argmax(A)                               #@c
        suma += [promedio[i], medias[i], B[j], medias[j]]  #@d
    return suma / repeticiones

np.random.seed(2026)
iguales = np.full(10, 10.0)
res = piloto(iguales, 2, 4000)
print("Diez ubicaciones que valen 10, dos semanas")
print("Pronóstico simple:", round(res[0], 2))
print("Pronóstico doble: ", round(res[2], 2))
```
:::
??? `reshape(m, 1)` convierte las medias en una columna para sumar cada una a su fila de semanas.

=== El sesgo según el número de ubicaciones y de semanas || paso=8 || ejemplo=●●○ Ubicaciones
:::cols 58 42
```python oculto alt="Sesgo del pronóstico simple y del doble con 1 a 20 ubicaciones y con 2 y 8 semanas"
import matplotlib.pyplot as plt
np.random.seed(2026)
numeros = [1, 2, 3, 4, 6, 8, 10, 12, 16, 20]
fig, eje = plt.subplots(figsize=(6.8, 4.5))
sesgo15 = {}
for semanas, color in [(2, VINO), (8, AZUL)]:
    s, d = [], []
    for m in numeros:
        res = piloto(np.full(m, 10.0), semanas, 3000)
        s.append(res[0] - 10); d.append(res[2] - 10)
    sesgo15[semanas] = (s, d)
    eje.plot(numeros, s, color=color, marker="o", markersize=4)
    eje.text(20.4, s[-1], f"simple,\n{semanas} semanas", color=color, va="center")
    eje.plot(numeros, d, color=color, marker="s", markersize=3.5, linestyle="--", linewidth=1.3)
eje.text(20.4, 0, "doble", color=GRIS, va="center")
eje.set_xticks([1, 5, 10, 15, 20]); eje.set_xlim(0, 24.5); eje.set_ylim(-0.6, 5.8)
eje.set_xlabel("Número de ubicaciones, todas con valor 10"); eje.set_ylabel("Pronóstico promedio menos 10")
```
|||
La función `piloto` se corre 3000 veces por punto. Todas las ubicaciones valen 10, de modo que cualquier exceso es sesgo.

Con una sola ubicación no se escoge nada y el sesgo es cero. Con dos semanas piloto, el pronóstico simple exagera cerca de 1,6 millones con dos ubicaciones y más de 5 con veinte.

Con ocho semanas, los promedios tienen la mitad del error y el sesgo baja a la mitad. Sigue creciendo con el número de ubicaciones.

El estimador doble queda cerca de cero en todos los casos.
:::
??? **Minuto 50.** Pregunta: ¿conviene probar en más lugares? Sí ayuda a encontrar uno bueno, pero el pronóstico de la ganadora se vuelve menos confiable.

=== Diez ubicaciones con valores distintos || paso=8 || ejemplo=●●○ Ubicaciones
:::cols 50 50
```python
medias10 = np.linspace(10, 5.5, 10)
print("Valores:", medias10)
print("           SIMPLE          DOBLE")
print("semanas  promete   gana promete   gana")

np.random.seed(2026)
for semanas in [2, 8, 32]:
    res = piloto(medias10, semanas, 4000)
    fila = str(semanas).rjust(5) + "   "
    for valor in res:
        fila += str(round(valor, 2)).rjust(8)
    print(fila)
```
|||
Con dos semanas, el simple promete casi 4 millones más de lo que gana. Con 32 semanas todavía promete medio millón de más.

El doble promete lo que gana, con diferencias de centésimas. A cambio escoge con la mitad de los datos y su ubicación gana un poco menos que la del simple.

Si solo importa **cuál** escoger, conviene usar todos los datos. Si además hace falta un **pronóstico**, por ejemplo para pedir un crédito, conviene el doble.
:::

=== Ejercicio: una semana piloto con menos ruido || ejemplo=●●○ Ubicaciones
:::cols 46 54
Las tres ubicaciones valen 10, 9 y 8. La semana piloto da ahora la ganancia esperada más o menos **2** millones, en lugar de 4.

1. Escriba los ocho casos y marque la ubicación escogida.
2. Calcule el pronóstico esperado y la ganancia esperada del local.
3. ¿Qué línea del código cambia?

|||
<details>
<summary>Respuesta (tecla R)</summary>

A gana con 12 en cuatro casos; B, con 11 en dos; C, con 10 en uno; y A, con 8, cuando las tres salen bajas.

$$\frac{4\cdot 12+2\cdot 11+10+8}{8}=11,\qquad \frac{5\cdot 10+2\cdot 9+8}{8}=9{,}5$$

```python
pronostico = 0.0
for xA in [1, -1]:
    for xB in [1, -1]:
        for xC in [1, -1]:
            signos = np.array([xA, xB, xC])
            semana = medias + 2 * signos      #@b
            pronostico += semana.max() / 8
print("Pronóstico esperado:", pronostico)
```

La decepción baja de 3 a 1,5 millones. La decisión es la misma en los ocho casos.

</details>
:::
??? **Minuto 55.** Cinco minutos en parejas. Error frecuente: olvidar que con (−, −, −) también se escoge una ubicación.

=== Una ruta de reparto con calles de duración variable || ejemplo=●●● Ruta
```python oculto alt="Red de reparto: del depósito al cliente por la autopista en 30 minutos o por la ciudad con cuatro calles en cada cruce"
from matplotlib.patches import FancyArrowPatch
fig, eje = plt.subplots(figsize=(11, 3.0))
nodos = [(0, "D"), (2.2, "C1"), (6.0, "C2"), (9.8, "cliente")]
def flecha(x1, x2, curva, color, y=0.0):
    eje.add_patch(FancyArrowPatch((x1, y), (x2, y), connectionstyle=f"arc3,rad={curva}", arrowstyle="-|>",
                  mutation_scale=13, color=color, linewidth=1.6, shrinkA=19, shrinkB=19))
flecha(0, 9.8, -0.24, AZUL)
eje.text(4.9, 1.38, "autopista: siempre 30 minutos", ha="center", color=AZUL, fontsize=12)
flecha(0, 2.2, 0, VINO)
eje.text(1.1, -0.36, "8,5 minutos", ha="center", color=VINO, fontsize=12)
for a, b in [(2.2, 6.0), (6.0, 9.8)]:
    for c in [-0.22, -0.075, 0.075, 0.22]:
        flecha(a, b, c, VINO)
    eje.text((a + b) / 2, -0.8, "4 calles, de 3 o 19 minutos", ha="center", color=VINO, fontsize=12)
for x, n in nodos:
    eje.plot([x], [0], "o", markersize=38, markerfacecolor="#e8ecf5", markeredgecolor=AZUL, markeredgewidth=1.6)
    eje.text(x, 0, n, ha="center", va="center", fontsize=12 if len(n) < 3 else 8, color=AZUL, fontweight="bold")
eje.set_xlim(-0.6, 10.7); eje.set_ylim(-1.0, 1.6); eje.axis("off")
```

Una calle toma 3 o 19 minutos con igual probabilidad, de forma independiente en cada viaje. La empresa no conoce estos tiempos. Tiene un registro de entregas en las que los conductores escogieron la ruta y las calles al azar, y quiere aprender de él la mejor ruta con Q-learning.

Calcule cuánto demora en promedio cada ruta y escoja una. ¿Hacia cuál cree que se equivocaría quien solo tiene el registro?

La dificultad nueva es que hay varias etapas y el máximo de cada cruce entra en el objetivo del anterior.
??? **Minuto 62.** Por la ciudad son $8{,}5+11+11=30{,}5$ minutos, medio minuto más que por la autopista. Pida la cuenta antes de avanzar.

=== Épocas, estados y decisiones de la ruta || paso=1,2,3 || ejemplo=●●● Ruta
:::cols 46 54
{1} Los tramos de una entrega, $t=0,1,2$. La entrega termina al llegar al cliente.

{2} El punto donde está el vehículo:
$$\mathcal S=\{\text{D},\text{C1},\text{C2}\}$$
más el estado terminal «cliente».

{3} En el depósito se escoge la ruta y en cada cruce, la calle:
$$\mathcal A(\text{D})=\{\text{autopista},\text{ciudad}\}$$
$$\mathcal A(\text{C1})=\mathcal A(\text{C2})=\{1,2,3,4\}$$

Las posiciones de Python empiezan en cero. La calle 1 es la columna 0.
|||
```python
D, C1, C2, CLIENTE = 0, 1, 2, 3        #@2
estados = ["D", "C1", "C2", "cliente"]   #@2

AUTOPISTA, CIUDAD = 0, 1               #@3
CALLES = 4                             #@3

def decidir_al_azar(estado):
    if estado == D:
        return np.random.randint(2)        #@3
    return np.random.randint(CALLES)       #@3

np.random.seed(1)
for estado in [D, C1, C2]:                 #@1
    print("En", estados[estado], "se toma la decisión",
          decidir_al_azar(estado))
```
:::

=== Retornos, transiciones y descuento de la ruta || paso=4,5,6 || ejemplo=●●● Ruta
:::cols 44 56
{4} El retorno de cada tramo es menos su duración en minutos.

| $r(s,a)$ | Realizado | Esperado |
|---|---|---|
| D, autopista | −30 | −30 |
| D, ciudad | −8,5 | −8,5 |
| cruce, calle $i$ | −3 o −19 | −11 |

{5} El vehículo siempre llega al punto siguiente: D → C1 → C2 → cliente. La autopista lleva directo de D al cliente.

{6} Cada entrega termina, así que se suman los minutos sin descuento, $\gamma=1$.

El simulador produce una transición. El algoritmo solo verá lo que devuelve.
|||
```python
def paso_ruta(estado, decision):
    if estado == D and decision == AUTOPISTA:
        return -30.0, CLIENTE              #@4
    if estado == D:
        return -8.5, C1                    #@4
    if np.random.random() < 0.5:
        minutos = 3.0
    else:
        minutos = 19.0
    return -minutos, estado + 1            #@5

GAMMA_RUTA = 1.0                           #@6

np.random.seed(3)
print("D, ciudad ->", paso_ruta(D, CIUDAD))
for viaje in range(3):
    print("C1, calle 1 ->", paso_ruta(C1, 0))
```
:::

=== La mejor ruta cuando se conocen los tiempos || paso=7,8 || ejemplo=●●● Ruta
:::cols 48 52
{7} $Q^*(s,a)$ es menos los minutos que faltan si se toma $a$ en $s$ y después se escoge siempre lo mejor. Se calcula del cliente hacia el depósito, donde ya no falta nada:

$$Q^*(\text{C2},\text{calle } i)=-11+0=-11$$
$$Q^*(\text{C1},\text{calle } i)=-11-11=-22$$
$$Q^*(\text{D},\text{ciudad})=-8{,}5-22=-30{,}5$$
$$Q^*(\text{D},\text{autopista})=-30$$

{8} La autopista es mejor por medio minuto. Todas las calles de un cruce valen lo mismo, como los dos proveedores.

Estos valores se usan solo para juzgar lo que aprenda cada algoritmo.
|||
```python
calle = 0.5 * (-3) + 0.5 * (-19)

V_C2 = calle + 0                       #@7
V_C1 = calle + V_C2                    #@7
Q_ciudad = -8.5 + V_C1                 #@7
Q_autopista = -30.0                    #@7

print("Una calle:", calle)
print("V(C2) =", V_C2, "| V(C1) =", V_C1)
print("Ciudad:", Q_ciudad,
      "| autopista:", Q_autopista)
if Q_autopista > Q_ciudad:             #@8
    print("Conviene la autopista")     #@8
```
:::

=== El registro de entregas y la función de Q-learning || paso=7 || ejemplo=●●● Ruta
:::cols 40 60
{a} El registro se simula. Desde D se decide al azar y se guarda cada transición hasta llegar al cliente.

{b} Q-learning recorre las transiciones.

{c} El objetivo usa el máximo de la fila del estado siguiente. La fila del cliente se queda en cero. Como supone que después se escoge lo mejor, sirve un registro de decisiones al azar.

{d} La casilla avanza una fracción $\alpha=0{,}1$.

Después de 1000 entregas la ciudad vale −28 en la tabla, y en realidad vale −30,5. Los cuatro valores de C2 promedian −11,1, pero su máximo es −8,3.
|||
```python chico
def entrega_registrada():
    transiciones = []
    s = D
    while s != CLIENTE:                       #@a
        a = decidir_al_azar(s)                #@a
        r, s2 = paso_ruta(s, a)               #@a
        transiciones.append((s, a, r, s2))    #@a
        s = s2
    return transiciones

def q_learning(entregas, alfa, semilla):
    np.random.seed(semilla)
    Q = np.zeros((4, CALLES))
    for e in range(entregas):
        for s, a, r, s2 in entrega_registrada():   #@b
            objetivo = r + Q[s2].max()             #@c
            Q[s, a] += alfa * (objetivo - Q[s, a])  #@d
    return Q

Q = q_learning(1000, 0.1, 1).round(1)
print(Q[:3])
```
:::
??? **Minuto 68.** En D solo existen las dos primeras columnas, autopista y ciudad. Las otras dos se quedan en cero y nunca se leen, porque ninguna transición llega a D.

=== Una entrega más, a mano y en el código || paso=7 || ejemplo=●●● Ruta
:::cols 47 53
| $\hat Q$ | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| D | −30 | −28 | – | – |
| C1 | −20,5 | −24,7 | **−19,9** | −22,3 |
| C2 | **−8,3** | −12,8 | −12,1 | −11,3 |

La entrega siguiente va por la ciudad, toma la calle 3 (19 minutos) y luego la calle 1 (3 minutos).
$$-28+0{,}1\,\bigl(-8{,}5-19{,}9-(-28)\bigr)=-28{,}04$$
$$-19{,}9+0{,}1\,\bigl(-19-8{,}3-(-19{,}9)\bigr)=-20{,}64$$
$$-8{,}3+0{,}1\,\bigl(-3+0-(-8{,}3)\bigr)=-7{,}77$$
|||
```python chico
alfa = 0.1
entrega = [(D, CIUDAD, -8.5, C1),
           (C1, 2, -19.0, C2),
           (C2, 0, -3.0, CLIENTE)]

for s, a, r, s2 in entrega:
    objetivo = r + Q[s2].max()                   #@7
    Q[s, a] += alfa * (objetivo - Q[s, a])       #@7
    print(estados[s], "objetivo", round(objetivo, 2),
          "-> Q =", round(Q[s, a], 2))
```

Los valores de C1 usan máximos inflados de C2, y el de la ciudad usa el máximo inflado de C1. Con esta tabla se escogería la ciudad, −28,04 contra −30.
:::
??? Pida la segunda cuenta antes de mostrarla. La calle 3 es la columna 2 en Python.

=== Double Q-learning: una tabla escoge y la otra califica || paso=7 || ejemplo=●●● Ruta
![La tabla A escoge reparar en M y la tabla B dice que reparar vale 3](../../../diagramas/c11_doble_q.svg)

**Double Q-learning** lleva el estimador doble a la tabla. El dibujo repite la transición de la bicicleta, que se usa buena, deja 22 y amanece mala, con $\alpha=\gamma=0{,}5$ y $Q_A(B,\text{usar})=20$.

:::cols 50 50
{a} Se llevan dos tablas de la misma forma, $Q_A$ y $Q_B$.

{b} En cada transición se sortea cuál se actualiza.

{c} La tabla sorteada escoge la decisión siguiente, $a^*=\arg\max_{a'}Q_A(s',a')$.
|||
{d} La otra tabla la califica, y el objetivo es $r+\gamma\,Q_B(s',a^*)$.

{e} Solo se corrige la tabla sorteada:
$$Q_A(s,a)\leftarrow Q_A(s,a)+\alpha\,[\,\text{objetivo}-Q_A(s,a)\,]$$
:::

=== La función de Double Q-learning || paso=7 || ejemplo=●●● Ruta
:::cols 38 62
{a} Dos tablas en cero.

{b} El sorteo decide cuál escoge y cuál califica. `escoge` y `califica` son otros nombres para las mismas dos tablas.

{c} La primera escoge la calle siguiente.

{d} La segunda le pone el valor.

{e} Se corrige solo la primera.

Después de 1000 entregas, el promedio de las dos tablas para la ciudad es $(-32{,}2-28{,}8)/2=-30{,}5$ y se escoge la autopista.
|||
```python chico
def doble_q_learning(entregas, alfa, semilla):
    np.random.seed(semilla)
    QA = np.zeros((4, CALLES))                    #@a
    QB = np.zeros((4, CALLES))                    #@a
    for e in range(entregas):
        for s, a, r, s2 in entrega_registrada():
            if np.random.random() < 0.5:          #@b
                escoge, califica = QA, QB         #@b
            else:                                 #@b
                escoge, califica = QB, QA         #@b
            mejor = np.argmax(escoge[s2])         #@c
            objetivo = r + califica[s2, mejor]    #@d
            escoge[s, a] += alfa * (objetivo - escoge[s, a])  #@e
    return QA, QB

QA, QB = doble_q_learning(1000, 0.1, 1)
QA, QB = QA.round(1), QB.round(1)
print("Ciudad en QA:", QA[D, CIUDAD])
print("Ciudad en QB:", QB[D, CIUDAD])
```
:::
??? **Minuto 76.** Pida que señalen lo que cambia frente a `q_learning`: el sorteo y la línea del objetivo.

=== La misma entrega con dos tablas: primer tramo || paso=7 || ejemplo=●●● Ruta
:::cols 48 52
{a} Las filas de C1 son

| C1 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|
| $Q_A$ | −21 | −21,8 | −17,1 | −23,1 |
| $Q_B$ | −20,8 | −23,7 | −23,3 | −20,5 |

{b} Sale $u=0{,}62\ge 0{,}5$ y se actualiza $Q_B$.

{c} $Q_B$ escoge la calle 4, que tiene −20,5.

{d} $Q_A$ la califica con −23,1. El objetivo es $-8{,}5-23{,}1=-31{,}6$.

{e} $Q_B(\text{D},\text{ciudad})$ pasa de −28,8 a
$$-28{,}8+0{,}1\,\bigl(-31{,}6-(-28{,}8)\bigr)=-29{,}08$$
|||
```python
print("QA en C1:", QA[C1])                    #@a
print("QB en C1:", QB[C1])                    #@a

s, a, r, s2 = entrega[0]
u = 0.62      # u >= 0.5: se actualiza QB  #@b
mejor = np.argmax(QB[s2])                     #@c
objetivo = r + QA[s2, mejor]                  #@d
QB[s, a] += alfa * (objetivo - QB[s, a])      #@e

print("QB escoge la calle", mejor + 1)
print("QA la califica con", QA[s2, mejor])
print("QB(D, ciudad) =", round(QB[s, a], 2))
```
:::
??? Error frecuente: calificar con $-17{,}1$, el máximo de $Q_A$. La tabla que califica no escoge, solo lee la casilla que le piden.

=== Los otros dos tramos de la entrega || paso=7 || ejemplo=●●● Ruta
:::cols 46 54
**C1, calle 3, 19 minutos.** {b} Sale $u=0{,}27$ y se actualiza $Q_A$. {c} En C2, $Q_A=(-8{,}4;\ {-10};\ {-14{,}2};\ {-8{,}6})$ escoge la calle 1. {d} $Q_B$ la califica con −8,3. {e} El valor nuevo es
$$-17{,}1+0{,}1\,\bigl(-19-8{,}3+17{,}1\bigr)=-18{,}12$$

**C2, calle 1, 3 minutos.** {b} Sale $u=0{,}81$ y se actualiza $Q_B$. El cliente es terminal, y {c} {d} el valor siguiente es 0. {e} El valor nuevo es
$$-8{,}3+0{,}1\,\bigl(-3+0+8{,}3\bigr)=-7{,}77$$

En D, la ciudad vale $(-32{,}2-29{,}08)/2=-30{,}64$ en el promedio de las dos tablas, peor que la autopista.
|||
```python chico
print("QA en C2:", QA[C2])
print("QB en C2:", QB[C2])
sorteos = [0.27, 0.81]
for k in range(2):
    s, a, r, s2 = entrega[k + 1]
    if sorteos[k] < 0.5:                          #@b
        escoge, califica, nombre = QA, QB, "QA"   #@b
    else:                                         #@b
        escoge, califica, nombre = QB, QA, "QB"   #@b
    mejor = np.argmax(escoge[s2])                 #@c
    objetivo = r + califica[s2, mejor]            #@d
    escoge[s, a] += alfa * (objetivo - escoge[s, a])  #@e
    print(nombre, estados[s], "calle", a + 1,
          "-> objetivo", round(objetivo, 2),
          "valor", round(escoge[s, a], 2))

promedio = (QA + QB) / 2
print("D en el promedio:", promedio[D, :2].round(2))
```
:::

=== Doscientas repeticiones de los dos algoritmos || paso=8 || ejemplo=●●● Ruta
:::cols 52 48
```python chico
final_q = np.zeros(200)
final_doble = np.zeros(200)
for k in range(200):
    Q = q_learning(2000, 0.1, 100 + k)
    QA, QB = doble_q_learning(2000, 0.1, 100 + k)
    final_q[k] = Q[D, CIUDAD]
    final_doble[k] = (QA[D, CIUDAD] + QB[D, CIUDAD]) / 2

for nombre, final in [("Q-learning", final_q),
                      ("Double Q-learning", final_doble)]:
    print(nombre, "| media", round(final.mean(), 2),
          "| escoge la ciudad:", np.mean(final > -30))
```

Cada repetición aprende de otras 2000 entregas. El valor verdadero es −30,5. Q-learning exagera casi 4 minutos y escoge la ruta equivocada en todas las repeticiones.

Double Q-learning queda a una décima del valor verdadero, pero escoge la ciudad en el 42,5 % de las repeticiones.
|||
```python oculto alt="Histograma de la estimación final de la ruta por la ciudad con Q-learning y con Double Q-learning"
fig, eje = plt.subplots(figsize=(6.4, 4.4))
cajas = np.arange(-35, -21.5, 0.5)
eje.hist(final_doble, bins=cajas, color=AZUL, alpha=0.75)
eje.hist(final_q, bins=cajas, color=VINO, alpha=0.65)
tope = eje.get_ylim()[1]
eje.set_ylim(0, tope * 1.22)
eje.plot([-30, -30], [0, tope * 1.08], color="black", linestyle="--", linewidth=1.4)
eje.text(-30, tope * 1.11, "autopista: −30", ha="center", fontsize=10.5)
eje.text(-34.9, tope * 0.93, "Double\nQ-learning", color=AZUL)
eje.text(-25.2, tope * 0.93, "Q-learning", color=VINO)
eje.set_xlabel("Estimación final de la ruta por la ciudad"); eje.set_ylabel("Repeticiones")
```

El estimador doble quita el sesgo y conserva el ruido. Con $\alpha=0{,}1$ fijo, cada estimación oscila más de un minuto, y las dos rutas se diferencian en medio minuto.
:::
??? **Minuto 85.** Pregunta: ¿sirven más entregas con el mismo $\alpha$? No para el ruido, porque con el paso fijo la estimación sigue oscilando. Con un paso decreciente los dos convergen a $Q^*$, y Q-learning tarda más.

=== El mismo máximo en los tres ejemplos || paso=1,3,4,7,8
| | | Proveedores | Ubicaciones | Ruta |
|---|---|---|---|---|
| {1} | Épocas | una | una | los tramos de la entrega |
| {3} | Decisiones | 2 proveedores | 3 y 10 ubicaciones | ruta y 4 calles por cruce |
| {4} | Retorno observado | 8 o 12 | ganancia ± 4 | −3 o −19 en cada calle |
| {7} | Con el máximo | 11, y vale 10 | 12,5, y gana 9,5 | −26,66, y vale −30,5 |
| {7} | Con dos estimaciones | 10 | 9,5 | −30,39 |
| {8} | Qué cambia | el pronóstico | el pronóstico | el pronóstico y la ruta escogida |

El método pide dos tablas que se actualizan con transiciones distintas, y entrega estimaciones sin el optimismo del máximo. Cada tabla recibe la mitad de los datos, y el ruido de un paso fijo permanece.

El piloto que ganó 14 millones es el de la ubicación A, que gana 10. Con una sola semana la cadena no puede saberlo. Si repite el piloto en la ubicación escogida, verá 6 o 14, que en promedio dan 10, y ese segundo dato es el que sirve para pronosticar.

En la próxima clase se diseñan retornos que aceleran el aprendizaje sin cambiar la política óptima, y se recorren los métodos del curso con un mismo problema.
