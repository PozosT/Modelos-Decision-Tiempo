numero: 22
titulo: Diseño de retornos y moldeado
pasos: Épocas | Estados | Decisiones | Retornos | Transiciones | Descuento | Algoritmo | Solución

=== Clase 22. Diseño de retornos y moldeado || tipo=portada
Modelos de decisión en el tiempo · Semana 11, segunda clase

Al terminar, usted agrega retornos intermedios que aceleran el aprendizaje, comprueba en Python que no cambian la política óptima y resuelve un mismo problema con los métodos del curso, con modelo y sin modelo.

=== El problema: aprender a calibrar una llenadora || ejemplo=Calibración
:::cols 56 44
Un técnico calibra llenadoras de bebidas. Fija cuatro parámetros en orden, y cada uno tiene tres posiciones posibles. Solo una es correcta y el técnico no la conoce.

Después de fijar un parámetro corre una prueba. Si pasa, sigue con el siguiente. Si falla, la llenadora se descalibra y hay que empezar otra vez por el primero.

La llenadora calibrada vale 10. Ningún otro intento da retorno.
|||
| Intento | Parámetro | Posición | Prueba | Retorno |
|---|---|---|---|---|
| 1 | 1 | 1 | falla | 0 |
| 2 | 1 | 2 | pasa | 0 |
| 3 | 2 | 1 | falla | 0 |
| 4 | 1 | 2 | pasa | 0 |
| 5 | 2 | 3 | pasa | 0 |
:::

Usted quiere que el técnico aprenda rápido y puede premiarlo por el camino. ¿Qué premiaría y con cuánto? Piense después qué haría un técnico que solo busca cobrar lo más posible.
??? **Minuto 0.** Cada estudiante escribe un premio y su monto. La propuesta más frecuente es pagar cada prueba que pasa. Se evalúa en la lámina 16.

=== Intentos hasta el primer retorno || ejemplo=Calibración
:::cols 48 52
Mientras no se complete una calibración, todos los retornos son cero y el técnico prueba al azar. Con tres posiciones, acierta con probabilidad $1/3$ en cada intento.

Sea $m_s$ el número medio de intentos que faltan con $s$ parámetros ya calibrados:
$$m_s=1+\tfrac13\,m_{s+1}+\tfrac23\,m_0,\qquad m_4=0$$

Es el sistema del primer paso de la clase 5. Da 120 intentos antes del primer retorno distinto de cero.

En esta clase se reduce esa espera con retornos intermedios y se revisa cuáles cambian la política óptima.
|||
```python
import numpy as np

M = np.zeros((4, 4))
for s in range(4):
    M[s, 0] += 2 / 3           # falla: vuelve a 0
    if s < 3:
        M[s, s + 1] += 1 / 3   # pasa la prueba

m = np.linalg.solve(np.eye(4) - M, np.ones(4))

for s in range(4):
    print("Con", s, "calibrados faltan",
          round(m[s], 1), "intentos")
```
:::

=== Un bono por avanzar en un pasillo || paso=4 || ejemplo=●○○ Pasillo
![Con un bono de 1 por avanzar, ir directo da 12 y dar una vuelta da 13](../../../diagramas/c11_retornos.svg)

Un robot recorre tres casillas y recibe 10 al llegar a la meta. Para que aprenda más rápido se le paga 1 cada vez que avanza. Retroceder no cuesta nada y no hay descuento.

Cada vuelta entre las casillas 1 y 2 suma otro 1. La política que más cobra es quedarse dando vueltas, y la meta deja de ser el objetivo. Cuando el agente cobra sin cumplir lo que se quería, se habla de ***reward hacking***.
??? **Minuto 6.** Pregunta: ¿cuánto cobra con diez vueltas? $12+10=22$.

=== El mismo pasillo con un potencial || paso=4 || ejemplo=●○○ Pasillo
![Con un potencial, avanzar paga 1 y retroceder paga −1; los dos caminos dan 12](../../../diagramas/c11_potencial.svg)

El **potencial** $\Phi(s)$ es un número por estado que mide qué tan cerca está el objetivo. En el pasillo es la distancia a la meta con signo menos. Al retorno se le suma

$$F(s,a,s')=\gamma\,\Phi(s')-\Phi(s)$$

Avanzar sigue pagando 1 y retroceder devuelve lo cobrado. La vuelta ya no suma nada, y los dos caminos suben en lo mismo, $-\Phi(1)=2$. Este cambio del retorno se llama **moldeado basado en potenciales**.

=== La bicicleta con descuento || paso=1,2,3,4,5,6 || ejemplo=●○○ Bicicleta
:::cols 44 56
Es la bicicleta de las clases 11 y 19.

{1} Todas las semanas, sin final.

{2} $\mathcal S=\{B,M\}$. {3} Usar o reparar; la buena solo se usa.

{4} Usar la buena deja 22 y usar la mala, 1. Reparar cuesta 8.

{5} La buena amanece mala con probabilidad 0,5. La reparada amanece buena.

{6} $\gamma=0{,}5$.

Con estos datos, $Q^*(B,\text{usar})=32$, $Q^*(M,\text{usar})=5$ y $Q^*(M,\text{reparar})=8$. La mala se repara, aunque el retorno de esa semana sea −8.
|||
```python
B, M = 0, 1                             #@2
USAR, REPARAR = 0, 1                    #@3

r_bici = np.array([[22.0, np.nan],      #@4
                   [1.0, -8.0]])        #@4

P_bici = [np.array([[0.5, 0.5],         #@5
                    [0.0, 1.0]]),       #@5
          np.array([[1.0, 0.0],         # no factible
                    [1.0, 0.0]])]       #@5

gamma_bici = 0.5                        #@6

print("r(M, reparar) =", r_bici[M, REPARAR])
print("P(B | M, reparar) =", P_bici[REPARAR][M, B])
```
:::

=== Potencial de la bicicleta y término que se suma || paso=4 || ejemplo=●○○ Bicicleta
:::cols 46 54
Tener la bicicleta buena vale más que tenerla mala. Una semana de uso deja 22 contra 1, y se toma
$$\Phi(B)=20,\qquad \Phi(M)=0$$

{4} Con $F=0{,}5\,\Phi(s')-\Phi(s)$:

| Transición | $F$ |
|---|---|
| B → B | $0{,}5\cdot 20-20=-10$ |
| B → M | $0{,}5\cdot 0-20=-20$ |
| M → M | $0{,}5\cdot 0-0=0$ |
| M → B | $0{,}5\cdot 20-0=10$ |

Reparar lleva de M a B y recibe 10 de más. Quien aprende ve hoy parte de lo que la reparación deja en las semanas siguientes.
|||
```python
phi_bici = np.array([20.0, 0.0])

def termino_F(s, s2, phi, gamma):
    return gamma * phi[s2] - phi[s]      #@4

nombres = ["B", "M"]
for s in [B, M]:
    for s2 in [B, M]:
        F = termino_F(s, s2, phi_bici, gamma_bici)
        print(nombres[s], "->", nombres[s2],
              " F =", F)
```
:::
??? Error frecuente: olvidar el factor $\gamma$ y escribir $\Phi(s')-\Phi(s)$. Con $\gamma<1$ se pierde la garantía de la lámina 9.

=== Tres actualizaciones con el potencial y sin él || paso=7 || ejemplo=●○○ Bicicleta
:::cols 54 46
Las dos tablas empiezan en cero, con $\alpha=0{,}5$. La primera usa $r$ y la segunda, $r+F$. Lo demás es la actualización de la clase 19.

| Transición | Sin potencial | Con potencial |
|---|---|---|
| M, usar → M | $0{,}5\cdot 1=0{,}5$ | $0{,}5\,(1+0)=0{,}5$ |
| M, reparar → B | $0{,}5\cdot(-8)=-4$ | $0{,}5\,(-8+10)=1$ |
| B, usar → M | $0{,}5\,(22+0{,}5\cdot 0{,}5)$ $=11{,}125$ | $0{,}5\,(22-20+0{,}5\cdot 1)$ $=1{,}25$ |

Sin potencial, la tabla prefiere usar la bicicleta mala, 0,5 contra −4. Con potencial ya prefiere repararla, 1 contra 0,5, que es la decisión óptima.
|||
```python chico
registro = [(M, USAR, 1.0, M),
            (M, REPARAR, -8.0, B),
            (B, USAR, 22.0, M)]

def aprender_registro(phi):
    Q = np.zeros((2, 2))
    for s, a, r, s2 in registro:
        F = termino_F(s, s2, phi, gamma_bici)      #@7
        futuro = gamma_bici * Q[s2].max()          #@7
        objetivo = r + F + futuro                  #@7
        Q[s, a] += 0.5 * (objetivo - Q[s, a])      #@7
    return Q

print("Sin potencial, filas B y M:")
print(aprender_registro(np.array([0.0, 0.0])))
print("Con potencial:")
print(aprender_registro(phi_bici))
```
:::
??? **Minuto 18.** Pida la cuenta de la segunda fila antes de mostrar la columna con potencial. La casilla (B, reparar) no es factible y se queda en cero; su valor no altera estas tres cuentas.

=== El potencial no cambia la política óptima || paso=7,8 || ejemplo=●○○ Bicicleta
:::cols 44 56
**Teorema (Ng, Harada y Russell, 1999).** Si $Q'^*$ es la tabla óptima con retornos $r+F$, entonces
$$Q'^*(s,a)=Q^*(s,a)-\Phi(s)$$

En cada fila se resta el mismo número a todas las decisiones, y la mayor sigue siendo la mayor.

{7} El código aplica la iteración de valor a la tabla de $Q$ con los dos retornos, $r$ y $r+F$.

{8} En M, los valores 5 y 8 no cambian porque $\Phi(M)=0$. En B, 32 pasa a $32-20=12$. En los dos problemas se repara la mala.
|||
```python chico
def tabla_optima(phi):
    Q = np.array([[0.0, np.nan], [0.0, 0.0]])
    for k in range(100):
        V = np.nanmax(Q, axis=1)                      #@7
        for s, a in [(B, USAR), (M, USAR), (M, REPARAR)]:
            suma = 0.0
            for s2 in [B, M]:
                F = termino_F(s, s2, phi, gamma_bici)
                futuro = F + gamma_bici * V[s2]       #@7
                suma += P_bici[a][s, s2] * futuro     #@7
            Q[s, a] = r_bici[s, a] + suma             #@7
    return Q

Q_sin = tabla_optima(np.array([0.0, 0.0]))
Q_con = tabla_optima(phi_bici)
print("Fila B sin y con potencial:", Q_sin[B], Q_con[B])
print("Fila M sin y con potencial:", Q_sin[M], Q_con[M])
print("Decisión en M:", np.argmax(Q_sin[M]), "y",   #@8
      np.argmax(Q_con[M]))                            #@8
```
:::
??? El teorema vale para cualquier potencial, bueno o malo. Un potencial malo deja la misma política óptima, pero puede demorar el aprendizaje.

=== Épocas, estados y decisiones de la calibración || paso=1,2,3 || ejemplo=●●○ Calibración
:::cols 46 54
{1} Los intentos, $t=0,1,2,\dots$ Cada llenadora es un episodio.

{2} El número de parámetros ya calibrados,
$$\mathcal S=\{0,1,2,3\}$$
más el estado terminal L, llenadora calibrada.

{3} La posición que se prueba para el parámetro siguiente, $\mathcal A(s)=\{1,2,3\}$.

La combinación correcta es $(2,3,1,2)$ y el técnico no la conoce. En Python las posiciones se cuentan desde 0.

Respecto a la bicicleta hay una dificultad nueva. El retorno llega una sola vez, al terminar.
|||
```python
PARAMETROS = 4
POSICIONES = 3                        #@3
CALIBRADA = PARAMETROS                #@2

clave = np.array([1, 2, 0, 1])        # desde 0

estados = [0, 1, 2, 3, CALIBRADA]     #@2

for s in range(PARAMETROS):
    print("Estado", s, "-> falta el parámetro", s + 1,
          "| posición correcta:", clave[s] + 1)
```
:::

=== Retornos, transiciones y descuento de la calibración || paso=4,5,6 || ejemplo=●●○ Calibración
:::cols 45 55
{4} Solo la posición correcta del cuarto parámetro da retorno, $r(3,2)=10$. Todo lo demás vale 0.

{5} Las transiciones no tienen azar. La posición correcta lleva a $s+1$ y las otras devuelven a 0. Para la posición 2:
$$P^{2}=\ \begin{array}{c|ccccc} & 0&1&2&3&\text{L}\\ \hline 0&0&1&0&0&0\\ 1&1&0&0&0&0\\ 2&1&0&0&0&0\\ 3&0&0&0&0&1\\ \text{L}&0&0&0&0&1\end{array}$$

{6} $\gamma=0{,}95$ por intento, de modo que calibrar rápido vale más.
|||
```python
GAMMA = 0.95                             #@6

def probar(s, posicion, clave):
    if posicion != clave[s]:
        return 0.0, 0                    #@5
    siguiente = s + 1                    #@5
    retorno = 0.0                        #@4
    if siguiente == len(clave):
        retorno = 10.0                   #@4
    return retorno, siguiente

print("Posición 2 en cada estado:")
for s in range(4):
    retorno, siguiente = probar(s, 1, clave)
    print("  s =", s, "-> retorno", retorno,
          "| siguiente", siguiente)
```
:::

=== La tabla óptima de la calibración || paso=7,8 || ejemplo=●●○ Calibración
:::cols 46 54
{7} Con la posición correcta se avanza hasta el 10 final, así que se calcula desde $s=3$:
$$V^*(3)=10,\qquad V^*(2)=0{,}95\cdot 10=9{,}5$$
$$V^*(1)=0{,}95\cdot 9{,}5=9{,}025$$
$$V^*(0)=0{,}95\cdot 9{,}025=8{,}574$$

Una posición incorrecta devuelve a 0 desde cualquier estado y vale $0{,}95\cdot 8{,}574=8{,}145$.

{8} La mayor de cada fila es la combinación correcta, $(2,3,1,2)$. La diferencia entre acertar y fallar en el primer parámetro es de solo 0,43.
|||
```python
Q_opt = np.zeros((5, 3))              # fila 4: L
for k in range(300):
    for s in range(4):
        for a in range(3):
            r, s2 = probar(s, a, clave)
            Q_opt[s, a] = r + GAMMA * Q_opt[s2].max()  #@7

print(Q_opt[:4].round(3))
print("Mejor posición:",
      Q_opt[:4].argmax(axis=1) + 1)   #@8
```

El código repasa la ecuación de Bellman 300 veces. Es la iteración de valor de la clase 11, y el técnico no puede usarla porque no conoce `clave`.
:::
??? **Minuto 32.** La fila de L se queda en cero, y por eso el último acierto vale exactamente 10.

=== El potencial de la calibración || paso=4 || ejemplo=●●○ Calibración
:::cols 50 50
Se usa el número de parámetros calibrados, $\Phi(s)=s$, con $\Phi(\text{L})=0$ por ser terminal.

| Intento | $F=0{,}95\,\Phi(s')-\Phi(s)$ |
|---|---|
| Pasa en $s=0,1,2$ | $0{,}95\,(s+1)-s$: 0,95; 0,90; 0,85 |
| Pasa en $s=3$ | $0{,}95\cdot 0-3=-3$ |
| Falla en $s$ | $0{,}95\cdot 0-s=-s$ |

Cada avance recibe un retorno positivo. Cada falla devuelve lo acumulado, y al terminar también se devuelve: el último acierto recibe $10-3=7$.
|||
```python
phi = np.array([0.0, 1.0, 2.0, 3.0, 0.0])

print("s   F si pasa   F si falla")
for s in range(4):
    pasa = termino_F(s, s + 1, phi, GAMMA)    #@4
    falla = termino_F(s, 0, phi, GAMMA)       #@4
    print(s, str(round(pasa, 2)).rjust(9),
          str(round(falla, 2)).rjust(12))
```

La función `termino_F` es la de la bicicleta. Solo cambian el potencial y el descuento.
:::
??? Error frecuente: poner $\Phi(\text{L})=4$. Con un estado terminal el potencial tiene que ser 0; de lo contrario se le regala un retorno a la llegada y se pierde la garantía.

=== Cinco intentos a mano || paso=7 || ejemplo=●●○ Calibración
Son los cinco intentos del comienzo de la clase, con $\alpha=0{,}5$ y la tabla en cero. El objetivo con moldeado es $r+F+0{,}95\max_{a'}\hat Q(s',a')$.

| Intento | $s$, posición | $s'$ | $F$ | Objetivo con moldeado | $\hat Q$ con moldeado | $\hat Q$ sin moldeado |
|---|---|---|---|---|---|---|
| 1 | 0, posición 1 | 0 | 0 | $0+0{,}95\cdot 0=0$ | 0 | 0 |
| 2 | 0, posición 2 | 1 | 0,95 | $0{,}95+0{,}95\cdot 0=0{,}95$ | $0{,}5\cdot 0{,}95=0{,}475$ | 0 |
| 3 | 1, posición 1 | 0 | −1 | $-1+0{,}95\cdot 0{,}475=-0{,}549$ | $0{,}5\cdot(-0{,}549)=-0{,}274$ | 0 |
| 4 | 0, posición 2 | 1 | 0,95 | $0{,}95+0{,}95\cdot 0=0{,}95$ | $0{,}475+0{,}5\,(0{,}95-0{,}475)=0{,}7125$ | 0 |
| 5 | 1, posición 3 | 2 | 0,90 | $0{,}9+0{,}95\cdot 0=0{,}9$ | $0{,}5\cdot 0{,}9=0{,}45$ | 0 |

Sin moldeado, los cinco objetivos son cero y la tabla no aprende nada. Con moldeado, la tabla ya prefiere la posición 2 en el primer parámetro y la 3 en el segundo, que son las correctas.
??? **Minuto 40.** Deje el intento 3 para que lo calculen. El máximo de la fila 0 es 0,475 porque el intento 2 ya la cambió.

=== Los cinco intentos en Python || paso=7 || ejemplo=●●○ Calibración
:::cols 40 60
{a} Se lee el intento y el simulador devuelve $r$ y $s'$.

{b} Se suma $F$ al retorno observado.

{c} El objetivo agrega el máximo de la fila siguiente.

{d} Se corrige la casilla con $\alpha=0{,}5$.

La tabla sin moldeado se obtiene con el potencial en cero. El técnico nunca ve `clave`; la usa solo el simulador que hace la prueba.
|||
```python chico
intentos = [(0, 0), (0, 1), (1, 0), (0, 1), (1, 2)]

def procesar(intentos, phi):
    Q = np.zeros((5, 3))
    for s, a in intentos:
        r, s2 = probar(s, a, clave)                #@a
        r = r + termino_F(s, s2, phi, GAMMA)       #@b
        objetivo = r + GAMMA * Q[s2].max()         #@c
        Q[s, a] += 0.5 * (objetivo - Q[s, a])      #@d
    return Q

print("Sin moldeado, estados 0 y 1:")
print(procesar(intentos, np.zeros(5))[:2])
print("Con moldeado, estados 0 y 1:")
print(procesar(intentos, phi)[:2].round(4))
```
:::

=== El bono de un supervisor por cada prueba que pasa || paso=4,8 || ejemplo=●●○ Calibración
:::cols 47 53
Un supervisor propone pagar 2 por cada prueba que pasa, sin descontar nada por fallar.

Terminar la calibración vale entonces
$$2\,(1+0{,}95+0{,}95^2+0{,}95^3)+0{,}95^3\cdot 10=15{,}99$$

El técnico también puede pasar $L$ pruebas, fallar a propósito la siguiente y repetir. El ciclo dura $L+1$ intentos. Con $L=3$ vale
$$\frac{2\,(1+0{,}95+0{,}95^2)}{1-0{,}95^4}=30{,}76$$

Con el bono, la mejor política no termina nunca una calibración. Con el potencial, el mismo ciclo suma cero.
|||
```python chico
bono = 2.0
terminar = GAMMA**3 * 10
for k in range(4):
    terminar += bono * GAMMA**k              #@4
print("Terminar:", round(terminar, 2))

for L in [1, 2, 3]:
    vuelta = 0.0
    for k in range(L):
        vuelta += bono * GAMMA**k            #@4
    valor = vuelta / (1 - GAMMA**(L + 1))    #@8
    print("Pasar", L, "y fallar:", round(valor, 2))

vuelta = 0.0
for s in range(3):
    vuelta += GAMMA**s * termino_F(s, s+1, phi, GAMMA)
vuelta += GAMMA**3 * termino_F(3, 0, phi, GAMMA)
print("Ciclo con potencial:", round(abs(vuelta), 6))
```
:::
??? **Minuto 48.** Compare con los premios que escribieron al comienzo. El resultado supone que cada llenadora se evalúa por separado. Si se contaran las llenadoras siguientes, terminar y repetir valdría $15{,}99/(1-0{,}95^4)=86{,}2$ y el bono no cambiaría la política.

=== Escoger la posición y saber cuándo se aprendió || paso=3,7 || ejemplo=●●○ Calibración
:::cols 40 60
{a} Con probabilidad $\varepsilon$ se prueba una posición cualquiera.

{b} En otro caso se toma la mejor. Si varias empatan, se sortea entre ellas. Al comienzo toda la tabla vale cero, y sin ese sorteo se escogería siempre la posición 1.

{c} La combinación está aprendida cuando la mayor de cada fila es la correcta y no hay empates.

La función `aprendida` usa `clave` para medir cuánto tarda el técnico. No interviene en el aprendizaje.
|||
```python chico
def escoger(Q, s, epsilon):
    if np.random.random() < epsilon:             #@a
        return np.random.randint(Q.shape[1])     #@a
    mejores = []
    for a in range(Q.shape[1]):
        if Q[s, a] == Q[s].max():                #@b
            mejores.append(a)                    #@b
    return mejores[np.random.randint(len(mejores))]   #@b

def aprendida(Q, clave):
    for s in range(len(clave)):
        empates = np.sum(Q[s] == Q[s].max())
        if np.argmax(Q[s]) != clave[s] or empates > 1:   #@c
            return False
    return True

print("Tabla en cero:", aprendida(np.zeros((5, 3)), clave))
print("Tabla óptima: ", aprendida(Q_opt, clave))
```
:::

=== Q-learning con moldeado en una función || paso=7 || ejemplo=●●○ Calibración
:::cols 36 64
{a} Se escoge una posición y se hace la prueba.

{b} Se suman $F$ y, si lo hay, el bono.

{c} Se actualiza la casilla.

{d} Al terminar una llenadora empieza otra.

{e} Con `parar=True` se detiene en el intento en que aprende la combinación.

Con el bono, después de 20 000 intentos la tabla escoge la posición 1 en el cuarto parámetro, que es incorrecta. El técnico aprendió a fallar a propósito.
|||
```python chico
def q_learning(clave, k, phi, bono, limite, semilla, parar):
    np.random.seed(semilla)
    Q = np.zeros((len(clave) + 1, k))
    s = 0
    for t in range(limite):
        a = escoger(Q, s, 0.1)                         #@a
        r, s2 = probar(s, a, clave)                    #@a
        r = r + termino_F(s, s2, phi, GAMMA)           #@b
        if a == clave[s]:
            r = r + bono                               #@b
        objetivo = r + GAMMA * Q[s2].max()             #@c
        Q[s, a] += 0.5 * (objetivo - Q[s, a])          #@c
        s = s2
        if s == len(clave):
            s = 0                                      #@d
        if parar and aprendida(Q, clave):
            return Q, t + 1                            #@e
    return Q, limite

Q, n = q_learning(clave, 3, phi, 0.0, 20000, 0, True)
print("Con moldeado, semilla 0:", n, "intentos")
Q, n = q_learning(clave, 3, np.zeros(5), 2.0, 20000, 0, False)
print("Con bono, posiciones:", Q[:4].argmax(axis=1) + 1)
```
:::
??? **Minuto 58.** `if a == clave[s]` está en el lado de quien paga el bono, no en el del técnico.

=== Intentos necesarios en treinta repeticiones || paso=8 || ejemplo=●●○ Calibración
:::cols 50 50
```python chico
sin = np.zeros(30)
con = np.zeros(30)
for semilla in range(30):
    Q, sin[semilla] = q_learning(clave, 3, np.zeros(5),
                                 0.0, 20000, semilla, True)
    Q, con[semilla] = q_learning(clave, 3, phi,
                                 0.0, 20000, semilla, True)

print("Sin moldeado: mediana", np.median(sin),
      "| máximo", sin.max())
print("Con moldeado: mediana", np.median(con),
      "| máximo", con.max())
```

Sin moldeado, la mitad de las repeticiones necesita 136 intentos o más, un número cercano a los 120 que tarda en llegar el primer retorno. Con moldeado bastan 14, y la peor repetición usa 26.

La política aprendida es la misma. Cambia la información que deja cada intento.
|||
```python oculto alt="Fracción de repeticiones que ya aprendieron la combinación según el número de intentos, con y sin moldeado"
import matplotlib.pyplot as plt
fig, eje = plt.subplots(figsize=(6.4, 4.4))
ejex = np.arange(1, 601)
for datos, color, texto, x, y in [(con, AZUL, "con moldeado", 5.2, 0.93), (sin, VINO, "sin moldeado", 48, 0.52)]:
    fraccion = [np.mean(datos <= x0) for x0 in ejex]
    eje.plot(ejex, fraccion, color=color)
    eje.text(x, y, texto, color=color, ha="center")
eje.set_xscale("log"); eje.set_xticks([1, 3, 10, 30, 100, 300]); eje.set_xticklabels(["1", "3", "10", "30", "100", "300"])
eje.set_yticks([0, 0.25, 0.5, 0.75, 1]); eje.set_yticklabels(["0", "0,25", "0,5", "0,75", "1"]); eje.minorticks_off(); eje.set_ylim(0, 1.04)
eje.set_xlabel("Intentos (escala logarítmica)"); eje.set_ylabel("Fracción que ya aprendió")
```
:::

=== Más parámetros por calibrar || paso=8 || ejemplo=●●○ Calibración
:::cols 52 48
```python chico
medianas_sin = []
medianas_con = []
for N in [3, 4, 5, 6]:
    sin_N = np.zeros(20)
    con_N = np.zeros(20)
    phi_N = np.append(np.arange(N) * 1.0, 0.0)
    for k in range(20):
        np.random.seed(1000 + k)
        otra = np.random.randint(3, size=N)
        Q, sin_N[k] = q_learning(otra, 3, np.zeros(N + 1),
                                 0.0, 400000, k, True)
        Q, con_N[k] = q_learning(otra, 3, phi_N,
                                 0.0, 400000, k, True)
    medianas_sin.append(np.median(sin_N))
    medianas_con.append(np.median(con_N))
    print(N, "parámetros:", 3**N, "combinaciones | sin",
          medianas_sin[-1], "| con", medianas_con[-1])
```
|||
Cada parámetro nuevo multiplica por tres el número de combinaciones. Sin moldeado hay que encontrar la combinación completa por azar antes de aprender algo, y los intentos crecen casi al mismo ritmo, de unos 50 a unos 1500.

Con moldeado, cada parámetro se aprende por separado y los intentos pasan de unos 8 a unos 26.

Un retorno intermedio bien diseñado importa más cuanto más larga es la tarea.
:::

=== Ejercicio: un bono más pequeño y un potencial más grande || ejemplo=●●○ Calibración
:::cols 46 54
1. El supervisor baja el bono de 2 a 0,5 por prueba que pasa. ¿Qué vale más, terminar o repetir el ciclo de $L=3$?
2. Otra persona propone $\Phi(s)=5s$. ¿Cuánto recibe el técnico al terminar y al fallar en $s=3$?
3. ¿Cuál de los dos cambios obliga a revisar la política óptima?

|||
<details>
<summary>Respuesta (tecla R)</summary>

Con bono 0,5, terminar vale $0{,}5\cdot 3{,}7099+8{,}574=10{,}43$ y el ciclo, $0{,}5\cdot 15{,}378=7{,}69$. Conviene terminar.

```python
suma4 = 1 + GAMMA + GAMMA**2 + GAMMA**3
suma3 = 1 + GAMMA + GAMMA**2
for bono in [0.5, 2.0]:
    terminar = bono * suma4 + GAMMA**3 * 10
    ciclo = bono * suma3 / (1 - GAMMA**4)
    print("Bono", bono, "| terminar", round(terminar, 2),
          "| ciclo", round(ciclo, 2))
```

Con $\Phi(s)=5s$, terminar recibe $10-15=-5$ y fallar en $s=3$ recibe $-15$. La política óptima no cambia, por el teorema. El bono hay que revisarlo cada vez que cambia su monto.

</details>
:::
??? **Minuto 66.** Cinco minutos en parejas. El retorno −5 al terminar parece un castigo, pero se compara con −15 más el valor de volver a empezar.

=== La herramienta de corte: qué sabe quien decide || ejemplo=●●● Herramienta
:::cols 54 46
La herramienta de las clases 17 y 19 está nueva (N), usada (U) o gastada (G). Cada mañana se usa o se retira. Si se rompe durante el día se pierden 20. El descuento diario es $\gamma=0{,}9$.

El problema se resuelve con cada método del curso. Lo que cambia es la información disponible:

1. Se conocen las probabilidades y los retornos.
2. Se tiene un simulador que produce un día de uso.
3. Solo se observan los días que ya pasaron.
|||
| | N | U | G |
|---|---|---|---|
| Utilidad del día | 10 | 8 | 3 |
| Amanece nueva | 0,5 | 0 | 0 |
| Amanece usada | 0,5 | 0,5 | 0 |
| Amanece gastada | 0 | 0,4 | 0,4 |
| Se rompe en el día | 0 | 0,1 | 0,6 |
:::

¿Cuándo retiraría usted la herramienta? ¿Qué método usaría en cada una de las tres situaciones?
??? **Minuto 72.** Pida un método para cada situación. Las respuestas se comparan con la tabla de la lámina 29.

=== El modelo de la herramienta en Python || paso=1,2,3,4,5,6 || ejemplo=●●● Herramienta
:::cols 44 56
{1} Los días de vida de la herramienta.

{2} $\mathcal S=\{\text{N},\text{U},\text{G}\}$, más el terminal R, rota o retirada.

{3} Usar o retirar en los tres estados.

{4} El retorno esperado de usar descuenta la rotura:
$$8-0{,}1\cdot 20=6,\qquad 3-0{,}6\cdot 20=-9$$
Retirar vale 0.

{5} Usar sigue la tabla del enunciado y retirar lleva a R. {6} $\gamma=0{,}9$.

Usar la gastada pierde 9 en promedio por día.
|||
```python
N, U, G, R = 0, 1, 2, 3                     #@2
USAR, RETIRAR = 0, 1                        #@3
utilidad = np.array([10.0, 8.0, 3.0, 0.0])

P_usar = np.array([[0.5, 0.5, 0.0, 0.0],    #@5
                   [0.0, 0.5, 0.4, 0.1],    #@5
                   [0.0, 0.0, 0.4, 0.6],    #@5
                   [0.0, 0.0, 0.0, 1.0]])   #@5
P_retirar = np.zeros((4, 4))
P_retirar[:, R] = 1.0                       #@5
P_h = [P_usar, P_retirar]

r_h = np.zeros((4, 2))
for s in [N, U, G]:
    r_h[s, USAR] = utilidad[s] - 20 * P_usar[s, R]   #@4
GAMMA_H = 0.9                               #@6
print("Retorno de usar en N, U y G:", r_h[:3, USAR])
```
:::

=== Con modelo: iteración de valor || paso=7 || ejemplo=●●● Herramienta
:::cols 44 56
{a} Se empieza con $V=0$.

{b} Para cada estado y decisión,
$$Q(s,a)=r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)V(s')$$

{c} $V$ es el mayor de cada fila, y se para cuando casi no cambia.

A mano, si se retira en G, el valor de U cumple $V(\text{U})=6+0{,}45\,V(\text{U})$, es decir, $6/0{,}55=10{,}909$. Para N,
$$V(\text{N})=\frac{10+0{,}45\cdot 10{,}909}{0{,}55}=27{,}107$$

La herramienta se usa hasta que está gastada.
|||
```python chico
def tabla_Q(V):
    Q = np.zeros((4, 2))
    for s in [N, U, G]:
        for a in [USAR, RETIRAR]:
            Q[s, a] = r_h[s, a] + GAMMA_H * P_h[a][s] @ V  #@b
    return Q

V = np.zeros(4)                              #@a
cambio = 1.0
iteraciones = 0
while cambio > 0.0001:                       #@c
    nuevo = tabla_Q(V).max(axis=1)           #@c
    cambio = np.max(np.abs(nuevo - V))
    V = nuevo
    iteraciones += 1

print("Iteraciones:", iteraciones)
print("Columnas usar y retirar; filas N, U, G:")
print(tabla_Q(V)[:3].round(3))
```
:::

=== Con modelo: iteración de política y programa lineal || paso=7 || ejemplo=●●● Herramienta
:::cols 50 50
{a} **Iteración de política.** Se resuelve $(I-\gamma P^\pi)V=r^\pi$ y {b} se mejora hasta que la política se repite.

```python chico
politica = np.array([USAR, USAR, USAR, RETIRAR])
while True:
    P_pi = np.zeros((4, 4))
    r_pi = np.zeros(4)
    for s in range(4):
        P_pi[s] = P_h[politica[s]][s]
        r_pi[s] = r_h[s, politica[s]]
    matriz = np.eye(4) - GAMMA_H * P_pi              #@a
    V_pi = np.linalg.solve(matriz, r_pi)             #@a
    print("Política", politica[:3], V_pi[:3].round(3))
    nueva = tabla_Q(V_pi).argmax(axis=1)             #@b
    nueva[R] = RETIRAR
    if np.array_equal(nueva, politica):              #@b
        break
    politica = nueva
```
|||
{c} **Programa lineal.** Se minimiza $\sum_s V(s)$ sujeto a $V(s)\ge r(s,a)+\gamma\sum_{s'}P(s'\mid s,a)V(s')$.

```python chico
import pulp
lp = pulp.LpProblem("herramienta", pulp.LpMinimize)
v = [pulp.LpVariable("V" + str(s)) for s in range(4)]
lp += pulp.lpSum(v)                                  #@c
lp += v[R] == 0
for s in [N, U, G]:
    for a in [USAR, RETIRAR]:
        futuro = pulp.lpSum(P_h[a][s, j] * v[j]
                            for j in range(4))
        lp += v[s] >= r_h[s, a] + GAMMA_H * futuro   #@c
lp.solve(pulp.PULP_CBC_CMD(msg=0))

print("V =", [round(v[s].value(), 3) for s in [N, U, G]])
```
:::

En la salida, 0 es usar y 1 es retirar. Usar siempre vale 19,576 con la herramienta nueva, y retirar la gastada sube ese valor a 27,107. Los tres métodos con modelo llegan a la misma política y a los mismos valores.
??? **Minuto 78.** Recuerde las clases 12 y 13. Pregunta: ¿cuál restricción queda activa en G? La de retirar, $V(\text{G})\ge 0$.

=== Con un simulador: rollout || paso=7 || ejemplo=●●● Herramienta
:::cols 50 50
```python chico
def usar_un_dia(s, a):
    if a == RETIRAR:
        return 0.0, R
    s2 = np.random.choice(4, p=P_usar[s])      #@a
    if s2 == R:
        return utilidad[s] - 20.0, s2          #@a
    return utilidad[s], s2                     #@a

def trayectoria(s, a, base):
    total = 0.0
    peso = 1.0
    while s != R:
        retorno, s = usar_un_dia(s, a)         #@b
        total += peso * retorno
        peso *= GAMMA_H
        a = base[s]                            #@b
    return total
```
|||
{a} El simulador produce un día de uso. Las probabilidades quedan por dentro.

{b} Se toma una decisión hoy y después se sigue una regla base, usar siempre.

{c} Se promedian 3000 trayectorias por estado. Retirar vale 0 y no hay que simularlo.

```python chico
np.random.seed(2026)
siempre = [USAR, USAR, USAR, RETIRAR]
for s in [N, U, G]:
    suma = 0.0
    for k in range(3000):
        suma += trayectoria(s, USAR, siempre)  #@c
    print("Usar en el estado", s, "->",
          round(suma / 3000, 2))
```

En G se retira, porque usar promedia −14,12. La regla mejorada es la óptima.
:::
??? El rollout es la primera mejora de la iteración de política, con los valores estimados por simulación. Compare con la primera línea de la lámina anterior: 19,576; 1,705 y −14,063 son los valores exactos de usar siempre.

=== Sin modelo: control Monte Carlo || paso=7 || ejemplo=●●● Herramienta
:::cols 40 60
{a} Se decide con la tabla actual. Con probabilidad 0,2 se prueba una decisión cualquiera.

{b} Se observa la herramienta completa, hasta que se rompe o se retira.

{c} Hacia atrás se calcula el retorno acumulado $G=r+\gamma G$.

{d} $\hat Q(s,a)$ es el promedio de los retornos observados.

La política aprendida es la óptima. Los valores quedan por debajo de $Q^*$, porque los retornos observados incluyen los días en que se exploró.
|||
```python chico
def decidir(Q, s, epsilon):
    if np.random.random() < epsilon:
        return np.random.randint(2)                  #@a
    return int(np.argmax(Q[s]))                      #@a

np.random.seed(2026)
Q_mc = np.zeros((4, 2))
visitas = np.zeros((4, 2))
for herramienta in range(5000):
    episodio = []
    s = N
    while s != R:                                    #@b
        a = decidir(Q_mc, s, 0.2)
        retorno, s2 = usar_un_dia(s, a)              #@b
        episodio.append((s, a, retorno))
        s = s2
    acumulado = 0.0
    for s, a, retorno in reversed(episodio):
        acumulado = retorno + GAMMA_H * acumulado    #@c
        visitas[s, a] += 1
        Q_mc[s, a] += (acumulado - Q_mc[s, a]) / visitas[s, a]  #@d
print("Usar:   ", Q_mc[:3, USAR].round(2))
print("Retirar:", Q_mc[:3, RETIRAR].round(2))
```
:::

=== Sin modelo: SARSA, Q-learning y Double Q-learning || paso=7 || ejemplo=●●● Herramienta
:::cols 60 40
```python chico
def aprender(metodo, herramientas):
    np.random.seed(2026)
    Q = np.zeros((2, 4, 2))                 # dos tablas
    n = np.zeros((2, 4, 2))
    for h in range(herramientas):
        s = N
        a = decidir(Q[0] + Q[1], s, 0.2)
        while s != R:
            retorno, s2 = usar_un_dia(s, a)
            a2 = decidir(Q[0] + Q[1], s2, 0.2)
            i, j = 0, 0
            if metodo == "Double Q-learning":
                i = np.random.randint(2)            #@c
                j = 1 - i                           #@c
            mejor = np.argmax(Q[i, s2])             #@b
            if metodo == "SARSA":
                mejor = a2                          #@a
            objetivo = retorno + GAMMA_H * Q[j, s2, mejor]
            n[i, s, a] += 1
            paso = 1 / n[i, s, a]**0.8              #@d
            Q[i, s, a] += paso * (objetivo - Q[i, s, a])
            s, a = s2, a2
    return Q
```
|||
Solo cambia el valor del día siguiente.

{a} SARSA usa la decisión que se tomará.

{b} Q-learning usa la mejor de la fila.

{c} Double Q-learning sortea la tabla `i`, que escoge; la tabla `j` califica.

{d} El paso baja con las visitas.

```python chico
for metodo in ["SARSA", "Q-learning",
               "Double Q-learning"]:
    Q = aprender(metodo, 5000)
    tabla = Q[0]
    if metodo == "Double Q-learning":
        tabla = (Q[0] + Q[1]) / 2
    print(metodo)
    print("  usar:", tabla[:3, USAR].round(2))
```
:::

=== Mapa de los métodos del curso || paso=7,8 || ejemplo=●●● Herramienta
| Método | Clase | Qué usa | $Q(\text{N},\text{usar})$ | $Q(\text{U},\text{usar})$ | $Q(\text{G},\text{usar})$ |
|---|---|---|---|---|---|
| Iteración de valor | 11 | $P$ y $r$ | 27,107 | 10,909 | −9 |
| Iteración de política | 12 | $P$ y $r$ | 27,107 | 10,909 | −9 |
| Programa lineal | 13 | $P$ y $r$ | 27,107 | 10,909 | −9 |
| Rollout | 16 | simulador, 9000 trayectorias | 19,36 | 1,82 | −14,12 |
| Monte Carlo | 17 | 5000 herramientas | 22,98 | 9,32 | −10,05 |
| SARSA | 20 | 5000 herramientas | 23,07 | 9,65 | −9,16 |
| Q-learning | 19 | 5000 herramientas | 27,31 | 11,23 | −8,90 |
| Double Q-learning | 21 | 5000 herramientas | 27,48 | 10,94 | −10,48 |

Retirar vale 0, y en las ocho filas se usa en N y en U y se retira en G. Los valores difieren porque responden preguntas distintas. El rollout califica la regla «usar siempre», Monte Carlo y SARSA califican una política que explora el 20 % de los días, y los demás estiman la óptima.

Con modelo no se gasta ninguna herramienta y los valores salen con la precisión que se pida. Sin modelo hay que observar miles de herramientas y los valores quedan aproximados.
??? **Minuto 86.** Pida que comparen con lo que propusieron en la lámina 22. El valor exacto de la política que explora con $\varepsilon=0{,}2$ es 23,29 en N y 9,52 en U, cerca de las filas de Monte Carlo y SARSA.

=== Los tres ejemplos de la clase y el recorrido del curso || paso=2,3,4,7,8
| | | Bicicleta | Calibración | Herramienta |
|---|---|---|---|---|
| {2} | Estado | condición | parámetros calibrados | desgaste |
| {3} | Decisión | usar, reparar | posición que se prueba | usar, retirar |
| {4} | Retorno agregado | $\Phi=(20;\ 0)$ | $\Phi(s)=s$ | ninguno |
| {7} | Algoritmo | tres actualizaciones | Q-learning, 14 intentos en vez de 136 | ocho métodos |
| {8} | Solución | reparar la mala | posiciones 2, 3, 1 y 2 | retirar la gastada |

Al técnico conviene premiarlo con la diferencia de un potencial, que se cobra al avanzar y se devuelve al fallar. El bono de 2 por prueba enseña a fallar en el cuarto parámetro. El moldeado necesita una idea razonable de qué estados están más cerca del objetivo.

Con las probabilidades y un estado pequeño se usan los métodos exactos de las clases 9 a 14. Si el problema es grande y hay un simulador, horizonte rodante o rollout. Si solo hay experiencia, los de las clases 17 a 22.

Todos guardan una tabla. Cuando los estados no caben en ella, se reemplaza por una función con parámetros que se ajusta con estas mismas actualizaciones. Los capítulos 9 a 13 de Sutton y Barto (2018) siguen desde aquí.
