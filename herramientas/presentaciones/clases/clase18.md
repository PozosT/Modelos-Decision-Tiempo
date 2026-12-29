numero: 18
titulo: Diferencias temporales, TD(0)
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 18. Diferencias temporales, TD(0) || tipo=portada
Modelos de decisión en el tiempo · Semana 9, segunda clase

Al terminar, usted estima el valor de una política con una corrección después de cada paso, escribe esa corrección en Python y la compara con Monte Carlo sobre los mismos datos.

=== El problema: cuánto cuesta la regla de pedido de la ferretería || ejemplo=Ferretería
:::cols 48 52
Una ferretería tiene espacio para 3 taladros. Al abrir, el dueño mira cuántos hay. Si la bodega está vacía, pide 3, que llegan antes del primer cliente; en otro caso, no pide. Una regla así, con una decisión para cada estado, es una **política**.

Cada unidad pedida cuesta 1, cada taladro que sobra al cerrar cuesta 1 y cada venta perdida, 4. Lo que sobra queda para el día siguiente.

El dueño no conoce las probabilidades de la demanda. Con el registro de seis días quiere saber cuánto le cuesta esta regla de aquí en adelante, con un descuento $\gamma=0{,}9$. Un peso de mañana cuenta como 0,9 pesos de hoy.

¿Qué número le daría usted?
|||
| Día $t$ | Amanecen | Pide | Demanda | Costo |
|---|---|---|---|---|
| 0 | 0 | 3 | 1 | 5 |
| 1 | 2 | 0 | 2 | 0 |
| 2 | 0 | 3 | 0 | 6 |
| 3 | 3 | 0 | 1 | 2 |
| 4 | 2 | 0 | 1 | 1 |
| 5 | 1 | 0 | 2 | 4 |

Los seis días cuestan 18, es decir, 3 por día. Si todos los días costaran 3, el costo con descuento sería $3+0{,}9\cdot 3+0{,}81\cdot 3+\dots=3/(1-0{,}9)=30$.
:::
??? **Minuto 0.** Cada estudiante anota un número. Se retoma en la lámina 29. Pregunta: ¿por qué el día 5 cuesta 4? Había un taladro, llegaron dos clientes y se perdió una venta.

=== Lo que Monte Carlo obtiene con los seis días || ejemplo=Ferretería
:::cols 46 54
El **retorno acumulado** $G_t$ suma, con descuento, los retornos que se observan desde la época $t$. El **valor** de un estado es lo que $G_t$ da en promedio al empezar en él, y **Monte Carlo** lo estima con el promedio de los $G_t$ observados.

La ferretería no tiene un día final, así que $G_t$ nunca se observa completo. Con seis días se calcula uno truncado, con los costos como retornos negativos:

$$G_0=-5+0{,}9\cdot 0+0{,}9^2(-6)+0{,}9^3(-2)$$
$$\qquad+\,0{,}9^4(-1)+0{,}9^5(-4)=-14{,}3361$$

Ese número solo sirve para el estado 0 y deja por fuera lo que pasa desde el día 6. En esta clase, cada día corrige la estimación del estado en que amaneció la bodega.
|||
```python
import numpy as np

gamma = 0.9
retornos = [-5, 0, -6, -2, -1, -4]

G = 0.0
for t in range(6):
    aporte = gamma**t * retornos[t]
    G = G + aporte
    print("día", t, "aporta", round(aporte, 4))
print("G0 truncado:", round(G, 4))
```
:::
??? Los costos entran con signo menos. Un valor de −14,34 es un costo de 14,34.

=== Una bicicleta que se usa hasta que se retira || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 48 52
Una tienda alquila una bicicleta y quiere estimar cuánto vale, en miles de pesos, una buena y una mala.

{1} Las semanas $t=0,1,2,\dots$, hasta que se retira. Ese recorrido es un **episodio**.

{2} Está buena (B) o mala (M), o ya se retiró.

{3} La única decisión es usarla.

{4} Deja 22 si está buena y 6 si está mala.

{5} La buena amanece mala con probabilidad 0,5 y la mala se retira con probabilidad 0,5. Solo el simulador usa estos números.

{6} $\gamma=0{,}5$ por semana.

El algoritmo ve el estado, el retorno y el estado siguiente, como en la última línea del código.
|||
```python chico
B, M, FIN = 0, 1, 2                      #@2
nombres = ["B", "M", "fin"]
gamma_bici = 0.5                         #@6

def paso_bicicleta(estado):   # simulador
    u = np.random.random()
    if estado == B and u < 0.5:          #@5
        return 22.0, B                   #@4
    if estado == B:                      #@5
        return 22.0, M                   #@4
    if u < 0.5:                          #@5
        return 6.0, M                    #@4
    return 6.0, FIN                      #@4

np.random.seed(1)
retorno, siguiente = paso_bicicleta(B)
print("Lo que ve el algoritmo:", nombres[B],
      retorno, nombres[siguiente])
```
:::

=== Valor exacto de la bicicleta con el modelo || paso=4,5,6,7 || ejemplo=●○○ Bicicleta
:::cols 50 50
El valor de un estado es el retorno de hoy más $\gamma$ por el valor promedio del estado siguiente. Con las probabilidades se escribe una ecuación por estado:
$$V(M)=6+0{,}5\,[\,0{,}5\,V(M)+0{,}5\cdot 0\,]$$
$$0{,}75\,V(M)=6\ \Rightarrow\ V(M)=8$$
$$V(B)=22+0{,}5\,[\,0{,}5\,V(B)+0{,}5\,V(M)\,]$$
$$0{,}75\,V(B)=22+0{,}25\cdot 8=24\ \Rightarrow\ V(B)=32$$

{h} En forma de matrices, $V=r+\gamma PV$, es decir, $(I-\gamma P)V=r$. `np.linalg.solve` resuelve ese sistema.
|||
```python
r_bici = np.array([22.0, 6.0])           #@4
P_bici = np.array([[0.5, 0.5],           #@5
                   [0.0, 0.5]])          #@5

V_bici = np.linalg.solve(
    np.eye(2) - gamma_bici * P_bici,     #@h
    r_bici)                              #@h
print("V(B), V(M) =", V_bici)
```

La fila de M suma 0,5 porque con la otra mitad se llega al final, que vale 0.

La tienda no puede hacer esta cuenta, porque no conoce $P$. Los valores 32 y 8 sirven para juzgar lo que estima con sus observaciones.
:::

=== Objetivo de Monte Carlo y objetivo de TD(0) || paso=7 || ejemplo=●○○ Bicicleta
:::cols 6 88 6
|||
![Monte Carlo usa todo lo que falta del episodio y TD(0) usa un paso y la estimación del estado siguiente](../../../diagramas/c09_td.svg)
|||
:::

Un episodio observado fue B, B, M, con retornos 22, 22 y 6. Los dos métodos corrigen una estimación $\hat V(s)$ con la misma forma, $\hat V(s)\leftarrow\hat V(s)+\alpha\,[\text{objetivo}-\hat V(s)]$. Monte Carlo usa como objetivo el retorno acumulado $G_t$. TD(0) usa la ecuación del valor con lo que se observó, el retorno de la semana más la estimación del estado siguiente, $r_{t+1}+\gamma\,\hat V(s_{t+1})$.

El número $\alpha$, entre 0 y 1, es el tamaño del paso. Aquí se deja constante.
??? **Minuto 10.** Pregunta: si la estimación del estado siguiente es mala, ¿el objetivo de TD(0) sirve? Al comienzo tiene sesgo; el sesgo disminuye a medida que mejoran las estimaciones.

=== Primera actualización: de B a B || paso=7 || ejemplo=●○○ Bicicleta
:::cols 46 54
Se empieza con $\hat V(B)=\hat V(M)=0$ y $\alpha=0{,}5$. La primera semana la bicicleta deja 22 y sigue buena.

{a} El objetivo es
$$22+0{,}5\,\hat V(B)=22+0{,}5\cdot 0=22$$

{b} El **error de diferencia temporal** es
$$\delta=22-\hat V(B)=22-0=22$$

{c} Se corrige solo el estado de esa semana:
$$\hat V(B)\leftarrow 0+0{,}5\cdot 22=11$$
|||
```python
alfa = 0.5
V = np.array([0.0, 0.0, 0.0])    # B, M y fin

estado, retorno, siguiente = B, 22, B

objetivo = retorno + gamma_bici * V[siguiente]   #@a
delta = objetivo - V[estado]                     #@b
V[estado] = V[estado] + alfa * delta             #@c

print("objetivo", objetivo, "| delta", delta)
print("V(B) =", V[B], " V(M) =", V[M])
```
:::
??? El vector tiene una tercera posición para el final, que siempre vale 0. Así la misma línea sirve cuando el episodio termina.

=== Segunda y tercera actualización: de B a M y de M al final || paso=7 || ejemplo=●○○ Bicicleta
:::cols 50 50
La segunda semana deja 22 y la bicicleta amanece mala.

{a} El objetivo es $22+0{,}5\,\hat V(M)=22+0{,}5\cdot 0=22$

{b} La estimación de B vale 11, y $\delta=22-11=11$

{c} $\hat V(B)\leftarrow 11+0{,}5\cdot 11=16{,}5$

```python chico
estado, retorno, siguiente = B, 22, M
objetivo = retorno + gamma_bici * V[siguiente]   #@a
delta = objetivo - V[estado]                     #@b
V[estado] = V[estado] + alfa * delta             #@c
print("objetivo", objetivo, "| delta", delta)
print("V(B) =", V[B], " V(M) =", V[M])
```
|||
La tercera semana deja 6 y la bicicleta se retira.

{a} El final vale 0, y el objetivo es $6+0{,}5\cdot 0=6$

{b} La estimación de M vale 0, y $\delta=6-0=6$

{c} $\hat V(M)\leftarrow 0+0{,}5\cdot 6=3$

```python chico
estado, retorno, siguiente = M, 6, FIN
objetivo = retorno + gamma_bici * V[siguiente]   #@a
delta = objetivo - V[estado]                     #@b
V[estado] = V[estado] + alfa * delta             #@c
print("objetivo", objetivo, "| delta", delta)
print("V(B) =", V[B], " V(M) =", V[M])
```
:::

Las tres líneas de la actualización no cambian; cambia la transición observada. Al terminar el episodio, TD(0) ya hizo tres correcciones, y $\hat V(B)=16{,}5$ y $\hat V(M)=3$ siguen lejos de 32 y 8.
??? Error frecuente: actualizar `V[siguiente]`. Se corrige el estado de donde se salió, porque de él se observó el retorno.

=== Las actualizaciones en un ciclo || paso=7 || ejemplo=●○○ Bicicleta
:::cols 5 90 5
|||
![Cuatro actualizaciones de TD(0) con paso 0,5 desde estimaciones en cero](../../../diagramas/c09_td_pasos.svg)
|||
:::
:::cols 44 56
La cuarta transición es la primera del episodio 2, de B a M. Ahora $\hat V(M)$ vale 3, y el objetivo sube a $22+0{,}5\cdot 3=23{,}5$. Lo que se aprendió de M llega a B sin esperar a que termine el episodio 2.

Cada caja del diagrama es una línea de la salida.
|||
```python chico
transiciones = [(B, 22, B), (B, 22, M), (M, 6, FIN), (B, 22, M)]
V = np.array([0.0, 0.0, 0.0])
for estado, retorno, siguiente in transiciones:
    delta = (retorno + gamma_bici * V[siguiente]       #@b
             - V[estado])                              #@b
    V[estado] = V[estado] + alfa * delta               #@c
    print(nombres[estado], "->", nombres[siguiente].ljust(3),
          "delta", delta, "| V =", V[:2])
```
:::
??? **Minuto 24.** Tape la salida y pida la cuarta actualización: $\delta=23{,}5-16{,}5=7$ y $\hat V(B)=16{,}5+3{,}5=20$.

=== TD(0) con muchos episodios de la bicicleta || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 42 58
{d} Cada episodio empieza con la bicicleta buena.

{e} El simulador entrega el retorno y el estado siguiente.

{b} {c} Se corrige en la misma semana, sin guardar el episodio en una lista.

Con $\alpha=0{,}5$ la estimación cambia mucho con cada observación. Con $\alpha=0{,}005$ queda más cerca de los valores exactos.

{8} La bicicleta buena vale unos 32 mil pesos y la mala, unos 8 mil.
|||
```python chico
def td0_bicicleta(n_episodios, alfa):
    V = np.array([0.0, 0.0, 0.0])
    for k in range(n_episodios):
        estado = B                                     #@d
        while estado != FIN:
            retorno, siguiente = paso_bicicleta(estado)   #@e
            delta = (retorno + gamma_bici * V[siguiente]   #@b
                     - V[estado])                      #@b
            V[estado] = V[estado] + alfa * delta       #@c
            estado = siguiente
    return V[:2]

np.random.seed(18)
for alfa in [0.5, 0.05, 0.005]:
    V = td0_bicicleta(5000, alfa)
    print("alfa", alfa, "| V(B), V(M) =", np.round(V, 2))
```
:::

=== La ferretería: del enunciado al modelo || paso=1,2,3,4,5,6 || ejemplo=●●○ Ferretería
| | Frase del enunciado | Elemento del modelo | Quién lo conoce |
|---|---|---|---|
| {1} | «cada día», sin final | $t=0,1,2,\dots$ | el dueño |
| {2} | «los taladros con que amanece la bodega» | $s\in\{0,1,2,3\}$ | el dueño |
| {3} | «si está vacía, pide 3; en otro caso, no pide» | $\pi=(3,0,0,0)$ | el dueño |
| {4} | «cuesta 1 pedir, 1 que sobre y 4 perder una venta» | $r_{t+1}=-\big[a+(y-D)^++4(D-y)^+\big]$ | lo observa cada noche |
| {5} | «los taladros que quedan al cerrar» | $s'=(y-D)^+$, con $y=s+a$ | lo observa cada noche |
| {6} | «descuento por día» | $\gamma=0{,}9$ | el dueño |

La dificultad nueva es que el proceso no termina. Los días se encadenan uno tras otro y no hay un final desde donde calcular los $G_t$.

La demanda $D$ vale 0, 1 o 2 con probabilidades 0,3, 0,5 y 0,2. El simulador las usa y TD(0) no las recibe.
??? **Minuto 32.** Muestre primero la columna de frases. $y$ son las unidades después de pedir y $(x)^+$ es el mayor entre $x$ y 0. El dueño ve el retorno realizado y el estado siguiente, pero no sus promedios.

=== Épocas, estados, política y descuento en Python || paso=1,2,3,6 || ejemplo=●●○ Ferretería
:::cols 46 54
{1} Los días se recorren con un ciclo que se detiene cuando se acaban los datos.

{2} El estado es el número de taladros, y sirve de índice.

{3} La política guarda el pedido de cada estado. `politica[0]` es 3.

{6} El descuento es 0,9.

La estimación $\hat V$ tiene una casilla por estado. Se empieza en −20 en todas, un valor inicial cualquiera del orden de lo que se espera.
|||
```python
demandas_6 = [1, 2, 0, 1, 1, 2]        #@1

S = 4                                  #@2
politica = [3, 0, 0, 0]                #@3
gamma = 0.9                            #@6

V = np.full(S, -20.0)

for s in range(S):                     #@2
    print("Amanecen", s, "-> pedir",
          politica[s], "| V =", V[s])
```
:::
??? Pregunta: ¿qué pasa si se empieza en 0? El método llega al mismo sitio, pero tarda más días.

=== Simulador de la ferretería || paso=4,5 || ejemplo=●●○ Ferretería
:::cols 44 56
{4} El retorno realizado suma el pedido, los sobrantes y las ventas perdidas, con signo menos.

{5} Al día siguiente amanecen los taladros que sobraron.

La primera noche, con $s=0$, $a=3$ y $D=1$, quedan $3-1=2$ taladros y el retorno es $-(3+2)=-5$.

La demanda entra como argumento para que dos métodos puedan usar exactamente los mismos días. El algoritmo no la lee. Solo recibe el retorno y el estado siguiente.
|||
```python
def paso_ferreteria(s, a, demanda):  # simulador
    y = s + a
    sobran = max(y - demanda, 0)
    perdidas = max(demanda - y, 0)
    retorno = -(a + sobran + 4 * perdidas)     #@4
    siguiente = sobran                         #@5
    return retorno, siguiente

s = 0
for demanda in [1, 2]:
    retorno, siguiente = paso_ferreteria(
        s, politica[s], demanda)
    print("s", s, "| retorno", retorno,
          "| siguiente", siguiente)
    s = siguiente
```
:::
??? Error frecuente: contar los sobrantes antes de atender la demanda. Se cuentan al cerrar.

=== Transiciones de los seis días || paso=2,3,4,5 || ejemplo=●●○ Ferretería
:::cols 50 50
| $t$ | {2} $s_t$ | {3} $a_t$ | $y$ | $D$ | {4} $r_{t+1}$ | {5} $s_{t+1}$ |
|---|---|---|---|---|---|---|
| 0 | 0 | 3 | 3 | 1 | $-(3+2)=-5$ | 2 |
| 1 | 2 | 0 | 2 | 2 | 0 | 0 |
| 2 | 0 | 3 | 3 | 0 | $-(3+3)=-6$ | 3 |
| 3 | 3 | 0 | 3 | 1 | $-2$ | 2 |
| 4 | 2 | 0 | 2 | 1 | $-1$ | 1 |
| 5 | 1 | 0 | 1 | 2 | $-4\cdot 1=-4$ | 0 |

De cada fila, TD(0) usa cuatro datos, $(s_t,a_t,r_{t+1},s_{t+1})$. Las columnas $y$ y $D$ quedan dentro del simulador.
|||
```python
registro = []
s = 0
for demanda in demandas_6:
    a = politica[s]                          #@3
    retorno, siguiente = paso_ferreteria(    #@4
        s, a, demanda)                       #@4
    registro.append((s, a, retorno,          #@5
                     siguiente))             #@5
    s = siguiente

for fila in registro:
    print(fila)
```
:::

El estado siguiente de una fila es el estado de la fila que sigue.

=== Actualización con los días 0 y 1 || paso=7 || ejemplo=●●○ Ferretería
:::cols 50 50
**Día 0**, de 0 a 2, con retorno −5 y $\alpha=0{,}2$.

{a} Objetivo: $-5+0{,}9\cdot(-20)=-23$

{b} $\delta_0=-23-(-20)=-3$

{c} $\hat V(0)\leftarrow -20+0{,}2\cdot(-3)=-20{,}6$

**Día 1**, de 2 a 0, con retorno 0.

{a} Objetivo: $0+0{,}9\cdot(-20{,}6)=-18{,}54$

{b} $\delta_1=-18{,}54-(-20)=1{,}46$

{c} $\hat V(2)\leftarrow -20+0{,}2\cdot 1{,}46=-19{,}708$

El día 1 ya usa el −20,6 que se calculó el día 0.
|||
```python
alfa = 0.2
V = np.full(4, -20.0)

for t in [0, 1]:
    s, a, retorno, siguiente = registro[t]
    objetivo = retorno + gamma * V[siguiente]   #@a
    delta = objetivo - V[s]                     #@b
    V[s] = V[s] + alfa * delta                  #@c
    print("Día", t, "de", s, "a", siguiente)
    print("  objetivo", round(objetivo, 4))
    print("  delta   ", round(delta, 4))
    print("  V nuevo ", round(V[s], 4))
```
:::
??? **Minuto 44.** Haga el día 0 en el tablero y deje el día 1 a los estudiantes. Un $\delta$ negativo significa que el día resultó peor de lo que decía la estimación.

=== Actualización con los días 2 y 3 || paso=7 || ejemplo=●●○ Ferretería
:::cols 50 50
**Día 2**, de 0 a 3, con retorno −6.

{a} Objetivo: $-6+0{,}9\cdot(-20)=-24$

{b} $\delta_2=-24-(-20{,}6)=-3{,}4$

{c} $\hat V(0)\leftarrow -20{,}6+0{,}2\cdot(-3{,}4)=-21{,}28$

**Día 3**, de 3 a 2, con retorno −2.

{a} Objetivo: $-2+0{,}9\cdot(-19{,}708)=-19{,}7372$

{b} $\delta_3=-19{,}7372-(-20)=0{,}2628$

{c} $\hat V(3)\leftarrow -20+0{,}2\cdot 0{,}2628=-19{,}9474$

El estado 0 aparece por segunda vez y se corrige desde −20,6.
|||
```python
for t in [2, 3]:
    s, a, retorno, siguiente = registro[t]
    objetivo = retorno + gamma * V[siguiente]   #@a
    delta = objetivo - V[s]                     #@b
    V[s] = V[s] + alfa * delta                  #@c
    print("Día", t, "de", s, "a", siguiente)
    print("  objetivo", round(objetivo, 4))
    print("  delta   ", round(delta, 4))
    print("  V nuevo ", round(V[s], 4))
```
:::

=== Actualización con los días 4 y 5 || paso=7 || ejemplo=●●○ Ferretería
:::cols 50 50
**Día 4**, de 2 a 1, con retorno −1.

{a} Objetivo: $-1+0{,}9\cdot(-20)=-19$

{b} $\delta_4=-19-(-19{,}708)=0{,}708$

{c} $\hat V(2)\leftarrow -19{,}708+0{,}2\cdot 0{,}708=-19{,}5664$

**Día 5**, de 1 a 0, con retorno −4.

{a} Objetivo: $-4+0{,}9\cdot(-21{,}28)=-23{,}152$

{b} $\delta_5=-23{,}152-(-20)=-3{,}152$

{c} $\hat V(1)\leftarrow -20+0{,}2\cdot(-3{,}152)=-20{,}6304$

Después de seis días, los cuatro estados tienen al menos una corrección.
|||
```python
for t in [4, 5]:
    s, a, retorno, siguiente = registro[t]
    objetivo = retorno + gamma * V[siguiente]   #@a
    delta = objetivo - V[s]                     #@b
    V[s] = V[s] + alfa * delta                  #@c
    print("Día", t, "de", s, "a", siguiente)
    print("  objetivo", round(objetivo, 4))
    print("  delta   ", round(delta, 4))
    print("  V nuevo ", round(V[s], 4))
```
:::

=== TD(0): del algoritmo a la función || paso=7
:::cols 42 58
**Datos.** Una política, $\gamma$, $\alpha$ y un simulador. No recibe las probabilidades de la demanda.

{d} Empezar con una estimación por estado.

{e} Cada día, tomar la decisión de la política y observar el retorno y el estado siguiente.

{b} Calcular el error de diferencia temporal,
$$\delta_t=r_{t+1}+\gamma\hat V(s_{t+1})-\hat V(s_t)$$

{c} Corregir el estado del día,
$$\hat V(s_t)\leftarrow\hat V(s_t)+\alpha\,\delta_t$$

{f} Pasar al estado siguiente.

`historia` guarda una copia de $\hat V$ cada 200 días, para las gráficas.
|||
```python chico
def td0(demandas, politica, alfa, mostrar=False):
    V = np.full(4, -20.0)                              #@d
    s = 0
    historia = []
    for t in range(len(demandas)):
        a = politica[s]                                #@e
        retorno, siguiente = paso_ferreteria(          #@e
            s, a, demandas[t])                         #@e
        delta = retorno + gamma * V[siguiente] - V[s]  #@b
        V[s] = V[s] + alfa * delta                     #@c
        if mostrar:
            print(t, s, siguiente, f"{delta:8.4f}",
                  f"{V[s]:9.4f}")
        s = siguiente                                  #@f
        if (t + 1) % 200 == 0:
            historia.append(V.copy())
    return V, np.array(historia)
```
:::
??? **Minuto 54.** `V.copy()` guarda una copia. Con `historia.append(V)` todas las filas de la historia serían la última estimación.

=== Los seis días con la función || paso=7 || ejemplo=●●○ Ferretería
:::cols 54 46
| $t$ | $s_t$ | $s_{t+1}$ | {b} $\delta_t$ | {c} $\hat V(s_t)$ |
|---|---|---|---|---|
| 0 | 0 | 2 | $-5+0{,}9(-20)+20=-3$ | −20,6 |
| 1 | 2 | 0 | $0+0{,}9(-20{,}6)+20=1{,}46$ | −19,708 |
| 2 | 0 | 3 | $-6+0{,}9(-20)+20{,}6=-3{,}4$ | −21,28 |
| 3 | 3 | 2 | $-2+0{,}9(-19{,}708)+20=0{,}2628$ | −19,9474 |
| 4 | 2 | 1 | $-1+0{,}9(-20)+19{,}708=0{,}708$ | −19,5664 |
| 5 | 1 | 0 | $-4+0{,}9(-21{,}28)+20=-3{,}152$ | −20,6304 |
|||
Cada fila sale de dos líneas de la función:

```python chico ver
delta = retorno + gamma * V[siguiente] - V[s]  #@b
V[s] = V[s] + alfa * delta                     #@c
```

```python chico
print("t s s'   delta     V(s)")
V_6, h = td0(demandas_6, politica, alfa=0.2,
             mostrar=True)
print()
print("V =", np.round(V_6, 4))
```
:::

El estado 0 bajó, porque es el día en que se paga el pedido. Los estados 2 y 3 subieron un poco, porque sus días fueron baratos.

=== Valor exacto de la política con el modelo || paso=4,5,7 || ejemplo=●●○ Ferretería
:::cols 47 53
Para juzgar la estimación se usan las probabilidades de la demanda, que el dueño no tiene.

Si amanecen 0, se piden 3 y quedan $y=3$:

| $D$ | Probabilidad | {4} Retorno | {5} $s'$ |
|---|---|---|---|
| 0 | 0,3 | $-(3+3)=-6$ | 3 |
| 1 | 0,5 | $-(3+2)=-5$ | 2 |
| 2 | 0,2 | $-(3+1)=-4$ | 1 |

El retorno esperado es $0{,}3(-6)+0{,}5(-5)+0{,}2(-4)=-5{,}1$, y la fila 0 de $P$ es $(0;\ 0{,}2;\ 0{,}5;\ 0{,}3)$.

{h} Con las cuatro filas se resuelve $V=r+\gamma PV$, es decir, $(I-\gamma P)V=r$, como en la bicicleta.

Con seis días, 0 y 1 se acercaron desde −20 al valor exacto, y 2 y 3 se alejaron.
|||
```python chico
prob = [0.3, 0.5, 0.2]

def modelo(politica):               # usa las probabilidades
    r, P = np.zeros(4), np.zeros((4, 4))
    for s in range(4):
        for d in range(3):
            retorno, s2 = paso_ferreteria(s, politica[s], d)
            r[s] += prob[d] * retorno                  #@4
            P[s, s2] += prob[d]                        #@5
    return r, P

def valor_exacto(politica):
    r, P = modelo(politica)
    return np.linalg.solve(np.eye(4) - gamma * P, r)   #@h

r, P = modelo(politica)
print("r(0) =", round(r[0], 2), "| fila 0:", P[0])
V_exacto = valor_exacto(politica)
print("Exacto:   ", np.round(V_exacto, 4))
print("Seis días:", np.round(V_6, 4))
```
:::
??? Pida la fila del estado 1, que no pide: con $D=0$ queda 1 (0,3) y con $D=1$ o $2$ queda 0 (0,7).

=== TD(0) durante 10 000 días || paso=7,8 || ejemplo=●●○ Ferretería
:::cols 52 48
```python oculto alt="Estimaciones de TD(0) de los cuatro estados durante 10 000 días con paso 0,02 y valores exactos"
import matplotlib.pyplot as plt
np.random.seed(2026)
dem = np.random.choice(3, size=10000, p=prob)
V_f, h_f = td0(dem, politica, alfa=0.02)
fig, eje = plt.subplots(figsize=(6.4, 4.4))
x = np.arange(0, 51) * 200
colores = [VINO, AZUL, DORADO, VERDE]
for s in range(4):
    eje.plot(x, np.r_[-20, h_f[:, s]], color=colores[s], linewidth=1.6)
    eje.plot([0, 10000], [V_exacto[s], V_exacto[s]], color=colores[s], linestyle="--", linewidth=0.8)
for y, texto, c in [(V_exacto[0], "s = 0", VINO), (V_exacto[1], "s = 1", AZUL), (V_exacto[3] - 0.1, "s = 3", VERDE), (V_exacto[2] + 0.2, "s = 2", DORADO)]:
    eje.text(10200, y, texto, va="center", color=c)
eje.set_xlim(0, 11300); eje.set_xticks([0, 2500, 5000, 7500, 10000])
eje.set_xticklabels(["0", "2500", "5000", "7500", "10 000"])
eje.set_xlabel("Días observados"); eje.set_ylabel("Estimación del valor")
```
|||
El error es la raíz del promedio de $(\hat V(s)-V(s))^2$ en los cuatro estados.

```python chico
def error(V):
    return np.sqrt(np.mean((V - V_exacto) ** 2))

np.random.seed(2026)
demandas = np.random.choice(3, size=10000, p=prob)
V_10, h_10 = td0(demandas, politica, alfa=0.02)
print("TD(0): ", np.round(V_10, 3))
print("Exacto:", np.round(V_exacto, 3))
print("Error con seis días:", round(error(V_6), 3))
print("Error con 10000 días:", round(error(V_10), 3))
```

{8} Con $\alpha=0{,}02$, las estimaciones se acercan a los valores exactos en unos 5000 días y después fluctúan alrededor.
:::

En la gráfica, las líneas punteadas son los valores exactos. El sorteo de la demanda hace parte del simulador.

=== Ejercicio: el séptimo día || paso=7 || ejemplo=●●○ Ferretería
:::cols 46 54
Después de los seis días, la bodega amanece vacía y las estimaciones son

$$\hat V=({-}21{,}28;\ {-}20{,}6304;\ {-}19{,}5664;\ {-}19{,}9474)$$

El séptimo día se piden 3 taladros y llega un cliente.

1. Escriba la transición $(s,a,r,s')$.
2. Calcule $\delta$ y la nueva estimación con $\alpha=0{,}2$.
3. ¿Cuál sería la nueva estimación con $\alpha=0{,}5$?
4. ¿Cuántas casillas de $\hat V$ cambian?
|||
<details>
<summary>Respuesta (tecla R)</summary>

La transición es $(0,\,3,\,-5,\,2)$.

$$\delta=-5+0{,}9(-19{,}5664)+21{,}28=-1{,}3298$$

Con $\alpha=0{,}2$, $\hat V(0)=-21{,}28+0{,}2\,\delta=-21{,}546$. Con $\alpha=0{,}5$, $\hat V(0)=-21{,}28+0{,}5\,\delta=-21{,}9449$. Solo cambia la casilla del estado 0.

```python chico
retorno, siguiente = paso_ferreteria(0, 3, 1)
delta = retorno + gamma * V_6[siguiente] - V_6[0]
print("delta", round(delta, 4))
for alfa in [0.2, 0.5]:
    print("alfa", alfa, "->",
          round(V_6[0] + alfa * delta, 4))
```

</details>
:::
??? **Minuto 66.** Cinco minutos en parejas. Error frecuente: usar $\hat V(3)$, el inventario después de pedir, en lugar de $\hat V(2)$, el de la mañana siguiente.

=== Monte Carlo con episodios de 40 días || paso=1,7 || ejemplo=●●● TD(0) y Monte Carlo
:::cols 46 54
Para usar Monte Carlo en un proceso sin final se corta el registro en episodios de $H$ días y se promedian sus retornos. La dificultad nueva es comparar dos métodos con los mismos datos.

Cada episodio empieza en uno de los cuatro estados, por turnos, y su retorno truncado se promedia en ese estado.

Lo que se deja por fuera es $\gamma^H$ veces el valor del estado en que se corta. Con un valor cercano a −25,

$$0{,}9^{40}\cdot(-25)\approx -0{,}37$$

La estimación queda unos 0,37 por encima del valor exacto aunque haya muchos episodios.
|||
| $H$ | $0{,}9^{H}\cdot 25$ | Episodios en 20 000 días |
|---|---|---|
| 10 | 8,72 | 2000 |
| 40 | 0,37 | 500 |
| 80 | 0,01 | 250 |

```python
for H in [10, 40, 80]:
    print("H =", H, "| omite",
          round(gamma**H * 25, 2),
          "| episodios:", 20000 // H)
```

Un $H$ corto omite más y uno largo deja menos episodios para promediar.
:::
??? **Minuto 72.** Monte Carlo pide que la bodega empiece cada episodio con cierto inventario. En la ferretería real eso no siempre se puede; TD(0) sigue los días como llegan.

=== Función de Monte Carlo truncado || paso=7 || ejemplo=●●● TD(0) y Monte Carlo
:::cols 40 60
{d} Empezar un episodio de $H$ días en el estado que tiene el turno.

{e} Cada día, observar el retorno y sumarlo con su descuento.

{b} Al terminar los $H$ días, contar el episodio y calcular el error, $G-\hat V$.

{c} Corregir una sola casilla, la del estado inicial.

{f} Pasar el turno al estado siguiente.

En TD(0), las líneas {b} y {c} están dentro del ciclo de los días. Aquí están después de ese ciclo.
|||
```python chico
def mc_truncado(demandas, politica, H):
    V = np.zeros(4)
    N = np.zeros(4)
    historia = []
    inicio = 0
    t = 0
    while t + H <= len(demandas):
        s = inicio                                     #@d
        G = 0.0                                        #@d
        for k in range(H):                             #@e
            retorno, s = paso_ferreteria(              #@e
                s, politica[s], demandas[t])           #@e
            G = G + gamma**k * retorno                 #@e
            t = t + 1
            if t % 200 == 0:
                historia.append(V.copy())
        N[inicio] = N[inicio] + 1                      #@b
        delta = G - V[inicio]                          #@b
        V[inicio] = V[inicio] + delta / N[inicio]      #@c
        inicio = (inicio + 1) % 4                      #@f
    return V, np.array(historia)
```
:::

=== Los dos métodos con los mismos 20 000 días || paso=7 || ejemplo=●●● TD(0) y Monte Carlo
:::cols 44 56
Los dos reciben la misma lista de demandas y la misma política. La diferencia es cuántas correcciones hacen:

| | TD(0) | Monte Carlo |
|---|---|---|
| Actualiza | cada día | cada 40 días |
| Correcciones | 20 000 | 500 |
| Usa $\hat V$ de otro estado | sí | no |
| Omite días futuros | no | desde el día 40 |

Las cuatro estimaciones de Monte Carlo quedan por encima del valor exacto, como se esperaba por el corte en 40 días. Con estos datos, el error de TD(0) es menos de la mitad.
|||
```python
np.random.seed(2026)
demandas = np.random.choice(3, size=20000, p=prob)

V_td, h_td = td0(demandas, politica, alfa=0.02)
V_mc, h_mc = mc_truncado(demandas, politica, H=40)

print("Exacto:     ", np.round(V_exacto, 3))
print("TD(0):      ", np.round(V_td, 3))
print("Monte Carlo:", np.round(V_mc, 3))
print("Error TD(0):      ", round(error(V_td), 3))
print("Error Monte Carlo:", round(error(V_mc), 3))
```
:::

=== Error de TD(0) con varios α y de Monte Carlo || paso=7 || ejemplo=●●● TD(0) y Monte Carlo
:::cols 53 47
```python chico
alfas = [0.02, 0.1, 0.3]
nombres_m = ["TD 0.02", "TD 0.1 ", "TD 0.3 ", "MC 40  "]
errores = np.zeros((4, 100))
finales = np.zeros((4, 20))

np.random.seed(2026)
for rep in range(20):
    demandas = np.random.choice(3, size=20000, p=prob)
    for j in range(4):
        if j < 3:
            V, h = td0(demandas, politica, alfas[j])
        else:
            V, h = mc_truncado(demandas, politica, H=40)
        finales[j, rep] = V[0]
        for k in range(100):
            errores[j, k] += error(h[k]) / 20

print("días    200  2000 20000")
for j in range(4):
    print(nombres_m[j], np.round(errores[j, [0, 9, 99]], 2))
```
|||
```python oculto alt="Error medio de TD(0) con pasos 0,02, 0,1 y 0,3 y de Monte Carlo según los días observados"
fig, eje = plt.subplots(figsize=(6.4, 4.4))
x = np.arange(1, 101) * 200
for j, c, n in [(0, AZUL, "TD(0), α = 0,02"), (1, VERDE, "TD(0), α = 0,1"), (2, DORADO, "TD(0), α = 0,3")]:
    eje.plot(x, errores[j], color=c, label=n)
eje.plot(x, errores[3], color=VINO, linestyle="--", label="Monte Carlo, H = 40")
eje.set_xscale("log"); eje.set_xticks([200, 1000, 5000, 20000]); eje.set_xticklabels(["200", "1000", "5000", "20 000"])
eje.minorticks_off(); eje.set_ylim(0, 3.1)
eje.set_xlabel("Días observados"); eje.set_ylabel("Error (promedio de 20 repeticiones)"); eje.legend(frameon=False)
```

Se promedia el error de 20 repeticiones, cada una con otras demandas.

Con 200 días, el menor error es el de $\alpha=0{,}3$; con 2000, el de $\alpha=0{,}1$; y con 20 000, el de $\alpha=0{,}02$. En Monte Carlo, la parte del error que se debe al corte en 40 días no baja con más datos.
:::

=== Variación de la estimación final || paso=7 || ejemplo=●●● TD(0) y Monte Carlo
:::cols 46 54
Cada repetición termina con una estimación de $V^\pi(0)$. El valor exacto es −25,222.

En TD(0), la desviación crece con $\alpha$, de 0,129 a 0,454. Un $\alpha$ grande mueve la estimación todos los días hacia un objetivo que cambia mucho.

La media de Monte Carlo, −24,865, está 0,36 por encima del valor exacto, casi lo que se omite al cortar en 40 días.

Con un solo registro, el dueño vería uno solo de los puntos de la gráfica.
|||
```python chico
print("              media  desviación")
for j in range(4):
    print(nombres_m[j],
          f"{finales[j].mean():8.3f}",
          f"{finales[j].std():8.3f}")
```

```python oculto alt="Estimación final de V(0) en 20 repeticiones con cada método"
fig, eje = plt.subplots(figsize=(6.4, 2.9))
for j, c in [(0, AZUL), (1, VERDE), (2, DORADO), (3, VINO)]:
    eje.plot(finales[j], np.full(20, 3 - j) + np.linspace(-0.18, 0.18, 20), "o", color=c, markersize=4)
eje.axvline(V_exacto[0], color=GRIS, linestyle="--", linewidth=1)
eje.set_yticks([3, 2, 1, 0]); eje.set_yticklabels(["α = 0,02", "α = 0,1", "α = 0,3", "Monte Carlo"])
eje.set_xticks([-26, -25.5, -25, -24.5]); eje.grid(False); eje.set_xlabel("Estimación final de V(0); línea punteada, valor exacto")
eje.xaxis.set_major_formatter(lambda v, p: f"{v:.1f}".replace(".", ",").replace("-", "−"))
```
:::

=== Tamaño de paso que disminuye con las visitas || paso=7 || ejemplo=●●● TD(0) y Monte Carlo
:::cols 44 56
Un $\alpha$ grande avanza rápido al comienzo y uno pequeño fluctúa menos al final. Se combinan con un paso que depende de las veces que se ha visitado el estado:

$$\alpha=\frac{10}{30+N(s)}$$

{e} Se cuenta la visita.

{c} El paso vale $10/31\approx 0{,}32$ en la primera visita y $10/1030\approx 0{,}01$ en la visita 1000.

Con las mismas 20 secuencias de la gráfica anterior, el error es 0,21 con 2000 días y 0,07 con 20 000, menor que con cualquiera de los tres pasos constantes.

Con pasos que disminuyen así, TD(0) converge al valor exacto si todos los estados se siguen visitando.
|||
```python chico
def td0_decreciente(demandas, politica):
    V = np.full(4, -20.0)
    N = np.zeros(4)
    s = 0
    for t in range(len(demandas)):
        retorno, siguiente = paso_ferreteria(
            s, politica[s], demandas[t])
        N[s] = N[s] + 1                                #@e
        alfa = 10 / (30 + N[s])                        #@c
        delta = retorno + gamma * V[siguiente] - V[s]  #@b
        V[s] = V[s] + alfa * delta                     #@c
        s = siguiente
    return V

np.random.seed(2026)
suma = np.zeros(2)
for rep in range(20):
    demandas = np.random.choice(3, size=20000, p=prob)
    suma[0] += error(td0_decreciente(demandas[:2000], politica))
    suma[1] += error(td0_decreciente(demandas, politica))
print("Error con 2000 días: ", round(suma[0] / 20, 2))
print("Error con 20000 días:", round(suma[1] / 20, 2))
```
:::

=== Costo de la regla actual y de otra regla || paso=3,8 || ejemplo=●●● Ferretería
:::cols 46 54
{8} Con la bodega vacía, la regla actual cuesta unos 25 con descuento. Compare con el número que escribió y con el 30 que daba el promedio de los seis días.

{3} Para evaluar otra regla basta cambiar la política. Si la bodega amanece vacía, se pide 1 taladro en lugar de 3.

TD(0) estima un costo cercano a 18, unos 7 menos. Al dueño le conviene cambiar de regla, y lo sabe solo con los retornos observados con cada una.

La línea «Exacto» se calcula con el modelo y confirma las estimaciones de 0 y 1. Con la segunda regla nunca amanece más de un taladro, así que los estados 2 y 3 no se visitan. Su −20 es el valor inicial y no una estimación.
|||
```python
np.random.seed(29)
demandas = np.random.choice(3, size=20000, p=prob)

for politica_x in [[3, 0, 0, 0], [1, 0, 0, 0]]:   #@3
    V, h = td0(demandas, politica_x, alfa=0.02)
    print("Política", politica_x)
    print("  TD(0): ", np.round(V, 2))           #@8
    print("  Exacto:",
          np.round(valor_exacto(politica_x), 2))
```
:::
??? **Minuto 86.** Pregunta: ¿por qué cuesta menos pedir de a 1? Casi no quedan sobrantes, y la demanda es de a lo sumo un taladro el 80 % de los días. TD(0) evalúa cada regla, pero no propone otra; eso lo hacen SARSA y Q-learning, que son la semana 10.

=== Del registro al valor en los tres ejemplos || paso=1,2,4,5,7,8
| | | Bicicleta | Ferretería, seis días | Ferretería, 20 000 días |
|---|---|---|---|---|
| {1} | Épocas | hasta que se retira | sin final | sin final |
| {2} | Estado | condición | taladros al abrir | taladros al abrir |
| {4} | Retorno observado | 22 o 6 | menos el costo del día | menos el costo del día |
| {5} | Probabilidades | en el simulador | en el simulador | en el simulador |
| {7} | Algoritmo | tres correcciones y ciclo | `td0` | `td0` y `mc_truncado` |
| {8} | Solución | buena 32, mala 8 | todavía lejos del exacto | la regla cuesta unos 25; pedir 1, unos 18 |

TD(0) necesita una política y las transiciones que produce, y entrega una estimación que mejora cada día. No requiere el modelo ni un final. La estimación depende del tamaño del paso, y los estados que casi no se visitan quedan mal estimados.

En la próxima clase, Q-learning aplica la misma corrección a $\hat Q(s,a)$ y aprende una política a partir de las transiciones observadas.
