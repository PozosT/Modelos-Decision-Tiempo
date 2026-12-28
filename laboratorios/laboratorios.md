# Laboratorios de decisión

En los laboratorios usted toma decisiones en un ambiente que responde: pide inventario, turbina agua, opera una batería o le enseña a un robot. Primero juega y escribe su propia política, sin fórmulas. Después aprende el método en el capítulo y vuelve para enviar una respuesta mejor. La distancia entre las dos respuestas, y la explicación que usted dé de ella, es lo que se busca que aprenda.

| Laboratorio | Capítulo | Qué se busca |
|---|---|---|
| [Apuestas para llegar a una meta](apuestas.md) | 4 | Decidir una apuesta para cada capital y mejorarla con el análisis del primer paso |
| [Pedidos de una ferretería con flete](ferreteria.md) | 1, 2 y 6 | Escribir una política de pedidos, ver la cadena de Markov que resulta y mejorarla con la iteración de política |
| [Operación de un embalse](embalse.md) | 5 | Llenar una tabla de semanas y niveles y mejorarla con la inducción hacia atrás |
| [Mantenimiento con un tope a las fallas](transformador.md) | 7 | Encontrar la mejor política entre las que cumplen una restricción, con precios y mezclas de políticas |
| [Compra y venta de energía con una batería](bateria.md) | 8 | Partir de una regla de umbrales y mejorarla con horizonte rodante o con *rollout* |
| [Una máquina sin manual](maquina.md) | 9 y 10 | Decidir sin conocer el modelo, y comparar lo que usted aprendió con lo que aprende *Q-learning* de los mismos datos |
| [Un robot que aprende del retorno](robot.md) | 11 | Diseñar un retorno que produzca el comportamiento que se busca, y distinguir un bono de un moldeado con potencial |

## Cómo se trabaja

1. Juegue unas partidas. Las decisiones son suyas y el azar es distinto en cada partida, así que el resultado de una sola dice poco.
2. Escriba la primera respuesta. Es una política completa, es decir, lo que haría en cada estado, acompañada de una predicción de cuánto va a valer y de la razón. Una vez enviada queda fija, y no se espera que sea buena.
3. Vea el resultado. El laboratorio calcula el valor exacto de su política y lo compara con su predicción y con algunas reglas sencillas.
4. Mejore la respuesta. Si el método no encuentra nada mejor, confírmela y explique cómo lo comprobó. Un cálculo corto a mano abre la herramienta del método. Con ella puede enviar todas las respuestas que quiera, y cada una pide una predicción nueva y decir qué cambió.
5. Cierre. Responda las preguntas de sustentación, vea la política óptima cuando crea que ya no puede mejorar más y descargue la bitácora.

Cada laboratorio tiene cuatro versiones de los datos, los casos A, B, C y D. Con los datos cambia casi siempre la política óptima, y cambian en todos los casos los valores que se piden. Use el que le asignen.

## La bitácora

Las partidas y las respuestas se guardan en el navegador que está usando, sin enviarse a ninguna parte. Si borra los datos del navegador o usa una ventana privada, se pierden. Al terminar, el botón «Descargar bitácora» produce un archivo con las partidas, las respuestas en orden, las predicciones, las razones y lo que escribió en el cierre. El mismo archivo se puede volver a cargar para seguir en otro computador.

Las respuestas enviadas después de ver la política óptima quedan marcadas. Verla no está mal; conviene hacerlo cuando ya no tenga más ideas.

## Para el docente

El <a href="../ambientes/tablero.html">tablero del docente</a> recibe las bitácoras de un grupo y muestra, para cada laboratorio, cuánto se acercó cada estudiante al óptimo entre la primera respuesta y la mejor, qué tan buenas fueron las predicciones y qué decidió la clase en cada estado. Los archivos se leen en el navegador del docente y no salen de él. El valor de cada respuesta se calcula de nuevo a partir de la política.

Una manera de usarlo en clase es la siguiente.

1. Antes de la clase del tema, los estudiantes juegan, envían la primera respuesta y entregan la bitácora. Calcule unos 20 minutos la primera vez y ajuste según su grupo.
2. La clase empieza con la tabla de lo que decidió el grupo en cada estado. La tabla trae también la decisión óptima, así que conviene ocultarla si se va a proyectar. Los estados en los que la clase se divide son un buen punto de partida para presentar el método.
3. Después de la clase, cada estudiante mejora su respuesta y entrega la bitácora completa.
4. En la sustentación, cada estudiante explica una casilla que cambió entre la primera respuesta y la última, y calcula a mano el valor que justifica el cambio.

Conviene repartir los casos para que dos vecinos no tengan los mismos datos. El archivo de la bitácora es texto y se puede editar: el tablero detecta los valores que no corresponden a la política, pero no puede saber quién la escribió ni si la primera respuesta fue de verdad la primera. Por eso la nota debería depender de la explicación y no del valor alcanzado.
