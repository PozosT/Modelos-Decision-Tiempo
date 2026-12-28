# Esquema de las presentaciones

Once capítulos, dos clases por semana, treinta láminas por clase. Cada capítulo ocupa una semana, es decir, 22 clases y 660 láminas.

**Reparto dentro de la semana.** En la primera clase se modela y se resuelve con ejemplos que caben en el tablero. En la segunda se retoma el mismo método con un problema más grande, se usa para comparar decisiones y se hace el ejercicio en clase.

**Forma de cada ejemplo.** Enunciado y respuesta del estudiante, modelo elemento por elemento, algoritmo paso por paso y solución. Cada paso ocupa una lámina con la matemática a la izquierda, las líneas de Python que lo escriben a la derecha y la salida real debajo. El mismo número marca el paso en los dos lados.

**Clase autocontenida.** Cada clase desarrolla completos los ejemplos que usa, aunque ya hayan salido en otra. El enunciado, los datos, el modelo, las matrices y las funciones están en sus propias láminas.

**Cierre de cada clase.** La última lámina compara los ejemplos por el mismo procedimiento, dice qué necesita el método y qué entrega, y anuncia la clase siguiente.

La clase 9 está completa y sirve de modelo para las demás. Los números entre paréntesis son láminas; la portada y el cierre suman 2 en cada clase.

## Semana 1. Cadenas de Markov (capítulo 1)

**Clase 1. De la situación a la matriz de transición.** Al terminar, el estudiante modela un sistema en cuatro pasos y escribe la matriz en Python.
Problema inicial: cuántos taladros habrá mañana en la ferretería (3). ●○○ Impresora que funciona o falla: tiempo, variable, espacio, transiciones y código (8). ●●○ Vocales y consonantes: contar pares y estimar $P$ (9). ●●● Ferretería: la fila de cada inventario, demanda y pedido, y la función que llena la matriz (8).

**Clase 2. El estado después de n períodos.** Calcula la distribución futura a mano y con un ciclo, y la comprueba con simulación.
Problema inicial: probabilidad de perder ventas dentro de tres días (2). ●○○ Impresora: $\pi(1)$, $\pi(2)$ y el ciclo (6). ●●○ Ferretería: tres días, ventas perdidas, costo esperado, simulación y otra política (10). ●●● Estación de bicicletas: dos matrices en una hora y la mañana completa (10).

## Semana 2. Distribución estacionaria (capítulo 2)

**Clase 3. Cálculo de la distribución estacionaria.** Plantea las ecuaciones, las resuelve a mano y con `numpy`.
Problema inicial: qué página se visita más (2). ●○○ Impresora: modelo, dos ecuaciones y una suma (8). ●●○ Red de cuatro páginas: clasificación, sistema y solución (10). ●●● Salto aleatorio de PageRank y red de 30 páginas (8).

**Clase 4. Costos de largo plazo.** Compara políticas por su costo promedio.
Problema inicial: dos reglas de pedido para la ferretería (2). ●○○ Impresora: modelo y costo medio (5). ●●○ Ferretería con $s=0$ y $s=1$: matriz, costo por estado, estacionaria y simulación (10). ●●● Taller de cinco máquinas: balance, disponibilidad y segundo técnico (11).

## Semana 3. Primera pasada y ocupación (capítulo 3)

**Clase 5. Análisis del primer paso.** Convierte «cuánto falta para…» en un sistema lineal.
Problema inicial: cuántos días pasan hasta vaciar la bodega (2). ●○○ Impresora: una ecuación por estado (8). ●●○ Urna con cuatro bolas (8). ●●● Ferretería: todos los tiempos medios (10).

**Clase 6. Distribución del tiempo y días de ocupación.** Calcula probabilidades de llegar antes de una fecha.
Problema inicial: probabilidad de una crisis en la semana (2). ●○○ Impresora: tiempo de primera falla y ocupación (7). ●●○ Ferretería: $P(T_0>n)$ y días con bodega vacía en un mes (9). ●●● Crisis en el taller con uno y dos técnicos (10).

## Semana 4. Cadenas absorbentes (capítulo 4)

**Clase 7. Forma canónica y matriz fundamental.** Separa $Q$ y $R$, calcula $N$ y lee cada entrada.
Problema inicial: qué fracción de la cartera se cobra (2). ●○○ Trámite con reenvíos (8). ●●○ Ruina del jugador: $N$, probabilidades y duración (9). ●●● Cuentas por cobrar: provisión de la cartera (9).

**Clase 8. Decidir con una cadena absorbente.** Usa $N$ para costear y comparar diseños de un proceso.
Problema inicial: limitar o no los reprocesos (2). ●○○ Apuesta de a 1, de a 10 o todo de una vez (8). ●●○ Línea con reprocesos: costo por pieza aprobada (8). ●●● Límite de reprocesos, un estado nuevo en el modelo, y mejora del mecanizado (10).

## Semana 5. MDP de horizonte finito (capítulo 5)

**Clase 9. Modelo de decisión e inducción hacia atrás.** Completa en `clases/clase09.md`.
Problema inicial: el embalse (3). ●○○ Bicicleta (9). ●●○ Máquina usada (10). ●●● Embalse (6).

**Clase 10. Evaluar una política y comparar.** Calcula el valor de una regla propuesta y lo que pierde frente a la óptima.
Problema inicial: qué regla usar en un embalse (1). ●○○ Bicicleta: modelo, evaluación de «usar siempre» e inducción hacia atrás (9). ●●○ Embalse: modelo, política óptima, evaluación de la regla, simulación y valor del agua (10). ●●● Precios de los últimos cupos de un vuelo: modelo, solución a mano y caso de 10 cupos (8).

## Semana 6. MDP de horizonte infinito (capítulo 6)

**Clase 11. Iteración de valor.** Resuelve un problema sin final y sabe cuándo parar.
Problema inicial: publicidad en la cafetería (3). ●○○ Bicicleta con descuento: dos iteraciones a mano (7). ●●○ Cafetería: modelo, iteraciones, regla de parada (10). ●●● Transformador (8).

**Clase 12. Iteración de política.** Alterna evaluar y mejorar hasta que la política no cambia.
Problema inicial: la regla de pedido de la primera clase no es óptima (3). ●○○ Cafetería: un sistema de dos ecuaciones y una mejora (8). ●●○ Ferretería: todas las iteraciones (11). ●●● Transformador: cambio de la política con el costo y con $\gamma$ (6).

## Semana 7. Programación lineal (capítulo 7)

**Clase 13. El programa primal y el dual.** Escribe un MDP como programa lineal y lee la política en sus restricciones.
Problema inicial: la cafetería, su modelo y lo que tarda en iterar (4). ●○○ Bicicleta (7). ●●○ Cafetería: primal, gráfica, dual y `PuLP` (11). ●●● Ferretería: restricciones activas (6).

**Clase 14. Frecuencias de visita y restricciones.** Agrega un límite operativo que la ecuación de Bellman no admite directamente.
Problema inicial: tope a las fallas del transformador (2). ●○○ Frecuencias en la bicicleta (8). ●●○ Ferretería: dual a mano y en código (9). ●●● Transformador con tope: dos políticas, mezcla y simulación (9).

## Semana 8. Horizonte rodante y rollout (capítulo 8)

**Clase 15. Horizonte rodante.** Decide con una ventana corta y mide lo que se pierde.
Problema inicial: una batería en la bolsa de energía (2). ●○○ Bicicleta con ventana 1 y 2 (8). ●●○ Batería: modelo y ventanas 1 a 4 (11). ●●● Valor final de la ventana y comparación con el óptimo (7).

**Clase 16. Rollout.** Mejora una regla existente con cálculo exacto y con simulación.
Problema inicial: «llenar siempre la bodega» (2). ●○○ Bicicleta (7). ●●○ Ferretería: rollout exacto (7). ●●● Dos productos con flete: decisión con dos trayectorias, código y números comunes (12).

## Semana 9. Monte Carlo y diferencias temporales (capítulo 9)

**Clase 17. Evaluación y control Monte Carlo.** Estima valores con un registro de episodios.
Problema inicial: decidir sin conocer las probabilidades (2). ●○○ Bicicleta: tres episodios (6). ●●○ Herramienta de corte: retornos, promedios y código (10). ●●● Batería: exploración y mejora (10).

**Clase 18. TD(0).** Actualiza después de cada paso y compara con Monte Carlo.
Problema inicial: un proceso que no termina (2). ●○○ Bicicleta: tres actualizaciones (7). ●●○ Ferretería: seis pasos a mano y la función (12). ●●● TD(0) y Monte Carlo con los mismos datos y varios $\alpha$ (7).

## Semana 10. SARSA y Q-learning (capítulo 10)

**Clase 19. Q-learning.** Aprende la política a partir de transiciones observadas.
Problema inicial: cuándo retirar la herramienta (2). ●○○ Bicicleta: cuatro actualizaciones (8). ●●○ Herramienta: actualización a mano, función y curva de aprendizaje (11). ●●● Exploración y tamaño del paso (7).

**Clase 20. SARSA y comparación.** Explica por qué dos algoritmos aprenden políticas distintas.
Problema inicial: una línea que se atasca (1). ●○○ Bicicleta: modelo y una misma transición con las dos reglas (8). ●●○ Línea: SARSA y Q-learning, código en paralelo (8). ●●● Dos productos con flete: tres algoritmos (11).

## Semana 11. Double Q-learning y moldeado (capítulo 11)

**Clase 21. Sesgo de maximización y Double Q-learning.** Mide el sesgo y lo corrige con dos tablas.
Problema inicial: la mejor ubicación en el piloto decepciona después (2). ●○○ Máximo de dos estimaciones y bicicleta con Q-learning (8). ●●○ Tres y diez ubicaciones: casos a mano y simulación del sesgo (7). ●●● Ruta de reparto: actualización doble, función y comparación (11).

**Clase 22. Diseño de retornos y moldeado.** Acelera el aprendizaje sin cambiar la política óptima, y recorre los métodos del curso.
Problema inicial: un retorno que llega solo al final (2). ●○○ Pasillo con bono y bicicleta con potencial (6). ●●○ Calibración: modelo, $Q^*$ y potencial (11). ●●● Herramienta de corte resuelta con ocho métodos, con y sin modelo (9).
