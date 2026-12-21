# Revisión de publicación — 19-09-2026

## Dictamen

El repositorio es público y los resultados provinciales principales están actualizados. No procede afirmar que toda la información sea correcta y esté lista sin matices: hay formulaciones estadísticas demasiado categóricas, mezcla de ámbitos y dos imágenes locales aún no publicadas. Esta es una revisión documental y de coherencia con los resultados guardados, no una reproducción completa del procesamiento provincial ni una auditoría de todo el código.

## Comprobaciones realizadas

- API de GitHub consultada sin autenticación: `private=false`, `visibility=public`, rama `main`. Última subida: 16-09-2026, 17:53:23 UTC. Fuente: https://api.github.com/repos/marcosberag/faixas
- `git ls-remote` y HEAD local coinciden en `dadc7a0df6ceefab4b93f2ee96d8d83bc4de6756`.
- README y memoria contienen el resultado vigente: 38.601 ha medidas, 12.709 ha detectadas sobre 5,5 m y aproximadamente 4.770–8.141 ha en las cotas del modelo. Los CSV suman 38.601,022; 12.709,055; 4.770,5 y 8.141,4 ha respectivamente. La cifra divulgativa 4.770 conserva el redondeo publicado; no es un mínimo cierto sin supuestos.
- 54 concellos y 563 parroquias. Ponteareas, A Estrada y Salvaterra encabezan; O Hío tiene 46,2–76,1 ha. Las primeras 125 parroquias (22,2 %) acumulan la mitad del punto medio estimado.
- Error provincial guardado: FP del producto 20,15 %, IC [12,84–28,04]; sensibilidad 90,06 %. Son detección de arbolado, no especie ni infracción.
- Código, métricas, anotaciones y memoria están versionados. Los derivados pesados están excluidos y necesitan regeneración.
- Los destinos de los enlaces relativos de README y los cuatro documentos de `docs/` existen localmente. No se comprobaron todos los enlaces externos ni todos los anclajes.
- Revisadas visualmente las 22 imágenes de `salidas/hilo`, incluidas las variantes con atribución.
- Malla de A Coruña: 5.926 filas. Es preparación, no procesamiento LiDAR completado.
- Texto consolidado de la Ley 3/2007 consultado en BOE: artículo 21 y disposición adicional tercera respaldan la lista de taxones y las excepciones. https://www.boe.es/buscar/act.php?id=BOE-A-2007-10022

## Correcciones antes de presentar el contenido como definitivo

| Dónde | Problema | Redacción o acción propuesta |
|---|---|---|
| Hilo, copas | 12,9 M se presentan como árboles fuera de inventario clasificados | Son copas segmentadas en todos los bloques. El CSV de disperso clasificado tiene 88.624 registros; 91.805 era el número en zonas elegibles antes del filtrado de parches. |
| Hilo y README, 47,8 % | Se interpreta como composición real del disperso provincial | Decir «fracción observada en el disperso clasificado». La memoria diferencia 47,8 % observado y ~36 % corregido. No extrapolar a toda la provincia ni describirlo como un resultado calculado excluyendo la comarca. |
| Hilo, IA | «nunca al revés» y «sin riesgo» | La ausencia de errores de ese tipo en un piloto pequeño no garantiza cero errores futuros. Los 16 negativos provinciales no fueron revisados por el humano; 134 sí. Mantener la limitación explícita. |
| README, apertura del rango | Parece que las cotas proceden solo de 150 puntos de validación | Explicar que combinan error del CHM, IFN, supuestos sobre disperso y corrección de especie. No son un IC95 conjunto ni cubren toda la incertidumbre. |
| README, fase 2; walkthrough, sección de calibración | «esa diferencia es la tasa de falsos positivos» | La diferencia entre área detectada y real es FP menos FN en superficie, no FP/(TP+FP). Corregir la identidad; los valores publicados de FP no cambian por esta corrección de explicación. |
| README, fiabilidad; walkthrough; docstring de ranking_final.py | El ruido del anotador «solo puede» subir FP y convierte 24,2 % en «techo» | Circunscribir la dirección al experimento de perturbación y sus supuestos. No es una propiedad general ni un límite superior demostrado del error verdadero. No cambiar los resultados sin una nueva validación. |
| README y documento introductorio, persistencia | Se equipara ausencia de evento desde 2017 con validez completa del IFN desde 2010 | Escribir «98,2 % sin evento detectado en 2017–2026». Declarar el hueco 2010–2017 y que la validación de eventos se hizo en el piloto. |
| Hilo y README, eventos provinciales | 53 eventos de 2018 y 21 de 2026 se identifican categóricamente como incendios/sequía | Separar detección y atribución. La coincidencia temporal y espacial apoya hipótesis; no confirma individualmente todos los rodales. «Encontró por sí solo» evita la ambigüedad de «encontró solo». |
| Hilo, método | «los tejados se quitan con Catastro» aplicado a Pontevedra | El ranking provincial se calculó sin ese filtro. El efecto de 0,3 puntos y 1 ha fue medido en el piloto, no en Pontevedra. El walkthrough debe especificar ese ámbito en su tabla. |
| Memoria y scripts, regla >35 m | Comprobar que 9/9 son árboles se presenta como validación de especie | El protocolo valida árbol/no árbol; no identifica eucalipto. Describir la atribución por altura como regla estructural asumida por el producto, con su alcance, sin transformar esa muestra en verdad de especie. |
| Hilo y memoria, gancho | «nadie tenía ese mapa», «primera cartografía», «los que convierten un fuego en catástrofe» | No se ha realizado una revisión que pruebe prioridad ni esa causalidad. Sustituir por el resultado propio y el objetivo de priorización. |
| Hilo, curva de concentración | Promete encontrar la mitad del problema al visitar 22 % | Es concentración de superficie estimada, no eficiencia comprobada en campo. Decir «el 22 % concentra la mitad de la superficie estimada». |
| docs/00-que-es-esto.md y memoria | «un castañar es legal», «sin límite» en marco legal | Acotar a la exención de la obligación analizada. No son una evaluación de toda la normativa o de cada emplazamiento. |
| Reproducción | «reproducible de punta a punta» sin haber ejecutado desde un clon limpio | Decir que se publican código, anotaciones y resultados para reproducir y revisar. Falta verificar instalación y descargas en un entorno limpio; el servidor de Catastro ya tiene una limitación documentada. |

## Publicación y estilo

Las imágenes `17_ranking_concellos.png` y `19_ranking_parroquias_pontevedra.png` tenían cambios locales antes de esta revisión. No se han alterado ni subido. También existían `AGENTS.md` y un script de Gemini sin seguimiento. No se ha modificado la visibilidad, hecho commits ni publicado nada en X.

El contexto local todavía habla de hacer público el repositorio como tarea pendiente, pero ya es público. `RTK.md`, referenciado por las instrucciones, no aparece en el repositorio ni en los dos directorios superiores comprobados.

No se pudo abrir el perfil de Eclektiq1 en vivo. La propuesta sigue el tono registrado en los guiones del hilo anterior: minúsculas, frases sencillas, topónimos con mayúsculas y datos acompañados de su significado. El borrador de Gemini introduce lenguaje más burocrático («marco de aplicación», «optimiza la asignación de recursos») que conviene sustituir por acciones concretas.

## Material entregado

`salidas/hilo/cierre_revisado_2026-09-19.md`: tres mensajes finales de 234, 215 y 268 caracteres, alternativas corregidas para los mensajes de copas e IA y selección razonada de imágenes. La incorporación a SilvIA Earth se toma del borrador aportado por el autor; no se ha verificado externamente. La memoria está versionada en `salidas/memoria.html`, aunque sería útil enlazarla directamente desde la tabla de documentación del README.

Los archivos originales no se han corregido: el encargo era comprobarlos y terminar el hilo. Este informe distingue lo verificado de lo que necesita revisión, sin certificar que todo el repositorio sea correcto.

## Aplicación posterior autorizada

El autor pidió aplicar las correcciones. Se actualizaron README, documentos de introducción, walkthrough y marco legal, memoria, guion provincial y notas de contexto de CLAUDE.md. En ranking_final.py solo se cambió documentación y un mensaje de salida; la lógica se comparó por AST y es idéntica. Los resultados y los gráficos existentes no se recalcularon. El informe anterior describe el estado previo a esta corrección.
