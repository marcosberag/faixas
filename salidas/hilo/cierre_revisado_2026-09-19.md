# Cierre propuesto del hilo provincial — 19-09-2026

Continuación desde el mensaje de copas e IA. Minúsculas, frases concretas y una idea por mensaje, siguiendo los guiones previos del proyecto. No se pudo consultar el perfil de X en vivo. La incorporación a SilvIA Earth procede del borrador aportado por el autor.

Los tres mensajes funcionan sin imagen. Si se quiere una imagen de cierre, usar `16_mapa_pontevedra_ranking.png` en el 13: conecta la llamada con el resultado provincial. No usar el mapa de Pontevedra para ilustrar un supuesto resultado de A Coruña, que solo tiene la malla preparada.

**11 · para qué sirve**

> el mapa sirve para decidir dónde mirar primero. la inspección comprueba después la especie, el estado actual y las excepciones que contempla la ley
>
> la utilidad está ahí: ayudar a que el tiempo de campo se dedique donde más falta hace

Longitud: 234 caracteres según el contador del repositorio.

**12 · repositorio y beca**

> código, resultados y anotaciones de validación, en abierto:
> https://github.com/marcosberag/faixas
>
> gracias a las minibecas de @XMihura por apoyar el proyecto y pedir que se contara también lo que salió mal. aquí queda documentado

Longitud: 215 caracteres según el contador del repositorio.

**13 · lo siguiente**

> y una noticia personal: este proyecto me ha llevado a incorporarme al equipo de SilvIA Earth para trabajar en gestión y prevención de incendios
>
> si trabajas en un concello o en el sector forestal, me interesa saber qué necesitarías para usar estos resultados. hablemos

Longitud: 268 caracteres según el contador del repositorio.

## Corrección del mensaje anterior

Los 12,9 millones son copas segmentadas en todos los bloques, no árboles fuera de inventario clasificados. Hay 383.854 copas candidatas en faixa fuera de rodal; 91.805 caen en zonas elegibles y el CSV de clasificación contiene 88.624 tras el filtrado de parches. El 47,8 % es la fracción observada ponderada por área de la parte clasificada, no la composición de todo el disperso provincial. La memoria informa aproximadamente un 36 % tras corregir el error del clasificador. AUC 0,866 corresponde a eucalipto frente al resto, no al porcentaje de especies correctamente identificadas.

Texto breve alternativo sobre copas:

> 12,9 millones de copas segmentadas. para clasificar el arbolado fuera de inventario, uso solo las zonas donde el modelo supera la validación
>
> ahí marca un 48 % como especie prohibida. el ranking corrige después sus errores

Texto breve alternativo sobre IA:

> la IA también ayudó a anotar: Claude revisó los 150 puntos y delegué en él 16 negativos claros. los otros 134 los revisé a mano
>
> el piloto apoyaba ese uso como prefiltro. esos 16 no tienen comprobación humana independiente: el límite queda declarado

## Imágenes del hilo

- 01–04: contexto y método del piloto. La 04 compara rodales con especies de referencia, no demuestra identificación visual de cada árbol.
- 05: buena para contar persistencia y falsos eventos juntos; representa A Paradanta (578 persistentes y 37 eventos de 2018), no los 11.472 rodales provinciales.
- 06–07: ejemplos de eventos y evolución histórica del piloto. Preferir `07_serie_historica_incendio_ccby.png` por la atribución visible. No convertir todos los eventos del detector en incendios confirmados.
- 08: ranking comarcal, no provincial.
- 09: resultado negativo de clasificación estacional; explica la mezcla de especies dentro del píxel.
- 10: usar `10_chip_anotacion_ccby.jpg`, con atribución.
- 11–12: segmentación y ejemplos de entrenamiento. La 11 encaja con los 12,9 millones de copas segmentadas, indicando que es un ejemplo del piloto.
- 13: ejemplo del disperso clasificado del piloto. La leyenda distingue prohibida/exenta; no presenta rojo=eucalipto y naranja=pino como afirma el alt del guion.
- 14: buen resumen visual del método en el piloto. El filtro de edificios que aparece en ella no se aplicó al ranking provincial.
- 15: contexto de Pontevedra; no representa A Coruña.
- 16: imagen más adecuada para abrir y, opcionalmente, cerrar la llamada a técnicos.
- 17 y 19: rankings provinciales coherentes con los CSV en la inspección visual. Son versiones modificadas localmente respecto a GitHub.
- 18: concentración de la superficie estimada, no ahorro medido de horas de inspección.
- 20: error de detección de arbolado, no error de identificación de especie. La muestra provincial incluye 16 negativos delegados.
